import type { Team, BracketMatch, Referee, ScheduleSlot, Tournament } from "@/types";

export const MOCK_TEAMS: readonly Team[] = [
  { id: "t1", name: "Thunder FC", shortName: "THU", logoUrl: "" },
  { id: "t2", name: "Blaze United", shortName: "BLZ", logoUrl: "" },
  { id: "t3", name: "Storm Athletic", shortName: "STR", logoUrl: "" },
  { id: "t4", name: "Viper City", shortName: "VIP", logoUrl: "" },
  { id: "t5", name: "Phoenix Rising", shortName: "PHX", logoUrl: "" },
  { id: "t6", name: "Titan FC", shortName: "TTN", logoUrl: "" },
  { id: "t7", name: "Raptor SC", shortName: "RPT", logoUrl: "" },
  { id: "t8", name: "Falcon Wings", shortName: "FLC", logoUrl: "" },
] as const;

export const MOCK_TOURNAMENT: Tournament = {
  id: "tor1",
  name: "Champions Cup 2026",
  sport: "football",
  bracketType: "single_elimination",
  startDate: new Date("2026-07-20"),
  endDate: new Date("2026-07-28"),
  totalTeams: 8,
  currentRound: 2,
  totalRounds: 3,
  status: "active",
};

const NOW = new Date();

export const MOCK_BRACKET_MATCHES: BracketMatch[] = [
  // Quarter-finals (Round 1)
  { id: "bm1", tournamentId: "tor1", round: 1, position: 0, homeTeam: MOCK_TEAMS[0], awayTeam: MOCK_TEAMS[7], homeScore: 3, awayScore: 1, winnerId: "t1", status: "finished", scheduledTime: new Date(NOW.getTime() - 86400000 * 2), venue: "Stadium A", refereeId: "r1" },
  { id: "bm2", tournamentId: "tor1", round: 1, position: 1, homeTeam: MOCK_TEAMS[1], awayTeam: MOCK_TEAMS[6], homeScore: 2, awayScore: 2, winnerId: null, status: "finished", scheduledTime: new Date(NOW.getTime() - 86400000 * 2), venue: "Stadium A", refereeId: "r2" },
  { id: "bm3", tournamentId: "tor1", round: 1, position: 2, homeTeam: MOCK_TEAMS[2], awayTeam: MOCK_TEAMS[5], homeScore: 1, awayScore: 0, winnerId: "t3", status: "finished", scheduledTime: new Date(NOW.getTime() - 86400000), venue: "Stadium B", refereeId: "r3" },
  { id: "bm4", tournamentId: "tor1", round: 1, position: 3, homeTeam: MOCK_TEAMS[3], awayTeam: MOCK_TEAMS[4], homeScore: null, awayScore: null, winnerId: null, status: "in_progress", scheduledTime: NOW, venue: "Stadium B", refereeId: "r4" },
  // Semi-finals (Round 2)
  { id: "bm5", tournamentId: "tor1", round: 2, position: 0, homeTeam: MOCK_TEAMS[0], awayTeam: null, homeScore: null, awayScore: null, winnerId: null, status: "scheduled", scheduledTime: new Date(NOW.getTime() + 86400000), venue: "Stadium A", refereeId: null },
  { id: "bm6", tournamentId: "tor1", round: 2, position: 1, homeTeam: null, awayTeam: null, homeScore: null, awayScore: null, winnerId: null, status: "scheduled", scheduledTime: new Date(NOW.getTime() + 86400000 * 2), venue: "Stadium A", refereeId: null },
  // Final (Round 3)
  { id: "bm7", tournamentId: "tor1", round: 3, position: 0, homeTeam: null, awayTeam: null, homeScore: null, awayScore: null, winnerId: null, status: "scheduled", scheduledTime: new Date(NOW.getTime() + 86400000 * 8), venue: "Main Stadium", refereeId: null },
];

export const MOCK_REFEREES: Referee[] = [
  { id: "r1", name: "James Carter", certification: "FIFA Elite", experience: 12, status: "assigned", assignedMatchId: "bm1", contactNumber: "+1-555-0101" },
  { id: "r2", name: "Maria Rodriguez", certification: "FIFA Pro", experience: 8, status: "assigned", assignedMatchId: "bm2", contactNumber: "+1-555-0102" },
  { id: "r3", name: "David Chen", certification: "UEFA A", experience: 5, status: "assigned", assignedMatchId: "bm3", contactNumber: "+1-555-0103" },
  { id: "r4", name: "Sarah Williams", certification: "FIFA Elite", experience: 15, status: "assigned", assignedMatchId: "bm4", contactNumber: "+1-555-0104" },
  { id: "r5", name: "Michael Brown", certification: "UEFA A", experience: 3, status: "available", assignedMatchId: null, contactNumber: "+1-555-0105" },
  { id: "r6", name: "Emma Johnson", certification: "FIFA Pro", experience: 10, status: "available", assignedMatchId: null, contactNumber: "+1-555-0106" },
  { id: "r7", name: "Carlos Martinez", certification: "UEFA B", experience: 2, status: "on_break", assignedMatchId: null, contactNumber: "+1-555-0107" },
];

export const MOCK_SCHEDULE: ScheduleSlot[] = [
  { id: "s1", matchId: "bm4", venue: "Stadium B", startTime: NOW, endTime: new Date(NOW.getTime() + 7200000), isOccupied: true, matchLabel: "Viper City vs Phoenix Rising" },
  { id: "s2", matchId: "bm5", venue: "Stadium A", startTime: new Date(NOW.getTime() + 86400000), endTime: new Date(NOW.getTime() + 86400000 + 7200000), isOccupied: true, matchLabel: "Semi-Final 1" },
  { id: "s3", matchId: "bm6", venue: "Stadium A", startTime: new Date(NOW.getTime() + 86400000 * 2), endTime: new Date(NOW.getTime() + 86400000 * 2 + 7200000), isOccupied: true, matchLabel: "Semi-Final 2" },
  { id: "s4", matchId: "", venue: "Stadium A", startTime: new Date(NOW.getTime() + 86400000 * 3), endTime: new Date(NOW.getTime() + 86400000 * 3 + 7200000), isOccupied: false, matchLabel: "Available" },
  { id: "s5", matchId: "", venue: "Stadium B", startTime: new Date(NOW.getTime() + 86400000 * 3), endTime: new Date(NOW.getTime() + 86400000 * 3 + 7200000), isOccupied: false, matchLabel: "Available" },
  { id: "s6", matchId: "bm7", venue: "Main Stadium", startTime: new Date(NOW.getTime() + 86400000 * 8), endTime: new Date(NOW.getTime() + 86400000 * 8 + 10800000), isOccupied: true, matchLabel: "Grand Final" },
];
