"use client";

import React from "react";
import {
  BacktestingConfig as ConfigType,
  BacktestingFrequency,
} from "@/lib/backtesting/types";
import {
  Layers,
  Sliders,
  Calendar,
  DollarSign,
  PieChart,
  ArrowLeftRight,
} from "lucide-react";

export interface BacktestingConfigProps {
  config: ConfigType;
  onChange: (updated: Partial<ConfigType>) => void;
  availableAssets: { id: string; name: string; currency: string }[];
}

export function BacktestingConfig({
  config,
  onChange,
  availableAssets,
}: BacktestingConfigProps) {
  const isPortfolio = config.strategy === "DIVERSIFIED_PORTFOLIO";
  const isLumpSum = config.strategy === "INITIAL_CAPITAL";

  // Pre-configured portfolio presets
  const applyPortfolioPreset = (preset: "60_40" | "80_20" | "STOCKS_GOLD") => {
    if (preset === "60_40") {
      onChange({
        allocations: [
          { assetId: "SPY", weightPercent: 60 },
          { assetId: "AGG", weightPercent: 40 },
        ],
      });
    } else if (preset === "80_20") {
      onChange({
        allocations: [
          { assetId: "SPY", weightPercent: 80 },
          { assetId: "AGG", weightPercent: 20 },
        ],
      });
    } else if (preset === "STOCKS_GOLD") {
      onChange({
        allocations: [
          { assetId: "SPY", weightPercent: 70 },
          { assetId: "GLD", weightPercent: 30 },
        ],
      });
    }
  };

  const portfolioSum = (config.allocations || []).reduce(
    (acc, a) => acc + a.weightPercent,
    0,
  );

  return (
    <div className="finance-panel p-4 sm:p-6 space-y-6">
      {/* 1. Selección de Estrategia */}
      <div className="space-y-2">
        <label className="font-heading text-sm font-bold text-dark flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-electric-blue" />
          <span>Estrategia a simular</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => onChange({ strategy: "PERIODIC_CONTRIBUTION" })}
            aria-pressed={config.strategy === "PERIODIC_CONTRIBUTION"}
            className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer text-xs font-mono flex flex-col justify-between ${
              config.strategy === "PERIODIC_CONTRIBUTION"
                ? "border-electric-blue bg-electric-blue/5 text-dark font-bold shadow-xs"
                : "border-line-subtle hover:border-line-strong text-text-muted hover:text-dark bg-white"
            }`}
          >
            <div className="space-y-1">
              <span className="font-heading text-sm block text-dark">
                Aporte Periódico (DCA)
              </span>
              <p className="font-sans text-[11px] text-text-muted leading-tight font-normal">
                Comprás regularmente sin intentar predecir si el precio subirá o
                bajará.
              </p>
            </div>
            <span className="text-[10px] text-electric-blue mt-2 block font-semibold">
              Recomendado para ahorro regular
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ strategy: "INITIAL_CAPITAL" })}
            aria-pressed={config.strategy === "INITIAL_CAPITAL"}
            className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer text-xs font-mono flex flex-col justify-between ${
              config.strategy === "INITIAL_CAPITAL"
                ? "border-electric-blue bg-electric-blue/5 text-dark font-bold shadow-xs"
                : "border-line-subtle hover:border-line-strong text-text-muted hover:text-dark bg-white"
            }`}
          >
            <div className="space-y-1">
              <span className="font-heading text-sm block text-dark">
                Capital Inicial (Lump Sum)
              </span>
              <p className="font-sans text-[11px] text-text-muted leading-tight font-normal">
                Invertís todo el dinero junto al comienzo del período analizado.
              </p>
            </div>
            <span className="text-[10px] text-electric-blue mt-2 block font-semibold">
              Monto único al día 0
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ strategy: "DIVERSIFIED_PORTFOLIO" })}
            aria-pressed={config.strategy === "DIVERSIFIED_PORTFOLIO"}
            className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer text-xs font-mono flex flex-col justify-between ${
              config.strategy === "DIVERSIFIED_PORTFOLIO"
                ? "border-electric-blue bg-electric-blue/5 text-dark font-bold shadow-xs"
                : "border-line-subtle hover:border-line-strong text-text-muted hover:text-dark bg-white"
            }`}
          >
            <div className="space-y-1">
              <span className="font-heading text-sm block text-dark">
                Cartera Diversificada
              </span>
              <p className="font-sans text-[11px] text-text-muted leading-tight font-normal">
                Distribuís tu dinero entre múltiples activos con ponderaciones
                fijas (ej. 60/40).
              </p>
            </div>
            <span className="text-[10px] text-electric-blue mt-2 block font-semibold">
              Multiactivo (Suma = 100%)
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ strategy: "COMPARE_STRATEGIES" })}
            aria-pressed={config.strategy === "COMPARE_STRATEGIES"}
            className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer text-xs font-mono flex flex-col justify-between ${
              config.strategy === "COMPARE_STRATEGIES"
                ? "border-hot-orange bg-hot-orange/5 text-dark font-bold shadow-xs"
                : "border-line-subtle hover:border-line-strong text-text-muted hover:text-dark bg-white"
            }`}
          >
            <div className="space-y-1">
              <span className="font-heading text-sm block text-dark flex items-center gap-1">
                <span>Comparar Estrategias</span>
                <ArrowLeftRight className="w-3 h-3 text-hot-orange" />
              </span>
              <p className="font-sans text-[11px] text-text-muted leading-tight font-normal">
                Contrastá Aporte Periódico vs Capital Inicial en el mismo
                gráfico.
              </p>
            </div>
            <span className="text-[10px] text-hot-orange mt-2 block font-semibold">
              Análisis comparativo neutral
            </span>
          </button>
        </div>
      </div>

      {/* 2. Parámetros Financieros (Capital, Aporte, Frecuencia, Moneda) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-line-subtle">
        {/* Capital Inicial */}
        <div className="space-y-1.5">
          <label className="font-heading text-xs font-bold text-dark flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-text-muted" />
            <span>Capital inicial</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-xs font-mono text-text-muted">
              {config.currency === "USD" ? "US$" : "$"}
            </span>
            <input
              type="number"
              min="0"
              step="100"
              value={config.initialCapital}
              onChange={(e) =>
                onChange({
                  initialCapital: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-line-subtle rounded-xs focus:border-electric-blue focus:outline-none bg-white text-dark"
            />
          </div>
          <span className="text-[11px] text-text-muted block">
            {isLumpSum
              ? "Monto invertido en el Mes 1"
              : "Monto de partida (puede ser 0)"}
          </span>
        </div>

        {/* Aporte Periódico (Deshabilitado si es Lump Sum puro) */}
        <div
          className={`space-y-1.5 ${isLumpSum ? "opacity-40 pointer-events-none" : ""}`}
        >
          <label className="font-heading text-xs font-bold text-dark flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-text-muted" />
            <span>Aporte regular</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-xs font-mono text-text-muted">
              {config.currency === "USD" ? "US$" : "$"}
            </span>
            <input
              type="number"
              min="0"
              step="50"
              disabled={isLumpSum}
              value={config.periodicContribution}
              onChange={(e) =>
                onChange({
                  periodicContribution: Math.max(
                    0,
                    Number(e.target.value) || 0,
                  ),
                })
              }
              className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-line-subtle rounded-xs focus:border-electric-blue focus:outline-none bg-white text-dark disabled:bg-surface-subtle"
            />
          </div>
          <span className="text-[11px] text-text-muted block">
            {isLumpSum
              ? "No aplica en suma única"
              : "Monto ingresado periódicamente"}
          </span>
        </div>

        {/* Frecuencia de Aportes */}
        <div
          className={`space-y-1.5 ${isLumpSum ? "opacity-40 pointer-events-none" : ""}`}
        >
          <label className="font-heading text-xs font-bold text-dark flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-text-muted" />
            <span>Frecuencia</span>
          </label>
          <select
            value={config.frequency}
            disabled={isLumpSum}
            onChange={(e) =>
              onChange({ frequency: e.target.value as BacktestingFrequency })
            }
            className="w-full px-3 py-2 text-sm font-mono border border-line-subtle rounded-xs focus:border-electric-blue focus:outline-none bg-white text-dark"
          >
            <option value="MONTHLY">Mensual (cada 1 mes)</option>
            <option value="QUARTERLY">Trimestral (cada 3 meses)</option>
            <option value="ANNUAL">Anual (cada 12 meses)</option>
          </select>
          <span className="text-[11px] text-text-muted block">
            Intervalo de las compras regulares
          </span>
        </div>

        {/* Moneda */}
        <div className="space-y-1.5">
          <label className="font-heading text-xs font-bold text-dark flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-text-muted" />
            <span>Moneda base</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ currency: "USD" })}
              className={`py-2 text-xs font-mono font-bold rounded-xs border transition-colors ${
                config.currency === "USD"
                  ? "border-dark bg-dark text-white"
                  : "border-line-subtle hover:border-dark text-text-muted bg-white"
              }`}
            >
              USD ($)
            </button>
            <button
              type="button"
              onClick={() => onChange({ currency: "ARS" })}
              className={`py-2 text-xs font-mono font-bold rounded-xs border transition-colors ${
                config.currency === "ARS"
                  ? "border-dark bg-dark text-white"
                  : "border-line-subtle hover:border-dark text-text-muted bg-white"
              }`}
            >
              ARS ($)
            </button>
          </div>
          <span className="text-[11px] text-text-muted block">
            Moneda en la que se expresan las cifras
          </span>
        </div>
      </div>

      {/* 3. Selección de Activo o Cartera */}
      <div className="pt-2 border-t border-line-subtle space-y-3">
        {!isPortfolio ? (
          /* Single Asset / Comparison Selection */
          <div className="space-y-2">
            <label className="font-heading text-xs font-bold text-dark flex items-center justify-between">
              <span>Activo histórico a simular</span>
              <span className="text-[11px] font-mono text-text-muted font-normal">
                {availableAssets.length} activos con series completas
              </span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {availableAssets.map((asset) => {
                const isSelected =
                  config.assetId.toUpperCase() === asset.id.toUpperCase();
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => onChange({ assetId: asset.id })}
                    className={`p-2.5 rounded-xs border text-left transition-all ${
                      isSelected
                        ? "border-electric-blue bg-electric-blue/10 text-dark font-bold shadow-2xs"
                        : "border-line-subtle hover:border-line-strong text-text-muted hover:text-dark bg-white"
                    }`}
                  >
                    <span className="font-mono text-xs block font-bold text-dark">
                      {asset.id}
                    </span>
                    <span className="text-[11px] text-text-muted truncate block">
                      {asset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Diversified Portfolio Multi-Asset Allocation */
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="font-heading text-xs font-bold text-dark flex items-center gap-1.5">
                <PieChart className="w-3.5 h-3.5 text-electric-blue" />
                <span>Ponderación de la cartera (debe sumar 100%)</span>
              </label>

              {/* Presets */}
              <div className="flex items-center gap-1.5 text-xs font-mono">
                <span className="text-text-muted text-[11px]">Modelos:</span>
                <button
                  type="button"
                  onClick={() => applyPortfolioPreset("60_40")}
                  className="px-2 py-0.5 border border-line-subtle rounded-xs hover:border-dark text-[11px] text-text-muted hover:text-dark"
                >
                  60/40 (SPY/AGG)
                </button>
                <button
                  type="button"
                  onClick={() => applyPortfolioPreset("80_20")}
                  className="px-2 py-0.5 border border-line-subtle rounded-xs hover:border-dark text-[11px] text-text-muted hover:text-dark"
                >
                  80/20 (SPY/AGG)
                </button>
                <button
                  type="button"
                  onClick={() => applyPortfolioPreset("STOCKS_GOLD")}
                  className="px-2 py-0.5 border border-line-subtle rounded-xs hover:border-dark text-[11px] text-text-muted hover:text-dark"
                >
                  70/30 (SPY/GLD)
                </button>
              </div>
            </div>

            {/* Allocation rows */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface-subtle/50 p-4 rounded-xs border border-line-subtle">
              {config.allocations.map((alloc, idx) => (
                <div
                  key={alloc.assetId}
                  className="space-y-1.5 bg-white p-3 border border-line-subtle rounded-xs"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-dark">
                      {alloc.assetId} —{" "}
                      {availableAssets.find((a) => a.id === alloc.assetId)
                        ?.name || alloc.assetId}
                    </span>
                    <span className="font-mono font-bold text-electric-blue">
                      {alloc.weightPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={alloc.weightPercent}
                    onChange={(e) => {
                      const newAllocations = [...config.allocations];
                      newAllocations[idx] = {
                        ...alloc,
                        weightPercent: Number(e.target.value),
                      };
                      onChange({ allocations: newAllocations });
                    }}
                    className="w-full accent-electric-blue cursor-pointer"
                  />
                </div>
              ))}
            </div>

            {/* Sum validation status */}
            <div className="flex items-center justify-between text-xs font-mono">
              <span
                className={
                  Math.abs(portfolioSum - 100) < 0.5
                    ? "text-emerald-700 font-bold"
                    : "text-rose-600 font-bold"
                }
              >
                Suma total: {portfolioSum}%{" "}
                {Math.abs(portfolioSum - 100) < 0.5
                  ? "✓ (Válida)"
                  : "✗ (Debe sumar exactamente 100%)"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4. Período Histórico */}
      <div className="pt-2 border-t border-line-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <label className="font-heading text-xs font-bold text-dark flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-text-muted" />
            <span>Período histórico de análisis</span>
          </label>
          <p className="text-[11px] text-text-muted font-sans">
            Base mensual verificada: Enero 2020 a Enero 2025 (incluye ciclo
            COVID, rally 2021 y corrección 2022).
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => onChange({ periodPreset: "3Y" })}
            className={`px-3 py-1.5 rounded-xs border transition-colors ${
              config.periodPreset === "3Y"
                ? "bg-dark text-white border-dark font-bold"
                : "bg-white text-text-muted border-line-subtle hover:border-dark hover:text-dark"
            }`}
          >
            Últimos 3 Años
          </button>

          <button
            type="button"
            onClick={() => onChange({ periodPreset: "5Y" })}
            className={`px-3 py-1.5 rounded-xs border transition-colors ${
              config.periodPreset === "5Y"
                ? "bg-dark text-white border-dark font-bold"
                : "bg-white text-text-muted border-line-subtle hover:border-dark hover:text-dark"
            }`}
          >
            Últimos 5 Años
          </button>

          <button
            type="button"
            onClick={() => onChange({ periodPreset: "ALL" })}
            className={`px-3 py-1.5 rounded-xs border transition-colors ${
              config.periodPreset === "ALL"
                ? "bg-dark text-white border-dark font-bold"
                : "bg-white text-text-muted border-line-subtle hover:border-dark hover:text-dark"
            }`}
          >
            Todo el histórico
          </button>
        </div>
      </div>
    </div>
  );
}
