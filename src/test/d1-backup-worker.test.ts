import { describe, expect, it } from "vitest";
import {
  getExportBookmark,
  getReadyExport,
  makeBackupKey,
  parseRetentionDays,
  readBoundedStream,
  readCloudflareResult,
  toHex,
} from "../../recovery/d1-backup-worker/src/backup-utils";

describe("D1 backup helpers", () => {
  it("reads a stream within the configured byte limit", async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array([1, 2]));
        controller.enqueue(new Uint8Array([3, 4]));
        controller.close();
      },
    });

    expect(Array.from(await readBoundedStream(body, 4))).toEqual([1, 2, 3, 4]);
  });

  it("cancels an oversized export stream before buffering beyond the limit", async () => {
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array([1, 2, 3]));
        controller.enqueue(new Uint8Array([4, 5, 6]));
      },
      cancel() {
        cancelled = true;
      },
    });

    await expect(readBoundedStream(body, 5)).rejects.toThrow(
      "exceeds the configured 5-byte safety limit",
    );
    expect(cancelled).toBe(true);
  });

  it("handles an empty stream", async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.close();
      },
    });
    expect((await readBoundedStream(body, 0)).byteLength).toBe(0);
  });

  it("requires a successful Cloudflare API response", () => {
    expect(readCloudflareResult({ success: true, result: { ok: true } }, "test")).toEqual({
      ok: true,
    });
    expect(() =>
      readCloudflareResult(
        { success: false, errors: [{ message: "permission denied" }] },
        "export",
      ),
    ).toThrow("D1 export failed: permission denied");
  });

  it("requires a D1 export bookmark", () => {
    expect(getExportBookmark({ at_bookmark: "bookmark-1" })).toBe("bookmark-1");
    expect(() => getExportBookmark({})).toThrow("at_bookmark");
  });

  it("parses the nested signed URL only after export completion", () => {
    expect(getReadyExport({ status: "active" })).toBeNull();
    expect(
      getReadyExport({
        status: "complete",
        result: {
          filename: "dump.sql",
          signed_url: "https://example.com/signed-dump",
        },
      }),
    ).toEqual({
      filename: "dump.sql",
      signedUrl: "https://example.com/signed-dump",
    });
    expect(() =>
      getReadyExport({
        status: "complete",
        result: { filename: "dump.sql", signed_url: "http://example.com/dump" },
      }),
    ).toThrow("HTTPS");
    expect(() =>
      getReadyExport({ status: "error", error: "database export failed" }),
    ).toThrow("database export failed");
    expect(() =>
      getReadyExport({ status: "complete", result: { filename: "dump.sql" } }),
    ).toThrow("signed_url");
  });

  it("creates timestamped, database-scoped object keys", () => {
    expect(makeBackupKey("db-123", "dump file.sql", "2026-12-17T03:00:00.000Z")).toBe(
      "d1/db-123/2026-12-17T03-00-00-000Z-dump_file.sql",
    );
  });

  it("formats SHA-256 bytes as lowercase hexadecimal", () => {
    expect(toHex(new Uint8Array([0, 15, 255]))).toBe("000fff");
  });

  it("accepts retention between 30 and 365 days only", () => {
    expect(parseRetentionDays(undefined)).toBe(90);
    expect(parseRetentionDays("45")).toBe(45);
    expect(() => parseRetentionDays("1")).toThrow("between 30 and 365");
    expect(() => parseRetentionDays("abc")).toThrow("between 30 and 365");
  });
});
