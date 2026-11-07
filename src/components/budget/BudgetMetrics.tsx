"use client";

import React from "react";
import { BudgetResult } from "@/lib/budget/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import {
  TrendingUp,
  ArrowDownRight,
  PiggyBank,
  Target,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface BudgetMetricsProps {
  result: BudgetResult;
}

export function BudgetMetrics({ result }: BudgetMetricsProps) {
  const {
    currency,
    totalIncome,
    totalExpenses,
    totalSavings,
    totalGoalAllocations,
    availableMoney,
    ratios,
    expenseTypeBreakdown,
    zeroBased,
  } = result;

  const isDeficit = availableMoney < 0;
  const isBalanced = zeroBased.isBalanced;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {/* 1. Ingresos Totales */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-hidden group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
            Ingresos Totales
          </span>
          <TrendingUp className="w-4 h-4 text-emerald-600" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-dark tracking-tight">
          {formatCurrency(totalIncome, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
          <span className="font-mono text-[11px] text-emerald-600 font-semibold">
            100%
          </span>
          <span>base de cálculo</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 opacity-60" />
      </div>

      {/* 2. Gastos Totales */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-hidden group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
            Gastos Totales
          </span>
          <ArrowDownRight className="w-4 h-4 text-hot-orange" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-dark tracking-tight">
          {formatCurrency(totalExpenses, currency)}
        </div>
        <div className="mt-1 flex items-center justify-between text-xs text-text-muted font-mono text-[11px]">
          <span>
            Fijos {formatPercent(expenseTypeBreakdown.fixedPercentOfIncome)}
          </span>
          <span>·</span>
          <span>
            Var. {formatPercent(expenseTypeBreakdown.variablePercentOfIncome)}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-hot-orange opacity-60" />
      </div>

      {/* 3. Ahorro Programado */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-hidden group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
            Ahorro Programado
          </span>
          <PiggyBank className="w-4 h-4 text-electric-blue" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-electric-blue tracking-tight">
          {formatCurrency(totalSavings, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
          <span className="font-mono text-[11px] text-electric-blue font-bold">
            {formatPercent(ratios.savingsRate)}0
          </span>
          <span>tasa de ahorro</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-electric-blue opacity-60" />
      </div>

      {/* 4. Asignado a Metas */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-hidden group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
            Asignado a Metas
          </span>
          <Target className="w-4 h-4 text-purple-600" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-purple-700 tracking-tight">
          {formatCurrency(totalGoalAllocations, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
          <span className="font-mono text-[11px] text-purple-600 font-bold">
            {formatPercent(ratios.goalsRate)}
          </span>
          <span>hacia tus metas</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600 opacity-60" />
      </div>

      {/* 5. Margen Disponible */}
      <div
        className={cn(
          "border rounded-xs p-4 shadow-xs relative overflow-hidden group",
          isDeficit
            ? "bg-rose-50/50 border-rose-200"
            : isBalanced
              ? "bg-emerald-50/40 border-emerald-200"
              : "bg-soft-blue/40 border-line-strong",
        )}
      >
        <div className="flex items-center justify-between text-text-muted mb-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
            Margen Disponible
          </span>
          <Scale
            className={cn(
              "w-4 h-4",
              isDeficit
                ? "text-rose-600"
                : isBalanced
                  ? "text-emerald-600"
                  : "text-electric-blue",
            )}
          />
        </div>
        <div
          className={cn(
            "font-mono text-xl sm:text-2xl font-extrabold tracking-tight",
            isDeficit
              ? "text-rose-700"
              : isBalanced
                ? "text-emerald-700"
                : "text-electric-blue",
          )}
        >
          {formatCurrency(availableMoney, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
          <span
            className={cn(
              "font-mono text-[11px] font-bold",
              isDeficit
                ? "text-rose-600"
                : isBalanced
                  ? "text-emerald-600"
                  : "text-electric-blue",
            )}
          >
            {isBalanced
              ? "Exacto"
              : isDeficit
                ? `${formatPercent(Math.abs(ratios.availableRatio))} deficit`
                : `${formatPercent(ratios.availableRatio)} libre`}
          </span>
          <span className="truncate">
            {isBalanced
              ? "Base Cero"
              : isDeficit
                ? "requiere ajuste"
                : "sin asignar"}
          </span>
        </div>
        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 h-0.5",
            isDeficit
              ? "bg-rose-600"
              : isBalanced
                ? "bg-emerald-600"
                : "bg-electric-blue",
          )}
        />
      </div>
    </div>
  );
}
