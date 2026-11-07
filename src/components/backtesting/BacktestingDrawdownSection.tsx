"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  BacktestingTimelinePoint,
  BacktestingMetrics,
} from "@/lib/backtesting/types";
import { formatPercent } from "@/lib/currency/formatter";
import { ShieldAlert, AlertTriangle } from "lucide-react";

export interface BacktestingDrawdownSectionProps {
  timeline: BacktestingTimelinePoint[];
  metrics: BacktestingMetrics;
}

export function BacktestingDrawdownSection({
  timeline,
  metrics,
}: BacktestingDrawdownSectionProps) {
  if (!timeline || timeline.length === 0) return null;

  return (
    <div className="bg-white border border-line-subtle rounded-xs p-6 space-y-5">
      <div className="space-y-1.5 pb-4 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-xs bg-rose-100 flex items-center justify-center text-rose-700">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <h3 className="font-heading text-lg font-bold text-dark">
            ¿Qué tan fuerte fue la caída? (Drawdown Histórico)
          </h3>
        </div>
        <p className="text-sm text-text-muted leading-relaxed font-sans">
          El drawdown muestra cuánto cayó la inversión desde su punto más alto
          previo antes de volver a recuperarse.
        </p>
      </div>

      {/* Key Drawdown Event Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 bg-surface-subtle/60 border border-line-subtle rounded-xs space-y-0.5">
          <span className="font-mono text-[11px] text-text-muted uppercase block">
            Pico antes de la baja
          </span>
          <span className="font-mono text-sm font-bold text-dark block">
            {metrics.maxDrawdownPeakDate || "—"}
          </span>
          <span className="text-[11px] text-text-muted">
            Punto máximo anterior
          </span>
        </div>

        <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xs space-y-0.5">
          <span className="font-mono text-[11px] text-rose-800 uppercase block">
            Piso de la caída
          </span>
          <span className="font-mono text-sm font-bold text-rose-700 block">
            {metrics.maxDrawdownTroughDate || "—"} (
            {formatPercent(metrics.maxDrawdownPercent)})
          </span>
          <span className="text-[11px] text-rose-600">
            Máximo retroceso alcanzado
          </span>
        </div>

        <div className="p-3 bg-surface-subtle/60 border border-line-subtle rounded-xs space-y-0.5">
          <span className="font-mono text-[11px] text-text-muted uppercase block">
            Tiempo de recuperación
          </span>
          <span className="font-mono text-sm font-bold text-dark block">
            {metrics.isRecovered
              ? `${metrics.recoveryPeriodMonths ?? 0} meses tras el piso`
              : "Aún en recuperación al cierre"}
          </span>
          <span className="text-[11px] text-text-muted">
            {metrics.isRecovered
              ? "Volvió al nivel previo"
              : "Ciclo no finalizado"}
          </span>
        </div>
      </div>

      {/* Recharts Area Drawdown */}
      <div className="space-y-1.5 pt-2">
        <div className="flex items-center justify-between text-xs font-mono text-text-muted">
          <span>Trayectoria de retroceso desde el máximo (% acumulado)</span>
          <span className="text-rose-600 font-semibold">
            Caída máxima: {formatPercent(metrics.maxDrawdownPercent)}
          </span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={timeline}
              margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="backtestDdGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.05} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0.35} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748B" }}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
                interval="preserveStartEnd"
                minTickGap={35}
              />

              <YAxis
                domain={["auto", 0]}
                tick={{ fontSize: 11, fill: "#64748B" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as BacktestingTimelinePoint;
                    return (
                      <div className="bg-white p-2.5 border border-line-strong rounded-xs shadow-technical text-xs font-mono space-y-1">
                        <div className="font-bold text-dark">{data.label}</div>
                        <div className="text-rose-600 font-semibold">
                          Caída desde pico:{" "}
                          {formatPercent(data.drawdownPercent)}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              <Area
                type="monotone"
                dataKey="drawdownPercent"
                stroke="#EF4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#backtestDdGrad)"
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="pt-2 flex items-center gap-2 text-xs text-text-muted italic">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        <span>
          Las caídas históricas ilustran las dificultades reales del camino
          pasado, pero no constituyen una predicción ni garantizan que una caída
          futura sea similar.
        </span>
      </div>
    </div>
  );
}
