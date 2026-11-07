import React from "react";
import { cn } from "@/lib/utils";

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  variant?: "subtle" | "strong" | "accent" | "dashed";
  label?: string;
}

export function Divider({
  orientation = "horizontal",
  variant = "subtle",
  label,
  className,
  ...props
}: DividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        className={cn(
          "w-px self-stretch",
          variant === "subtle" && "bg-line-subtle",
          variant === "strong" && "bg-line-strong",
          variant === "accent" && "bg-electric-blue",
          variant === "dashed" &&
            "border-r border-dashed border-line-strong bg-transparent",
          className,
        )}
        {...props}
      />
    );
  }

  if (label) {
    return (
      <div
        className={cn("relative flex items-center w-full my-6", className)}
        {...props}
      >
        <div
          className={cn(
            "flex-grow h-px",
            variant === "subtle" && "bg-line-subtle",
            variant === "strong" && "bg-line-strong",
            variant === "accent" && "bg-electric-blue",
            variant === "dashed" && "border-b border-dashed border-line-strong",
          )}
        />
        <span className="flex-shrink-0 mx-4 font-mono text-[11px] uppercase tracking-widest text-text-muted bg-white px-2">
          {label}
        </span>
        <div
          className={cn(
            "flex-grow h-px",
            variant === "subtle" && "bg-line-subtle",
            variant === "strong" && "bg-line-strong",
            variant === "accent" && "bg-electric-blue",
            variant === "dashed" && "border-b border-dashed border-line-strong",
          )}
        />
      </div>
    );
  }

  return (
    <hr
      className={cn(
        "w-full border-0 h-px",
        variant === "subtle" && "bg-line-subtle",
        variant === "strong" && "bg-line-strong",
        variant === "accent" && "bg-electric-blue",
        variant === "dashed" &&
          "border-b border-dashed border-line-strong bg-transparent",
        className,
      )}
      {...props}
    />
  );
}
