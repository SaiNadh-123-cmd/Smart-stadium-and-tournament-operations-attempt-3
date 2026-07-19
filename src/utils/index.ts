import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercentage(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function getOccupancyColor(percentage: number): string {
  if (percentage < 50) return "text-stadium-emerald";
  if (percentage < 75) return "text-stadium-amber";
  return "text-stadium-rose";
}

export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    info: "text-stadium-blue",
    warning: "text-stadium-amber",
    critical: "text-stadium-rose",
    emergency: "text-red-500",
  };
  return colors[severity] ?? "text-white/50";
}
