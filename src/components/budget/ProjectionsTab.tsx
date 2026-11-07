"use client";

import React from "react";
import { BudgetResult } from "@/lib/budget/types";
import { formatCurrency } from "@/lib/currency/formatter";
import { CalculatorChart } from "@/components/calculators";
import { ConceptHelp } from "@/components/ui/concept-help";
import { Calendar, TrendingUp } from "lucide-react";

export interface ProjectionsTabProps {
  result: BudgetResult;
}

export function ProjectionsTab({ result }: ProjectionsTabProps) {
  const { currency, projection } = result;
  const { threeMonths, sixMonths, twelveMonths, points } = projection;

  // Prepare chart series data
  const chartData = points.map((p) => ({
    period: p.label,
    Ahorro: p.cumulativeSavings,
    Metas: p.cumulativeGoals,
    Disponible: Math.max(0, p.cumulativeAvailable),
    Gastos: p.cumulativeExpenses,
  }));

  const chartSeries = [
    {
      dataKey: "Ahorro",
      name: "Ahorro Acumulado",
      color: "#2638D9",
      fillColor: "#2638D920",
      type: "area" as const,
    },
    {
      dataKey: "Metas",
      name: "Metas Acumuladas",
      color: "#9333EA",
      fillColor: "#9333EA20",
      type: "area" as const,
    },
    {
      dataKey: "Disponible",
      name: "Disponible Acumulado",
      color: "#10B981",
      fillColor: "#10B98115",
      type: "area" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 3 Horizon Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 3 Meses */}
        <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-electric-blue" />
              <span>Horizonte 3 Meses</span>
            </span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 bg-soft-blue text-electric-blue rounded-xs">
              Corto Plazo
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-text-secondary">Ahorro Acumulado:</span>
              <span className="font-bold text-electric-blue">
                {formatCurrency(threeMonths.cumulativeSavings, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Aportes a Metas:</span>
              <span className="font-bold text-purple-700">
                {formatCurrency(threeMonths.cumulativeGoals, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Excedente Libre:</span>
              <span className="font-bold text-emerald-700">
                {formatCurrency(
                  Math.max(0, threeMonths.cumulativeAvailable),
                  currency,
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-line-subtle flex justify-between text-sm font-sans">
              <span className="font-bold text-dark">Total Acumulado:</span>
              <strong className="font-mono font-extrabold text-dark">
                {formatCurrency(threeMonths.totalSavedAndAccumulated, currency)}
              </strong>
            </div>
          </div>
        </div>

        {/* 6 Meses */}
        <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Horizonte 6 Meses</span>
            </span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 bg-blue-50 text-blue-800 rounded-xs">
              Medio Año
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-text-secondary">Ahorro Acumulado:</span>
              <span className="font-bold text-electric-blue">
                {formatCurrency(sixMonths.cumulativeSavings, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Aportes a Metas:</span>
              <span className="font-bold text-purple-700">
                {formatCurrency(sixMonths.cumulativeGoals, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Excedente Libre:</span>
              <span className="font-bold text-emerald-700">
                {formatCurrency(
                  Math.max(0, sixMonths.cumulativeAvailable),
                  currency,
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-line-subtle flex justify-between text-sm font-sans">
              <span className="font-bold text-dark">Total Acumulado:</span>
              <strong className="font-mono font-extrabold text-dark">
                {formatCurrency(sixMonths.totalSavedAndAccumulated, currency)}
              </strong>
            </div>
          </div>
        </div>

        {/* 12 Meses */}
        <div className="bg-white border-2 border-electric-blue/50 rounded-xs shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-hot-orange" />
                <span>Horizonte 12 Meses</span>
              </span>
              <ConceptHelp
                term="Capacidad anual acumulada"
                description="La suma de todo el dinero que retendrías al cabo de un año sumando ahorro, metas y excedentes disponibles."
              />
            </div>
            <span className="font-mono text-[10px] px-1.5 py-0.2 bg-orange-50 text-hot-orange rounded-xs font-bold">
              1 Año Completo
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-text-secondary">Ahorro Acumulado:</span>
              <span className="font-bold text-electric-blue">
                {formatCurrency(twelveMonths.cumulativeSavings, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Aportes a Metas:</span>
              <span className="font-bold text-purple-700">
                {formatCurrency(twelveMonths.cumulativeGoals, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Excedente Libre:</span>
              <span className="font-bold text-emerald-700">
                {formatCurrency(
                  Math.max(0, twelveMonths.cumulativeAvailable),
                  currency,
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-line-subtle flex justify-between text-sm font-sans">
              <span className="font-bold text-dark">Total Acumulado:</span>
              <strong className="font-mono font-extrabold text-electric-blue">
                {formatCurrency(
                  twelveMonths.totalSavedAndAccumulated,
                  currency,
                )}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Projection Area Chart */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-line-subtle">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-emerald-100 rounded-xs text-emerald-700">
              <TrendingUp className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  Curva de Acumulación Anual (12 Meses)
                </h3>
                <ConceptHelp
                  term="Acumulación a 12 meses"
                  description="Proyección matemática que muestra cómo se acumula tu capital a lo largo de un año manteniendo este presupuesto."
                />
              </div>
              <p className="text-xs text-text-muted">
                Evolución mensual proyectada de tu ahorro, aportes a metas y
                capital libre.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-text-muted">
            Flujos Acumulados
          </span>
        </div>

        <CalculatorChart
          data={chartData}
          xAxisKey="period"
          series={chartSeries}
          height={320}
          currencySymbol={currency}
        />
      </div>
    </div>
  );
}
