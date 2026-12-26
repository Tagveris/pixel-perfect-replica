export type AuthUser = {
  id: string;
  email: string;
  role: string;
  email_verified?: boolean;
};

export type AuthManufacturer = {
  company_name?: string;
  status?: string;
};

export type AuthResponse = {
  ok: boolean;
  user?: AuthUser;
  manufacturer?: AuthManufacturer | null;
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

export type ManufacturerProduct = {
  id: string; public_code: string; name: string; sku?: string | null;
  description?: string | null; category?: string | null;
  status: "draft" | "active" | "archived" | "revoked";
  batch_number?: string | null; manufactured_on?: string | null;
  created_at?: string; updated_at?: string; tags_count?: number;
};
export async function listManufacturerProducts(): Promise<ManufacturerProduct[]> {
  const result = await request<{ products?: ManufacturerProduct[]; data?: ManufacturerProduct[] }>("/api/products");
  return result.products ?? result.data ?? [];
}
export async function createManufacturerProduct(input: {
  name: string; sku?: string; category?: string; description?: string;
  batch_number?: string; manufactured_on?: string;
}): Promise<ManufacturerProduct> {
  const result = await request<{ product?: ManufacturerProduct; data?: ManufacturerProduct }>("/api/products", { method: "POST", body: JSON.stringify(input) });
  const product = result.product ?? result.data;
  if (!product) throw new Error("The API did not return the saved product.");
  return product;
}
export async function updateManufacturerProduct(id: string, input: Record<string, unknown>): Promise<ManufacturerProduct> {
  const result = await request<{ product?: ManufacturerProduct; data?: ManufacturerProduct }>("/api/products/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(input) });
  const product = result.product ?? result.data;
  if (!product) throw new Error("The API did not return the updated product.");
  return product;
}


export type AdminOverview = {
  manufacturers: { total: number; pending: number };
  products: { total: number; active: number };
  tags: { total: number; active: number };
  verifications_14d: number;
};
export async function adminLogin(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
}
export async function adminLogout(): Promise<{ ok: boolean }> {
  return request("/api/admin/logout", { method: "POST" });
}
export async function adminGet<T>(resource: "overview" | "manufacturers" | "products" | "tags" | "activity" | "audit"): Promise<T> {
  return request<T>("/api/admin/" + resource);
}
export async function adminSetManufacturerStatus(id: string, status: "pending" | "active" | "rejected" | "blocked"): Promise<{ ok: boolean }> {
  return request("/api/admin/manufacturers/" + encodeURIComponent(id), {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}


export type BrandSettings = { logo_url: string | null; logo_width: number; logo_height: number; primary_color: string; accent_color: string };
export async function getBrandSettings(): Promise<BrandSettings> {
  const result = await request<{ settings: BrandSettings }>("/api/public/brand-settings");
  return result.settings;
}
export async function saveBrandSettings(input: { primary_color: string; accent_color: string; logo_width: number; logo_height: number }): Promise<BrandSettings> {
  const result = await request<{ settings: BrandSettings }>("/api/admin/appearance", { method: "PUT", body: JSON.stringify(input) });
  return result.settings;
}
export async function uploadBrandLogo(file: File): Promise<BrandSettings> {
  const form = new FormData(); form.append("logo", file);
  const response = await fetch(`${apiBaseUrl()}/api/admin/appearance/logo`, { method: "POST", credentials: "include", body: form, headers: { Accept: "application/json" } });
  const payload = await response.json().catch(() => null) as { ok?: boolean; settings?: BrandSettings; message?: string; error?: string } | null;
  if (!response.ok || !payload?.ok || !payload.settings) throw new Error(payload?.message || payload?.error || "Could not upload the logo.");
  return payload.settings;
}
