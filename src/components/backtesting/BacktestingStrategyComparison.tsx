"use client";

import React from "react";
import {
  BacktestingMetrics,
  BacktestingCurrency,
} from "@/lib/backtesting/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { ArrowLeftRight, Info } from "lucide-react";

export interface BacktestingStrategyComparisonProps {
  primaryMetrics: BacktestingMetrics;
  secondaryMetrics: BacktestingMetrics;
  currency: BacktestingCurrency;
  primaryName?: string;
  secondaryName?: string;
}

export function BacktestingStrategyComparison({
  primaryMetrics,
  secondaryMetrics,
  currency,
  primaryName = "Aporte Periódico (DCA)",
  secondaryName = "Capital Inicial (Lump Sum)",
}: BacktestingStrategyComparisonProps) {
  const isPrimaryHigher =
    primaryMetrics.finalValue > secondaryMetrics.finalValue;
  const isSecondaryHigher =
    secondaryMetrics.finalValue > primaryMetrics.finalValue;
  const diffValue = Math.abs(
    primaryMetrics.finalValue - secondaryMetrics.finalValue,
  );

  return (
    <div className="bg-white border border-line-subtle rounded-xs p-6 space-y-5">
      <div className="space-y-1 pb-3 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-xs bg-orange-100 flex items-center justify-center text-hot-orange">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
          <h3 className="font-heading text-lg font-bold text-dark">
            Comparación neutral de estrategias
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed font-sans">
          Contraste objetivo entre ingresar el dinero de forma escalonada
          (Aporte Periódico) versus ingresarlo en un único momento (Capital
          Inicial).
        </p>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-line-subtle text-text-muted uppercase tracking-wider text-[11px]">
              <th className="py-2.5 pr-4">Métrica Financiera</th>
              <th className="py-2.5 px-4 text-electric-blue font-bold">
                {primaryName}
              </th>
              <th className="py-2.5 pl-4 text-hot-orange font-bold">
                {secondaryName}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle/60">
            {/* Capital Aportado */}
            <tr>
              <td className="py-3 pr-4 font-sans text-dark font-medium">
                Capital Aportado (&quot;Cuánto puse&quot;)
              </td>
              <td className="py-3 px-4 font-bold text-dark">
                {formatCurrency(primaryMetrics.totalContributed, currency)}
              </td>
              <td className="py-3 pl-4 font-bold text-dark">
                {formatCurrency(secondaryMetrics.totalContributed, currency)}
              </td>
            </tr>

            {/* Valor Final */}
            <tr>
              <td className="py-3 pr-4 font-sans text-dark font-medium">
                Valor Final Acumulado
              </td>
              <td className="py-3 px-4 font-bold text-electric-blue text-sm">
                {formatCurrency(primaryMetrics.finalValue, currency)}
              </td>
              <td className="py-3 pl-4 font-bold text-hot-orange text-sm">
                {formatCurrency(secondaryMetrics.finalValue, currency)}
              </td>
            </tr>

            {/* Resultado Neto */}
            <tr>
              <td className="py-3 pr-4 font-sans text-dark font-medium">
                Resultado Neto (Ganancia/Pérdida)
              </td>
              <td
                className={`py-3 px-4 font-bold ${primaryMetrics.netProfit >= 0 ? "text-emerald-700" : "text-rose-600"}`}
              >
                {primaryMetrics.netProfit >= 0 ? "+" : ""}
                {formatCurrency(primaryMetrics.netProfit, currency)}
              </td>
              <td
                className={`py-3 pl-4 font-bold ${secondaryMetrics.netProfit >= 0 ? "text-emerald-700" : "text-rose-600"}`}
              >
                {secondaryMetrics.netProfit >= 0 ? "+" : ""}
                {formatCurrency(secondaryMetrics.netProfit, currency)}
              </td>
            </tr>

            {/* Rendimiento Acumulado */}
            <tr>
              <td className="py-3 pr-4 font-sans text-dark font-medium">
                Rendimiento Acumulado (%)
              </td>
              <td className="py-3 px-4 font-bold text-dark">
                {primaryMetrics.cumulativeReturnPercent >= 0 ? "+" : ""}
                {formatPercent(primaryMetrics.cumulativeReturnPercent)}
              </td>
              <td className="py-3 pl-4 font-bold text-dark">
                {secondaryMetrics.cumulativeReturnPercent >= 0 ? "+" : ""}
                {formatPercent(secondaryMetrics.cumulativeReturnPercent)}
              </td>
            </tr>

            {/* CAGR Anualizado */}
            <tr>
              <td className="py-3 pr-4 font-sans text-dark font-medium">
                Rendimiento Anualizado (CAGR)
              </td>
              <td className="py-3 px-4 font-bold text-dark">
                {primaryMetrics.annualizedReturnPercent >= 0 ? "+" : ""}
                {formatPercent(primaryMetrics.annualizedReturnPercent)}
              </td>
              <td className="py-3 pl-4 font-bold text-dark">
                {secondaryMetrics.annualizedReturnPercent >= 0 ? "+" : ""}
                {formatPercent(secondaryMetrics.annualizedReturnPercent)}
              </td>
            </tr>

            {/* Caída Máxima */}
            <tr>
              <td className="py-3 pr-4 font-sans text-dark font-medium">
                Caída Máxima Histórica (Drawdown)
              </td>
              <td className="py-3 px-4 font-bold text-rose-600">
                {formatPercent(primaryMetrics.maxDrawdownPercent)}
              </td>
              <td className="py-3 pl-4 font-bold text-rose-600">
                {formatPercent(secondaryMetrics.maxDrawdownPercent)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Strictly Neutral Educational Synthesis */}
      <div className="p-4 bg-surface-subtle/70 border border-line-subtle rounded-xs space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-dark">
          <Info className="w-3.5 h-3.5 text-electric-blue shrink-0" />
          <span>Observación objetiva del resultado</span>
        </div>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed font-sans">
          {isPrimaryHigher && (
            <>
              En este período analizado, la estrategia de{" "}
              <strong>{primaryName}</strong> finalizó con un valor superior de{" "}
              {formatCurrency(diffValue, currency)} respecto a {secondaryName}.
              Esto se debió a que los aportes escalonados lograron adquirir
              cuotapartes a precios más bajos durante caídas intermedias del
              mercado.
            </>
          )}
          {isSecondaryHigher && (
            <>
              En este período analizado, la estrategia de{" "}
              <strong>{secondaryName}</strong> finalizó con un valor superior de{" "}
              {formatCurrency(diffValue, currency)} respecto a {primaryName}.
              Esto suele ocurrir en mercados con tendencia predominantemente
              alcista, donde tener todo el capital trabajando desde el primer
              día captura el crecimiento completo de la serie.
            </>
          )}
          {!isPrimaryHigher && !isSecondaryHigher && (
            <>
              En este período analizado, ambas alternativas arrojaron un
              resultado monetario prácticamente equivalente.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
