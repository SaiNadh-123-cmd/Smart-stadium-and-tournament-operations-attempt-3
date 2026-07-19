"use client";

import { UserCheck, UserX, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/utils";
import type { Referee, AllocationResult } from "@/types";
import { useState } from "react";

interface RefereeAllocationProps {
  readonly referees: Referee[];
  readonly availableReferees: Referee[];
  readonly onAssign: (matchId: string, refereeId: string) => AllocationResult;
  readonly onUnassign: (matchId: string) => AllocationResult;
  readonly pendingMatchId: string | null;
}

export function RefereeAllocation({
  referees,
  availableReferees,
  onAssign,
  onUnassign,
  pendingMatchId,
}: RefereeAllocationProps): JSX.Element {
  const [feedback, setFeedback] = useState<AllocationResult | null>(null);

  const handleAssign = (refereeId: string): void => {
    if (!pendingMatchId) return;
    const result = onAssign(pendingMatchId, refereeId);
    setFeedback(result);
    if (result.success) {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleUnassign = (matchId: string): void => {
    const result = onUnassign(matchId);
    setFeedback(result);
    if (result.success) {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-stadium-purple" />
          <h3 className="text-lg font-semibold">Referee Allocation</h3>
        </div>
        <span className="text-xs text-white/30 bg-white/5 rounded-full px-3 py-1">
          {availableReferees.length} available
        </span>
      </div>

      {feedback && (
        <div
          className={cn(
            "mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm animate-slide-up",
            feedback.success
              ? "bg-stadium-emerald/10 border border-stadium-emerald/30 text-stadium-emerald"
              : "bg-stadium-rose/10 border border-stadium-rose/30 text-stadium-rose"
          )}
        >
          {feedback.success ? <CheckCircle className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          {feedback.message}
        </div>
      )}

      <div className="space-y-2">
        {referees.map((referee) => (
          <div
            key={referee.id}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200",
              referee.status === "assigned"
                ? "bg-stadium-purple/5 border border-stadium-purple/20"
                : referee.status === "available"
                ? "bg-white/5 border border-white/8 hover:bg-white/8"
                : "bg-white/[0.02] border border-white/5 opacity-50"
            )}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{referee.name}</p>
                <span className="text-[10px] text-white/30 bg-white/5 rounded-full px-2 py-0.5">
                  {referee.certification}
                </span>
              </div>
              <p className="text-xs text-white/30 mt-0.5">
                {referee.experience}yr exp &middot; {referee.contactNumber}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={cn(
                  "text-[10px] font-medium px-2 py-1 rounded-full",
                  referee.status === "available" && "bg-stadium-emerald/10 text-stadium-emerald",
                  referee.status === "assigned" && "bg-stadium-purple/10 text-stadium-purple",
                  referee.status === "on_break" && "bg-stadium-amber/10 text-stadium-amber",
                  referee.status === "unavailable" && "bg-white/5 text-white/30"
                )}
              >
                {referee.status.replace("_", " ")}
              </span>
              {referee.status === "available" && pendingMatchId && (
                <button
                  onClick={() => handleAssign(referee.id)}
                  className="rounded-lg bg-stadium-blue/20 p-1.5 text-stadium-blue hover:bg-stadium-blue/30 transition-colors"
                  title="Assign to match"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                </button>
              )}
              {referee.status === "assigned" && referee.assignedMatchId && (
                <button
                  onClick={() => handleUnassign(referee.assignedMatchId!)}
                  className="rounded-lg bg-stadium-rose/20 p-1.5 text-stadium-rose hover:bg-stadium-rose/30 transition-colors"
                  title="Unassign from match"
                >
                  <UserX className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
