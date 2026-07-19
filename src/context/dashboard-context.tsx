"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { StadiumEvent, Match, StadiumZone, CrowdDensity, SecurityAlert, StaffAssignment, DashboardStats } from "@/types";
import { MOCK_STAFF } from "@/utils/staff-mock";

interface DashboardContextValue {
  readonly events: StadiumEvent[];
  readonly matches: Match[];
  readonly zones: StadiumZone[];
  readonly crowdDensity: CrowdDensity[];
  readonly alerts: SecurityAlert[];
  readonly staff: StaffAssignment[];
  readonly stats: DashboardStats;
  readonly selectedZoneId: string | null;
  readonly setSelectedZoneId: (id: string | null) => void;
  readonly dismissAlert: (alertId: string) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const MOCK_STATS: DashboardStats = {
  totalAttendance: 42850,
  activeAlerts: 3,
  staffOnDuty: 287,
  zonesMonitored: 24,
  occupancyRate: 85.7,
  avgResponseTime: 2.3,
};

export function DashboardProvider({ children }: { readonly children: ReactNode }) {
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);

  const dismissAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const value: DashboardContextValue = {
    events: [],
    matches: [],
    zones: [],
    crowdDensity: [],
    alerts,
    staff: MOCK_STAFF,
    stats: MOCK_STATS,
    selectedZoneId,
    setSelectedZoneId,
    dismissAlert,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
