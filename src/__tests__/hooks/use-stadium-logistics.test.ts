/**
 * useStadiumLogistics Hook Tests
 *
 * Covers: gate metrics aggregation (O(n) reduce), zone control mutations,
 * sensor filtering, queue rerouting accept/dismiss lifecycle,
 * HVAC toggling, temperature/lighting/energy mode updates.
 *
 * Time complexity notes:
 * - totalGateFlow: O(n) reduce
 * - overloadedGates: O(n) filter
 * - zoneControlById: O(n) find (acceptable for <20 zones)
 * - All mutation callbacks: O(n) array map
 */

import { renderHook, act } from "@testing-library/react";
import { useStadiumLogistics } from "@/hooks/use-stadium-logistics";
import {
  MOCK_GATES,
  MOCK_ZONE_CONTROLS,
  MOCK_IOT_SENSORS,
  MOCK_REROUTE_SUGGESTIONS,
} from "@/utils/logistics-mock";

describe("useStadiumLogistics", () => {
  describe("initial state", () => {
    it("should load all gate metrics", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.gates.length).toBe(MOCK_GATES.length);
    });

    it("should load all zone controls", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.zoneControls.length).toBe(MOCK_ZONE_CONTROLS.length);
    });

    it("should load all sensors", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.sensors.length).toBe(MOCK_IOT_SENSORS.length);
    });

    it("should load reroute suggestions", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.rerouteSuggestions.length).toBe(MOCK_REROUTE_SUGGESTIONS.length);
    });
  });

  describe("gate aggregation", () => {
    it("should calculate total gate flow via O(n) reduce", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const expected = MOCK_GATES.reduce((sum, g) => sum + g.currentFlow, 0);
      expect(result.current.totalGateFlow).toBe(expected);
    });

    it("should calculate average wait time", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.avgWaitTime).toBeGreaterThan(0);
      expect(typeof result.current.avgWaitTime).toBe("number");
    });

    it("should identify overloaded gates (flow > 80% capacity)", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      result.current.overloadedGates.forEach((gate) => {
        const pct = gate.currentFlow / gate.maxCapacity;
        expect(pct).toBeGreaterThan(0.8);
      });
    });
  });

  describe("gateById", () => {
    it("should find a gate by id", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const gate = result.current.gateById("g1");
      expect(gate).toBeDefined();
      expect(gate?.gateName).toBe("North Gate");
    });

    it("should return undefined for non-existent gate", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.gateById("fake")).toBeUndefined();
    });
  });

  describe("sensor filtering", () => {
    it("should filter online sensors", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.onlineSensors.length).toBeLessThanOrEqual(
        result.current.sensors.length
      );

      result.current.onlineSensors.forEach((s) => {
        expect(s.isOnline).toBe(true);
      });
    });

    it("should find sensor by id", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const sensor = result.current.sensorById("s1");
      expect(sensor).toBeDefined();
      expect(sensor?.type).toBe("temperature");
    });

    it("should get sensors for a specific zone", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const zoneSensors = result.current.getZoneSensors("z1");
      expect(zoneSensors.length).toBeGreaterThan(0);
      zoneSensors.forEach((s) => {
        expect(s.zoneId).toBe("z1");
      });
    });

    it("getZoneSensors (Map index) should match a plain filter over all sensors", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const expected = result.current.sensors.filter((s) => s.zoneId === "z1");
      expect(result.current.getZoneSensors("z1")).toEqual(expected);
    });

    it("should return an empty array for a zone with no sensors", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.getZoneSensors("no-such-zone")).toEqual([]);
    });
  });

  describe("zone controls", () => {
    it("should find zone control by id", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const zone = result.current.zoneControlById("z1");
      expect(zone).toBeDefined();
      expect(zone?.zoneName).toBe("Main Stand");
    });

    it("should set target temperature", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      act(() => {
        result.current.setTemperature("z1", 21.0);
      });

      const zone = result.current.zoneControlById("z1");
      expect(zone?.targetTemperature).toBe(21.0);
    });

    it("should set energy mode", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      act(() => {
        result.current.setEnergyMode("z2", "eco");
      });

      const zone = result.current.zoneControlById("z2");
      expect(zone?.energyMode).toBe("eco");
    });

    it("should set lighting level", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      act(() => {
        result.current.setLightingLevel("z3", 50);
      });

      const zone = result.current.zoneControlById("z3");
      expect(zone?.lightingLevel).toBe(50);
    });

    it("should toggle HVAC from running to idle", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const before = result.current.zoneControlById("z1");
      expect(before?.hvacStatus).toBe("running");

      act(() => {
        result.current.toggleHvac("z1");
      });

      const after = result.current.zoneControlById("z1");
      expect(after?.hvacStatus).toBe("idle");
    });

    it("should toggle HVAC from idle to running", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      act(() => {
        result.current.toggleHvac("z4");
      });

      const zone = result.current.zoneControlById("z4");
      expect(zone?.hvacStatus).toBe("running");
    });
  });

  describe("queue rerouting", () => {
    it("should compute pending reroutes (isAccepted === false)", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      expect(result.current.pendingReroutes.length).toBeGreaterThan(0);
      result.current.pendingReroutes.forEach((r) => {
        expect(r.isAccepted).toBe(false);
      });
    });

    it("should accept a reroute suggestion", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const pendingId = result.current.pendingReroutes[0].id;

      act(() => {
        result.current.acceptReroute(pendingId);
      });

      const updated = result.current.rerouteSuggestions.find((r) => r.id === pendingId);
      expect(updated?.isAccepted).toBe(true);
    });

    it("should dismiss a reroute suggestion", () => {
      const { result } = renderHook(() => useStadiumLogistics());

      const initialCount = result.current.rerouteSuggestions.length;
      const pendingId = result.current.pendingReroutes[0].id;

      act(() => {
        result.current.dismissReroute(pendingId);
      });

      expect(result.current.rerouteSuggestions.length).toBe(initialCount - 1);
    });
  });
});
