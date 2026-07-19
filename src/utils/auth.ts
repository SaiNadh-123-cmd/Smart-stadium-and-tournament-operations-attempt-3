export type UserRole = "admin" | "staff" | "spectator";

export interface JwtPayload {
  readonly sub: string;
  readonly name: string;
  readonly role: UserRole;
  readonly iat: number;
  readonly exp: number;
}

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
  readonly email: string;
}

const TOKEN_KEY = "stadiumos_auth_token";

const MOCK_USERS: readonly AuthUser[] = [
  { id: "u1", name: "Admin User", role: "admin", email: "admin@stadiumos.io" },
  { id: "u2", name: "Staff Operator", role: "staff", email: "staff@stadiumos.io" },
  { id: "u3", name: "Guest Viewer", role: "spectator", email: "guest@stadiumos.io" },
] as const;

export function createMockJwt(user: AuthUser): string {
  const payload: JwtPayload = {
    sub: user.id,
    name: user.name,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  };
  return btoa(JSON.stringify(payload));
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const decoded = JSON.parse(atob(token)) as JwtPayload;
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function storeToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getStoredToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

export function removeStoredToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function authenticateAs(role: UserRole): AuthUser {
  const user = MOCK_USERS.find((u) => u.role === role);
  if (!user) throw new Error(`No mock user for role: ${role}`);
  return user;
}

export function login(role: UserRole): AuthUser {
  const user = authenticateAs(role);
  const token = createMockJwt(user);
  storeToken(token);
  return user;
}

export function logout(): void {
  removeStoredToken();
}

export function getCurrentUser(): AuthUser | null {
  const token = getStoredToken();
  if (!token) return null;
  const payload = decodeJwt(token);
  if (!payload) return null;
  const user = MOCK_USERS.find((u) => u.id === payload.sub);
  return user ?? null;
}
