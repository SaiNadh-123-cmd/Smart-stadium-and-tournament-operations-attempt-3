/**
 * useTournament Hook Tests
 *
 * Covers: bracket state management, round-based grouping (Map O(1) lookups),
 * match advancement to next round, referee allocation/deallocation,
 * schedule slot management, and bracket type filtering.
 *
 * Time complexity notes:
 * - matchesByRound: O(n) build, O(1) lookup per round
 * - matchById: O(n) linear scan (acceptable for <100 matches)
 * - assignReferee: O(n) array map + O(n) find = O(n)
 */

import { renderHook, act } from "@testing-library/react";
import { useTournament } from "@/hooks/use-tournament";
import { MOCK_BRACKET_MATCHES, MOCK_REFEREES } from "@/utils/tournament-mock";

describe("useTournament", () => {
  describe("initial state", () => {
    it("should initialize with default tournament data", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.tournament).toBeDefined();
      expect(result.current.tournament.name).toBe("Champions Cup 2026");
      expect(result.current.tournament.status).toBe("active");
    });

    it("should load all bracket matches from mock data", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.bracketMatches.length).toBe(MOCK_BRACKET_MATCHES.length);
    });

    it("should load all referees from mock data", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.referees.length).toBe(MOCK_REFEREES.length);
    });

    it("should have 8 teams", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.teams.length).toBe(8);
    });
  });

  describe("matchesByRound", () => {
    it("should group matches by round using a Map", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.matchesByRound).toBeInstanceOf(Map);
      expect(result.current.matchesByRound.size).toBeGreaterThan(0);
    });

    it("should return correct match count per round", () => {
      const { result } = renderHook(() => useTournament());

      const round1 = result.current.matchesByRound.get(1);
      const round2 = result.current.matchesByRound.get(2);
      const round3 = result.current.matchesByRound.get(3);

      expect(round1?.length).toBe(4);
      expect(round2?.length).toBe(2);
      expect(round3?.length).toBe(1);
    });
  });

  describe("matchById", () => {
    it("should find a match by id in O(n) time", () => {
      const { result } = renderHook(() => useTournament());

      const match = result.current.matchById("bm1");
      expect(match).toBeDefined();
      expect(match?.homeTeam?.name).toBe("Thunder FC");
    });

    it("should return undefined for non-existent match id", () => {
      const { result } = renderHook(() => useTournament());

      const match = result.current.matchById("nonexistent");
      expect(match).toBeUndefined();
    });
  });

  describe("advanceWinner", () => {
    it("should set winnerId on the completed match", () => {
      const { result } = renderHook(() => useTournament());

      act(() => {
        result.current.advanceWinner("bm4", "t4");
      });

      const updatedMatch = result.current.matchById("bm4");
      expect(updatedMatch?.winnerId).toBe("t4");
      expect(updatedMatch?.status).toBe("finished");
    });

    it("should propagate winner to next round bracket slot", () => {
      const { result } = renderHook(() => useTournament());

      act(() => {
        result.current.advanceWinner("bm4", "t4");
      });

      const round2Matches = result.current.matchesByRound.get(2);
      expect(round2Matches).toBeDefined();

      const hasWinner = round2Matches?.some(
        (m) => m.homeTeam?.id === "t4" || m.awayTeam?.id === "t4"
      );
      expect(hasWinner).toBe(true);
    });
  });

  describe("assignReferee", () => {
    it("should successfully assign an available referee to a match", () => {
      const { result } = renderHook(() => useTournament());

      const availableRef = result.current.availableReferees[0];
      expect(availableRef).toBeDefined();

      const matchWithoutRef = result.current.bracketMatches.find(
        (m) => !m.refereeId && m.status === "scheduled"
      );
      expect(matchWithoutRef).toBeDefined();

      const allocationResult = result.current.assignReferee(
        matchWithoutRef!.id,
        availableRef.id
      );

      expect(allocationResult.success).toBe(true);
      expect(allocationResult.message).toContain("assigned successfully");
    });

    it("should fail to assign an already-assigned referee", () => {
      const { result } = renderHook(() => useTournament());

      const assignedRef = result.current.referees.find(
        (r) => r.status === "assigned"
      );
      expect(assignedRef).toBeDefined();

      const matchWithoutRef = result.current.bracketMatches.find(
        (m) => !m.refereeId && m.status === "scheduled"
      );

      const allocationResult = result.current.assignReferee(
        matchWithoutRef!.id,
        assignedRef!.id
      );

      expect(allocationResult.success).toBe(false);
      expect(allocationResult.message).toContain("already assigned");
    });

    it("should fail for non-existent match", () => {
      const { result } = renderHook(() => useTournament());

      const availableRef = result.current.availableReferees[0];
      const allocationResult = result.current.assignReferee("fake-id", availableRef.id);

      expect(allocationResult.success).toBe(false);
      expect(allocationResult.message).toContain("not found");
    });
  });

  describe("unassignReferee", () => {
    it("should successfully unassign a referee from a match", () => {
      const { result } = renderHook(() => useTournament());

      const matchWithRef = result.current.bracketMatches.find(
        (m) => m.refereeId !== null && m.status === "finished"
      );
      expect(matchWithRef).toBeDefined();

      const allocationResult = result.current.unassignReferee(matchWithRef!.id);

      expect(allocationResult.success).toBe(true);
      expect(allocationResult.message).toBe("Referee unassigned");
    });

    it("should fail for match with no assigned referee", () => {
      const { result } = renderHook(() => useTournament());

      const matchWithoutRef = result.current.bracketMatches.find(
        (m) => !m.refereeId
      );

      const allocationResult = result.current.unassignReferee(matchWithoutRef!.id);

      expect(allocationResult.success).toBe(false);
      expect(allocationResult.message).toContain("No referee assigned");
    });
  });

  describe("round selection", () => {
    it("should allow changing the selected round", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.selectedRound).toBe(result.current.tournament.currentRound);

      act(() => {
        result.current.setSelectedRound(1);
      });

      expect(result.current.selectedRound).toBe(1);
    });
  });

  describe("availableReferees", () => {
    it("should only return referees with 'available' status", () => {
      const { result } = renderHook(() => useTournament());

      result.current.availableReferees.forEach((ref) => {
        expect(ref.status).toBe("available");
      });
    });
  });

  describe("schedule", () => {
    it("should load schedule slots", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.schedule.length).toBeGreaterThan(0);
    });
  });

  describe("getBracketForType", () => {
    it("should return bracket matches for single_elimination", () => {
      const { result } = renderHook(() => useTournament());

      const matches = result.current.getBracketForType("single_elimination");
      expect(matches.length).toBe(result.current.bracketMatches.length);
    });

    it("should return an empty array for bracket types with no generator yet, instead of silently returning all matches", () => {
      const { result } = renderHook(() => useTournament());

      expect(result.current.getBracketForType("double_elimination")).toEqual([]);
      expect(result.current.getBracketForType("round_robin")).toEqual([]);
    });
  });

  describe("rescheduleMatch", () => {
    it("should return false and make no changes when the slot id does not exist", () => {
      const { result } = renderHook(() => useTournament());
      const matchId = result.current.bracketMatches[0].id;
      const before = result.current.bracketMatches;

      let success = false;
      act(() => {
        success = result.current.rescheduleMatch(matchId, "nonexistent-slot");
      });

      expect(success).toBe(false);
      expect(result.current.bracketMatches).toBe(before);
    });

    it("should mark the match as scheduled and adopt the target slot's start time", () => {
      const { result } = renderHook(() => useTournament());
      const matchId = result.current.bracketMatches[0].id;
      const targetSlot = result.current.schedule[0];

      act(() => {
        result.current.rescheduleMatch(matchId, targetSlot.id);
      });

      const updated = result.current.matchById(matchId);
      expect(updated?.status).toBe("scheduled");
      expect(updated?.scheduledTime).toEqual(targetSlot.startTime);
    });

    it("should return false for a match id that does not exist", () => {
      const { result } = renderHook(() => useTournament());
      const targetSlot = result.current.schedule[0];

      let success = true;
      act(() => {
        success = result.current.rescheduleMatch("nonexistent-match", targetSlot.id);
      });

      expect(success).toBe(false);
    });
  });
});
