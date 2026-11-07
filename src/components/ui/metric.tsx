import React from "react";
import { cn } from "@/lib/utils";

export interface MetricProps {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  caption?: string;
  prefix?: string;
  suffix?: string;
  size?: "sm" | "md" | "lg";
  bordered?: boolean;
  accent?: "electric" | "orange" | "none";
  className?: string;
}

export function Metric({
  label,
  value,
  change,
  trend,
  caption,
  prefix,
  suffix,
  size = "md",
  bordered = false,
  accent = "none",
  className,
}: MetricProps) {
  const valueSizes = {
    sm: "text-xl sm:text-2xl",
    md: "text-2xl sm:text-3xl lg:text-4xl",
    lg: "text-3xl sm:text-4xl lg:text-5xl",
  };

  const accents = {
    none: "",
    electric: "border-l-2 border-electric-blue pl-4",
    orange: "border-l-2 border-hot-orange pl-4",
  };

  return (
    <div
      className={cn(
        "space-y-1",
        bordered && "p-4 border border-line-subtle bg-white",
        accents[accent],
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
          {label}
        </span>
        {change && (
          <span
            className={cn(
              "font-mono text-xs font-semibold tracking-tight px-1.5 py-0.5 rounded-xs",
              trend === "up" && "text-emerald-700 bg-emerald-50",
              trend === "down" && "text-rose-700 bg-rose-50",
              (!trend || trend === "neutral") &&
                "text-text-muted bg-surface-subtle",
            )}
          >
            {change}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1 font-mono tracking-tight text-dark">
        {prefix && (
          <span className="text-sm sm:text-base font-medium text-text-secondary select-none">
            {prefix}
          </span>
        )}
        <span className={cn("font-bold tabular-nums", valueSizes[size])}>
          {value}
        </span>
        {suffix && (
          <span className="text-xs sm:text-sm font-medium text-text-muted select-none">
            {suffix}
          </span>
        )}
      </div>

      {caption && (
        <p className="text-xs text-text-secondary font-medium tracking-tight">
          {caption}
        </p>
      )}
    </div>
  );
}
