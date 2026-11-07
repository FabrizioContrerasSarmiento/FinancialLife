import React from "react";
import { cn } from "@/lib/utils";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  variant?: "white" | "subtle" | "dark" | "grid";
  containerSize?: "default" | "wide" | "narrow" | "full";
  indexLabel?: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function Section({
  variant = "white",
  containerSize = "default",
  indexLabel,
  badge,
  title,
  subtitle,
  action,
  children,
  className,
  ...props
}: SectionProps) {
  const backgrounds = {
    white: "bg-white text-dark",
    subtle: "bg-surface-subtle text-dark border-y border-line-subtle",
    dark: "bg-dark text-white border-y border-line-dark",
    grid: "bg-surface-subtle bg-tech-grid text-dark border-y border-line-subtle",
  };

  const containers = {
    default: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8",
    wide: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
    narrow: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
    full: "w-full px-4 sm:px-6",
  };

  return (
    <section
      className={cn("py-16 sm:py-24 relative", backgrounds[variant], className)}
      {...props}
    >
      <div className={containers[containerSize]}>
        {(indexLabel || badge || title || subtitle || action) && (
          <div className="mb-12 sm:mb-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line-subtle/80 pb-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-3">
                  {indexLabel && (
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">
                      {"//"} {indexLabel}
                    </span>
                  )}
                  {badge && (
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-soft-blue text-electric-blue border border-line-strong rounded-xs">
                      {badge}
                    </span>
                  )}
                </div>

                {title && (
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                    {title}
                  </h2>
                )}

                {subtitle && (
                  <p
                    className={cn(
                      "text-sm sm:text-base leading-relaxed",
                      variant === "dark"
                        ? "text-text-inverse-muted"
                        : "text-text-secondary",
                    )}
                  >
                    {subtitle}
                  </p>
                )}
              </div>

              {action && <div className="flex-shrink-0">{action}</div>}
            </div>
          </div>
        )}

        {children}
      </div>
    </section>
  );
}
