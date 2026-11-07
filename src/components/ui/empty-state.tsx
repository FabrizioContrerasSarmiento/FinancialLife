import React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  technicalCode?: string;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  technicalCode = "EMPTY_RECORD",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "p-12 text-center border border-dashed border-line-strong bg-surface-subtle/50 relative overflow-hidden",
        className,
      )}
    >
      <div className="absolute top-2 right-3 font-mono text-[10px] text-text-muted select-none">
        [{technicalCode}]
      </div>
      <div className="max-w-md mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-8 h-8 rounded-xs bg-white border border-line-subtle text-electric-blue font-mono text-xs font-bold mb-1">
          {"//"}
        </div>
        <h3 className="text-base font-bold text-dark tracking-tight">
          {title}
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed">
          {description}
        </p>
        {action && <div className="pt-3">{action}</div>}
      </div>
    </div>
  );
}
