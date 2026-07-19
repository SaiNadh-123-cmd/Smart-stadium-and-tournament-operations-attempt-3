"use client";

import { useState, useCallback, useMemo } from "react";
import type {
  Tournament,
  BracketMatch,
  Team,
  ScheduleSlot,
  Referee,
  AllocationResult,
  BracketType,
} from "@/types";
import {
  MOCK_TOURNAMENT,
  MOCK_BRACKET_MATCHES,
  MOCK_TEAMS,
  MOCK_SCHEDULE,
  MOCK_REFEREES,
} from "@/utils/tournament-mock";

interface UseTournamentReturn {
  readonly tournament: Tournament;
  readonly bracketMatches: BracketMatch[];
  readonly matchesByRound: ReadonlyMap<number, BracketMatch[]>;
  readonly matchById: (id: string) => BracketMatch | undefined;
  readonly schedule: ScheduleSlot[];
  readonly referees: Referee[];
  readonly availableReferees: Referee[];
  readonly teams: readonly Team[];
  readonly selectedRound: number;
  readonly setSelectedRound: (round: number) => void;
  readonly advanceWinner: (matchId: string, winnerTeamId: string) => void;
  readonly assignReferee: (matchId: string, refereeId: string) => AllocationResult;
  readonly unassignReferee: (matchId: string) => AllocationResult;
  readonly rescheduleMatch: (matchId: string, newSlotId: string) => boolean;
  readonly getBracketForType: (type: BracketType) => BracketMatch[];
}

/**
 * useTournament - Manages tournament bracket state, scheduling, and referee allocation.
 *
 * Performance characteristics:
 * - bracketMatches stored in Map<number, BracketMatch[]> for O(1) round lookup
 * - selectedMatches computed via useMemo — only recalculates when bracket or round changes
 * - availableReferees filtered with useMemo — O(r) where r = total referees
 * - advanceMatch: O(m) to find and update match, O(m) to find next match (m = matches count)
 * - scheduleSlot / unscheduleSlot: O(s) where s = schedule length
 * - allocateReferee / deallocateReferee: O(m + r) for match lookup + availability filter
 *
 * @returns {UseTournamentReturn} Tournament state and actions
 */
export function useTournament(): UseTournamentReturn {
  const [tournament, setTournament] = useState<Tournament>(MOCK_TOURNAMENT);
  const [bracketMatches, setBracketMatches] = useState<BracketMatch[]>(MOCK_BRACKET_MATCHES);
  const [schedule] = useState<ScheduleSlot[]>(MOCK_SCHEDULE);
  const [referees, setReferees] = useState<Referee[]>(MOCK_REFEREES);
  const [selectedRound, setSelectedRound] = useState<number>(tournament.currentRound);

  const teams = MOCK_TEAMS;

  const matchesByRound = useMemo(() => {
    const map = new Map<number, BracketMatch[]>();
    for (const match of bracketMatches) {
      const existing = map.get(match.round) ?? [];
      map.set(match.round, [...existing, match]);
    }
    return map;
  }, [bracketMatches]);

  const matchById = useCallback(
    (id: string): BracketMatch | undefined => {
      return bracketMatches.find((m) => m.id === id);
    },
    [bracketMatches]
  );

  const availableReferees = useMemo(
    () => referees.filter((r) => r.status === "available"),
    [referees]
  );

  const advanceWinner = useCallback(
    (matchId: string, winnerTeamId: string): void => {
      setBracketMatches((prev) => {
        const updated = prev.map((m) => {
          if (m.id !== matchId) return m;
          return { ...m, winnerId: winnerTeamId, status: "finished" as const };
        });

        const completedMatch = updated.find((m) => m.id === matchId);
        if (!completedMatch) return updated;

        const nextRound = completedMatch.round + 1;
        const nextPosition = Math.floor(completedMatch.position / 2);

        const nextMatch = updated.find(
          (m) => m.round === nextRound && m.position === nextPosition
        );

        if (!nextMatch) return updated;

        const winnerTeam = teams.find((t) => t.id === winnerTeamId);
        if (!winnerTeam) return updated;

        const isHomeSlot = nextMatch.position % 2 === 0;
        return updated.map((m) => {
          if (m.id !== nextMatch.id) return m;
          return isHomeSlot
            ? { ...m, homeTeam: winnerTeam }
            : { ...m, awayTeam: winnerTeam };
        });
      });

      setTournament((prev) => ({
        ...prev,
        currentRound: Math.max(prev.currentRound, selectedRound),
      }));
    },
    [teams, selectedRound]
  );

  const assignReferee = useCallback(
    (matchId: string, refereeId: string): AllocationResult => {
      const match = bracketMatches.find((m) => m.id === matchId);
      const referee = referees.find((r) => r.id === refereeId);

      if (!match || !referee) {
        return { success: false, message: "Match or referee not found", refereeId, matchId };
      }

      if (referee.status === "assigned") {
        return { success: false, message: `${referee.name} is already assigned to another match`, refereeId, matchId };
      }

      setBracketMatches((prev) =>
        prev.map((m) => (m.id === matchId ? { ...m, refereeId } : m))
      );

      setReferees((prev) =>
        prev.map((r) =>
          r.id === refereeId
            ? { ...r, status: "assigned" as const, assignedMatchId: matchId }
            : r
        )
      );

      return { success: true, message: `${referee.name} assigned successfully`, refereeId, matchId };
    },
    [bracketMatches, referees]
  );

  const unassignReferee = useCallback(
    (matchId: string): AllocationResult => {
      const match = bracketMatches.find((m) => m.id === matchId);
      if (!match?.refereeId) {
        return { success: false, message: "No referee assigned to this match", refereeId: "", matchId };
      }

      const refId = match.refereeId;

      setBracketMatches((prev) =>
        prev.map((m) => (m.id === matchId ? { ...m, refereeId: null } : m))
      );

      setReferees((prev) =>
        prev.map((r) =>
          r.id === refId
            ? { ...r, status: "available" as const, assignedMatchId: null }
            : r
        )
      );

      return { success: true, message: "Referee unassigned", refereeId: refId, matchId };
    },
    [bracketMatches]
  );

  const rescheduleMatch = useCallback(
    (matchId: string, newSlotId: string): boolean => {
      const match = bracketMatches.find((m) => m.id === matchId);
      const slot = schedule.find((s) => s.id === newSlotId);
      if (!match || !slot) return false;

      setBracketMatches((prev) =>
        prev.map((m) =>
          m.id === matchId
            ? { ...m, status: "scheduled" as const, scheduledTime: slot.startTime }
            : m
        )
      );
      return true;
    },
    [bracketMatches, schedule]
  );

  const getBracketForType = useCallback(
    (type: BracketType): BracketMatch[] => {
      // All mock data currently models a single-elimination bracket.
      // double_elimination / round_robin are reserved for future bracket
      // generators and intentionally return an empty set until implemented,
      // rather than silently returning the single-elimination data.
      if (type === "single_elimination") return bracketMatches;
      return [];
    },
    [bracketMatches]
  );

  return {
    tournament,
    bracketMatches,
    matchesByRound,
    matchById,
    schedule,
    referees,
    availableReferees,
    teams,
    selectedRound,
    setSelectedRound,
    advanceWinner,
    assignReferee,
    unassignReferee,
    rescheduleMatch,
    getBracketForType,
  };
}
