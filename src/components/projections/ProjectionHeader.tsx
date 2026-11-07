"use client";

import React from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { CurrencySelector } from "@/components/calculators";
import { TrendingUp, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProjectionHeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  durationYears: number;
  onDurationChange: (years: number) => void;
}

const HORIZON_PRESETS = [5, 10, 15, 20, 30, 40];

export function ProjectionHeader({
  currency,
  onCurrencyChange,
  durationYears,
  onDurationChange,
}: ProjectionHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-line-subtle">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="flex items-center justify-center w-8 h-8 rounded-xs bg-dark text-white font-mono">
            <TrendingUp className="w-4 h-4 text-electric-blue" />
          </span>
          <span className="font-mono text-xs uppercase tracking-widest text-text-muted">
            Simulación Matemática // Supuestos de Largo Plazo
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-dark">
          Proyecciones de Largo Plazo
        </h1>
        <p className="text-sm text-text-secondary max-w-2xl mt-1">
          Explorá matemáticamente cómo evolucionaría tu capital a través del
          tiempo bajo distintos aportes, tasas asumidas e inflación. Sin
          promesas ni predicciones de mercado.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Horizon Presets */}
        <div className="flex flex-wrap items-center gap-1 bg-surface-subtle p-1 border border-line-subtle rounded-xs">
          <span className="text-[10px] font-mono text-text-muted px-2 uppercase font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3" /> Plazo:
          </span>
          {HORIZON_PRESETS.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => onDurationChange(h)}
              className={cn(
                "px-2.5 py-1 text-xs font-mono font-bold rounded-xs transition-colors cursor-pointer",
                durationYears === h
                  ? "bg-dark text-white shadow-xs"
                  : "text-text-secondary hover:text-dark hover:bg-white/80",
              )}
            >
              {h}a
            </button>
          ))}
        </div>

        {/* Currency Selector */}
        <div className="w-40">
          <CurrencySelector value={currency} onChange={onCurrencyChange} />
        </div>
      </div>
    </div>
  );
}
