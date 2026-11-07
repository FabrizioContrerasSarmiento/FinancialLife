"use client";

import React from "react";
import {
  BacktestingMetrics as MetricsType,
  BacktestingCurrency,
} from "@/lib/backtesting/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { ConceptHelp } from "@/components/ui/concept-help";
import {
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  Clock,
  TrendingUp,
} from "lucide-react";

export interface BacktestingMetricsProps {
  metrics: MetricsType;
  currency: BacktestingCurrency;
  strategyName?: string;
}

export function BacktestingMetrics({
  metrics,
  currency,
}: BacktestingMetricsProps) {
  const isProfit = metrics.netProfit >= 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="font-heading text-lg font-bold text-dark">
          Resultados de la simulación
        </h3>
        <span className="font-mono text-xs text-text-muted">
          Período: {metrics.startDate} a {metrics.endDate} (
          {metrics.totalPeriods} meses · {metrics.durationYears} años)
        </span>
      </div>

      {/* Grid of Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Capital Aportado */}
        <div className="bg-white p-4 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-text-muted uppercase tracking-wider">
              Capital aportado
            </span>
            <ConceptHelp
              term="Capital aportado"
              description="Total de dinero que efectivamente pusiste de tu bolsillo a lo largo de todo el período simulado."
            />
          </div>
          <div className="font-mono text-2xl font-extrabold text-dark tracking-tight">
            {formatCurrency(metrics.totalContributed, currency)}
          </div>
          <span className="text-[11px] text-text-muted font-sans block">
            &quot;Cuánto puse en total&quot;
          </span>
        </div>

        {/* 2. Valor Final */}
        <div className="bg-white p-4 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-text-muted uppercase tracking-wider">
              Valor final
            </span>
            <ConceptHelp
              term="Valor final"
              description="Monto acumulado en la inversión al final del período según las cotizaciones reales del mercado."
            />
          </div>
          <div className="font-mono text-2xl font-extrabold text-dark tracking-tight">
            {formatCurrency(metrics.finalValue, currency)}
          </div>
          <span className="text-[11px] text-text-muted font-sans block">
            &quot;Cuánto valía mi inversión al final&quot;
          </span>
        </div>

        {/* 3. Ganancia / Pérdida Neta */}
        <div className="bg-white p-4 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-text-muted uppercase tracking-wider">
              Resultado neto
            </span>
            <ConceptHelp
              term="Resultado neto"
              description="Diferencia matemática entre el valor final de la posición y el dinero aportado de tu bolsillo."
            />
          </div>
          <div
            className={`font-mono text-2xl font-extrabold flex items-center gap-1 ${
              isProfit ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            {isProfit ? (
              <ArrowUpRight className="w-5 h-5 shrink-0" />
            ) : (
              <ArrowDownRight className="w-5 h-5 shrink-0" />
            )}
            <span>
              {isProfit ? "+" : ""}
              {formatCurrency(metrics.netProfit, currency)}
            </span>
          </div>
          <span className="text-[11px] text-text-muted font-sans block">
            {isProfit ? "Ganancia bruta acumulada" : "Pérdida sobre capital"}
          </span>
        </div>

        {/* 4. Rendimiento Acumulado */}
        <div className="bg-white p-4 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-text-muted uppercase tracking-wider">
              Rendimiento acumulado
            </span>
            <ConceptHelp
              term="Rendimiento acumulado"
              description="Porcentaje total de crecimiento sobre el dinero aportado durante todo el plazo analizado."
            />
          </div>
          <div
            className={`font-mono text-2xl font-extrabold ${
              metrics.cumulativeReturnPercent >= 0
                ? "text-emerald-700"
                : "text-rose-600"
            }`}
          >
            {metrics.cumulativeReturnPercent >= 0 ? "+" : ""}
            {formatPercent(metrics.cumulativeReturnPercent)}
          </div>
          <span className="text-[11px] text-text-muted font-sans block">
            Variación porcentual total
          </span>
        </div>
      </div>

      {/* Secondary Metrics Row: CAGR, Drawdown, Recovery */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Rendimiento Anualizado (CAGR) */}
        <div className="bg-white p-3.5 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-text-muted font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-electric-blue" />
              <span>Rendimiento anualizado (CAGR)</span>
            </span>
            <ConceptHelp
              term="CAGR"
              description="Rendimiento anualizado aproximado que permite comparar períodos de distinta duración."
            />
          </div>
          <div className="font-mono text-lg font-bold text-dark">
            {metrics.annualizedReturnPercent >= 0 ? "+" : ""}
            {formatPercent(metrics.annualizedReturnPercent)} anual
          </div>
          <span className="text-[11px] text-text-muted block">
            Tasa anual promedio compuesta
          </span>
        </div>

        {/* Caída Máxima (Drawdown) */}
        <div className="bg-white p-3.5 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-text-muted font-bold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              <span>Caída máxima (Drawdown)</span>
            </span>
            <ConceptHelp
              term="Caída máxima"
              description="La mayor pérdida porcentual desde un pico histórico hasta el siguiente mínimo antes de recuperarse."
            />
          </div>
          <div className="font-mono text-lg font-bold text-rose-600">
            {formatPercent(metrics.maxDrawdownPercent)}
          </div>
          <span className="text-[11px] text-text-muted block">
            Mayor retroceso sufrido en el período
          </span>
        </div>

        {/* Período de Recuperación */}
        <div className="bg-white p-3.5 border border-line-subtle rounded-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-text-muted font-bold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-electric-blue" />
              <span>Recuperación de la caída</span>
            </span>
            <ConceptHelp
              term="Período de recuperación"
              description="Tiempo en meses transcurrido desde el punto más bajo hasta volver a alcanzar el valor previo a la caída."
            />
          </div>
          <div className="font-mono text-lg font-bold text-dark">
            {metrics.isRecovered
              ? `${metrics.recoveryPeriodMonths ?? 0} meses`
              : "En proceso al cierre"}
          </div>
          <span className="text-[11px] text-text-muted block">
            {metrics.isRecovered
              ? "Recuperó el pico anterior"
              : "No alcanzó a recuperar antes del final"}
          </span>
        </div>
      </div>
    </div>
  );
}
