import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import {
  getExportBookmark,
  getReadyExport,
  makeBackupKey,
  MAX_BACKUP_BYTES,
  parseRetentionDays,
  readCloudflareResult,
  toHex,
  type CloudflareApiResponse,
  type D1ExportPollResult,
  type D1ExportStartResult,
} from "./backup-utils";

interface Env {
  ACCOUNT_ID: string;
  DATABASE_ID: string;
  RETENTION_DAYS?: string;
  D1_REST_API_TOKEN: string;
  BACKUP_BUCKET: R2Bucket;
  ALERT_WEBHOOK_URL?: string;
}

interface BackupManifest {
  version: 1;
  databaseId: string;
  atBookmark: string;
  createdAt: string;
  objectKey: string;
  sizeBytes: number;
  sha256: string;
  etag: string | null;
}

const EXPORT_POLL_INTERVAL = "30 seconds";
const MAX_EXPORT_POLLS = 60;

function assertConfigured(env: Env): void {
  if (!env.ACCOUNT_ID || env.ACCOUNT_ID.startsWith("REPLACE_")) {
    throw new Error("ACCOUNT_ID is not configured");
  }
  if (!env.DATABASE_ID || env.DATABASE_ID.startsWith("REPLACE_")) {
    throw new Error("DATABASE_ID is not configured");
  }
  if (!env.D1_REST_API_TOKEN) {
    throw new Error("D1_REST_API_TOKEN secret is missing");
  }
}

async function d1ExportRequest<T>(
  env: Env,
  payload: Record<string, string>,
  operation: string,
): Promise<T> {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${env.ACCOUNT_ID}/d1/database/${env.DATABASE_ID}/export`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.D1_REST_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`D1 ${operation} returned HTTP ${response.status}`);
  }

  const body = (await response.json()) as CloudflareApiResponse<T>;
  return readCloudflareResult(body, operation);
}

async function saveAndVerifyBackup(
  env: Env,
  bookmark: string,
  signedUrl: string,
  filename: string,
): Promise<BackupManifest> {
  const download = await fetch(signedUrl);
  if (!download.ok || !download.body) {
    throw new Error(`Could not download D1 export (HTTP ${download.status})`);
  }

  const announcedLength = Number(download.headers.get("content-length") ?? "0");
  if (announcedLength > MAX_BACKUP_BYTES) {
    throw new Error(`D1 export exceeds the configured ${MAX_BACKUP_BYTES}-byte safety limit`);
  }

  const bytes = await download.arrayBuffer();
  if (bytes.byteLength === 0) throw new Error("D1 export was empty");
  if (bytes.byteLength > MAX_BACKUP_BYTES) {
    throw new Error(`D1 export exceeds the configured ${MAX_BACKUP_BYTES}-byte safety limit`);
  }

  const createdAt = new Date().toISOString();
  const objectKey = makeBackupKey(env.DATABASE_ID, filename, createdAt);
  const digest = toHex(await crypto.subtle.digest("SHA-256", bytes));

  const stored = await env.BACKUP_BUCKET.put(objectKey, bytes, {
    httpMetadata: { contentType: "application/sql" },
    customMetadata: {
      databaseId: env.DATABASE_ID,
      atBookmark: bookmark,
      sha256: digest,
    },
  });

  try {
    const readBack = await env.BACKUP_BUCKET.get(objectKey);
    if (!readBack) throw new Error("Uploaded backup could not be read back");

    const reader = readBack.body.getReader();
    const original = new Uint8Array(bytes);
    let offset = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      const expected = original.subarray(offset, offset + chunk.value.byteLength);
      if (expected.byteLength !== chunk.value.byteLength) {
        throw new Error("R2 backup checksum verification failed");
      }
      for (let index = 0; index < chunk.value.byteLength; index += 1) {
        if (chunk.value[index] !== expected[index]) {
          throw new Error("R2 backup checksum verification failed");
        }
      }
      offset += chunk.value.byteLength;
    }
    if (offset !== original.byteLength) {
      throw new Error("R2 backup checksum verification failed");
    }

    const manifest: BackupManifest = {
      version: 1,
      databaseId: env.DATABASE_ID,
      atBookmark: bookmark,
      createdAt,
      objectKey,
      sizeBytes: bytes.byteLength,
      sha256: digest,
      etag: stored?.etag ?? null,
    };

    await env.BACKUP_BUCKET.put(`${objectKey}.manifest.json`, JSON.stringify(manifest), {
      httpMetadata: { contentType: "application/json" },
    });

    return manifest;
  } catch (error) {
    await env.BACKUP_BUCKET.delete(objectKey);
    throw error;
  }
}

async function pruneOldBackups(env: Env, retentionDays: number): Promise<number> {
  const prefix = `d1/${env.DATABASE_ID}/`;
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  let cursor: string | undefined;
  let deleted = 0;

  do {
    const page = await env.BACKUP_BUCKET.list({
      prefix,
      limit: 1000,
      cursor,
    });

    const expiredKeys = page.objects
      .filter((object) => object.uploaded.getTime() < cutoff)
      .map((object) => object.key);

    if (expiredKeys.length > 0) {
      await env.BACKUP_BUCKET.delete(expiredKeys);
      deleted += expiredKeys.length;
    }

    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);

  return deleted;
}

export class D1BackupWorkflow extends WorkflowEntrypoint<Env> {
  async run(_event: WorkflowEvent<unknown>, step: WorkflowStep): Promise<BackupManifest> {
    assertConfigured(this.env);
    const retentionDays = parseRetentionDays(this.env.RETENTION_DAYS);

    try {
      const bookmark = await step.do("start-d1-export", async () => {
        const result = await d1ExportRequest<D1ExportStartResult>(
          this.env,
          { output_format: "polling" },
          "export start",
        );
        return getExportBookmark(result);
      });

      let ready: ReturnType<typeof getReadyExport> = null;
      for (let attempt = 1; attempt <= MAX_EXPORT_POLLS; attempt += 1) {
        const result = await step.do(`poll-d1-export-${attempt}`, async () =>
          d1ExportRequest<D1ExportPollResult>(
            this.env,
            { output_format: "polling", current_bookmark: bookmark },
            "export status",
          ),
        );

        ready = getReadyExport(result);
        if (ready) break;

        if (attempt < MAX_EXPORT_POLLS) {
          await step.sleep(`wait-for-export-${attempt}`, EXPORT_POLL_INTERVAL);
        }
      }

      if (!ready) {
        throw new Error("D1 export did not become ready within the polling window");
      }

      const manifest = await step.do("store-and-verify-backup", () =>
        saveAndVerifyBackup(this.env, bookmark, ready!.signedUrl, ready!.filename),
      );

      const deletedObjects = await step.do("apply-backup-retention", () =>
        pruneOldBackups(this.env, retentionDays),
      );

      console.log("D1 backup completed", {
        databaseId: manifest.databaseId,
        objectKey: manifest.objectKey,
        sizeBytes: manifest.sizeBytes,
        sha256: manifest.sha256,
        deletedObjects,
      });

      return manifest;
    } catch (error) {
      console.error("D1 backup workflow failed", error);
      if (this.env.ALERT_WEBHOOK_URL) {
        try {
          await fetch(this.env.ALERT_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event: "tagveris_d1_backup_failed",
              databaseId: this.env.DATABASE_ID,
              occurredAt: new Date().toISOString(),
            }),
          });
        } catch (alertError) {
          console.error("Backup failure notification could not be sent", alertError);
        }
      }
      throw error;
    }
  }
}

export default {
  async fetch(): Promise<Response> {
    return new Response("Not found", { status: 404 });
  },
};
