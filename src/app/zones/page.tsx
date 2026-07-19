"use client";

import dynamic from "next/dynamic";
import { useStadiumLogistics } from "@/hooks";
import { StatCard } from "@/components/stat-card";
import { Activity, Users, Thermometer, Radio } from "lucide-react";

const GateDensity = dynamic(() => import("@/components/logistics").then((mod) => mod.GateDensity), { ssr: false });
const QueueRerouting = dynamic(() => import("@/components/logistics").then((mod) => mod.QueueRerouting), { ssr: false });
const ZoneControls = dynamic(() => import("@/components/logistics").then((mod) => mod.ZoneControls), { ssr: false });
const SensorPanel = dynamic(() => import("@/components/logistics").then((mod) => mod.SensorPanel), { ssr: false });

export default function LogisticsPage(): JSX.Element {
  const {
    gates,
    totalGateFlow,
    avgWaitTime,
    overloadedGates,
    zoneControls,
    sensors,
    onlineSensors,
    pendingReroutes,
    rerouteSuggestions,
    setTemperature,
    setEnergyMode,
    setLightingLevel,
    toggleHvac,
    acceptReroute,
    dismissReroute,
  } = useStadiumLogistics();

  const totalPower = zoneControls.reduce((sum, z) => sum + z.powerConsumption, 0);

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-gradient mb-1">
          Smart Stadium Logistics
        </h1>
        <p className="text-sm text-white/40">
          Real-time IoT monitoring, crowd flow optimization, and zone controls
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Gate Flow" value={`${totalGateFlow.toLocaleString()}`} icon={<Activity className="h-5 w-5" />} trend="persons/hr" trendUp />
        <StatCard label="Avg Wait Time" value={`${avgWaitTime}m`} icon={<Users className="h-5 w-5" />} trend={overloadedGates.length > 0 ? `${overloadedGates.length} overloaded` : "All gates normal"} trendUp={overloadedGates.length === 0} />
        <StatCard label="Active Sensors" value={`${onlineSensors.length}/${sensors.length}`} icon={<Radio className="h-5 w-5" />} trend="IoT network" trendUp />
        <StatCard label="Total Power" value={`${totalPower} kW`} icon={<Thermometer className="h-5 w-5" />} trend={`${zoneControls.length} zones`} trendUp />
      </section>

      <GateDensity gates={gates} totalFlow={totalGateFlow} avgWait={avgWaitTime} overloadedGates={overloadedGates} />

      <QueueRerouting
        suggestions={rerouteSuggestions}
        pendingCount={pendingReroutes.length}
        onAccept={acceptReroute}
        onDismiss={dismissReroute}
      />

      <ZoneControls
        zones={zoneControls}
        onSetTemperature={setTemperature}
        onSetEnergyMode={setEnergyMode}
        onSetLighting={setLightingLevel}
        onToggleHvac={toggleHvac}
      />

      <SensorPanel
        sensors={sensors}
        onlineCount={onlineSensors.length}
        totalCount={sensors.length}
      />
    </div>
  );
}
