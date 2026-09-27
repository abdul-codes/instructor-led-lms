import { apiFetch } from "../lib/apiFetch";

type LoginResponse = {
  session: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
  user: { id: string; email: string };
  profile: {
    id: string;
    email: string;
    fullName: string;
    role: "admin" | "instructor" | "student";
    centerId: string;
    status: string;
  };
};

type ProfileResponse = {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "instructor" | "student";
  centerId: string;
  status: string;
  createdAt: string;
};

export async function signIn(email: string, password: string) {
  const data = await apiFetch<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem("access_token", data.session.access_token);
  localStorage.setItem("refresh_token", data.session.refresh_token);

  return {
    user: data.user,
    profile: data.profile,
  };
}

export async function signOut() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } finally {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  }
}

export async function getSession() {
  const token = localStorage.getItem("access_token");
  if (!token) return null;

  try {
    const profile = await apiFetch<ProfileResponse>("/api/auth/me");
    return { user: { id: profile.id, email: profile.email }, profile };
  } catch {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    return null;
  }
}

export async function getMyProfile(_userId: string) {
  return apiFetch<ProfileResponse>("/api/auth/me");
}

export function onAuthStateChange(
  callback: (event: string, session: { user: { id: string; email: string } } | null) => void
) {
  getSession().then((session) => {
    callback("INITIAL_SESSION", session);
  });

  return () => {};
}

export async function resetPassword(email: string) {
  await apiFetch("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function updatePassword(token: string, password: string) {
  await apiFetch("/api/auth/update-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}
