"use client";

import { memo } from "react";
import { DoorOpen, TrendingUp, TrendingDown, Users, Clock } from "lucide-react";
import { cn } from "@/utils";
import type { GateMetrics } from "@/types";

interface GateDensityProps {
  readonly gates: GateMetrics[];
  readonly totalFlow: number;
  readonly avgWait: number;
  readonly overloadedGates: GateMetrics[];
}

function GateBar({ gate }: { readonly gate: GateMetrics }): JSX.Element {
  const percentage = Math.round((gate.currentFlow / gate.maxCapacity) * 100);
  const isOverloaded = percentage > 80;

  return (
    <div className="bg-white/5 border border-white/8 rounded-xl px-4 py-3 hover:bg-white/8 transition-all duration-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <DoorOpen className="h-4 w-4 text-white/40" />
          <span className="text-sm font-medium">{gate.gateName}</span>
        </div>
        <span
          className={cn(
            "text-[10px] font-medium px-2 py-0.5 rounded-full",
            gate.status === "open" && "bg-stadium-emerald/10 text-stadium-emerald",
            gate.status === "restricted" && "bg-stadium-amber/10 text-stadium-amber",
            gate.status === "closed" && "bg-stadium-rose/10 text-stadium-rose"
          )}
        >
          {gate.status.toUpperCase()}
        </span>
      </div>

      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-2">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isOverloaded ? "bg-gradient-to-r from-stadium-amber to-stadium-rose" : "bg-gradient-to-r from-stadium-cyan to-stadium-blue"
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-white/40">
        <span>{gate.currentFlow.toLocaleString()} / {gate.maxCapacity.toLocaleString()} flow/hr</span>
        <span className="font-mono tabular-nums">{percentage}%</span>
      </div>

      <div className="flex items-center gap-4 mt-2 text-xs text-white/30">
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {gate.queueLength} in queue
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {gate.avgWaitTime}m avg wait
        </span>
      </div>
    </div>
  );
}

/**
 * GateDensity - Displays real-time crowd density metrics per gate.
 *
 * Performance: React.memo prevents re-renders when gate data hasn't changed.
 * The bar chart is pure CSS (width percentage), no canvas overhead.
 * O(n) render where n = gate count.
 */
export const GateDensity = memo(function GateDensity({ gates, totalFlow, avgWait, overloadedGates }: GateDensityProps): JSX.Element {
  return (
    <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <DoorOpen className="h-5 w-5 text-stadium-cyan" />
          <h3 className="text-lg font-semibold">Gate Crowd Density</h3>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/30">
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-stadium-emerald" />
            Total: {totalFlow.toLocaleString()} flow/hr
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Avg: {avgWait}m
          </span>
          {overloadedGates.length > 0 && (
            <span className="flex items-center gap-1 text-stadium-amber">
              <TrendingDown className="h-3 w-3" />
              {overloadedGates.length} overloaded
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {gates.map((gate) => (
          <GateBar key={gate.gateId} gate={gate} />
        ))}
      </div>
    </div>
  );
});
