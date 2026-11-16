"use client";

import React from "react";
import {
  LongTermProjectionInput,
  ScenarioComparison,
  SensitivityMatrix,
} from "@/lib/projections/types";
import { formatCurrency } from "@/lib/currency/formatter";
import {
  calculateScenarios,
  calculateSensitivity,
} from "@/lib/projections/scenarios";
import { Sparkles, Scale, Info } from "lucide-react";
import { ConceptHelp } from "@/components/ui/concept-help";
import { cn } from "@/lib/utils";

export interface ProjectionScenariosTabProps {
  input: LongTermProjectionInput;
}

export function ProjectionScenariosTab({ input }: ProjectionScenariosTabProps) {
  const { currency } = input;
  const isInvesting = input.isInvesting ?? input.expectedAnnualRate !== 0;

  const scenarios: ScenarioComparison = calculateScenarios(input);
  const sensitivity: SensitivityMatrix = calculateSensitivity(input);

  const { conservative, base, optimistic, deltaNominal, summary } = scenarios;

  return (
    <div className="space-y-6">
      {/* 1. COMPARATIVA DE ESCENARIOS */}
      {isInvesting && <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line-subtle">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-soft-blue text-electric-blue rounded-xs">
              <Scale className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  Comparativa de Escenarios: Conservador vs Base vs Optimista
                </h3>
                <ConceptHelp
                  term="Escenarios de rentabilidad"
                  description="Compara qué pasaría si tus inversiones rinden menos de lo esperado (conservador), lo previsto (base) o más (optimista)."
                />
              </div>
              <p className="text-xs text-text-muted">
                Diferencias acumuladas bajo distintos supuestos de rentabilidad
                anual.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-text-muted">
            Diferencial: +{formatCurrency(deltaNominal, currency)}
          </span>
        </div>

        {/* 3 Scenario Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Conservador */}
          <div className="bg-surface-subtle border border-line-subtle rounded-xs p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-secondary">
                Escenario Conservador
              </span>
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-white border border-line-subtle rounded-xs text-text-secondary">
                {conservative.annualRate}% anual
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-[10px] text-text-muted uppercase block">
                  Capital Nominal Final
                </span>
                <span className="text-base font-extrabold text-dark">
                  {formatCurrency(conservative.nominalFinalValue, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-line-subtle">
                <span className="text-text-muted">Valor Real:</span>
                <span className="font-bold text-dark">
                  {formatCurrency(conservative.realFinalValue, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Crecimiento:</span>
                <span className="font-bold text-purple-700">
                  {formatCurrency(conservative.totalGrowth, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Multiplicador:</span>
                <span className="font-bold text-electric-blue">
                  {conservative.growthMultiplier}×
                </span>
              </div>
            </div>
          </div>

          {/* Base */}
          <div className="bg-white border-2 border-electric-blue rounded-xs p-4 space-y-3 shadow-xs relative">
            <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-electric-blue flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Escenario Base</span>
              </span>
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-soft-blue text-electric-blue rounded-xs">
                {base.annualRate}% anual
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-[10px] text-text-muted uppercase block">
                  Capital Nominal Final
                </span>
                <span className="text-base font-extrabold text-electric-blue">
                  {formatCurrency(base.nominalFinalValue, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-line-subtle">
                <span className="text-text-muted">Valor Real:</span>
                <span className="font-bold text-dark">
                  {formatCurrency(base.realFinalValue, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Crecimiento:</span>
                <span className="font-bold text-purple-700">
                  {formatCurrency(base.totalGrowth, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Multiplicador:</span>
                <span className="font-bold text-electric-blue">
                  {base.growthMultiplier}×
                </span>
              </div>
            </div>
          </div>

          {/* Optimista */}
          <div className="bg-surface-subtle border border-line-subtle rounded-xs p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-800">
                Escenario Optimista
              </span>
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xs">
                {optimistic.annualRate}% anual
              </span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-[10px] text-text-muted uppercase block">
                  Capital Nominal Final
                </span>
                <span className="text-base font-extrabold text-dark">
                  {formatCurrency(optimistic.nominalFinalValue, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-line-subtle">
                <span className="text-text-muted">Valor Real:</span>
                <span className="font-bold text-dark">
                  {formatCurrency(optimistic.realFinalValue, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Crecimiento:</span>
                <span className="font-bold text-purple-700">
                  {formatCurrency(optimistic.totalGrowth, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Multiplicador:</span>
                <span className="font-bold text-emerald-700">
                  {optimistic.growthMultiplier}×
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Narrative summary */}
        <div className="p-3 bg-surface-subtle border border-line-subtle rounded-xs text-xs text-text-secondary flex items-center gap-2">
          <Info className="w-4 h-4 text-electric-blue shrink-0" />
          <span>{summary}</span>
        </div>
      </div>}

      {/* 2. MATRIZ DE SENSIBILIDAD */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sensibilidad por Aporte */}
        <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Sensibilidad: Monto de Aporte Periódico
              </span>
              <ConceptHelp
                term="Sensibilidad de aporte"
                description="Muestra el impacto en tu capital final si aumentás o reducís tu esfuerzo de ahorro mensual."
              />
            </div>
            <span className="font-mono text-[10px] text-text-muted">
              Mismo plazo y tasa
            </span>
          </div>
          <div className="divide-y divide-line-subtle font-mono text-xs">
            {sensitivity.contributionSensitivity.map((p) => {
              const isCurrent = p.contribution === input.periodicContribution;
              return (
                <div
                  key={p.contribution}
                  className={cn(
                    "py-2 flex items-center justify-between",
                    isCurrent &&
                      "bg-soft-blue/40 px-2 rounded-xs font-bold text-electric-blue",
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{formatCurrency(p.contribution, currency)}/mes</span>
                    {isCurrent && (
                      <span className="text-[10px] uppercase">(Actual)</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-dark">
                      {formatCurrency(p.nominalFinal, currency)}
                    </span>
                    <span className="text-text-muted text-[11px]">
                      (Real {formatCurrency(p.realFinal, currency)})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sensibilidad por Plazo */}
        <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Sensibilidad: Horizonte Temporal
              </span>
              <ConceptHelp
                term="Sensibilidad de plazo"
                description={isInvesting ? "Muestra cómo cambia el resultado al extender el plazo de aportes y capitalización." : "Muestra cómo cambia el ahorro acumulado al extender el plazo de aportes."}
              />
            </div>
            <span className="font-mono text-[10px] text-text-muted">
              Mismo aporte y tasa
            </span>
          </div>
          <div className="divide-y divide-line-subtle font-mono text-xs">
            {sensitivity.timeSensitivity.map((p) => {
              const isCurrent = p.years === input.durationYears;
              return (
                <div
                  key={p.years}
                  className={cn(
                    "py-2 flex items-center justify-between",
                    isCurrent &&
                      "bg-soft-blue/40 px-2 rounded-xs font-bold text-electric-blue",
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{p.years} años</span>
                    {isCurrent && (
                      <span className="text-[10px] uppercase">(Actual)</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-dark">
                      {formatCurrency(p.nominalFinal, currency)}
                    </span>
                    <span className="text-text-muted text-[11px]">
                      (Crecimiento {formatCurrency(p.totalGrowth, currency)})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
