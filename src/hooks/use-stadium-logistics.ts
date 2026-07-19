"use client";

import { useState, useCallback, useMemo } from "react";
import type {
  GateMetrics,
  ZoneControl,
  IoTSensor,
  QueueReroute,
  EnergyMode,
} from "@/types";
import {
  MOCK_GATES,
  MOCK_ZONE_CONTROLS,
  MOCK_IOT_SENSORS,
  MOCK_REROUTE_SUGGESTIONS,
} from "@/utils/logistics-mock";

interface UseStadiumLogisticsReturn {
  readonly gates: GateMetrics[];
  readonly gateById: (id: string) => GateMetrics | undefined;
  readonly totalGateFlow: number;
  readonly avgWaitTime: number;
  readonly overloadedGates: GateMetrics[];
  readonly zoneControls: ZoneControl[];
  readonly zoneControlById: (id: string) => ZoneControl | undefined;
  readonly sensors: IoTSensor[];
  readonly onlineSensors: IoTSensor[];
  readonly sensorById: (id: string) => IoTSensor | undefined;
  readonly rerouteSuggestions: QueueReroute[];
  readonly pendingReroutes: QueueReroute[];
  readonly setTemperature: (zoneId: string, temp: number) => void;
  readonly setEnergyMode: (zoneId: string, mode: EnergyMode) => void;
  readonly setLightingLevel: (zoneId: string, level: number) => void;
  readonly toggleHvac: (zoneId: string) => void;
  readonly acceptReroute: (rerouteId: string) => void;
  readonly dismissReroute: (rerouteId: string) => void;
  readonly getZoneSensors: (zoneId: string) => IoTSensor[];
}

/**
 * useStadiumLogistics - Manages real-time stadium gate, zone, and IoT sensor state.
 *
 * Performance characteristics:
 * - gateById / zoneControlById / sensorById: O(1) via Map indexes rebuilt with useMemo
 *   only when the underlying collection changes
 * - totalGateFlow / avgWaitTime: O(g) via useMemo, recalculates only when gates change
 * - overloadedGates / onlineSensors: O(g) and O(s) respectively via useMemo
 * - getZoneSensors: O(1) via a zoneId -> sensors[] Map built once per sensors change,
 *   instead of an O(s) filter on every call
 * - toggleHvac / setTemperature / setEnergyMode / setLightingLevel: O(z) to map-update
 *   the zone array (immutable state updates are inherently O(z); the index above only
 *   accelerates reads, not writes)
 * - acceptReroute / dismissReroute: O(r) where r = reroute suggestions count
 *
 * @returns {UseStadiumLogisticsReturn} Logistics state and actions
 */
export function useStadiumLogistics(): UseStadiumLogisticsReturn {
  const [gates] = useState<GateMetrics[]>(MOCK_GATES);
  const [zoneControls, setZoneControls] = useState<ZoneControl[]>(MOCK_ZONE_CONTROLS);
  const [sensors] = useState<IoTSensor[]>(MOCK_IOT_SENSORS);
  const [rerouteSuggestions, setRerouteSuggestions] = useState<QueueReroute[]>(MOCK_REROUTE_SUGGESTIONS);

  const gateIndex = useMemo(
    () => new Map(gates.map((g) => [g.gateId, g])),
    [gates]
  );
  const gateById = useCallback(
    (id: string): GateMetrics | undefined => gateIndex.get(id),
    [gateIndex]
  );

  const totalGateFlow = useMemo(
    () => gates.reduce((sum, g) => sum + g.currentFlow, 0),
    [gates]
  );

  const avgWaitTime = useMemo(() => {
    if (gates.length === 0) return 0;
    const total = gates.reduce((sum, g) => sum + g.avgWaitTime, 0);
    return Math.round((total / gates.length) * 10) / 10;
  }, [gates]);

  const overloadedGates = useMemo(
    () => gates.filter((g) => g.currentFlow / g.maxCapacity > 0.8),
    [gates]
  );

  const zoneIndex = useMemo(
    () => new Map(zoneControls.map((z) => [z.zoneId, z])),
    [zoneControls]
  );
  const zoneControlById = useCallback(
    (id: string): ZoneControl | undefined => zoneIndex.get(id),
    [zoneIndex]
  );

  const onlineSensors = useMemo(
    () => sensors.filter((s) => s.isOnline),
    [sensors]
  );

  const sensorIndex = useMemo(
    () => new Map(sensors.map((s) => [s.sensorId, s])),
    [sensors]
  );
  const sensorById = useCallback(
    (id: string): IoTSensor | undefined => sensorIndex.get(id),
    [sensorIndex]
  );

  const sensorsByZone = useMemo(() => {
    const map = new Map<string, IoTSensor[]>();
    for (const sensor of sensors) {
      const existing = map.get(sensor.zoneId);
      if (existing) {
        existing.push(sensor);
      } else {
        map.set(sensor.zoneId, [sensor]);
      }
    }
    return map;
  }, [sensors]);

  const pendingReroutes = useMemo(
    () => rerouteSuggestions.filter((r) => !r.isAccepted),
    [rerouteSuggestions]
  );

  const setTemperature = useCallback((zoneId: string, temp: number): void => {
    setZoneControls((prev) =>
      prev.map((z) =>
        z.zoneId === zoneId ? { ...z, targetTemperature: temp } : z
      )
    );
  }, []);

  const setEnergyMode = useCallback((zoneId: string, mode: EnergyMode): void => {
    setZoneControls((prev) =>
      prev.map((z) =>
        z.zoneId === zoneId ? { ...z, energyMode: mode } : z
      )
    );
  }, []);

  const setLightingLevel = useCallback((zoneId: string, level: number): void => {
    setZoneControls((prev) =>
      prev.map((z) =>
        z.zoneId === zoneId ? { ...z, lightingLevel: level } : z
      )
    );
  }, []);

  const toggleHvac = useCallback((zoneId: string): void => {
    setZoneControls((prev) =>
      prev.map((z) => {
        if (z.zoneId !== zoneId) return z;
        const nextStatus = z.hvacStatus === "running" ? "idle" : "running";
        return { ...z, hvacStatus: nextStatus };
      })
    );
  }, []);

  const acceptReroute = useCallback((rerouteId: string): void => {
    setRerouteSuggestions((prev) =>
      prev.map((r) => (r.id === rerouteId ? { ...r, isAccepted: true } : r))
    );
  }, []);

  const dismissReroute = useCallback((rerouteId: string): void => {
    setRerouteSuggestions((prev) => prev.filter((r) => r.id !== rerouteId));
  }, []);

  const getZoneSensors = useCallback(
    (zoneId: string): IoTSensor[] => sensorsByZone.get(zoneId) ?? [],
    [sensorsByZone]
  );

  return {
    gates,
    gateById,
    totalGateFlow,
    avgWaitTime,
    overloadedGates,
    zoneControls,
    zoneControlById,
    sensors,
    onlineSensors,
    sensorById,
    rerouteSuggestions,
    pendingReroutes,
    setTemperature,
    setEnergyMode,
    setLightingLevel,
    toggleHvac,
    acceptReroute,
    dismissReroute,
    getZoneSensors,
  };
}
