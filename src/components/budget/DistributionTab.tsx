"use client";

import React from "react";
import { BudgetResult } from "@/lib/budget/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { PieChart, ShieldCheck, Layers, BarChart3, Info } from "lucide-react";
import { ConceptHelp } from "@/components/ui/concept-help";
import { cn } from "@/lib/utils";

export interface DistributionTabProps {
  result: BudgetResult;
}

export function DistributionTab({ result }: DistributionTabProps) {
  const {
    currency,
    totalExpenses,
    rule503020,
    categoryBreakdown,
    expenseTypeBreakdown,
    ratios,
  } = result;

  return (
    <div className="space-y-6">
      {/* 1. MODELO 50/30/20 */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-line-subtle">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-soft-blue rounded-xs text-electric-blue">
              <PieChart className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  Distribución Estructural (Referencia 50/30/20)
                </h3>
                <ConceptHelp
                  term="Regla 50/30/20"
                  description="Guía práctica que sugiere destinar alrededor del 50% de tus ingresos a necesidades fijas, 30% a gastos variables y 20% a ahorro o metas."
                />
              </div>
              <p className="text-xs text-text-muted">
                Marco de referencia financiero neutral para contrastar tus
                proporciones de gastos fijos, variables y ahorro.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 bg-surface-subtle text-text-secondary border border-line-subtle rounded-xs shrink-0">
            Regla Informativa
          </span>
        </div>

        {/* 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          {/* Fijos (Necesidades - 50%) */}
          <div className="bg-surface-subtle border border-line-subtle rounded-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="font-mono text-xs font-bold text-dark uppercase tracking-wider">
                  Gastos Fijos
                </span>
                <ConceptHelp
                  term="Gastos fijos (50%)"
                  description="Compromisos indispensables del mes como alquiler, servicios, seguros y deudas."
                />
              </div>
              <span className="font-mono text-xs text-text-muted">
                Ref. 50%
              </span>
            </div>
            <div>
              <div className="font-mono text-xl font-extrabold text-dark">
                {formatPercent(rule503020.needsActualPercent)}
              </div>
              <div className="text-xs text-text-secondary font-mono mt-0.5">
                {formatCurrency(rule503020.needsAmount, currency)}
              </div>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-line-subtle h-2 rounded-xs overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, rule503020.needsActualPercent)}%`,
                }}
              />
            </div>
            <div className="text-[11px] text-text-muted flex justify-between font-mono">
              <span>
                {rule503020.needsDiffAmount >= 0 ? "+" : ""}
                {formatCurrency(rule503020.needsDiffAmount, currency)}
              </span>
              <span>vs meta 50%</span>
            </div>
          </div>

          {/* Variables (Deseos - 30%) */}
          <div className="bg-surface-subtle border border-line-subtle rounded-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="font-mono text-xs font-bold text-dark uppercase tracking-wider">
                  Gastos Variables
                </span>
                <ConceptHelp
                  term="Gastos variables (30%)"
                  description="Gastos de estilo de vida que podés regular según el mes: salidas, ocio, compras."
                />
              </div>
              <span className="font-mono text-xs text-text-muted">
                Ref. 30%
              </span>
            </div>
            <div>
              <div className="font-mono text-xl font-extrabold text-dark">
                {formatPercent(rule503020.wantsActualPercent)}
              </div>
              <div className="text-xs text-text-secondary font-mono mt-0.5">
                {formatCurrency(rule503020.wantsAmount, currency)}
              </div>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-line-subtle h-2 rounded-xs overflow-hidden">
              <div
                className="bg-hot-orange h-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, rule503020.wantsActualPercent)}%`,
                }}
              />
            </div>
            <div className="text-[11px] text-text-muted flex justify-between font-mono">
              <span>
                {rule503020.wantsDiffAmount >= 0 ? "+" : ""}
                {formatCurrency(rule503020.wantsDiffAmount, currency)}
              </span>
              <span>vs meta 30%</span>
            </div>
          </div>

          {/* Ahorro y Metas (Futuro - 20%) */}
          <div className="bg-surface-subtle border border-line-subtle rounded-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="font-mono text-xs font-bold text-dark uppercase tracking-wider">
                  Ahorro y Metas
                </span>
                <ConceptHelp
                  term="Ahorro y metas (20%)"
                  description="Fondos destinados a tu colchón de emergencia, inversiones y objetivos futuros."
                />
              </div>
              <span className="font-mono text-xs text-text-muted">
                Ref. 20%
              </span>
            </div>
            <div>
              <div className="font-mono text-xl font-extrabold text-electric-blue">
                {formatPercent(rule503020.savingsAndGoalsActualPercent)}
              </div>
              <div className="text-xs text-text-secondary font-mono mt-0.5">
                {formatCurrency(rule503020.savingsAndGoalsAmount, currency)}
              </div>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-line-subtle h-2 rounded-xs overflow-hidden">
              <div
                className="bg-electric-blue h-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, rule503020.savingsAndGoalsActualPercent)}%`,
                }}
              />
            </div>
            <div className="text-[11px] text-text-muted flex justify-between font-mono">
              <span>
                {rule503020.savingsAndGoalsDiffAmount >= 0 ? "+" : ""}
                {formatCurrency(rule503020.savingsAndGoalsDiffAmount, currency)}
              </span>
              <span>vs meta 20%</span>
            </div>
          </div>
        </div>

        {/* Informative takeaway */}
        <div className="mt-4 p-3 bg-white border border-line-subtle rounded-xs flex items-center gap-2 text-xs text-text-secondary">
          <Info className="w-4 h-4 text-electric-blue shrink-0" />
          <span>{rule503020.summary}</span>
        </div>
      </div>

      {/* 2. GASTOS FIJOS VS VARIABLES */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-line-subtle">
          <span className="p-2 bg-amber-100 rounded-xs text-amber-800">
            <Layers className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-extrabold text-base text-dark tracking-tight">
              Estructura de Gastos: Fijos vs Variables
            </h3>
            <p className="text-xs text-text-muted">
              Composición sobre el total de egresos mensuales (
              {formatCurrency(totalExpenses, currency)}).
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {/* Stacked Bar */}
          <div className="w-full h-5 rounded-xs overflow-hidden flex bg-line-subtle">
            <div
              className="bg-blue-600 h-full flex items-center justify-center text-[10px] text-white font-mono font-bold"
              style={{
                width: `${expenseTypeBreakdown.fixedPercentOfExpenses}%`,
              }}
              title={`Fijos: ${formatCurrency(expenseTypeBreakdown.fixedAmount, currency)}`}
            >
              {expenseTypeBreakdown.fixedPercentOfExpenses > 15 &&
                `${formatPercent(expenseTypeBreakdown.fixedPercentOfExpenses)} Fijos`}
            </div>
            <div
              className="bg-hot-orange h-full flex items-center justify-center text-[10px] text-white font-mono font-bold"
              style={{
                width: `${expenseTypeBreakdown.variablePercentOfExpenses}%`,
              }}
              title={`Variables: ${formatCurrency(expenseTypeBreakdown.variableAmount, currency)}`}
            >
              {expenseTypeBreakdown.variablePercentOfExpenses > 15 &&
                `${formatPercent(expenseTypeBreakdown.variablePercentOfExpenses)} Variables`}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-blue-600 rounded-xs shrink-0" />
              <span className="text-text-secondary">Fijos (Rígidos):</span>
              <strong className="text-dark">
                {formatCurrency(expenseTypeBreakdown.fixedAmount, currency)} (
                {formatPercent(expenseTypeBreakdown.fixedPercentOfExpenses)})
              </strong>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <span className="w-3 h-3 bg-hot-orange rounded-xs shrink-0" />
              <span className="text-text-secondary">
                Variables (Flexibles):
              </span>
              <strong className="text-dark">
                {formatCurrency(expenseTypeBreakdown.variableAmount, currency)}{" "}
                ({formatPercent(expenseTypeBreakdown.variablePercentOfExpenses)}
                )
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 3. DESGLOSE POR CATEGORÍAS */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-line-subtle">
          <span className="p-2 bg-emerald-100 rounded-xs text-emerald-800">
            <BarChart3 className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-extrabold text-base text-dark tracking-tight">
              Ranking por Categorías de Gasto
            </h3>
            <p className="text-xs text-text-muted">
              Rubros ordenados por magnitud mensual y porcentaje de tus
              ingresos.
            </p>
          </div>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="p-8 text-center text-text-muted text-xs">
            No hay gastos cargados para categorizar.
          </div>
        ) : (
          <div className="mt-5 space-y-3.5">
            {categoryBreakdown.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-dark">{cat.label}</span>
                    <span
                      className={cn(
                        "font-mono text-[9px] px-1 py-0.2 rounded-xs uppercase",
                        cat.type === "FIXED"
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200",
                      )}
                    >
                      {cat.type === "FIXED" ? "Fijo" : "Variable"}
                    </span>
                    <span className="text-[10px] text-text-muted">
                      ({cat.itemCount} ítem{cat.itemCount > 1 ? "s" : ""})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="font-bold text-dark">
                      {formatCurrency(cat.monthlyAmount, currency)}
                    </span>
                    <span className="text-text-muted text-[11px] w-12 text-right">
                      {formatPercent(cat.percentOfIncome)}
                    </span>
                  </div>
                </div>
                {/* Horizontal Bar */}
                <div className="w-full bg-line-subtle h-2 rounded-xs overflow-hidden">
                  <div
                    className={cn(
                      "h-full transition-all duration-300",
                      cat.type === "FIXED" ? "bg-blue-600" : "bg-hot-orange",
                    )}
                    style={{
                      width: `${Math.min(100, (cat.monthlyAmount / (totalExpenses || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. RUNWAY DE EMERGENCIA */}
      {ratios.runwayMonthsWithEmergencyFund > 0 && (
        <div className="p-4 rounded-xs border border-emerald-200 bg-emerald-50/60 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-xs text-emerald-950">
            <strong>Colchón de tranquilidad (Runway): </strong>
            Con tu fondo de emergencia actual podés cubrir{" "}
            <strong className="font-mono text-emerald-800">
              {ratios.runwayMonthsWithEmergencyFund} meses
            </strong>{" "}
            de tus gastos mensuales completos sin necesidad de ingresos.
          </div>
        </div>
      )}
    </div>
  );
}
