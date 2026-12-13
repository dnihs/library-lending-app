import type { AuthSession, LoginCredentials } from "../types/auth";

// Non-secret demo credentials displayed on LoginPage
export const DEMO_CREDENTIALS = {
  username: "librarian@library.demo",
  password: "library2026",
} as const;

const SESSION_STORAGE_KEY = "library_lending_auth_session";
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour token lifetime
const SIMULATED_DELAY_MS = 200;

// Keep the simulated auth session in sessionStorage
export function saveSession(session: AuthSession): void {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

// Clears the stored session from sessionStorage
export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

// Loads and validates the stored session
export function loadSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      !parsed ||
      typeof parsed.token !== "string" ||
      typeof parsed.expiresAt !== "number" ||
      !parsed.user
    ) {
      clearSession();
      return null;
    }

    if (parsed.expiresAt <= Date.now()) {
      clearSession();
      return null;
    }

    return parsed as AuthSession;
  } catch {
    clearSession();
    return null;
  }
}

// Librarian authentication and issueing a time-limited demo token
export async function loginLibrarian(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  await new Promise((resolve) => {
    setTimeout(resolve, SIMULATED_DELAY_MS);
  });

  const normalizedUsername = credentials.username.trim().toLowerCase();
  const isValid =
    normalizedUsername === DEMO_CREDENTIALS.username &&
    credentials.password === DEMO_CREDENTIALS.password;

  if (!isValid) {
    throw new Error(
      "Invalid credentials. Please use the demo librarian login shown below.",
    );
  }

  const session: AuthSession = {
    user: {
      username: DEMO_CREDENTIALS.username,
      displayName: "Head Librarian",
      role: "librarian",
    },
    token: `lib-demo-token-${Date.now()}`,
    expiresAt: Date.now() + TOKEN_TTL_MS,
  };

  saveSession(session);
  return session;
}
