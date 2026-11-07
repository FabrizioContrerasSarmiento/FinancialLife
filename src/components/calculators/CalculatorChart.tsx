"use client";

import React, { useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { formatNumber } from "@/lib/formatting";

export interface ChartSeries {
  dataKey: string;
  name: string;
  color: string;
  fillColor?: string;
  type?: "area" | "line" | "bar";
}

export interface CalculatorChartProps {
  data: Array<Record<string, unknown>>;
  xAxisKey: string;
  series: ChartSeries[];
  type?: "area" | "line" | "bar";
  height?: number;
  currencySymbol?: string;
  tooltipFormatter?: (value: number, name: string) => [string, string];
  xAxisFormatter?: (value: string | number) => string;
  className?: string;
}

const emptySubscribe = () => () => {};

export function CalculatorChart({
  data,
  xAxisKey,
  series,
  type = "area",
  height = 280,
  currencySymbol = "$",
  tooltipFormatter,
  xAxisFormatter,
  className = "",
}: CalculatorChartProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <div
        className={`w-full bg-surface-subtle/50 border border-line-subtle rounded-xs flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <span className="font-mono text-xs text-text-muted">
          Cargando gráfico...
        </span>
      </div>
    );
  }

  if (data.length === 0) return <p role="status" className="p-6 text-sm text-text-muted">No hay períodos para graficar con estos parámetros.</p>;

  const defaultTooltipFormatter = (val: unknown, name: unknown) => {
    const num = typeof val === "number" ? val : parseFloat(String(val)) || 0;
    const label = String(name ?? "");
    return [`${currencySymbol}${formatNumber(num)}`, label];
  };

  const yAxisFormatter = (val: number) => {
    if (val >= 1_000_000) {
      return `${currencySymbol}${(val / 1_000_000).toFixed(1)}M`;
    }
    if (val >= 1_000) {
      return `${currencySymbol}${(val / 1_000).toFixed(0)}k`;
    }
    return `${currencySymbol}${val}`;
  };

  return (
    <div className={`w-full ${className}`}>
      <div style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === "bar" ? (
            <BarChart
              data={data}
              margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
                vertical={false}
              />
              <XAxis
                dataKey={xAxisKey}
                tickFormatter={xAxisFormatter}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
                fontFamily="var(--font-mono, monospace)"
              />
              <YAxis
                tickFormatter={yAxisFormatter}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                fontFamily="var(--font-mono, monospace)"
              />
              <Tooltip
                formatter={
                  tooltipFormatter
                    ? (val, name) => tooltipFormatter(Number(val), String(name))
                    : defaultTooltipFormatter
                }
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E8F0",
                  borderRadius: "2px",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(10, 15, 46, 0.08)",
                }}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: "12px",
                  fontSize: "12px",
                  fontFamily: "var(--font-mono, monospace)",
                }}
              />
              {series.map((s) => (
                <Bar
                  key={s.dataKey}
                  dataKey={s.dataKey}
                  name={s.name}
                  fill={s.color}
                  radius={[2, 2, 0, 0]}
                />
              ))}
            </BarChart>
          ) : type === "line" ? (
            <LineChart
              data={data}
              margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
                vertical={false}
              />
              <XAxis
                dataKey={xAxisKey}
                tickFormatter={xAxisFormatter}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
                fontFamily="var(--font-mono, monospace)"
              />
              <YAxis
                tickFormatter={yAxisFormatter}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                fontFamily="var(--font-mono, monospace)"
              />
              <Tooltip
                formatter={
                  tooltipFormatter
                    ? (val, name) => tooltipFormatter(Number(val), String(name))
                    : defaultTooltipFormatter
                }
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E8F0",
                  borderRadius: "2px",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(10, 15, 46, 0.08)",
                }}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: "12px",
                  fontSize: "12px",
                  fontFamily: "var(--font-mono, monospace)",
                }}
              />
              {series.map((s) => (
                <Line
                  key={s.dataKey}
                  type="monotone"
                  dataKey={s.dataKey}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          ) : (
            <AreaChart
              data={data}
              margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
            >
              <defs>
                {series.map((s) => (
                  <linearGradient
                    key={`grad-${s.dataKey}`}
                    id={`grad-${s.dataKey}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={s.color} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
                vertical={false}
              />
              <XAxis
                dataKey={xAxisKey}
                tickFormatter={xAxisFormatter}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
                fontFamily="var(--font-mono, monospace)"
              />
              <YAxis
                tickFormatter={yAxisFormatter}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                fontFamily="var(--font-mono, monospace)"
              />
              <Tooltip
                formatter={
                  tooltipFormatter
                    ? (val, name) => tooltipFormatter(Number(val), String(name))
                    : defaultTooltipFormatter
                }
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E8F0",
                  borderRadius: "2px",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(10, 15, 46, 0.08)",
                }}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: "12px",
                  fontSize: "12px",
                  fontFamily: "var(--font-mono, monospace)",
                }}
              />
              {series.map((s) => (
                <Area
                  key={s.dataKey}
                  type="monotone"
                  dataKey={s.dataKey}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={2}
                  fill={s.fillColor || `url(#grad-${s.dataKey})`}
                />
              ))}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
