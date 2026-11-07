"use client";

import React from "react";
import {
  BacktestingConfig,
  BacktestingPeriodPreset,
} from "@/lib/backtesting/types";
import { Sparkles, Calendar, HelpCircle } from "lucide-react";

export interface BacktestingWhatIfProps {
  config: BacktestingConfig;
  onChange: (updated: Partial<BacktestingConfig>) => void;
}

export function BacktestingWhatIf({
  config,
  onChange,
}: BacktestingWhatIfProps) {
  const isLumpSum = config.strategy === "INITIAL_CAPITAL";

  return (
    <div className="bg-white border border-line-subtle rounded-xs p-6 space-y-5">
      <div className="space-y-1 pb-3 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-xs bg-electric-blue/10 flex items-center justify-center text-electric-blue">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="font-heading text-lg font-bold text-dark">
            Exploración What-If: &quot;¿Qué pasa si...?&quot;
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed font-sans">
          Ajustá variables clave para ver en tiempo real cómo habría cambiado el
          resultado de esta estrategia en el pasado.
        </p>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Variable 1: Capital Inicial */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-dark">
              ¿Qué pasa si inicio con más/menos?
            </span>
            <span className="text-electric-blue font-bold">
              ${config.initialCapital.toLocaleString("es-AR")}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="20000"
            step="500"
            value={config.initialCapital}
            onChange={(e) =>
              onChange({ initialCapital: Number(e.target.value) })
            }
            className="w-full accent-electric-blue cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-text-muted font-mono">
            <span>$0</span>
            <span>$10.000</span>
            <span>$20.000</span>
          </div>
        </div>

        {/* Variable 2: Aporte Periódico (if not pure lump sum) */}
        {!isLumpSum ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-dark">
                ¿Qué pasa si aporto más/menos por mes?
              </span>
              <span className="text-electric-blue font-bold">
                ${config.periodicContribution.toLocaleString("es-AR")}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="2000"
              step="50"
              value={config.periodicContribution}
              onChange={(e) =>
                onChange({ periodicContribution: Number(e.target.value) })
              }
              className="w-full accent-electric-blue cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-text-muted font-mono">
              <span>$0</span>
              <span>$1.000</span>
              <span>$2.000</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2 p-3 bg-surface-subtle/50 rounded-xs border border-line-subtle text-xs text-text-muted">
            <span className="font-bold text-dark block font-mono">
              Aporte periódico desactivado
            </span>
            <span>
              En la estrategia de Capital Inicial se invierte una única suma al
              comienzo del período.
            </span>
          </div>
        )}

        {/* Variable 3: Plazo Histórico */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-dark">
              ¿Qué pasa si cambio el plazo?
            </span>
            <span className="text-electric-blue font-bold">
              {config.periodPreset === "3Y"
                ? "3 Años"
                : config.periodPreset === "5Y"
                  ? "5 Años"
                  : "Todo (2020-25)"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {(["3Y", "5Y", "ALL"] as BacktestingPeriodPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onChange({ periodPreset: p })}
                className={`py-1.5 text-xs font-mono rounded-xs border transition-colors ${
                  config.periodPreset === p
                    ? "bg-dark text-white border-dark font-bold"
                    : "bg-white text-text-muted border-line-subtle hover:border-dark hover:text-dark"
                }`}
              >
                {p === "3Y" ? "3 Años" : p === "5Y" ? "5 Años" : "Todo"}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-text-muted pt-1">
            <Calendar className="w-3 h-3 text-text-muted" />
            <span>
              Los ciclos más largos amortiguan las crisis intermedias.
            </span>
          </div>
        </div>
      </div>

      {/* Distinction with other FinLife modules */}
      <div className="p-4 bg-surface-subtle/60 border border-line-subtle rounded-xs space-y-1.5 text-xs text-text-muted">
        <div className="flex items-center gap-1.5 font-bold text-dark font-mono">
          <HelpCircle className="w-3.5 h-3.5 text-electric-blue" />
          <span>Diferencia fundamental con otros módulos de FinLife</span>
        </div>
        <p className="leading-relaxed font-sans">
          <strong>Backtesting</strong> responde:{" "}
          <em>
            &quot;¿Cómo se habría comportado esta estrategia en un período
            histórico real?&quot;
          </em>
          . En cambio, <strong>Proyecciones</strong> responde:{" "}
          <em>
            &quot;¿Cómo podría evolucionar mi dinero hacia el futuro bajo
            supuestos matemáticos?&quot;
          </em>
          , y el <strong>Planificador de Objetivos</strong> te ayuda a definir
          los pasos necesarios para alcanzar una meta personal concreta.
        </p>
      </div>
    </div>
  );
}
