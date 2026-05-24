import type { AuthSession } from "../types";

const STORAGE_KEY = "github-blog-admin-session";

function parseSession(raw: string | null): AuthSession | null {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  clearSession();
  const serialized = JSON.stringify(session);

  if (session.remember) {
    localStorage.setItem(STORAGE_KEY, serialized);
    return;
  }

  sessionStorage.setItem(STORAGE_KEY, serialized);
}

export function loadSession(): AuthSession | null {
  return parseSession(localStorage.getItem(STORAGE_KEY)) ?? parseSession(sessionStorage.getItem(STORAGE_KEY));
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}
