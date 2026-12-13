export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Credential endpoints return 401 for a wrong password, not for an expired
// session, so retrying them after a token refresh would only hide the real
// error. Everything else under /api/auth (notably /me) is a normal
// authenticated call and must be refreshable.
const NO_REFRESH_PATHS = new Set([
  "/api/auth/login",
  "/api/auth/refresh",
  "/api/auth/reset-password",
  "/api/auth/update-password",
  "/api/auth/change-password",
]);

function clearSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

function redirectToLogin() {
  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

// Only one refresh may be in flight at a time. The API rotates refresh tokens,
// so two parallel refreshes would invalidate each other and log the user out.
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) return null;

      const data = await res.json();
      localStorage.setItem("access_token", data.session.access_token);
      localStorage.setItem("refresh_token", data.session.refresh_token);
      return data.session.access_token as string;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// Central fetch wrapper: attaches JWT, handles 401 refresh, parses JSON
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem("access_token");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((token ? { Authorization: `Bearer ${token}` } : {}) as Record<string, string>),
    ...((options.headers as Record<string, string>) || {}),
  };

  // Don't set Content-Type for FormData
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  let res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // If 401, try refreshing the token once. Credential endpoints are excluded
  // (see NO_REFRESH_PATHS): a 401 there means bad credentials or a wrong
  // current password, not an expired session, and the real message must reach
  // the UI.
  if (res.status === 401 && !NO_REFRESH_PATHS.has(path)) {
    const newToken = await refreshAccessToken();

    if (!newToken) {
      clearSession();
      redirectToLogin();
      throw new Error("Session expired — please sign in again");
    }

    headers.Authorization = `Bearer ${newToken}`;
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new ApiError(
      error.error || error.details || `HTTP ${res.status}`,
      res.status,
    );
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
