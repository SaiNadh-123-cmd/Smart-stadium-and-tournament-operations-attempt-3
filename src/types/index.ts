export type EventStatus = "upcoming" | "live" | "completed" | "cancelled";

export interface StadiumEvent {
  readonly id: string;
  readonly name: string;
  readonly type: EventType;
  readonly date: Date;
  readonly startTime: Date;
  readonly endTime: Date;
  readonly venue: string;
  readonly status: EventStatus;
  readonly expectedAttendance: number;
  readonly actualAttendance: number;
}

export type EventType = "football" | "cricket" | "concert" | "esports" | "multi";

export type MatchStatus = "scheduled" | "in_progress" | "halftime" | "finished" | "postponed";

export interface Match {
  readonly id: string;
  readonly eventId: string;
  readonly homeTeam: Team;
  readonly awayTeam: Team;
  readonly status: MatchStatus;
  readonly score: Score;
  readonly period: string;
  readonly startTime: Date;
  readonly venue: string;
  readonly refereeId: string | null;
  readonly bracketRound: number;
}

export interface Team {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly logoUrl: string;
}

export interface Score {
  readonly home: number;
  readonly away: number;
  readonly halfTimeHome: number;
  readonly halfTimeAway: number;
}

export type ZoneStatus = "normal" | "elevated" | "critical" | "emergency";
export type ZoneType = "stand" | "concourse" | "vip" | "parking" | "entrance" | "exit";

export interface StadiumZone {
  readonly id: string;
  readonly name: string;
  readonly type: ZoneType;
  readonly capacity: number;
  readonly currentOccupancy: number;
  readonly status: ZoneStatus;
  readonly temperature: number;
  readonly humidity: number;
  readonly coordinates: Coordinates;
}

export interface Coordinates {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type DensityLevel = "low" | "moderate" | "high" | "critical";

export interface CrowdDensity {
  readonly zoneId: string;
  readonly zoneName: string;
  readonly currentCount: number;
  readonly capacity: number;
  readonly densityPercentage: number;
  readonly level: DensityLevel;
  readonly trend: DensityTrend;
  readonly lastUpdated: Date;
}

export type DensityTrend = "increasing" | "stable" | "decreasing";

export type AlertSeverity = "info" | "warning" | "critical" | "emergency";
export type AlertType = "crowd" | "security" | "medical" | "weather" | "infrastructure" | "fire";

export interface SecurityAlert {
  readonly id: string;
  readonly type: AlertType;
  readonly severity: AlertSeverity;
  readonly title: string;
  readonly description: string;
  readonly zoneId: string;
  readonly zoneName: string;
  readonly timestamp: Date;
  readonly isAcknowledged: boolean;
  readonly assignedTo: string | null;
  readonly resolvedAt: Date | null;
}

export type StaffRole = "security" | "medical" | "operations" | "vip_host" | "technical";
export type StaffStatus = "on_duty" | "break" | "off_duty" | "deployed" | "unavailable";

export interface StaffAssignment {
  readonly id: string;
  readonly staffId: string;
  readonly name: string;
  readonly role: StaffRole;
  readonly zoneId: string;
  readonly zoneName: string;
  readonly status: StaffStatus;
  readonly shiftStart: Date;
  readonly shiftEnd: Date;
  readonly contactNumber: string;
  readonly currentTask: string | null;
}

export interface DashboardStats {
  readonly totalAttendance: number;
  readonly activeAlerts: number;
  readonly staffOnDuty: number;
  readonly zonesMonitored: number;
  readonly occupancyRate: number;
  readonly avgResponseTime: number;
}

// ─── Tournament Operations Types ─────────────────────────────────────────────

export type BracketType = "single_elimination" | "double_elimination" | "round_robin";

export interface Tournament {
  readonly id: string;
  readonly name: string;
  readonly sport: EventType;
  readonly bracketType: BracketType;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly totalTeams: number;
  readonly currentRound: number;
  readonly totalRounds: number;
  readonly status: "registration" | "active" | "completed";
}

export interface BracketMatch {
  readonly id: string;
  readonly tournamentId: string;
  readonly round: number;
  readonly position: number;
  readonly homeTeam: Team | null;
  readonly awayTeam: Team | null;
  readonly homeScore: number | null;
  readonly awayScore: number | null;
  readonly winnerId: string | null;
  readonly status: MatchStatus;
  readonly scheduledTime: Date;
  readonly venue: string;
  readonly refereeId: string | null;
}

export interface ScheduleSlot {
  readonly id: string;
  readonly matchId: string;
  readonly venue: string;
  readonly startTime: Date;
  readonly endTime: Date;
  readonly isOccupied: boolean;
  readonly matchLabel: string;
}

export type RefereeStatus = "available" | "assigned" | "on_break" | "unavailable";

export interface Referee {
  readonly id: string;
  readonly name: string;
  readonly certification: string;
  readonly experience: number;
  readonly status: RefereeStatus;
  readonly assignedMatchId: string | null;
  readonly contactNumber: string;
}

export interface AllocationResult {
  readonly success: boolean;
  readonly message: string;
  readonly refereeId: string;
  readonly matchId: string;
}

// ─── Smart Stadium Logistics Types ───────────────────────────────────────────

export interface GateMetrics {
  readonly gateId: string;
  readonly gateName: string;
  readonly currentFlow: number;
  readonly maxCapacity: number;
  readonly avgWaitTime: number;
  readonly queueLength: number;
  readonly status: "open" | "restricted" | "closed";
}

export interface QueueReroute {
  readonly id: string;
  readonly fromGateId: string;
  readonly fromGateName: string;
  readonly toGateId: string;
  readonly toGateName: string;
  readonly estimatedSaving: number;
  readonly reason: string;
  readonly priority: "low" | "medium" | "high";
  readonly timestamp: Date;
  readonly isAccepted: boolean;
}

export type EnergyMode = "eco" | "normal" | "high" | "event";

export interface ZoneControl {
  readonly zoneId: string;
  readonly zoneName: string;
  readonly temperature: number;
  readonly targetTemperature: number;
  readonly humidity: number;
  readonly energyMode: EnergyMode;
  readonly lightingLevel: number;
  readonly hvacStatus: "running" | "idle" | "off";
  readonly powerConsumption: number;
}

export interface IoTSensor {
  readonly sensorId: string;
  readonly zoneId: string;
  readonly type: "temperature" | "humidity" | "motion" | "co2" | "noise";
  readonly value: number;
  readonly unit: string;
  readonly lastPing: Date;
  readonly batteryLevel: number;
  readonly isOnline: boolean;
}
