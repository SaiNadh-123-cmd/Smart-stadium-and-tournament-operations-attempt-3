"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import type { AuthUser, UserRole } from "@/utils/auth";
import { login as authLogin, logout as authLogout, getCurrentUser } from "@/utils/auth";
import { hasPermission, type Permission } from "@/utils/rbac";

interface AuthContextValue {
  readonly user: AuthUser | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
  readonly loginAs: (role: UserRole) => void;
  readonly logout: () => void;
  readonly hasPermission: (resource: string, action: Permission["action"]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getCurrentUser();
    if (stored) {
      setUser(stored);
    }
    setIsLoading(false);
  }, []);

  const loginAs = useCallback((role: UserRole): void => {
    const loggedUser = authLogin(role);
    setUser(loggedUser);
  }, []);

  const logout = useCallback((): void => {
    authLogout();
    setUser(null);
  }, []);

  const checkPermission = useCallback(
    (resource: string, action: Permission["action"]): boolean => {
      if (!user) return false;
      return hasPermission(user.role, resource, action);
    },
    [user]
  );

  const value: AuthContextValue = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    loginAs,
    logout,
    hasPermission: checkPermission,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
