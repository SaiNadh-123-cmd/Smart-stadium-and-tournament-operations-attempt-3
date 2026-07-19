"use client";

import { CalendarDays, Clock, MapPin } from "lucide-react";
import { cn, formatDate, formatTime } from "@/utils";
import type { ScheduleSlot } from "@/types";

interface SchedulePanelProps {
  readonly schedule: ScheduleSlot[];
  readonly onReschedule: (matchId: string) => void;
}

export function SchedulePanel({ schedule, onReschedule }: SchedulePanelProps): JSX.Element {
  return (
    <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <CalendarDays className="h-5 w-5 text-stadium-cyan" />
        <h3 className="text-lg font-semibold">Match Schedule</h3>
      </div>
      <div className="space-y-2">
        {schedule.map((slot) => (
          <div
            key={slot.id}
            className={cn(
              "flex items-center gap-4 rounded-xl px-4 py-3 transition-all duration-200",
              slot.isOccupied
                ? "bg-white/5 border border-white/8"
                : "bg-stadium-emerald/5 border border-stadium-emerald/20 border-dashed"
            )}
          >
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-medium truncate", slot.isOccupied ? "text-white/80" : "text-stadium-emerald")}>
                {slot.matchLabel}
              </p>
              <div className="flex items-center gap-3 mt-1 text-xs text-white/30">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {slot.venue}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(slot.startTime)} at {formatTime(slot.startTime)}
                </span>
              </div>
            </div>
            {!slot.isOccupied && slot.matchId === "" ? (
              <span className="text-xs text-stadium-emerald font-medium shrink-0">Open Slot</span>
            ) : slot.isOccupied ? (
              <button
                onClick={() => onReschedule(slot.matchId)}
                className="text-xs text-white/30 hover:text-white/60 shrink-0 transition-colors"
              >
                Reschedule
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
