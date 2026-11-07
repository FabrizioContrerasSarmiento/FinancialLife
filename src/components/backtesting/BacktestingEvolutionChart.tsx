"use client";

import React from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  BacktestingTimelinePoint,
  BacktestingCurrency,
} from "@/lib/backtesting/types";
import { formatCurrency } from "@/lib/currency/formatter";

export interface BacktestingEvolutionChartProps {
  timeline: BacktestingTimelinePoint[];
  currency: BacktestingCurrency;
  strategyName?: string;
  isComparison?: boolean;
  secondaryStrategyName?: string;
}

export function BacktestingEvolutionChart({
  timeline,
  currency,
  isComparison = false,
  secondaryStrategyName = "Capital Inicial",
}: BacktestingEvolutionChartProps) {
  if (!timeline || timeline.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-line-subtle rounded-xs p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line-subtle">
        <div>
          <h3 className="font-heading text-lg font-bold text-dark">
            Evolución histórica en el tiempo
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Comparación visual entre el capital efectivamente aportado y la
            valuación de mercado.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-electric-blue rounded-full" />
            <span className="text-dark font-medium">
              {isComparison ? "Aporte Periódico" : "Valor de la Inversión"}
            </span>
          </div>

          {isComparison && (
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1 bg-hot-orange rounded-full" />
              <span className="text-dark font-medium">
                {secondaryStrategyName}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-slate-400 border-b border-dashed border-slate-500" />
            <span className="text-text-muted">
              Capital Aportado (&quot;Cuánto puse&quot;)
            </span>
          </div>
        </div>
      </div>

      {/* Recharts Area / Line Container */}
      <div className="h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={timeline}
            margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="primaryValGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2638D9" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#2638D9" stopOpacity={0.0} />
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
              minTickGap={30}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                v >= 1000000
                  ? `${(v / 1000000).toFixed(1)}M`
                  : v >= 1000
                    ? `${(v / 1000).toFixed(0)}k`
                    : `${v}`
              }
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as BacktestingTimelinePoint;
                  return (
                    <div className="bg-white p-3 border border-line-strong rounded-xs shadow-technical text-xs font-mono space-y-1.5 min-w-[220px]">
                      <div className="font-bold text-dark border-b border-line-subtle pb-1">
                        {data.label}
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-text-muted">
                          Capital aportado:
                        </span>
                        <span className="font-semibold text-slate-700">
                          {formatCurrency(data.totalContributed, currency)}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4 text-electric-blue font-bold">
                        <span>
                          {isComparison
                            ? "Aporte periódico:"
                            : "Valor posición:"}
                        </span>
                        <span>
                          {formatCurrency(data.portfolioValue, currency)}
                        </span>
                      </div>

                      {isComparison &&
                        data.secondaryPortfolioValue !== undefined && (
                          <div className="flex justify-between gap-4 text-hot-orange font-bold">
                            <span>Capital inicial:</span>
                            <span>
                              {formatCurrency(
                                data.secondaryPortfolioValue,
                                currency,
                              )}
                            </span>
                          </div>
                        )}

                      <div className="flex justify-between gap-4 text-text-muted border-t border-line-subtle/60 pt-1 text-[11px]">
                        <span>Caída desde pico:</span>
                        <span
                          className={
                            data.drawdownPercent < -0.01
                              ? "text-rose-600 font-semibold"
                              : "text-emerald-700 font-semibold"
                          }
                        >
                          {data.drawdownPercent.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Total Capital Contributed (Benchmark Line) */}
            <Line
              type="stepAfter"
              dataKey="totalContributed"
              stroke="#94A3B8"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={false}
            />

            {/* Primary Strategy Value (Area + Line) */}
            <Area
              type="monotone"
              dataKey="portfolioValue"
              stroke="#2638D9"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#primaryValGrad)"
              isAnimationActive={true}
            />

            {/* Optional Secondary Strategy Comparison Line */}
            {isComparison && (
              <Line
                type="monotone"
                dataKey="secondaryPortfolioValue"
                stroke="#EA580C"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={true}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
