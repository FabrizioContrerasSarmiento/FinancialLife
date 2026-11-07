"use client";

import React, { useState } from "react";
import { Budget, BudgetResult } from "@/lib/budget/types";
import { simulateWhatIf } from "@/lib/budget/scenarios";
import { formatCurrency } from "@/lib/currency/formatter";
import { Sliders, RotateCcw, Sparkles, CheckCircle2 } from "lucide-react";
import { ConceptHelp } from "@/components/ui/concept-help";
import { SliderWithInput } from "@/components/ui";
import { getInflationReference } from "@/lib/inflation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface WhatIfTabProps {
  budget: Budget;
  baselineResult: BudgetResult;
}

export function WhatIfTab({ budget, baselineResult }: WhatIfTabProps) {
  const { currency } = baselineResult;

  const [incomeDeltaPercent, setIncomeDeltaPercent] = useState<number>(0);
  const [variableCutPercent, setVariableCutPercent] = useState<number>(0);
  const [fixedCutPercent, setFixedCutPercent] = useState<number>(0);
  const [inflationRate, setInflationRate] = useState<number>(0);

  const simulation = simulateWhatIf(budget, {
    incomeDeltaPercent,
    variableExpenseDeltaPercent: -variableCutPercent,
    fixedExpenseDeltaPercent: -fixedCutPercent,
    annualInflationRate: inflationRate,
  });

  const {
    baseline,
    simulated,
    deltaIncome,
    deltaExpenses,
    deltaAvailable,
    summary,
  } = simulation;

  const handleResetSliders = () => {
    setIncomeDeltaPercent(0);
    setVariableCutPercent(0);
    setFixedCutPercent(0);
    setInflationRate(0);
  };

  const hasModifications =
    incomeDeltaPercent !== 0 ||
    variableCutPercent !== 0 ||
    fixedCutPercent !== 0 ||
    inflationRate !== 0;

  return (
    <div className="space-y-6">
      {/* Introduction Card */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line-subtle">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-purple-100 rounded-xs text-purple-700">
              <Sliders className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  Simulador What-If: Exploración de Sensibilidad
                </h3>
                <ConceptHelp
                  term="Simulador de sensibilidad"
                  description="Permite proyectar qué pasaría con tu dinero disponible si tus ingresos o gastos cambian un determinado porcentaje."
                />
              </div>
              <p className="text-xs text-text-muted">
                Experimentá cómo impacta un aumento salarial, una optimización
                de gastos o la inflación en tu flujo mensual.
              </p>
            </div>
          </div>
          {hasModifications && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetSliders}
              className="flex items-center gap-1.5 text-xs text-text-secondary self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </Button>
          )}
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
          {/* 1. Variación de Ingresos */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold uppercase tracking-wider text-dark">
                  Variación de Ingresos
                </span>
                <ConceptHelp
                  term="Variación de ingresos"
                  description="Aumento o disminución porcentual estimada en tus entradas de dinero (ascenso, nuevo empleo o caída de actividad)."
                />
              </div>
              <span
                className={cn(
                  "font-mono font-bold px-2 py-0.5 rounded-xs text-xs",
                  incomeDeltaPercent > 0
                    ? "bg-emerald-100 text-emerald-800"
                    : incomeDeltaPercent < 0
                      ? "bg-rose-100 text-rose-800"
                      : "bg-surface-subtle text-text-muted",
                )}
              >
                {incomeDeltaPercent > 0 ? "+" : ""}
                {incomeDeltaPercent}%
              </span>
            </div>
            <SliderWithInput
              id="whatif-income-delta"
              value={incomeDeltaPercent}
              onChange={setIncomeDeltaPercent}
              min={-30}
              max={50}
              step={1}
              unit="%"
              inputWidthClass="w-20"
              sliderColorClass="accent-electric-blue"
              marks={[
                { value: -30, label: "-30%" },
                { value: 0, label: "0% (Actual)" },
                { value: 50, label: "+50%" },
              ]}
            />
          </div>

          {/* 2. Recorte en Gastos Variables */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold uppercase tracking-wider text-dark">
                  Optimización Gastos Variables
                </span>
                <ConceptHelp
                  term="Reducción de gastos variables"
                  description="Porcentaje que estimás poder recortar en salidas, compras o delivery para aumentar tu ahorro."
                />
              </div>
              <span
                className={cn(
                  "font-mono font-bold px-2 py-0.5 rounded-xs text-xs",
                  variableCutPercent > 0
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-surface-subtle text-text-muted",
                )}
              >
                {variableCutPercent > 0 ? `-${variableCutPercent}%` : "0%"}
              </span>
            </div>
            <SliderWithInput
              id="whatif-var-cut"
              value={variableCutPercent}
              onChange={setVariableCutPercent}
              min={0}
              max={50}
              step={1}
              unit="%"
              inputWidthClass="w-20"
              sliderColorClass="accent-hot-orange"
              marks={[
                { value: 0, label: "0% (Sin recorte)" },
                { value: 25, label: "-25%" },
                { value: 50, label: "-50% (Austeridad)" },
              ]}
            />
          </div>

          {/* 3. Recorte en Gastos Fijos */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold uppercase tracking-wider text-dark">
                  Renegociación Gastos Fijos
                </span>
                <ConceptHelp
                  term="Reducción de gastos fijos"
                  description="Ahorro logrado al dar de baja suscripciones en desuso, renegociar tarifas o reducir costos estructurales."
                />
              </div>
              <span
                className={cn(
                  "font-mono font-bold px-2 py-0.5 rounded-xs text-xs",
                  fixedCutPercent > 0
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-surface-subtle text-text-muted",
                )}
              >
                {fixedCutPercent > 0 ? `-${fixedCutPercent}%` : "0%"}
              </span>
            </div>
            <SliderWithInput
              id="whatif-fixed-cut"
              value={fixedCutPercent}
              onChange={setFixedCutPercent}
              min={0}
              max={25}
              step={1}
              unit="%"
              inputWidthClass="w-20"
              sliderColorClass="accent-blue-600"
              marks={[
                { value: 0, label: "0% (Fijo actual)" },
                { value: 10, label: "-10%" },
                { value: 25, label: "-25% (Mudanza/Bajas)" },
              ]}
            />
          </div>

          {/* 4. Inflación Anual Proyectada */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold uppercase tracking-wider text-dark">
                  Inflación Anual Proyectada
                </span>
                <ConceptHelp
                  term="Inflación anual proyectada"
                  description="Aumento de precios esperado que encarecería tus gastos mensuales a lo largo del año."
                  reference={getInflationReference(currency)}
                />
              </div>
              <span
                className={cn(
                  "font-mono font-bold px-2 py-0.5 rounded-xs text-xs",
                  inflationRate > 0
                    ? "bg-amber-100 text-amber-800"
                    : "bg-surface-subtle text-text-muted",
                )}
              >
                {inflationRate}% anual
              </span>
            </div>
            <SliderWithInput
              id="whatif-inflation-rate"
              value={inflationRate}
              onChange={setInflationRate}
              min={0}
              max={60}
              step={1}
              unit="%"
              inputWidthClass="w-20"
              sliderColorClass="accent-purple-600"
              marks={[
                { value: 0, label: "0%" },
                { value: 25, label: "25%" },
                { value: 60, label: "60%" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Baseline (Actual) */}
        <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-line-subtle">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted">
              Escenario Actual (Línea Base)
            </span>
            <span className="font-mono text-xs text-text-muted">Real</span>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-text-secondary">Ingresos Totales:</span>
              <span className="font-bold text-dark">
                {formatCurrency(baseline.totalIncome, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Gastos Totales:</span>
              <span className="font-bold text-dark">
                {formatCurrency(baseline.totalExpenses, currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Ahorro y Metas:</span>
              <span className="font-bold text-purple-700">
                {formatCurrency(
                  baseline.totalSavings + baseline.totalGoalAllocations,
                  currency,
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-line-subtle flex justify-between text-sm">
              <span className="font-bold text-dark font-sans">
                Margen Disponible:
              </span>
              <span
                className={cn(
                  "font-extrabold",
                  baseline.availableMoney >= 0
                    ? "text-emerald-700"
                    : "text-rose-700",
                )}
              >
                {formatCurrency(baseline.availableMoney, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Simulated */}
        <div className="bg-white border-2 border-electric-blue rounded-xs shadow-xs p-5 space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-line-subtle">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-electric-blue flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Escenario Simulado</span>
            </span>
            <span className="font-mono text-[10px] px-2 py-0.5 bg-soft-blue text-electric-blue font-bold rounded-xs">
              What-If Activo
            </span>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Ingresos Simulados:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-dark">
                  {formatCurrency(simulated.totalIncome, currency)}
                </span>
                {deltaIncome !== 0 && (
                  <span
                    className={cn(
                      "text-[10px]",
                      deltaIncome > 0 ? "text-emerald-600" : "text-rose-600",
                    )}
                  >
                    ({deltaIncome > 0 ? "+" : ""}
                    {formatCurrency(deltaIncome, currency)})
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Gastos Simulados:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-dark">
                  {formatCurrency(simulated.totalExpenses, currency)}
                </span>
                {deltaExpenses !== 0 && (
                  <span
                    className={cn(
                      "text-[10px]",
                      deltaExpenses < 0 ? "text-emerald-600" : "text-rose-600",
                    )}
                  >
                    ({deltaExpenses > 0 ? "+" : ""}
                    {formatCurrency(deltaExpenses, currency)})
                  </span>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-text-secondary">Ahorro y Metas:</span>
              <span className="font-bold text-purple-700">
                {formatCurrency(
                  simulated.totalSavings + simulated.totalGoalAllocations,
                  currency,
                )}
              </span>
            </div>

            <div className="pt-2 border-t border-line-subtle flex justify-between items-center text-sm">
              <span className="font-bold text-dark font-sans">
                Margen Disponible:
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "font-extrabold",
                    simulated.availableMoney >= 0
                      ? "text-emerald-700"
                      : "text-rose-700",
                  )}
                >
                  {formatCurrency(simulated.availableMoney, currency)}
                </span>
                {deltaAvailable !== 0 && (
                  <span
                    className={cn(
                      "font-mono text-xs font-bold px-1.5 py-0.5 rounded-xs",
                      deltaAvailable > 0
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800",
                    )}
                  >
                    {deltaAvailable > 0 ? "+" : ""}
                    {formatCurrency(deltaAvailable, currency)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Summary Callout */}
      <div className="p-4 rounded-xs border border-line-strong bg-soft-blue/40 flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-electric-blue shrink-0" />
        <p className="text-xs text-dark leading-relaxed">
          {summary}{" "}
          <span className="text-text-muted">
            En un horizonte de 12 meses, este diferencial representa un impacto
            acumulado de{" "}
            <strong className="font-mono text-dark font-bold">
              {formatCurrency(deltaAvailable * 12, currency)}
            </strong>
            .
          </span>
        </p>
      </div>
    </div>
  );
}
