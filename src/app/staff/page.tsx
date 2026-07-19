"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Users,
  Search,
  Phone,
  MapPin,
  Clock,
  Shield,
  HeartPulse,
  Settings,
  Star,
  Wrench,
  CircleDot,
  Coffee,
  XCircle,
} from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { StatCard } from "@/components/stat-card";
import { useDashboard } from "@/context/dashboard-context";
import { cn } from "@/utils";
import type { StaffAssignment, StaffRole, StaffStatus } from "@/types";

const ROLE_CONFIG: Record<StaffRole, { label: string; icon: typeof Shield; color: string }> = {
  security: { label: "Security", icon: Shield, color: "from-stadium-blue to-stadium-cyan" },
  medical: { label: "Medical", icon: HeartPulse, color: "from-stadium-rose to-pink-600" },
  operations: { label: "Operations", icon: Settings, color: "from-stadium-amber to-orange-500" },
  vip_host: { label: "VIP Host", icon: Star, color: "from-stadium-purple to-violet-600" },
  technical: { label: "Technical", icon: Wrench, color: "from-stadium-emerald to-green-600" },
};

const STATUS_CONFIG: Record<StaffStatus, { label: string; dot: string }> = {
  on_duty: { label: "On Duty", dot: "bg-stadium-emerald" },
  break: { label: "On Break", dot: "bg-stadium-amber" },
  off_duty: { label: "Off Duty", dot: "bg-white/20" },
  deployed: { label: "Deployed", dot: "bg-stadium-rose" },
  unavailable: { label: "Unavailable", dot: "bg-white/10" },
};

function StaffCard({ staff }: { readonly staff: StaffAssignment }): JSX.Element {
  const role = ROLE_CONFIG[staff.role];
  const status = STATUS_CONFIG[staff.status];

  return (
    <GlassCard variant="default" padding="md">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${role.color}`}>
            <role.icon className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white/90">{staff.name}</h3>
            <p className="text-xs text-white/40">{staff.staffId} - {role.label}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5" aria-label={`Status: ${status.label}`}>
          <span className={cn("h-2 w-2 rounded-full", status.dot)} aria-hidden="true" />
          <span className="text-xs text-white/50">{status.label}</span>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center gap-2 text-white/50">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{staff.zoneName}</span>
        </div>
        <div className="flex items-center gap-2 text-white/50">
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-mono">{staff.contactNumber}</span>
        </div>
        <div className="flex items-center gap-2 text-white/50">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{staff.shiftStart.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - {staff.shiftEnd.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
        {staff.currentTask && (
          <div className="mt-2 rounded-lg bg-white/5 p-2">
            <p className="text-xs text-white/60">
              <span className="text-white/30">Current task: </span>
              {staff.currentTask}
            </p>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

export default function StaffPage(): JSX.Element {
  const { staff } = useDashboard();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<StaffRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StaffStatus | "all">("all");

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleRoleFilter = useCallback((role: StaffRole | "all") => {
    setRoleFilter(role);
  }, []);

  const handleStatusFilter = useCallback((status: StaffStatus | "all") => {
    setStatusFilter(status);
  }, []);

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const matchesSearch =
        searchQuery === "" ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.staffId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.zoneName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === "all" || s.role === roleFilter;
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [staff, searchQuery, roleFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = staff.length;
    const onDuty = staff.filter((s) => s.status === "on_duty").length;
    const deployed = staff.filter((s) => s.status === "deployed").length;
    const onBreak = staff.filter((s) => s.status === "break").length;
    return { total, onDuty, deployed, onBreak };
  }, [staff]);

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-gradient mb-1">
          Staff Management
        </h1>
        <p className="text-sm text-white/40">
          Monitor and manage on-duty personnel across all zones
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Staff"
          value={stats.total}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="On Duty"
          value={stats.onDuty}
          icon={<CircleDot className="h-5 w-5" />}
          trend="Active"
          trendUp
        />
        <StatCard
          label="Deployed"
          value={stats.deployed}
          icon={<Shield className="h-5 w-5" />}
          trend="Responding"
          trendUp={false}
        />
        <StatCard
          label="On Break"
          value={stats.onBreak}
          icon={<Coffee className="h-5 w-5" />}
        />
      </section>

      <GlassCard variant="strong" padding="lg">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by name, ID, or zone..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white/80 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 focus:border-transparent"
              aria-label="Search staff by name, ID, or zone"
            />
          </div>
          <div className="flex gap-2 flex-wrap" role="group" aria-label="Filter by role">
            <button
              onClick={() => handleRoleFilter("all")}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
                roleFilter === "all" ? "bg-white/15 text-white" : "bg-white/5 text-white/40 hover:text-white/60"
              )}
              aria-pressed={roleFilter === "all"}
            >
              All Roles
            </button>
            {(Object.keys(ROLE_CONFIG) as StaffRole[]).map((role) => (
              <button
                key={role}
                onClick={() => handleRoleFilter(role)}
                className={cn(
                  "rounded-xl px-3 py-2 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
                  roleFilter === role ? "bg-white/15 text-white" : "bg-white/5 text-white/40 hover:text-white/60"
                )}
                aria-pressed={roleFilter === role}
              >
                {ROLE_CONFIG[role].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-6" role="group" aria-label="Filter by status">
          <button
            onClick={() => handleStatusFilter("all")}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
              statusFilter === "all" ? "bg-white/15 text-white" : "bg-white/5 text-white/40 hover:text-white/60"
            )}
            aria-pressed={statusFilter === "all"}
          >
            All Status
          </button>
          {(Object.keys(STATUS_CONFIG) as StaffStatus[]).map((status) => (
            <button
              key={status}
              onClick={() => handleStatusFilter(status)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
                statusFilter === status ? "bg-white/15 text-white" : "bg-white/5 text-white/40 hover:text-white/60"
              )}
              aria-pressed={statusFilter === status}
            >
              {STATUS_CONFIG[status].label}
            </button>
          ))}
        </div>

        {filteredStaff.length === 0 ? (
          <div className="text-center py-12">
            <XCircle className="h-10 w-10 text-white/20 mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-white/40">No staff members match your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredStaff.map((s) => (
              <StaffCard key={s.id} staff={s} />
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
