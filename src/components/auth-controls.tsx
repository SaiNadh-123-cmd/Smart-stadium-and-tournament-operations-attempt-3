"use client";

import { useAuth } from "@/context/auth-context";
import type { UserRole } from "@/utils/auth";
import { LogIn, LogOut, Shield, User, Eye } from "lucide-react";
import { cn } from "@/utils";

const ROLE_OPTIONS: readonly { role: UserRole; label: string; icon: typeof Shield; description: string }[] = [
  { role: "admin", label: "Admin", icon: Shield, description: "Full access to all modules" },
  { role: "staff", label: "Staff", icon: User, description: "Read/write, no admin" },
  { role: "spectator", label: "Spectator", icon: Eye, description: "Read-only dashboard" },
] as const;

export function AuthControls(): JSX.Element {
  const { user, isAuthenticated, loginAs, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <LogIn className="h-5 w-5 text-stadium-cyan" />
          <h3 className="text-lg font-semibold">Login</h3>
        </div>
        <p className="text-sm text-white/40 mb-4">
          Select a role to access the dashboard with specific permissions.
        </p>
        <div className="space-y-2">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.role}
              onClick={() => loginAs(opt.role)}
              className={cn(
                "w-full flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200",
                "bg-white/5 border border-white/8 hover:bg-white/10 hover:border-white/15 focus:outline-none focus:ring-2 focus:ring-stadium-blue/50"
              )}
            >
              <opt.icon className="h-5 w-5 text-white/40 shrink-0" />
              <div>
                <p className="text-sm font-medium">{opt.label}</p>
                <p className="text-xs text-white/30">{opt.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-stadium-blue/20 to-stadium-cyan/20">
          {user?.role === "admin" && <Shield className="h-4 w-4 text-stadium-cyan" />}
          {user?.role === "staff" && <User className="h-4 w-4 text-stadium-amber" />}
          {user?.role === "spectator" && <Eye className="h-4 w-4 text-stadium-purple" />}
        </div>
        <div>
          <p className="text-sm font-medium">{user?.name}</p>
          <p className="text-xs text-white/30 capitalize">{user?.role}</p>
        </div>
      </div>
      <button
        onClick={logout}
        className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/8 px-3 py-2 text-xs text-white/40 hover:text-white/70 hover:bg-white/8 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-stadium-rose/50"
      >
        <LogOut className="h-3.5 w-3.5" />
        Logout
      </button>
    </div>
  );
}
