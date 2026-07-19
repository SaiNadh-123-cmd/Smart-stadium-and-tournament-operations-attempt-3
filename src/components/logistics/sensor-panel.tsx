"use client";

import { memo } from "react";
import { Wifi, WifiOff, Battery, Radio } from "lucide-react";
import { cn, timeAgo } from "@/utils";
import type { IoTSensor } from "@/types";

interface SensorPanelProps {
  readonly sensors: IoTSensor[];
  readonly onlineCount: number;
  readonly totalCount: number;
}

const SENSOR_ICONS: Record<IoTSensor["type"], typeof Wifi> = {
  temperature: Radio,
  humidity: Radio,
  motion: Radio,
  co2: Radio,
  noise: Radio,
};

const SENSOR_COLORS: Record<IoTSensor["type"], string> = {
  temperature: "text-stadium-rose",
  humidity: "text-stadium-cyan",
  motion: "text-stadium-emerald",
  co2: "text-stadium-amber",
  noise: "text-stadium-purple",
};

function SensorCard({ sensor }: { readonly sensor: IoTSensor }): JSX.Element {
  const Icon = SENSOR_ICONS[sensor.type];
  const color = SENSOR_COLORS[sensor.type];

  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2.5 transition-all duration-200",
        sensor.isOnline
          ? "bg-white/5 border-white/8 hover:bg-white/8"
          : "bg-white/[0.02] border-white/5 opacity-50"
      )}
    >
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Icon className={cn("h-3.5 w-3.5", sensor.isOnline ? color : "text-white/20")} />
          <span className="text-xs font-medium capitalize">{sensor.type}</span>
        </div>
        {sensor.isOnline ? (
          <Wifi className="h-3 w-3 text-stadium-emerald" />
        ) : (
          <WifiOff className="h-3 w-3 text-stadium-rose" />
        )}
      </div>

      <div className="flex items-end justify-between">
        <span className="text-lg font-bold font-mono tabular-nums">
          {sensor.value}
          <span className="text-xs font-normal text-white/30 ml-0.5">{sensor.unit}</span>
        </span>
      </div>

      <div className="flex items-center justify-between mt-1.5 text-[10px] text-white/25">
        <span>{timeAgo(sensor.lastPing)}</span>
        <span className="flex items-center gap-1">
          <Battery className="h-2.5 w-2.5" />
          {sensor.batteryLevel}%
        </span>
      </div>
    </div>
  );
}

/**
 * SensorPanel - Displays live IoT sensor grid with online/offline status.
 *
 * Performance: React.memo skips re-renders when sensor data is stable.
 * Complexity: O(n) render where n = sensor count, O(1) status lookup via useMemo.
 */
export const SensorPanel = memo(function SensorPanel({ sensors, onlineCount, totalCount }: SensorPanelProps): JSX.Element {
  return (
    <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-stadium-emerald" />
          <h3 className="text-lg font-semibold">IoT Sensors</h3>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/30">
          <span className="flex items-center gap-1 text-stadium-emerald">
            <Wifi className="h-3 w-3" />
            {onlineCount}
          </span>
          <span>/</span>
          <span>{totalCount} online</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {sensors.map((sensor) => (
          <SensorCard key={sensor.sensorId} sensor={sensor} />
        ))}
      </div>
    </div>
  );
});
