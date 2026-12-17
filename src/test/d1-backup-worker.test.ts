import { describe, expect, it } from "vitest";
import {
  getExportBookmark,
  getReadyExport,
  makeBackupKey,
  parseRetentionDays,
  readCloudflareResult,
  toHex,
} from "../../recovery/d1-backup-worker/src/backup-utils";

describe("D1 backup helpers", () => {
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

  it("accepts only HTTPS export download URLs and waits until ready", () => {
    expect(getReadyExport({ filename: "dump.sql" })).toBeNull();
    expect(
      getReadyExport({
        filename: "dump.sql",
        signed_url: "https://example.com/signed-dump",
      }),
    ).toEqual({
      filename: "dump.sql",
      signedUrl: "https://example.com/signed-dump",
    });
    expect(() =>
      getReadyExport({
        filename: "dump.sql",
        signed_url: "http://example.com/dump",
      }),
    ).toThrow("HTTPS");
  });

  it("creates timestamped, database-scoped object keys", () => {
    expect(makeBackupKey("db-123", "dump file.sql", "2026-12-17T03:00:00.000Z")).toBe(
      "d1/db-123/2026-12-17T03-00-00-000Z-dump_file.sql",
    );
  });

  it("formats SHA-256 bytes as lowercase hexadecimal", () => {
    expect(toHex(new Uint8Array([0, 15, 255]).buffer)).toBe("000fff");
  });

  it("accepts retention between 30 and 365 days only", () => {
    expect(parseRetentionDays(undefined)).toBe(90);
    expect(parseRetentionDays("45")).toBe(45);
    expect(() => parseRetentionDays("1")).toThrow("between 30 and 365");
    expect(() => parseRetentionDays("abc")).toThrow("between 30 and 365");
  });
});
