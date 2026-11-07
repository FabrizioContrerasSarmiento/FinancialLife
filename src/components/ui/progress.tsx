import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showValue?: boolean;
  variant?: "electric" | "accent" | "dynamic";
  size?: "sm" | "md" | "lg";
}

export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  variant = "electric",
  size = "md",
  className,
  ...props
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const heights = {
    sm: "h-1",
    md: "h-2",
    lg: "h-3",
  };

  const variants = {
    electric: "bg-electric-blue",
    accent: "bg-hot-orange",
    dynamic:
      "bg-gradient-to-r from-electric-blue via-electric-blue to-hot-orange",
  };

  return (
    <div className={cn("w-full space-y-1.5", className)} {...props}>
      {(label || showValue) && (
        <div className="flex justify-between items-center text-xs">
          {label && <span className="font-semibold text-dark">{label}</span>}
          {showValue && (
            <span className="font-mono text-text-muted tabular-nums">
              {percentage.toFixed(1)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          "w-full bg-line-subtle overflow-hidden rounded-xs",
          heights[size],
        )}
      >
        <div
          className={cn(
            "h-full transition-all duration-300 ease-out",
            variants[variant],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
