export interface Permission {
  readonly resource: string;
  readonly action: "read" | "write" | "delete" | "admin";
}

const ROLE_PERMISSIONS: Readonly<Record<UserRole, readonly Permission[]>> = {
  admin: [
    { resource: "dashboard", action: "read" },
    { resource: "tournament", action: "read" },
    { resource: "tournament", action: "write" },
    { resource: "tournament", action: "admin" },
    { resource: "logistics", action: "read" },
    { resource: "logistics", action: "write" },
    { resource: "logistics", action: "admin" },
    { resource: "security", action: "read" },
    { resource: "security", action: "write" },
    { resource: "security", action: "admin" },
    { resource: "staff", action: "read" },
    { resource: "staff", action: "write" },
    { resource: "staff", action: "admin" },
    { resource: "settings", action: "read" },
    { resource: "settings", action: "write" },
  ],
  staff: [
    { resource: "dashboard", action: "read" },
    { resource: "tournament", action: "read" },
    { resource: "tournament", action: "write" },
    { resource: "logistics", action: "read" },
    { resource: "logistics", action: "write" },
    { resource: "security", action: "read" },
    { resource: "security", action: "write" },
    { resource: "staff", action: "read" },
    { resource: "staff", action: "write" },
  ],
  spectator: [
    { resource: "dashboard", action: "read" },
    { resource: "tournament", action: "read" },
    { resource: "logistics", action: "read" },
  ],
} as const;

import type { UserRole } from "./auth";

export function hasPermission(role: UserRole, resource: string, action: Permission["action"]): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions.some((p) => p.resource === resource && p.action === action);
}

export function hasAnyPermission(role: UserRole, resource: string): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions.some((p) => p.resource === resource);
}

export function getRolePermissions(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}
