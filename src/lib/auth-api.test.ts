import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getCurrentSession,
  loginWithPassword,
  registerManufacturer,
  logout,
  requestPasswordReset,
  resetPassword,
  validatePasswordResetToken,
} from "./auth-api";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("authentication API client", () => {
  it("sends login with credentials and normalizes the email", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.preview.tagveris.com/");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, user: { id: "u1", email: "user@example.com", role: "manufacturer" } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await loginWithPassword(" User@Example.com ", "correct horse battery");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.preview.tagveris.com/api/auth/login",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ email: "user@example.com", password: "correct horse battery" }),
      }),
    );
  });

  it("rejects a missing API base URL rather than silently using the frontend origin", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    await expect(loginWithPassword("user@example.com", "password")).rejects.toThrow(
      "Authentication is not configured for this environment.",
    );
  });

  it("surfaces API errors without pretending the login succeeded", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.preview.tagveris.com");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: false, error: "invalid_credentials" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(loginWithPassword("user@example.com", "wrong")).rejects.toThrow(
      "invalid_credentials",
    );
  });

  it("uses credentialed requests for session and logout", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.preview.tagveris.com");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, authenticated: false }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await getCurrentSession();
    await logout();

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "https://api.preview.tagveris.com/api/auth/session",
      expect.objectContaining({ credentials: "include" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "https://api.preview.tagveris.com/api/auth/logout",
      expect.objectContaining({ method: "POST", credentials: "include" }),
    );
  });
  it("sends manufacturer registration using the API field names", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.preview.tagveris.com");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const registration = {
      email: "owner@example.com",
      password: "a-strong-password",
      company_name: "Example GmbH",
      country: "Germany",
      vat_number: "DE123456789",
      estimated_annual_volume: 1200,
      contact_first_name: "Ada",
      contact_last_name: "Lovelace",
    };
    await registerManufacturer(registration);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.preview.tagveris.com/api/auth/register",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify(registration),
      }),
    );
  });

  it("uses the documented password recovery endpoints", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.preview.tagveris.com");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, message: "If registered, an email was sent." }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, valid: true }), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await requestPasswordReset(" User@Example.com ");
    await validatePasswordResetToken("token with spaces");
    await resetPassword("reset-token", "a-strong-password");

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "https://api.preview.tagveris.com/api/auth/forgot-password",
      expect.objectContaining({ body: JSON.stringify({ email: "user@example.com" }) }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "https://api.preview.tagveris.com/api/auth/reset-password/validate?token=token%20with%20spaces",
      expect.objectContaining({ credentials: "include" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "https://api.preview.tagveris.com/api/auth/reset-password",
      expect.objectContaining({
        body: JSON.stringify({ token: "reset-token", password: "a-strong-password" }),
      }),
    );
  });

});
