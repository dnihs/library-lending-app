import { create } from "zustand";
import {
  clearSession,
  loadSession,
  loginLibrarian,
} from "../services/authService";
import type { AuthSession, LoginCredentials } from "../types/auth";

interface AuthStoreState {
  session: AuthSession | null;
  login: (credentials: LoginCredentials) => Promise<AuthSession>;
  logout: () => void;
  checkSession: () => boolean;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  // Restore valid session from sessionStorage on initial loading
  session: loadSession(),

  // Authenticate the librarian and stores new session
  login: async (credentials) => {
    const session = await loginLibrarian(credentials);
    set({ session });
    return session;
  },

  // Clear session state and remove it from sessionStorage
  logout: () => {
    clearSession();
    set({ session: null });
  },

  // Return true if a session exists and token is not expired
  checkSession: () => {
    const { session } = get();
    if (!session) return false;

    if (session.expiresAt <= Date.now()) {
      clearSession();
      set({ session: null });
      return false;
    }

    return true;
  },
}));
