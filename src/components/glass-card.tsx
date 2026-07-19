import type { ReactNode } from "react";
import { cn } from "@/utils";

interface GlassCardProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly variant?: "default" | "strong" | "subtle";
  readonly hover?: boolean;
  readonly padding?: "sm" | "md" | "lg";
}

const PADDING_MAP = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
} as const;

const VARIANT_MAP = {
  default: "glass",
  strong: "glass-strong",
  subtle: "glass-subtle",
} as const;

export function GlassCard({
  children,
  className,
  variant = "default",
  hover = false,
  padding = "md",
}: GlassCardProps): JSX.Element {
  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-300",
        VARIANT_MAP[variant],
        PADDING_MAP[padding],
        hover && "hover:bg-white/10 hover:shadow-glass-lg hover:-translate-y-1",
        className
      )}
    >
      {children}
    </div>
  );
}
