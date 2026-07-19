import type { GateMetrics, ZoneControl, IoTSensor, QueueReroute } from "@/types";

const NOW = new Date();

export const MOCK_GATES: GateMetrics[] = [
  { gateId: "g1", gateName: "North Gate", currentFlow: 1240, maxCapacity: 2000, avgWaitTime: 4.2, queueLength: 32, status: "open" },
  { gateId: "g2", gateName: "South Gate", currentFlow: 890, maxCapacity: 1500, avgWaitTime: 2.8, queueLength: 18, status: "open" },
  { gateId: "g3", gateName: "East Gate", currentFlow: 1680, maxCapacity: 1800, avgWaitTime: 8.5, queueLength: 67, status: "restricted" },
  { gateId: "g4", gateName: "West Gate", currentFlow: 420, maxCapacity: 1500, avgWaitTime: 1.2, queueLength: 5, status: "open" },
  { gateId: "g5", gateName: "VIP Entrance", currentFlow: 180, maxCapacity: 300, avgWaitTime: 0.8, queueLength: 2, status: "open" },
  { gateId: "g6", gateName: "Southwest Gate", currentFlow: 560, maxCapacity: 1000, avgWaitTime: 3.1, queueLength: 14, status: "open" },
];

export const MOCK_ZONE_CONTROLS: ZoneControl[] = [
  { zoneId: "z1", zoneName: "Main Stand", temperature: 24.5, targetTemperature: 23, humidity: 55, energyMode: "event", lightingLevel: 90, hvacStatus: "running", powerConsumption: 420 },
  { zoneId: "z2", zoneName: "North Stand", temperature: 26.2, targetTemperature: 24, humidity: 62, energyMode: "normal", lightingLevel: 75, hvacStatus: "running", powerConsumption: 310 },
  { zoneId: "z3", zoneName: "VIP Lounge", temperature: 22.0, targetTemperature: 22, humidity: 48, energyMode: "high", lightingLevel: 85, hvacStatus: "running", powerConsumption: 180 },
  { zoneId: "z4", zoneName: "Concourse A", temperature: 27.8, targetTemperature: 25, humidity: 70, energyMode: "eco", lightingLevel: 60, hvacStatus: "idle", powerConsumption: 95 },
  { zoneId: "z5", zoneName: "Concourse B", temperature: 25.1, targetTemperature: 24, humidity: 58, energyMode: "normal", lightingLevel: 70, hvacStatus: "running", powerConsumption: 140 },
  { zoneId: "z6", zoneName: "Media Center", temperature: 23.0, targetTemperature: 22, humidity: 45, energyMode: "normal", lightingLevel: 100, hvacStatus: "running", powerConsumption: 210 },
  { zoneId: "z7", zoneName: "Parking Level 1", temperature: 30.5, targetTemperature: 28, humidity: 75, energyMode: "eco", lightingLevel: 40, hvacStatus: "off", powerConsumption: 35 },
  { zoneId: "z8", zoneName: "Player Tunnel", temperature: 23.5, targetTemperature: 23, humidity: 50, energyMode: "event", lightingLevel: 80, hvacStatus: "running", powerConsumption: 85 },
];

export const MOCK_IOT_SENSORS: IoTSensor[] = [
  { sensorId: "s1", zoneId: "z1", type: "temperature", value: 24.5, unit: "°C", lastPing: new Date(NOW.getTime() - 5000), batteryLevel: 87, isOnline: true },
  { sensorId: "s2", zoneId: "z1", type: "humidity", value: 55, unit: "%", lastPing: new Date(NOW.getTime() - 5000), batteryLevel: 92, isOnline: true },
  { sensorId: "s3", zoneId: "z1", type: "co2", value: 420, unit: "ppm", lastPing: new Date(NOW.getTime() - 10000), batteryLevel: 78, isOnline: true },
  { sensorId: "s4", zoneId: "z1", type: "noise", value: 82, unit: "dB", lastPing: new Date(NOW.getTime() - 3000), batteryLevel: 65, isOnline: true },
  { sensorId: "s5", zoneId: "z2", type: "temperature", value: 26.2, unit: "°C", lastPing: new Date(NOW.getTime() - 8000), batteryLevel: 54, isOnline: true },
  { sensorId: "s6", zoneId: "z2", type: "motion", value: 340, unit: "count/hr", lastPing: new Date(NOW.getTime() - 15000), batteryLevel: 41, isOnline: true },
  { sensorId: "s7", zoneId: "z3", type: "temperature", value: 22.0, unit: "°C", lastPing: new Date(NOW.getTime() - 2000), batteryLevel: 95, isOnline: true },
  { sensorId: "s8", zoneId: "z3", type: "co2", value: 380, unit: "ppm", lastPing: new Date(NOW.getTime() - 2000), batteryLevel: 88, isOnline: true },
  { sensorId: "s9", zoneId: "z4", type: "temperature", value: 27.8, unit: "°C", lastPing: new Date(NOW.getTime() - 30000), batteryLevel: 22, isOnline: false },
  { sensorId: "s10", zoneId: "z5", type: "humidity", value: 58, unit: "%", lastPing: new Date(NOW.getTime() - 6000), batteryLevel: 73, isOnline: true },
];

export const MOCK_REROUTE_SUGGESTIONS: QueueReroute[] = [
  { id: "rr1", fromGateId: "g3", fromGateName: "East Gate", toGateId: "g4", toGateName: "West Gate", estimatedSaving: 12, reason: "East Gate capacity at 93%. West Gate operating at 28% capacity.", priority: "high", timestamp: new Date(NOW.getTime() - 300000), isAccepted: false },
  { id: "rr2", fromGateId: "g1", fromGateName: "North Gate", toGateId: "g6", toGateName: "Southwest Gate", estimatedSaving: 8, reason: "North Gate queue exceeding 30 persons. Redirect to reduce wait time.", priority: "medium", timestamp: new Date(NOW.getTime() - 600000), isAccepted: false },
];
