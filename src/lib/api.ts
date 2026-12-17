export type ApiError = Error & { status?: number; code?: string };

export async function apiRequest<T = Record<string, unknown>>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  const response = await fetch(path.startsWith("/") ? path : `/${path}`, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => ({}))) as T & { ok?: boolean; error?: string; message?: string; code?: string };
  if (!response.ok || payload.ok === false) {
    const error = new Error(payload.message || payload.error || `Request failed (${response.status})`) as ApiError;
    error.status = response.status;
    error.code = payload.code;
    throw error;
  }
  return payload;
}

export function apiPost<T = Record<string, unknown>>(path: string, body: unknown): Promise<T> {
  return apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });
}
