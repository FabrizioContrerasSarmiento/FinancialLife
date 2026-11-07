import React from "react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  label?: string;
  technicalCode?: string;
  className?: string;
}

export function LoadingState({
  label = "Procesando datos...",
  technicalCode = "INITIALIZING",
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "p-10 flex flex-col items-center justify-center space-y-4 border border-line-subtle bg-white",
        className,
      )}
    >
      <div className="w-48 h-1 bg-surface-muted overflow-hidden relative rounded-xs">
        <div className="absolute top-0 bottom-0 left-0 w-1/3 bg-electric-blue animate-[loading_1.2s_ease-in-out_infinite]" />
      </div>

      <div className="text-center space-y-1">
        <p className="text-xs font-semibold text-dark tracking-tight">
          {label}
        </p>
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
          {"//"} {technicalCode}
        </span>
      </div>
    </div>
  );
}
