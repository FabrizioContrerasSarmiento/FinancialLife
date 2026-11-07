"use client";

import React from "react";
import { Budget, BudgetResult } from "@/lib/budget/types";
import {
  normalizeToMonthly,
  FREQUENCY_LABELS,
} from "@/lib/budget/normalization";
import { getCategoryLabel } from "@/lib/budget/categories";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Trash2,
  TrendingUp,
  Lock,
  ShoppingBag,
  PiggyBank,
} from "lucide-react";
import { AddItemKind } from "./AddItemModal";
import { ConceptHelp } from "@/components/ui/concept-help";

export interface FundsStructureTabProps {
  onEditItem: (group:"incomes"|"expenses"|"savings"|"goals",id:string)=>void;
  budget: Budget;
  result: BudgetResult;
  onOpenAddModal: (kind: AddItemKind) => void;
  onDeleteItem: (
    collection: "incomes" | "expenses" | "savings" | "goals",
    id: string,
  ) => void;
}

export function FundsStructureTab({
  budget,
  result,
  onOpenAddModal,
  onDeleteItem,
  onEditItem,
}: FundsStructureTabProps) {
  const { currency, totalIncome } = result;

  const fixedExpenses = budget.expenses.filter((e) => e.type === "FIXED");
  const variableExpenses = budget.expenses.filter((e) => e.type === "VARIABLE");

  return (
    <div className="space-y-6">
      {/* 1. INGRESOS */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-line-subtle bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-emerald-100 rounded-xs text-emerald-700">
              <TrendingUp className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  1. Ingresos
                </h3>
                <ConceptHelp
                  term="Ingresos netos"
                  description="Todo el dinero que entra a tu bolsillo de forma regular (sueldo, honorarios, rentas u otros ingresos)."
                />
                <span className="font-mono text-[10px] px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xs">
                  {budget.incomes.length} fuentes
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Salarios, honorarios freelance, dividendos y cualquier entrada
                recurrente.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono tracking-wider text-text-muted block">
                Subtotal Mensual
              </span>
              <span className="font-mono text-base font-extrabold text-emerald-700">
                {formatCurrency(result.totalIncome, currency)}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenAddModal("INCOME")}
              className="flex items-center gap-1.5 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar</span>
            </Button>
          </div>
        </div>

        {budget.incomes.length === 0 ? (
          <div className="p-8 text-center text-text-muted text-xs">
            No cargaste ningún ingreso aún. Agregá al menos una fuente para
            comenzar.
          </div>
        ) : (
          <div className="divide-y divide-line-subtle overflow-x-auto">
            {budget.incomes.map((inc) => {
              const monthly = normalizeToMonthly(inc.amount, inc.frequency);
              return (
                <div
                  key={inc.id}
                  className="px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-dark truncate">
                        {inc.name}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 bg-soft-blue text-electric-blue rounded-xs shrink-0">
                        {getCategoryLabel(inc.category)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">
                      {formatCurrency(inc.amount, currency)} ·{" "}
                      {FREQUENCY_LABELS[inc.frequency]}
                    </span>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-dark block">
                        {formatCurrency(monthly, currency)}
                        <span className="text-[10px] text-text-muted font-normal ml-0.5">
                          /mes
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">
                        {totalIncome > 0
                          ? formatPercent((monthly / totalIncome) * 100)
                          : "0%"}
                      </span>
                    </div>

                    <button type="button" onClick={()=>onEditItem("incomes",inc.id)} className="text-xs text-electric-blue underline">Editar</button>
                  <button
                      type="button"
                      onClick={() => onDeleteItem("incomes", inc.id)}
                      className="p-1.5 text-text-muted hover:text-error rounded-xs transition-colors"
                      title="Eliminar ingreso"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. GASTOS FIJOS */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-line-subtle bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-blue-100 rounded-xs text-blue-700">
              <Lock className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  2. Gastos Fijos (Compromisos)
                </h3>
                <ConceptHelp
                  term="Gastos fijos"
                  description="Obligaciones mensuales indispensables y predecibles que no podés eludir fácilmente (alquiler, expensas, servicios)."
                />
                <span className="font-mono text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-xs">
                  {fixedExpenses.length} ítems
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Alquiler, servicios, expensas, deudas, suscripciones y costos
                estructurales.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono tracking-wider text-text-muted block">
                Subtotal Mensual
              </span>
              <span className="font-mono text-base font-extrabold text-dark">
                {formatCurrency(result.totalFixedExpenses, currency)}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenAddModal("FIXED_EXPENSE")}
              className="flex items-center gap-1.5 text-xs text-blue-700 border-blue-300 hover:bg-blue-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar</span>
            </Button>
          </div>
        </div>

        {fixedExpenses.length === 0 ? (
          <div className="p-8 text-center text-text-muted text-xs">
            No registraste gastos fijos. Agregá tus costos estructurales.
          </div>
        ) : (
          <div className="divide-y divide-line-subtle overflow-x-auto">
            {fixedExpenses.map((exp) => {
              const monthly = normalizeToMonthly(exp.amount, exp.frequency);
              return (
                <div
                  key={exp.id}
                  className="px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-dark truncate">
                        {exp.name}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 bg-blue-50 text-blue-800 border border-blue-200 rounded-xs shrink-0">
                        {getCategoryLabel(exp.category)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">
                      {formatCurrency(exp.amount, currency)} ·{" "}
                      {FREQUENCY_LABELS[exp.frequency]}
                    </span>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-dark block">
                        {formatCurrency(monthly, currency)}
                        <span className="text-[10px] text-text-muted font-normal ml-0.5">
                          /mes
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">
                        {totalIncome > 0
                          ? formatPercent((monthly / totalIncome) * 100)
                          : "0%"}
                      </span>
                    </div>

                    <button type="button" onClick={()=>onEditItem("expenses",exp.id)} className="text-xs text-electric-blue underline">Editar</button>
                  <button
                      type="button"
                      onClick={() => onDeleteItem("expenses", exp.id)}
                      className="p-1.5 text-text-muted hover:text-error rounded-xs transition-colors"
                      title="Eliminar gasto fijo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. GASTOS VARIABLES */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-line-subtle bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-amber-100 rounded-xs text-amber-700">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  3. Gastos Variables (Consumo)
                </h3>
                <ConceptHelp
                  term="Gastos variables"
                  description="Gastos del día a día que varían según tus hábitos y consumo (comidas afuera, entretenimiento, compras)."
                />
                <span className="font-mono text-[10px] px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-xs">
                  {variableExpenses.length} ítems
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Supermercado, transporte, salidas, ocio, salud, ropa y consumo
                cotidiano.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono tracking-wider text-text-muted block">
                Subtotal Mensual
              </span>
              <span className="font-mono text-base font-extrabold text-dark">
                {formatCurrency(result.totalVariableExpenses, currency)}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenAddModal("VARIABLE_EXPENSE")}
              className="flex items-center gap-1.5 text-xs text-amber-800 border-amber-300 hover:bg-amber-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar</span>
            </Button>
          </div>
        </div>

        {variableExpenses.length === 0 ? (
          <div className="p-8 text-center text-text-muted text-xs">
            No registraste gastos variables aún.
          </div>
        ) : (
          <div className="divide-y divide-line-subtle overflow-x-auto">
            {variableExpenses.map((exp) => {
              const monthly = normalizeToMonthly(exp.amount, exp.frequency);
              return (
                <div
                  key={exp.id}
                  className="px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-dark truncate">
                        {exp.name}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 bg-amber-50 text-amber-800 border border-amber-200 rounded-xs shrink-0">
                        {getCategoryLabel(exp.category)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">
                      {formatCurrency(exp.amount, currency)} ·{" "}
                      {FREQUENCY_LABELS[exp.frequency]}
                    </span>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-dark block">
                        {formatCurrency(monthly, currency)}
                        <span className="text-[10px] text-text-muted font-normal ml-0.5">
                          /mes
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">
                        {totalIncome > 0
                          ? formatPercent((monthly / totalIncome) * 100)
                          : "0%"}
                      </span>
                    </div>

                    <button type="button" onClick={()=>onEditItem("expenses",exp.id)} className="text-xs text-electric-blue underline">Editar</button>
                  <button
                      type="button"
                      onClick={() => onDeleteItem("expenses", exp.id)}
                      className="p-1.5 text-text-muted hover:text-error rounded-xs transition-colors"
                      title="Eliminar gasto variable"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. AHORRO Y METAS */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-line-subtle bg-surface-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-purple-100 rounded-xs text-purple-700">
              <PiggyBank className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  4. Ahorro y Metas Financieras
                </h3>
                <ConceptHelp
                  term="Ahorro programado y metas"
                  description="Dinero que decidís apartar mes a mes para metas a mediano o largo plazo antes de gastarlo."
                />
                <span className="font-mono text-[10px] px-1.5 py-0.5 bg-purple-50 text-purple-800 border border-purple-200 rounded-xs">
                  {budget.savings.length + budget.goals.length} asignaciones
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Fondo de emergencia, aportes a inversiones, metas de viaje, auto
                o vivienda.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono tracking-wider text-text-muted block">
                Subtotal Mensual
              </span>
              <span className="font-mono text-base font-extrabold text-purple-700">
                {formatCurrency(
                  result.totalSavings + result.totalGoalAllocations,
                  currency,
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenAddModal("SAVINGS")}
                className="flex items-center gap-1.5 text-xs text-electric-blue border-blue-300 hover:bg-soft-blue"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ahorro</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenAddModal("GOAL")}
                className="flex items-center gap-1.5 text-xs text-purple-700 border-purple-300 hover:bg-purple-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Meta</span>
              </Button>
            </div>
          </div>
        </div>

        {budget.savings.length === 0 && budget.goals.length === 0 ? (
          <div className="p-8 text-center text-text-muted text-xs">
            No tenés asignaciones de ahorro ni metas programadas.
          </div>
        ) : (
          <div className="divide-y divide-line-subtle overflow-x-auto">
            {/* Savings */}
            {budget.savings.map((sav) => {
              const monthly = normalizeToMonthly(sav.amount, sav.frequency);
              return (
                <div
                  key={sav.id}
                  className="px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-dark truncate">
                        {sav.name}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 bg-soft-blue text-electric-blue rounded-xs shrink-0">
                        {getCategoryLabel(sav.type)}
                      </span>
                      {sav.currentBalance && (
                        <span className="font-mono text-[10px] px-1 py-0.2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xs shrink-0">
                          Colchón:{" "}
                          {formatCurrency(sav.currentBalance, currency)}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">
                      {formatCurrency(sav.amount, currency)} ·{" "}
                      {FREQUENCY_LABELS[sav.frequency]}
                    </span>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-electric-blue block">
                        {formatCurrency(monthly, currency)}
                        <span className="text-[10px] text-text-muted font-normal ml-0.5">
                          /mes
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">
                        {totalIncome > 0
                          ? formatPercent((monthly / totalIncome) * 100)
                          : "0%"}
                      </span>
                    </div>

                    <button type="button" onClick={()=>onEditItem("savings",sav.id)} className="text-xs text-electric-blue underline">Editar</button>
                  <button
                      type="button"
                      onClick={() => onDeleteItem("savings", sav.id)}
                      className="p-1.5 text-text-muted hover:text-error rounded-xs transition-colors"
                      title="Eliminar ahorro"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Goals */}
            {budget.goals.map((goal) => {
              const monthly = normalizeToMonthly(goal.amount, goal.frequency);
              return (
                <div
                  key={goal.id}
                  className="px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-dark truncate">
                        {goal.name}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xs shrink-0">
                        Meta: {getCategoryLabel(goal.category ?? "GOALS")}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">
                      {formatCurrency(goal.amount, currency)} ·{" "}
                      {FREQUENCY_LABELS[goal.frequency]}
                    </span>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-purple-700 block">
                        {formatCurrency(monthly, currency)}
                        <span className="text-[10px] text-text-muted font-normal ml-0.5">
                          /mes
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-text-muted">
                        {totalIncome > 0
                          ? formatPercent((monthly / totalIncome) * 100)
                          : "0%"}
                      </span>
                    </div>

                    <button type="button" onClick={()=>onEditItem("goals",goal.id)} className="text-xs text-electric-blue underline">Editar</button>
                  <button
                      type="button"
                      onClick={() => onDeleteItem("goals", goal.id)}
                      className="p-1.5 text-text-muted hover:text-error rounded-xs transition-colors"
                      title="Eliminar aporte a meta"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
