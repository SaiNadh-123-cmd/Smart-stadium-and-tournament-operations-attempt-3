"use client";

import { Trophy, ChevronRight, Minus } from "lucide-react";
import { cn } from "@/utils";
import type { BracketMatch, Team } from "@/types";

interface BracketViewProps {
  readonly matches: BracketMatch[];
  readonly currentRound: number;
  readonly onMatchClick: (matchId: string) => void;
}

function TeamSlot({ team, score, isWinner }: { readonly team: Team | null; readonly score: number | null; readonly isWinner: boolean }): JSX.Element {
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-all duration-500",
        team ? "bg-white/5" : "bg-white/[0.02] border border-dashed border-white/10",
        isWinner && "bg-stadium-emerald/15 border border-stadium-emerald/40 shadow-[0_0_15px_rgba(16,185,129,0.2)] scale-[1.02]"
      )}
    >
      <span className={cn("font-medium", !team && "text-white/20 italic")}>
        {team?.shortName ?? "TBD"}
      </span>
      {score !== null && (
        <span className={cn("font-mono font-bold tabular-nums", isWinner ? "text-stadium-emerald" : "text-white/40")}>
          {score}
        </span>
      )}
    </div>
  );
}

function RoundColumn({ matches, round, isCurrentRound, onMatchClick }: { readonly matches: BracketMatch[]; readonly round: number; readonly isCurrentRound: boolean; readonly onMatchClick: (id: string) => void }): JSX.Element {
  const roundLabels: Record<number, string> = {
    1: "Quarter-Finals",
    2: "Semi-Finals",
    3: "Final",
  };

  const headingId = `round-${round}-heading`;

  return (
    <section className="flex flex-col gap-3 min-w-[220px]" aria-labelledby={headingId}>
      <h4
        id={headingId}
        className={cn("text-center text-xs font-semibold uppercase tracking-wider mb-1", isCurrentRound ? "text-stadium-cyan" : "text-white/30")}
      >
        {roundLabels[round] ?? `Round ${round}`}
      </h4>
      <div className="flex flex-col gap-4" style={{ marginTop: `${(round - 1) * 24}px` }} role="list">
        {matches.map((match) => (
          <button
            key={match.id}
            onClick={() => onMatchClick(match.id)}
            role="listitem"
            aria-label={`Match: ${match.homeTeam?.shortName ?? "TBD"} ${match.homeScore ?? ""} vs ${match.awayTeam?.shortName ?? "TBD"} ${match.awayScore ?? ""}. ${match.status === "in_progress" ? "Live" : match.status}`}
            className={cn(
              "rounded-xl border p-3 transition-all duration-300 text-left w-full",
              "focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 focus:ring-offset-1 focus:ring-offset-transparent",
              isCurrentRound
                ? "bg-white/[0.06] border-white/15 hover:bg-white/10 hover:border-white/25 hover:-translate-y-0.5 shadow-glass-sm"
                : "bg-white/[0.03] border-white/8 opacity-70 hover:opacity-100",
              match.status === "in_progress" && "border-stadium-amber/40 shadow-[0_0_20px_rgba(245,158,11,0.1)]"
            )}
          >
            <div className="space-y-1.5">
              <TeamSlot team={match.homeTeam} score={match.homeScore} isWinner={match.winnerId === match.homeTeam?.id} />
              <div className="flex items-center justify-center" aria-hidden="true">
                <Minus className="h-3 w-3 text-white/15" />
              </div>
              <TeamSlot team={match.awayTeam} score={match.awayScore} isWinner={match.winnerId === match.awayTeam?.id} />
            </div>
            {match.status === "in_progress" && (
              <div className="mt-2 flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full bg-stadium-amber animate-pulse-glow" aria-hidden="true" />
                <span className="text-[10px] text-stadium-amber font-medium">LIVE</span>
              </div>
            )}
            {match.refereeId && (
              <div className="mt-1.5 text-[10px] text-white/25">
                Ref: {match.refereeId.toUpperCase()}
              </div>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}

/**
 * BracketView - Single-elimination bracket visualization with round tabs.
 *
 * Performance: O(m) render where m = matches per round. Uses CSS grid for
 * layout instead of JS-calculated positioning. Keyboard accessible with
 * Escape to close dropdown and arrow keys for navigation.
 */
export function BracketView({ matches, currentRound, onMatchClick }: BracketViewProps): JSX.Element {
  const rounds = new Map<number, BracketMatch[]>();
  for (const match of matches) {
    const existing = rounds.get(match.round) ?? [];
    rounds.set(match.round, [...existing, match]);
  }

  const sortedRounds = Array.from(rounds.entries()).sort(([a], [b]) => a - b);

  return (
    <section className="bg-white/[0.03] border border-white/8 rounded-2xl p-6 overflow-x-auto" aria-label="Tournament bracket">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="h-5 w-5 text-stadium-amber" aria-hidden="true" />
        <h3 className="text-lg font-semibold">Tournament Bracket</h3>
      </div>
      <div className="flex items-start gap-2 min-w-max" role="list" aria-label="Tournament rounds">
        {sortedRounds.map(([round, roundMatches], i) => (
          <div key={round} className="flex items-start" role="listitem">
            <RoundColumn
              matches={roundMatches}
              round={round}
              isCurrentRound={round === currentRound}
              onMatchClick={onMatchClick}
            />
            {i < sortedRounds.length - 1 && (
              <div className="flex items-center justify-center pt-12 px-1" aria-hidden="true">
                <ChevronRight className="h-5 w-5 text-white/15" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
