import { memo, type ReactNode } from "react";
import { cn } from "@/utils";

interface StatCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly icon: ReactNode;
  readonly trend?: string;
  readonly trendUp?: boolean;
  readonly className?: string;
}

/**
 * StatCard - Displays a single KPI metric in a glassmorphic card.
 *
 * Performance: Wrapped in React.memo to skip re-renders when props are stable.
 * Uses CSS-only animations (animate-fade-in) instead of JS-driven animation.
 * Complexity: O(1) render — no data iteration.
 */
export const StatCard = memo(function StatCard({
  label,
  value,
  icon,
  trend,
  trendUp,
  className,
}: StatCardProps): JSX.Element {
  return (
    <div className={cn("glass-card glow-border animate-fade-in", className)} role="status" aria-label={`${label}: ${value}`}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-white/50">
            {label}
          </p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          {trend && (
            <p
              className={cn(
                "text-xs font-medium",
                trendUp ? "text-stadium-emerald" : "text-stadium-rose"
              )}
              aria-label={trend}
            >
              {trendUp ? "↑" : "↓"} {trend}
            </p>
          )}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-stadium-blue-glow" aria-hidden="true">
          {icon}
        </div>
      </div>
    </div>
  );
});
