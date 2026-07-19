"use client";

import { useState } from "react";
import { Trophy, Users, CalendarDays, ArrowRightLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useTournament } from "@/hooks";
import { GlassCard } from "@/components/glass-card";
import { StatCard } from "@/components/stat-card";

const BracketView = dynamic(() => import("@/components/tournament").then((mod) => mod.BracketView), { ssr: false });
const SchedulePanel = dynamic(() => import("@/components/tournament").then((mod) => mod.SchedulePanel), { ssr: false });
const RefereeAllocation = dynamic(() => import("@/components/tournament").then((mod) => mod.RefereeAllocation), { ssr: false });

type TabKey = "bracket" | "schedule" | "referees";

const TABS: readonly { readonly key: TabKey; readonly label: string; readonly icon: typeof Trophy }[] = [
  { key: "bracket", label: "Bracket", icon: Trophy },
  { key: "schedule", label: "Schedule", icon: CalendarDays },
  { key: "referees", label: "Referees", icon: Users },
] as const;

export default function TournamentPage(): JSX.Element {
  const {
    tournament,
    bracketMatches,
    matchesByRound,
    selectedRound,
    setSelectedRound,
    advanceWinner,
    assignReferee,
    unassignReferee,
    rescheduleMatch,
    schedule,
    referees,
    availableReferees,
  } = useTournament();

  const [activeTab, setActiveTab] = useState<TabKey>("bracket");
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  const handleMatchClick = (matchId: string): void => {
    setSelectedMatchId(matchId);
    setActiveTab("referees");
  };

  const roundOptions = Array.from(matchesByRound.keys()).sort((a, b) => a - b);

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-gradient mb-1">
          Tournament Operations
        </h1>
        <p className="text-sm text-white/40">
          {tournament.name} &middot; Round {tournament.currentRound} of {tournament.totalRounds}
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Tournament" value={tournament.name} icon={<Trophy className="h-5 w-5" />} />
        <StatCard label="Teams" value={tournament.totalTeams} icon={<Users className="h-5 w-5" />} />
        <StatCard label="Current Round" value={`${tournament.currentRound} / ${tournament.totalRounds}`} icon={<ArrowRightLeft className="h-5 w-5" />} />
        <StatCard label="Matches" value={bracketMatches.length} icon={<CalendarDays className="h-5 w-5" />} trend={`${availableReferees.length} refs available`} trendUp />
      </section>

      {/* Round Selector */}
      <div className="flex items-center gap-2">
        {roundOptions.map((round) => (
          <button
            key={round}
            onClick={() => setSelectedRound(round)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              selectedRound === round
                ? "bg-white/10 border border-white/20 text-white shadow-glow-sm"
                : "bg-white/5 border border-white/8 text-white/40 hover:text-white/70 hover:bg-white/8"
            }`}
          >
            Round {round}
          </button>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.key
                ? "bg-white/10 text-white shadow-glass-sm"
                : "text-white/40 hover:text-white/70"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "bracket" && (
        <BracketView
          matches={bracketMatches}
          currentRound={selectedRound}
          onMatchClick={handleMatchClick}
        />
      )}

      {activeTab === "schedule" && (
        <SchedulePanel schedule={schedule} onReschedule={(matchId) => { rescheduleMatch(matchId, ""); }} />
      )}

      {activeTab === "referees" && (
        <div className="space-y-4">
          {selectedMatchId && (
            <GlassCard variant="subtle" padding="md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/30 mb-1">Selected Match</p>
                  <p className="text-sm font-medium">
                    {bracketMatches.find((m) => m.id === selectedMatchId)?.homeTeam?.name ?? "TBD"} vs{" "}
                    {bracketMatches.find((m) => m.id === selectedMatchId)?.awayTeam?.name ?? "TBD"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    advanceWinner(selectedMatchId, "t1");
                    setSelectedMatchId(null);
                  }}
                  className="text-xs text-white/30 hover:text-white/60 transition-colors"
                >
                  Clear selection
                </button>
              </div>
            </GlassCard>
          )}
          <RefereeAllocation
            referees={referees}
            availableReferees={availableReferees}
            onAssign={assignReferee}
            onUnassign={unassignReferee}
            pendingMatchId={selectedMatchId}
          />
        </div>
      )}
    </div>
  );
}
