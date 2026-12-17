import { webcrypto } from "node:crypto";
import { beforeAll, describe, expect, it, vi } from "vitest";
import {
  adminSessionSecret,
  adminToken,
  verifyAdminPassword,
  verifyAdminToken,
} from "../../recovery/2026-12-17/tagveris-api-hardened-candidate.js";

const password = "Test-Admin-Password-2026!";
const salt = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
const sessionSecret = "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789";
let validHash: string;

beforeAll(async () => {
  vi.stubGlobal("crypto", webcrypto as unknown as Crypto);
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: Uint8Array.from(salt.match(/../g)!, (part) => parseInt(part, 16)), iterations: 600000, hash: "SHA-256" },
    key,
    256,
  );
  validHash = [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
});

describe("admin password verifier", () => {
  it("accepts only the configured 600,000-iteration PBKDF2-SHA256 verifier", async () => {
    expect(await verifyAdminPassword({ ADMIN_PW_HASH: validHash, ADMIN_PW_SALT: salt }, password)).toBe(true);
    expect(await verifyAdminPassword({ ADMIN_PW_HASH: validHash, ADMIN_PW_SALT: salt }, "wrong-password")).toBe(false);
  });

  it("rejects malformed or missing verifier material", async () => {
    expect(await verifyAdminPassword({ ADMIN_PW_HASH: validHash, ADMIN_PW_SALT: "bad" }, password)).toBe(false);
    expect(await verifyAdminPassword({ ADMIN_PW_HASH: validHash }, password)).toBe(false);
    expect(await verifyAdminPassword({}, password)).toBe(false);
  });

  it("rejects plaintext and legacy SHA-256 verifier formats", async () => {
    expect(await verifyAdminPassword({ ADMIN_PW_HASH: password, ADMIN_PW_SALT: salt }, password)).toBe(false);
    expect(await verifyAdminPassword({ ADMIN_PW_HASH: "a".repeat(64), ADMIN_PW_SALT: salt }, password)).toBe(false);
  });
});

describe("admin session signing secret", () => {
  it("requires a separate 32-byte random hex secret", () => {
    expect(adminSessionSecret({ ADMIN_SESSION_SECRET: sessionSecret })).toBe(sessionSecret);
    expect(adminSessionSecret({ ADMIN_SESSION_SECRET: "not-a-secret" })).toBeNull();
    expect(adminSessionSecret({ ADMIN_SESSION_SECRET: "" })).toBeNull();
    expect(adminSessionSecret({ ADMIN_PW_HASH: sessionSecret })).toBeNull();
  });

  it("signs and verifies tokens only with the independent session secret", async () => {
    const env = { ADMIN_SESSION_SECRET: sessionSecret };
    const token = await adminToken(env, Date.now() + 60_000);
    expect(await verifyAdminToken(env, token)).toBe(true);
    expect(await verifyAdminToken({ ADMIN_SESSION_SECRET: "0".repeat(64) }, token)).toBe(false);
    expect(await verifyAdminToken({}, token)).toBe(false);
    expect(await verifyAdminToken({ ADMIN_PW_HASH: sessionSecret }, token)).toBe(false);
  });

  it("refuses to issue a token if the independent secret is absent or malformed", async () => {
    await expect(adminToken({}, Date.now() + 60_000)).rejects.toThrow("ADMIN_SESSION_SECRET");
    await expect(adminToken({ ADMIN_SESSION_SECRET: "weak" }, Date.now() + 60_000)).rejects.toThrow("ADMIN_SESSION_SECRET");
  });
});
