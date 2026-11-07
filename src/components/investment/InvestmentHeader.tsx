"use client";

import React from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { CurrencySelector } from "@/components/currency";
import { ExplorationMode } from "@/lib/investment/types";
import { ConceptHelp } from "@/components/ui/concept-help";
import { Compass, Scale, Layers, Database } from "lucide-react";

export interface InvestmentHeaderProps {
  mode: ExplorationMode;
  onModeChange: (mode: ExplorationMode) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export function InvestmentHeader({
  mode,
  onModeChange,
  currency,
  onCurrencyChange,
}: InvestmentHeaderProps) {
  return (
    <div className="space-y-6">
      {/* Top Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          {/* Demonstration Notice Badge */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-300 rounded-xs font-bold uppercase tracking-wider text-[11px]">
            <Database className="w-3.5 h-3.5 text-amber-600" />
            Datos de demostración (simulación)
          </span>
          <ConceptHelp
            term="Datos de Simulación"
            description="Los cálculos usan series mensuales de demostración (2020-2025), sin históricos verificados. La herramienta es 100% educativa: no se conecta a brokers reales ni provee cotizaciones en tiempo real."
          />
        </div>

        <div className="flex items-center gap-2">
          <CurrencySelector
            value={currency}
            onChange={onCurrencyChange}
            size="sm"
            label="Moneda:"
          />
        </div>
      </div>

      {/* Title & Core Question Subtitle */}
      <div className="space-y-2 border-b border-line-subtle pb-6">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-dark">
          Mercados: activos y carteras
        </h1>
        <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-3xl">
          Explorá activos con TradingView, compará alternativas y analizá la composición de una cartera. Las simulaciones usan series de demostración; para evaluar estrategias, aportes y resultados a lo largo del tiempo, usá Backtesting.
        </p>
      </div>

      {/* Top-Level Choice: ¿Qué querés explorar? */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <label className="font-mono text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-electric-blue" />
            ¿Qué querés explorar?
          </label>
          <span className="text-[11px] font-mono text-text-muted hidden sm:inline">
            Seleccioná una modalidad de análisis
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onModeChange("EXPLORE_ASSET")}
            className={`p-3.5 rounded-xs border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              mode === "EXPLORE_ASSET"
                ? "bg-electric-blue/5 border-electric-blue text-dark shadow-xs"
                : "bg-white border-line-subtle text-text-secondary hover:border-line-strong hover:bg-surface-subtle/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs uppercase flex items-center gap-1.5 text-dark">
                <Compass className={`w-4 h-4 ${mode === "EXPLORE_ASSET" ? "text-electric-blue" : "text-text-muted"}`} />
                Explorar un activo
              </span>
              {mode === "EXPLORE_ASSET" && (
                <span className="w-1.5 h-1.5 rounded-full bg-electric-blue" />
              )}
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Analizá un instrumento específico: rendimiento acumulado, caídas históricas y el efecto del aporte mensual (DCA).
            </p>
          </button>

          <button
            type="button"
            onClick={() => onModeChange("COMPARE_ASSETS")}
            className={`p-3.5 rounded-xs border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              mode === "COMPARE_ASSETS"
                ? "bg-electric-blue/5 border-electric-blue text-dark shadow-xs"
                : "bg-white border-line-subtle text-text-secondary hover:border-line-strong hover:bg-surface-subtle/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs uppercase flex items-center gap-1.5 text-dark">
                <Scale className={`w-4 h-4 ${mode === "COMPARE_ASSETS" ? "text-electric-blue" : "text-text-muted"}`} />
                Comparar inversiones
              </span>
              {mode === "COMPARE_ASSETS" && (
                <span className="w-1.5 h-1.5 rounded-full bg-electric-blue" />
              )}
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Compará múltiples activos lado a lado bajo una misma base normalizada. Análisis neutral de retorno vs volatilidad.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onModeChange("SIMULATE_PORTFOLIO")}
            className={`p-3.5 rounded-xs border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              mode === "SIMULATE_PORTFOLIO"
                ? "bg-electric-blue/5 border-electric-blue text-dark shadow-xs"
                : "bg-white border-line-subtle text-text-secondary hover:border-line-strong hover:bg-surface-subtle/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs uppercase flex items-center gap-1.5 text-dark">
                <Layers className={`w-4 h-4 ${mode === "SIMULATE_PORTFOLIO" ? "text-electric-blue" : "text-text-muted"}`} />
                Simular una cartera
              </span>
              {mode === "SIMULATE_PORTFOLIO" && (
                <span className="w-1.5 h-1.5 rounded-full bg-electric-blue" />
              )}
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Construí una cartera balanceada con ponderaciones que sumen 100% y descubrí el efecto reductor de riesgo por diversificación.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
