export const MAX_BACKUP_BYTES = 64 * 1024 * 1024;

export interface CloudflareApiResponse<T> {
  success: boolean;
  errors?: Array<{ code?: number; message?: string }>;
  result?: T;
}

export interface D1ExportStartResult {
  at_bookmark?: string;
}

export interface D1ExportPollResult {
  status?: "active" | "complete" | "error";
  error?: string;
  result?: {
    signed_url?: string;
    filename?: string;
  };
}

export async function readBoundedStream(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
): Promise<Uint8Array> {
  const reader = body.getReader();
  // Allocate one bounded buffer to avoid holding both a chunk list and a
  // second full-size copy at the Worker memory limit.
  const bytes = new Uint8Array(maxBytes);
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error(`D1 export exceeds the configured ${maxBytes}-byte safety limit`);
      }
      bytes.set(value, totalBytes - value.byteLength);
    }
  } catch (error) {
    try {
      await reader.cancel();
    } catch {
      // Preserve the original stream error.
    }
    throw error;
  }

  return bytes.subarray(0, totalBytes);
}

export function readCloudflareResult<T>(
  payload: CloudflareApiResponse<T>,
  operation: string,
): T {
  if (!payload?.success || payload.result == null) {
    const detail = payload?.errors?.map((error) => error.message).filter(Boolean).join("; ");
    throw new Error(`D1 ${operation} failed${detail ? `: ${detail}` : ""}`);
  }
  return payload.result;
}

export function getExportBookmark(result: D1ExportStartResult): string {
  if (typeof result?.at_bookmark !== "string" || result.at_bookmark.length === 0) {
    throw new Error("D1 export response did not contain at_bookmark");
  }
  return result.at_bookmark;
}

export function getReadyExport(result: D1ExportPollResult): {
  signedUrl: string;
  filename: string;
} | null {
  if (result?.status === "error" || result?.error) {
    throw new Error(`D1 export failed: ${result.error ?? "unknown export error"}`);
  }
  if (result?.status !== "complete") return null;

  const signedUrl = result.result?.signed_url;
  const filename = result.result?.filename;
  if (!signedUrl || !filename) {
    throw new Error("Completed D1 export response did not contain signed_url and filename");
  }

  const url = new URL(signedUrl);
  if (url.protocol !== "https:") {
    throw new Error("D1 export signed URL must use HTTPS");
  }

  return { signedUrl, filename };
}

export function makeBackupKey(
  databaseId: string,
  filename: string,
  timestamp: string,
): string {
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const safeTimestamp = timestamp.replace(/[^0-9TZ-]/g, "-");
  return `d1/${databaseId}/${safeTimestamp}-${safeFilename}`;
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export function parseRetentionDays(value: string | undefined): number {
  const parsed = Number(value ?? "90");
  if (!Number.isInteger(parsed) || parsed < 30 || parsed > 365) {
    throw new Error("RETENTION_DAYS must be an integer between 30 and 365");
  }
  return parsed;
}
