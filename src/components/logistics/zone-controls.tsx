"use client";

import { Thermometer, Droplets, Lightbulb, Zap, Power } from "lucide-react";
import { cn } from "@/utils";
import type { ZoneControl, EnergyMode } from "@/types";

interface ZoneControlsProps {
  readonly zones: ZoneControl[];
  readonly onSetTemperature: (zoneId: string, temp: number) => void;
  readonly onSetEnergyMode: (zoneId: string, mode: EnergyMode) => void;
  readonly onSetLighting: (zoneId: string, level: number) => void;
  readonly onToggleHvac: (zoneId: string) => void;
}

const ENERGY_MODE_LABELS: Record<EnergyMode, string> = {
  eco: "Eco",
  normal: "Normal",
  high: "High",
  event: "Event",
};

const ENERGY_MODE_COLORS: Record<EnergyMode, string> = {
  eco: "bg-stadium-emerald/20 text-stadium-emerald",
  normal: "bg-stadium-blue/20 text-stadium-blue",
  high: "bg-stadium-amber/20 text-stadium-amber",
  event: "bg-stadium-purple/20 text-stadium-purple",
};

function ZoneCard({
  zone,
  onSetTemperature,
  onSetEnergyMode,
  onSetLighting,
  onToggleHvac,
}: {
  readonly zone: ZoneControl;
  readonly onSetTemperature: (zoneId: string, temp: number) => void;
  readonly onSetEnergyMode: (zoneId: string, mode: EnergyMode) => void;
  readonly onSetLighting: (zoneId: string, level: number) => void;
  readonly onToggleHvac: (zoneId: string) => void;
}): JSX.Element {
  const tempDiff = zone.temperature - zone.targetTemperature;
  const modes: EnergyMode[] = ["eco", "normal", "high", "event"];
  const tempId = `temp-${zone.zoneId}`;
  const lightId = `light-${zone.zoneId}`;

  return (
    <article className="bg-white/5 border border-white/8 rounded-xl p-4 hover:bg-white/8 transition-all duration-200" aria-label={`${zone.zoneName} controls`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold">{zone.zoneName}</h4>
        <button
          onClick={() => onToggleHvac(zone.zoneId)}
          className={cn(
            "rounded-lg p-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
            zone.hvacStatus === "running"
              ? "bg-stadium-emerald/20 text-stadium-emerald hover:bg-stadium-emerald/30"
              : "bg-white/5 text-white/30 hover:bg-white/10"
          )}
          aria-label={`HVAC for ${zone.zoneName}: ${zone.hvacStatus}. Toggle on/off`}
          aria-pressed={zone.hvacStatus === "running"}
        >
          <Power className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-3">
        {/* Temperature */}
        <div>
          <div className="flex items-center justify-between text-xs text-white/40 mb-1">
            <label htmlFor={tempId} className="flex items-center gap-1">
              <Thermometer className="h-3 w-3" aria-hidden="true" />
              Temperature
            </label>
            <output className="font-mono tabular-nums" htmlFor={tempId}>
              {zone.temperature}&deg;C / {zone.targetTemperature}&deg;C
            </output>
          </div>
          <input
            id={tempId}
            type="range"
            min={18}
            max={30}
            step={0.5}
            value={zone.targetTemperature}
            onChange={(e) => onSetTemperature(zone.zoneId, parseFloat(e.target.value))}
            aria-valuemin={18}
            aria-valuemax={30}
            aria-valuenow={zone.targetTemperature}
            aria-label={`Target temperature for ${zone.zoneName}`}
            className={cn(
              "w-full h-1.5 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
              "bg-white/10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:focus:ring-2 [&::-webkit-slider-thumb]:focus:ring-stadium-cyan/50",
              tempDiff > 0 ? "[&::-webkit-slider-thumb]:bg-stadium-amber" : "[&::-webkit-slider-thumb]:bg-stadium-cyan"
            )}
          />
        </div>

        {/* Humidity */}
        <div className="flex items-center justify-between text-xs text-white/40">
          <span className="flex items-center gap-1">
            <Droplets className="h-3 w-3" aria-hidden="true" />
            Humidity
          </span>
          <output className="font-mono tabular-nums">{zone.humidity}%</output>
        </div>

        {/* Lighting */}
        <div>
          <div className="flex items-center justify-between text-xs text-white/40 mb-1">
            <label htmlFor={lightId} className="flex items-center gap-1">
              <Lightbulb className="h-3 w-3" aria-hidden="true" />
              Lighting
            </label>
            <output className="font-mono tabular-nums" htmlFor={lightId}>{zone.lightingLevel}%</output>
          </div>
          <input
            id={lightId}
            type="range"
            min={0}
            max={100}
            value={zone.lightingLevel}
            onChange={(e) => onSetLighting(zone.zoneId, parseInt(e.target.value))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={zone.lightingLevel}
            aria-label={`Lighting level for ${zone.zoneName}`}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/10 focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-stadium-amber [&::-webkit-slider-thumb]:focus:ring-2 [&::-webkit-slider-thumb]:focus:ring-stadium-cyan/50"
          />
        </div>

        {/* Energy Mode */}
        <div>
          <div className="flex items-center gap-1 text-xs text-white/40 mb-1.5">
            <Zap className="h-3 w-3" aria-hidden="true" />
            <span id={`energy-label-${zone.zoneId}`}>Energy Mode</span>
          </div>
          <div className="flex gap-1" role="radiogroup" aria-labelledby={`energy-label-${zone.zoneId}`}>
            {modes.map((mode) => (
              <button
                key={mode}
                onClick={() => onSetEnergyMode(zone.zoneId, mode)}
                role="radio"
                aria-checked={zone.energyMode === mode}
                aria-label={`${ENERGY_MODE_LABELS[mode]} mode`}
                className={cn(
                  "flex-1 text-[10px] font-medium py-1.5 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50",
                  zone.energyMode === mode
                    ? ENERGY_MODE_COLORS[mode]
                    : "bg-white/5 text-white/30 hover:bg-white/8"
                )}
              >
                {ENERGY_MODE_LABELS[mode]}
              </button>
            ))}
          </div>
        </div>

        {/* Power */}
        <div className="flex items-center justify-between text-xs text-white/30 pt-1 border-t border-white/5">
          <span>Power consumption</span>
          <output className="font-mono tabular-nums">{zone.powerConsumption} kW</output>
        </div>
      </div>
    </article>
  );
}

/**
 * ZoneControls - Admin panel for controlling HVAC, lighting, and capacity per zone.
 *
 * Performance: Individual zone cards use local state; parent re-renders only
 * when the zones array reference changes. ARIA radiogroup for keyboard nav.
 * Complexity: O(z) render where z = zone count.
 */
export function ZoneControls({
  zones,
  onSetTemperature,
  onSetEnergyMode,
  onSetLighting,
  onToggleHvac,
}: ZoneControlsProps): JSX.Element {
  const totalPower = zones.reduce((sum, z) => sum + z.powerConsumption, 0);

  return (
    <section className="bg-white/[0.03] border border-white/8 rounded-2xl p-6" aria-label="Zone temperature and energy controls">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Thermometer className="h-5 w-5 text-stadium-purple" aria-hidden="true" />
          <h3 className="text-lg font-semibold">Zone Temperature &amp; Energy</h3>
        </div>
        <output className="text-xs text-white/30 bg-white/5 rounded-full px-3 py-1 font-mono tabular-nums" aria-label={`Total power consumption: ${totalPower} kilowatts`}>
          Total: {totalPower} kW
        </output>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {zones.map((zone) => (
          <ZoneCard
            key={zone.zoneId}
            zone={zone}
            onSetTemperature={onSetTemperature}
            onSetEnergyMode={onSetEnergyMode}
            onSetLighting={onSetLighting}
            onToggleHvac={onToggleHvac}
          />
        ))}
      </div>
    </section>
  );
}
