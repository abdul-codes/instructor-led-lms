export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Central fetch wrapper: attaches JWT, handles 401 refresh, parses JSON
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem("access_token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> || {}),
  };

  // Don't set Content-Type for FormData
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  let res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // If 401, try refreshing the token once
  if (res.status === 401) {
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json();
        localStorage.setItem("access_token", data.session.access_token);
        localStorage.setItem("refresh_token", data.session.refresh_token);

        // Retry original request with new token
        headers.Authorization = `Bearer ${data.session.access_token}`;
        res = await fetch(`${API_BASE}${path}`, {
          ...options,
          headers,
        });
      } else {
        // Refresh failed — clear tokens
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        throw new Error("Session expired");
      }
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || error.details || `HTTP ${res.status}`);
  }

  return res.json();
}

// Helper for list endpoints: fetch array + map through a normalizer
export async function apiList<T>(
  path: string,
  normalize: (raw: Record<string, unknown>) => T,
): Promise<T[]> {
  const data = await apiFetch<Record<string, unknown>[]>(path);
  return data.map(normalize);
}
