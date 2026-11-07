"use client";

import React from "react";
import { ProjectionResult } from "@/lib/projections/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { CalculatorChart } from "@/components/calculators";
import {
  TrendingUp,
  PieChart,
  ShieldAlert,
  Award,
  CheckCircle2,
} from "lucide-react";
import { ConceptHelp } from "@/components/ui/concept-help";
import { cn } from "@/lib/utils";

export interface ProjectionEvolutionTabProps {
  result: ProjectionResult;
}

export function ProjectionEvolutionTab({
  result,
}: ProjectionEvolutionTabProps) {
  const {
    currency,
    yearlyEvolution,
    initialCapital,
    totalContributions,
    totalGrowth,
    nominalFinalValue,
    realFinalValue,
    contributionsSharePercent,
    growthSharePercent,
    initialSharePercent,
    purchasingPowerRatio,
    purchasingPowerLossAmount,
    milestones,
    durationYears,
    inflationRate,
  } = result;

  // Prepare chart series data
  const chartData = yearlyEvolution.map((p) => ({
    period: p.label,
    Nominal: p.endingBalance,
    Real: p.inflationAdjustedValue,
    Aportado: p.cumulativeContributions,
  }));

  const chartSeries = [
    {
      dataKey: "Nominal",
      name: "Capital Nominal",
      color: "#2638D9",
      fillColor: "#2638D918",
      type: "area" as const,
    },
    {
      dataKey: "Real",
      name: "Poder Adquisitivo Real",
      color: "#FF6A00",
      fillColor: "#FF6A0012",
      type: "area" as const,
    },
    {
      dataKey: "Aportado",
      name: "Total Aportado",
      color: "#4B5563",
      fillColor: "#4B556310",
      type: "line" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Gráfico Principal */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line-subtle">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-soft-blue text-electric-blue rounded-xs">
              <TrendingUp className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  Curva de Crecimiento Patrimonial
                </h3>
                <ConceptHelp
                  term="Curva patrimonial"
                  description="Compara cómo aumenta el monto en tu cuenta (nominal) frente a cuánto podrías comprar con él considerando la inflación (real)."
                />
              </div>
              <p className="text-xs text-text-muted">
                Comparación entre capital nominal acumulado, poder adquisitivo
                real y esfuerzo de aportes.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-text-muted">
            Horizonte {durationYears} años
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

      {/* 2. Desglose Aportes vs Crecimiento */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-line-subtle">
          <span className="p-1.5 bg-purple-100 text-purple-700 rounded-xs">
            <PieChart className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-base text-dark tracking-tight">
                Origen del Capital Final: ¿Cuánto pusiste vs cuánto creció?
              </h3>
              <ConceptHelp
                term="Composición del capital"
                description="Muestra qué proporción de tu dinero final proviene de tus propios ahorros y cuánto fue generado por los intereses acumulados."
              />
            </div>
            <p className="text-xs text-text-muted">
              Composición porcentual del capital proyectado (
              {formatCurrency(nominalFinalValue, currency)}).
            </p>
          </div>
        </div>

        {/* Stacked Composition Bar */}
        <div className="w-full h-6 rounded-xs overflow-hidden flex bg-line-subtle">
          {initialSharePercent > 0 && (
            <div
              className="bg-gray-700 h-full flex items-center justify-center text-[10px] text-white font-mono font-bold"
              style={{ width: `${initialSharePercent}%` }}
              title={`Inicial: ${formatCurrency(initialCapital, currency)} (${initialSharePercent}%)`}
            >
              {initialSharePercent > 10 && `${initialSharePercent}%`}
            </div>
          )}
          {contributionsSharePercent > 0 && (
            <div
              className="bg-dark h-full flex items-center justify-center text-[10px] text-white font-mono font-bold"
              style={{ width: `${contributionsSharePercent}%` }}
              title={`Aportes: ${formatCurrency(totalContributions, currency)} (${contributionsSharePercent}%)`}
            >
              {contributionsSharePercent > 10 &&
                `${contributionsSharePercent}% Aportes`}
            </div>
          )}
          {growthSharePercent > 0 && (
            <div
              className="bg-electric-blue h-full flex items-center justify-center text-[10px] text-white font-mono font-bold"
              style={{ width: `${growthSharePercent}%` }}
              title={`Crecimiento: ${formatCurrency(totalGrowth, currency)} (${growthSharePercent}%)`}
            >
              {growthSharePercent > 10 && `${growthSharePercent}% Crecimiento`}
            </div>
          )}
        </div>

        {/* Legend Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono pt-1">
          <div className="p-3 bg-surface-subtle border border-line-subtle rounded-xs space-y-1">
            <div className="flex items-center gap-1.5 text-text-muted">
              <span className="w-2.5 h-2.5 bg-gray-700 rounded-xs" />
              <span>Capital Inicial:</span>
            </div>
            <div className="font-bold text-dark text-sm">
              {formatCurrency(initialCapital, currency)}
            </div>
            <div className="text-[10px] text-text-muted">
              {initialSharePercent}% del total
            </div>
          </div>

          <div className="p-3 bg-surface-subtle border border-line-subtle rounded-xs space-y-1">
            <div className="flex items-center gap-1.5 text-text-muted">
              <span className="w-2.5 h-2.5 bg-dark rounded-xs" />
              <span>Aportes Realizados:</span>
            </div>
            <div className="font-bold text-dark text-sm">
              {formatCurrency(totalContributions, currency)}
            </div>
            <div className="text-[10px] text-text-muted">
              {contributionsSharePercent}% del total
            </div>
          </div>

          <div className="p-3 bg-soft-blue/40 border border-line-strong rounded-xs space-y-1">
            <div className="flex items-center gap-1.5 text-electric-blue">
              <span className="w-2.5 h-2.5 bg-electric-blue rounded-xs" />
              <span className="font-bold">Interés Compuesto:</span>
            </div>
            <div className="font-bold text-electric-blue text-sm">
              {formatCurrency(totalGrowth, currency)}
            </div>
            <div className="text-[10px] text-electric-blue">
              {growthSharePercent}% del total
            </div>
          </div>
        </div>
      </div>

      {/* 3. Erosión Inflacionaria & Poder Adquisitivo */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-3">
        <div className="flex items-center gap-2.5 pb-2 border-b border-line-subtle">
          <span className="p-1.5 bg-orange-100 text-hot-orange rounded-xs">
            <ShieldAlert className="w-4 h-4" />
          </span>
          <div className="flex items-center gap-1.5">
            <h3 className="font-extrabold text-base text-dark tracking-tight">
              Impacto de la Inflación en el Poder de Compra
            </h3>
            <ConceptHelp
              term="Erosión inflacionaria"
              description="A medida que los precios suben, la misma cantidad de dinero compra menos bienes en el futuro que hoy."
            />
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          Con una inflación supuesta del{" "}
          <strong className="text-dark">{inflationRate}% anual</strong> durante{" "}
          <strong className="text-dark">{durationYears} años</strong>, el valor
          nominal final de{" "}
          <strong className="font-mono text-dark">
            {formatCurrency(nominalFinalValue, currency)}
          </strong>{" "}
          tendrá un poder adquisitivo equivalente a{" "}
          <strong className="font-mono text-hot-orange">
            {formatCurrency(realFinalValue, currency)}
          </strong>{" "}
          de hoy. La inflación acumulada erosiona un{" "}
          <strong className="font-mono text-dark">
            {formatPercent((1 - purchasingPowerRatio) * 100)}
          </strong>{" "}
          ({formatCurrency(purchasingPowerLossAmount, currency)}) del poder de
          compra teórico.
        </p>
      </div>

      {/* 4. Hitos Matemáticos Alcanzados */}
      {milestones.length > 0 && (
        <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-line-subtle">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-xs">
              <Award className="w-4 h-4" />
            </span>
            <h3 className="font-extrabold text-base text-dark tracking-tight">
              Hitos de Capital en la Línea Temporal
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "p-3 rounded-xs border text-xs font-mono space-y-1",
                  m.isAchieved
                    ? "bg-emerald-50/50 border-emerald-200 text-emerald-950"
                    : "bg-surface-subtle border-line-subtle text-text-muted opacity-60",
                )}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold truncate">{m.label}</span>
                  {m.isAchieved && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                </div>
                <div className="font-extrabold text-dark text-sm">
                  {formatCurrency(m.targetAmount, currency)}
                </div>
                <div className="text-[10px] text-text-secondary">
                  {m.isAchieved
                    ? `Alcanzado en Año ${m.yearAchieved}`
                    : "No alcanzado en plazo"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
