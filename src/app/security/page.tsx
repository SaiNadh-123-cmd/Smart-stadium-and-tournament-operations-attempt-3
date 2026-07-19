"use client";

import { Shield } from "lucide-react";
import { AuthControls } from "@/components/auth-controls";
import { ProtectedRoute } from "@/components/protected-route";
import { IncidentReportForm } from "@/components/incident-report-form";
import { useAuth } from "@/context/auth-context";
import { GlassCard } from "@/components/glass-card";
import { getRolePermissions, type Permission } from "@/utils/rbac";

function PermissionMatrix(): JSX.Element {
  const roles = ["admin", "staff", "spectator"] as const;
  const resources = ["dashboard", "tournament", "logistics", "security", "staff", "settings"] as const;
  const actions: Permission["action"][] = ["read", "write", "delete", "admin"];

  return (
    <GlassCard variant="strong" padding="lg">
      <h2 className="text-lg font-semibold mb-4">RBAC Permission Matrix</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-xs" role="table" aria-label="Role-based access control permissions">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-2 px-3 text-white/40 font-medium" scope="col">Role</th>
              {resources.map((r) => (
                <th key={r} className="text-center py-2 px-3 text-white/40 font-medium capitalize" scope="col">{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role} className="border-b border-white/5">
                <td className="py-2 px-3 font-medium capitalize">{role}</td>
                {resources.map((resource) => (
                  <td key={resource} className="py-2 px-3 text-center">
                    <div className="flex flex-wrap gap-1 justify-center">
                      {actions.map((action) => {
                        const perms = getRolePermissions(role);
                        const has = perms.some((p) => p.resource === resource && p.action === action);
                        return (
                          <span
                            key={action}
                            className={`inline-block w-1.5 h-1.5 rounded-full ${has ? "bg-stadium-emerald" : "bg-white/10"}`}
                            title={`${resource}:${action} - ${has ? "granted" : "denied"}`}
                            aria-label={`${role} can ${action} ${resource}: ${has ? "yes" : "no"}`}
                          />
                        );
                      })}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center gap-4 mt-3 text-[10px] text-white/30">
          <span className="flex items-center gap-1"><span className="inline-block w-1.5 h-1.5 rounded-full bg-stadium-emerald" aria-hidden="true" /> Granted</span>
          <span className="flex items-center gap-1"><span className="inline-block w-1.5 h-1.5 rounded-full bg-white/10" aria-hidden="true" /> Denied</span>
        </div>
      </div>
    </GlassCard>
  );
}

export default function SecurityPage(): JSX.Element {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-gradient mb-1">
          Security & Access Control
        </h1>
        <p className="text-sm text-white/40">
          Role-based access control, incident reporting, and security monitoring
        </p>
      </section>

      <section>
        <AuthControls />
      </section>

      {isAuthenticated && (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ProtectedRoute resource="security" action="write">
              <IncidentReportForm />
            </ProtectedRoute>

            <GlassCard variant="strong" padding="lg">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-stadium-cyan" aria-hidden="true" />
                <h2 className="text-lg font-semibold">Your Access Profile</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/40">Role</span>
                  <span className="font-medium capitalize bg-white/5 rounded-full px-3 py-1">{user?.role}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/40">Name</span>
                  <span className="font-medium">{user?.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/40">Email</span>
                  <span className="font-medium text-white/70">{user?.email}</span>
                </div>
                <div className="pt-3 border-t border-white/5">
                  <p className="text-xs text-white/30 mb-2">Your permissions:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {getRolePermissions(user?.role ?? "spectator").map((perm) => (
                      <span
                        key={`${perm.resource}-${perm.action}`}
                        className="text-[10px] bg-white/5 border border-white/8 rounded-full px-2 py-0.5 font-mono"
                      >
                        {perm.resource}:{perm.action}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          </section>

          <section>
            <PermissionMatrix />
          </section>
        </>
      )}
    </div>
  );
}
