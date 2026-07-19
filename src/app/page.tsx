"use client";

import { Users, Shield, MapPin, Activity, AlertTriangle, Clock } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { GlassCard } from "@/components/glass-card";
import { useDashboard } from "@/context/dashboard-context";

/**
 * DashboardPage - Main dashboard view for stadium operations.
 * Displays real-time metrics, live activity feed, and quick action controls.
 * Uses the DashboardContext to retrieve active stats.
 */
export default function DashboardPage(): JSX.Element {
  const { stats } = useDashboard();

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-gradient mb-1">
          Operations Dashboard
        </h1>
        <p className="text-sm text-white/40">
          Real-time overview of stadium operations and safety metrics
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Attendance"
          value={stats.totalAttendance.toLocaleString()}
          icon={<Users className="h-5 w-5" />}
          trend="+12.5% from last event"
          trendUp
        />
        <StatCard
          label="Active Alerts"
          value={stats.activeAlerts}
          icon={<AlertTriangle className="h-5 w-5" />}
          trend="2 critical"
          trendUp={false}
        />
        <StatCard
          label="Staff On Duty"
          value={stats.staffOnDuty}
          icon={<Shield className="h-5 w-5" />}
          trend="All shifts covered"
          trendUp
        />
        <StatCard
          label="Zones Monitored"
          value={stats.zonesMonitored}
          icon={<MapPin className="h-5 w-5" />}
        />
        <StatCard
          label="Occupancy Rate"
          value={`${stats.occupancyRate}%`}
          icon={<Activity className="h-5 w-5" />}
          trend="Within safe limits"
          trendUp
        />
        <StatCard
          label="Avg Response Time"
          value={`${stats.avgResponseTime}m`}
          icon={<Clock className="h-5 w-5" />}
          trend="-0.8m from average"
          trendUp
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard variant="strong" padding="lg">
          <h2 className="text-lg font-semibold mb-4">Live Activity Feed</h2>
          <div className="space-y-3">
            {[
              { time: "2m ago", message: "Zone A3 crowd density reached 82%", type: "warning" },
              { time: "5m ago", message: "Security team dispatched to Gate B", type: "critical" },
              { time: "12m ago", message: "VIP section capacity normal", type: "info" },
              { time: "18m ago", message: "Staff rotation completed for Block C", type: "info" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl bg-white/5 p-3">
                <div
                  className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${
                    item.type === "critical"
                      ? "bg-stadium-rose"
                      : item.type === "warning"
                      ? "bg-stadium-amber"
                      : "bg-stadium-emerald"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white/80">{item.message}</p>
                  <p className="text-xs text-white/30 mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard variant="strong" padding="lg">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Emergency Alert", icon: AlertTriangle, color: "from-stadium-rose to-red-600" },
              { label: "Deploy Staff", icon: Users, color: "from-stadium-blue to-stadium-cyan" },
              { label: "Zone Lockdown", icon: Shield, color: "from-stadium-amber to-orange-500" },
              { label: "Generate Report", icon: Activity, color: "from-stadium-purple to-stadium-blue" },
            ].map((action) => (
              <button
                key={action.label}
                aria-label={action.label}
                title={action.label}
                className="glass-card flex flex-col items-center gap-2 text-center hover:-translate-y-1 hover:bg-white/10 cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-stadium-cyan"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${action.color}`} aria-hidden="true">
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs font-medium text-white/60">{action.label}</span>
              </button>
            ))}
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
