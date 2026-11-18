"use client";

import { FinanceHeader } from "@/components/ui/finance-header";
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
    <div className="space-y-4">
      <FinanceHeader
        eyebrow="Simulación matemática · Supuestos de largo plazo"
        title="Proyecciones de Largo Plazo"
        description="Explorá matemáticamente cómo evolucionaría tu capital a través del tiempo bajo distintos aportes, tasas asumidas e inflación. Sin promesas ni predicciones de mercado."
        icon={TrendingUp}
      />

      <div className="finance-panel flex flex-wrap items-center gap-3 p-3 sm:px-5">
        {/* Horizon Presets */}
        <div className="flex flex-wrap items-center gap-1 bg-surface-subtle p-1 border border-line-subtle rounded-lg">
          <span className="text-[10px] font-mono text-text-muted px-2 uppercase font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3" /> Plazo:
          </span>
          {HORIZON_PRESETS.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => onDurationChange(h)}
              aria-pressed={durationYears === h}
              className={cn(
                "px-2.5 py-1 text-xs font-mono font-bold rounded-md transition-colors cursor-pointer",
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
        <div className="w-fit max-w-full">
          <CurrencySelector value={currency} onChange={onCurrencyChange} />
        </div>
      </div>
    </div>
  );
}
