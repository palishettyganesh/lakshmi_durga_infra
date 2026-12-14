import { httpRequest } from "./api";

const storageKey = "lakshmi-durga-admin-session";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AdminSession {
  access_token: string;
  token_type: "bearer";
  expires_at: string;
  user: AdminUser;
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    const expiresAt =
      typeof session.expires_at === "string" && session.expires_at.endsWith("Z")
        ? session.expires_at
        : `${session.expires_at}Z`;
    if (
      !session.access_token ||
      !session.expires_at ||
      new Date(expiresAt).getTime() <= Date.now()
    ) {
      clearAdminSession();
      return null;
    }
    return session;
  } catch {
    clearAdminSession();
    return null;
  }
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  const session = await httpRequest<AdminSession>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  window.localStorage.setItem(storageKey, JSON.stringify(session));
  return session;
}

export async function signOutAdmin() {
  const session = getAdminSession();
  try {
    if (session) {
      await httpRequest<void>("/api/v1/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
    }
  } finally {
    clearAdminSession();
  }
}

export function clearAdminSession() {
  if (typeof window !== "undefined") window.localStorage.removeItem(storageKey);
}
