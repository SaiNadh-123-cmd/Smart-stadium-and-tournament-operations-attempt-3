"use client";

import { memo } from "react";
import { ArrowRight, Check, X, AlertTriangle, Clock } from "lucide-react";
import { cn, timeAgo } from "@/utils";
import type { QueueReroute } from "@/types";

interface QueueReroutingProps {
  readonly suggestions: QueueReroute[];
  readonly pendingCount: number;
  readonly onAccept: (rerouteId: string) => void;
  readonly onDismiss: (rerouteId: string) => void;
}

/**
 * QueueRerouting - Displays automated queue rerouting suggestions.
 *
 * Performance: Wrapped in React.memo to prevent re-renders when
 * parent state changes but suggestions/pendingCount remain stable.
 * O(n) render where n = suggestions count.
 */
export const QueueRerouting = memo(function QueueRerouting({ suggestions, pendingCount, onAccept, onDismiss }: QueueReroutingProps): JSX.Element {
  return (
    <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <ArrowRight className="h-5 w-5 text-stadium-amber" />
          <h3 className="text-lg font-semibold">Queue Rerouting</h3>
        </div>
        {pendingCount > 0 && (
          <span className="flex items-center gap-1.5 text-xs bg-stadium-amber/10 text-stadium-amber rounded-full px-3 py-1">
            <AlertTriangle className="h-3 w-3" />
            {pendingCount} pending
          </span>
        )}
      </div>

      {suggestions.length === 0 ? (
        <div className="text-center py-8 text-white/20 text-sm">
          No rerouting suggestions at this time
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative h-24 bg-white/5 rounded-xl border border-white/10 overflow-hidden mb-2 p-2">
            <div className="absolute top-2 left-2 text-[10px] text-stadium-cyan uppercase tracking-wider font-semibold">Live AI Predictive Model</div>
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="flow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
                </linearGradient>
              </defs>
              <path
                d="M 10 50 Q 50 10 90 50"
                fill="none"
                stroke="url(#flow)"
                strokeWidth="2"
                strokeDasharray="4 4"
                className="animate-[dash_2s_linear_infinite]"
              />
              <circle cx="10" cy="50" r="4" fill="#f43f5e" className="animate-pulse" />
              <circle cx="90" cy="50" r="4" fill="#10b981" />
              <text x="10" y="70" fontSize="6" fill="#f43f5e" textAnchor="middle" className="opacity-70">Overloaded</text>
              <text x="90" y="70" fontSize="6" fill="#10b981" textAnchor="middle" className="opacity-70">Available</text>
            </svg>
          </div>
          <div className="space-y-3">
          {suggestions.map((reroute) => (
            <div
              key={reroute.id}
              className={cn(
                "rounded-xl border p-4 transition-all duration-300",
                reroute.isAccepted
                  ? "bg-stadium-emerald/5 border-stadium-emerald/20 opacity-60"
                  : reroute.priority === "high"
                  ? "bg-stadium-rose/5 border-stadium-rose/20 hover:bg-stadium-rose/8"
                  : "bg-white/5 border-white/8 hover:bg-white/8"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={cn(
                        "text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full",
                        reroute.priority === "high" && "bg-stadium-rose/20 text-stadium-rose",
                        reroute.priority === "medium" && "bg-stadium-amber/20 text-stadium-amber",
                        reroute.priority === "low" && "bg-white/10 text-white/40"
                      )}
                    >
                      {reroute.priority}
                    </span>
                    <span className="text-xs text-white/20 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {timeAgo(reroute.timestamp)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm mb-1.5">
                    <span className="font-medium text-white/80">{reroute.fromGateName}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-white/30" />
                    <span className="font-medium text-stadium-cyan">{reroute.toGateName}</span>
                  </div>

                  <p className="text-xs text-white/40">{reroute.reason}</p>
                  <p className="text-xs text-stadium-emerald mt-1">Saves ~{reroute.estimatedSaving} min wait</p>
                </div>

                {!reroute.isAccepted && (
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => onAccept(reroute.id)}
                      className="rounded-lg bg-stadium-emerald/20 p-1.5 text-stadium-emerald hover:bg-stadium-emerald/30 transition-colors"
                      title="Accept reroute"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDismiss(reroute.id)}
                      className="rounded-lg bg-white/5 p-1.5 text-white/30 hover:bg-white/10 transition-colors"
                      title="Dismiss"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          </div>
        </div>
      )}
    </div>
  );
});
