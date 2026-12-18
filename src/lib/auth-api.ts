export type AuthUser = {
  id: string;
  email: string;
  role: string;
  email_verified?: boolean;
};

export type AuthResponse = {
  ok: boolean;
  user?: AuthUser;
  manufacturer?: Record<string, unknown> | null;
  message?: string;
  error?: string;
  code?: string;
};

function apiBaseUrl(): string {
  const configured = import.meta.env["VITE_API_BASE_URL"]?.trim();
  if (!configured) {
    throw new Error("Authentication is not configured for this environment.");
  }
  return configured.replace(/\/+$/, "");
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { ok?: boolean; message?: string; error?: string })
    | null;

  if (!response.ok || !payload || payload.ok === false) {
    const message =
      payload?.message ||
      payload?.error ||
      (response.status === 429
        ? "Too many attempts. Please try again later."
        : "Unable to complete the request. Please try again.");
    throw new Error(message);
  }

  return payload;
}

export function loginWithPassword(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
}

export function registerManufacturer(input: {
  email: string;
  password: string;
  company_name: string;
  country?: string;
  website?: string;
  vat_number?: string;
  estimated_annual_volume?: number;
  contact_first_name?: string;
  contact_last_name?: string;
  company_code?: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getCurrentSession(): Promise<
  AuthResponse & { authenticated: boolean; admin?: boolean }
> {
  return request("/api/auth/session");
}

export function logout(): Promise<{ ok: boolean }> {
  return request("/api/auth/logout", { method: "POST" });
}

export function requestPasswordReset(email: string): Promise<{ ok: boolean; message?: string }> {
  return request("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
  });
}

export function validatePasswordResetToken(
  token: string,
): Promise<{ ok: boolean; valid: boolean; reason?: string }> {
  return request(
    `/api/auth/reset-password/validate?token=${encodeURIComponent(token)}`,
  );
}

export function resetPassword(
  token: string,
  password: string,
): Promise<{ ok: boolean; message?: string }> {
  return request("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}
