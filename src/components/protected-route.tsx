"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/context/auth-context";
import { hasPermission, type Permission } from "@/utils/rbac";
import { ShieldAlert } from "lucide-react";

interface ProtectedRouteProps {
  readonly children: ReactNode;
  readonly resource: string;
  readonly action?: Permission["action"];
  readonly fallback?: ReactNode;
}

export function ProtectedRoute({
  children,
  resource,
  action = "read",
  fallback,
}: ProtectedRouteProps): JSX.Element {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <ShieldAlert className="h-12 w-12 text-white/20 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
        <p className="text-sm text-white/40 max-w-sm">
          Please log in to access this section.
        </p>
      </div>
    );
  }

  if (!hasPermission(user.role, resource, action)) {
    if (fallback) return <>{fallback}</>;

    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <ShieldAlert className="h-12 w-12 text-stadium-rose/40 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
        <p className="text-sm text-white/40 max-w-sm">
          Your role (<span className="capitalize font-medium text-white/60">{user.role}</span>)
          does not have permission to access this resource.
        </p>
        <p className="text-xs text-white/20 mt-2">
          Required: {resource}:{action}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
