// Librarian profile in active session
export interface LibrarianUser {
  username: string;
  displayName: string;
  role: "librarian";
}

// sessionStorage auth session
export interface AuthSession {
  user: LibrarianUser;
  token: string;
  expiresAt: number;
}

// Input values for librarian login form
export interface LoginCredentials {
  username: string;
  password: string;
}

export type LoginFormErrors = Partial<Record<keyof LoginCredentials, string>>;
