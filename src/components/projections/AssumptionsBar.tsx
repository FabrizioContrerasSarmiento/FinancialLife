"use client";

import React from "react";
import { LongTermProjectionInput } from "@/lib/projections/types";
import { formatCurrency } from "@/lib/currency/formatter";
import { FREQUENCY_LABELS } from "@/lib/budget/normalization";
import { ConceptHelp } from "@/components/ui/concept-help";
import { Info, SlidersHorizontal } from "lucide-react";

export interface AssumptionsBarProps {
  input: LongTermProjectionInput;
}

export function AssumptionsBar({ input }: AssumptionsBarProps) {
  const {
    initialCapital,
    periodicContribution,
    contributionFrequency,
    durationYears,
    expectedAnnualRate,
    annualInflationRate,
    currency,
    contributionGrowthStrategy,
    annualContributionGrowthRate,
  } = input;
  const isInvesting = input.isInvesting ?? expectedAnnualRate !== 0;

  return (
    <div className="space-y-2">
      {/* Assumptions Pill Bar */}
      <div className="bg-surface-subtle border border-line-subtle rounded-xs p-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 text-text-muted">
          <SlidersHorizontal className="w-3.5 h-3.5 text-dark" />
          <span className="font-bold text-dark uppercase tracking-wider text-[11px]">
            Supuestos Activos:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-text-secondary">
          <div>
            <span className="text-text-muted">Cap. Inicial:</span>{" "}
            <strong className="text-dark">
              {formatCurrency(initialCapital, currency)}
            </strong>
          </div>
          <div>
            <span className="text-text-muted">Aporte:</span>{" "}
            <strong className="text-dark">
              {formatCurrency(periodicContribution, currency)} (
              {FREQUENCY_LABELS[contributionFrequency]})
            </strong>
            {contributionGrowthStrategy === "GROWING" &&
              annualContributionGrowthRate && (
                <span className="text-electric-blue ml-1 font-bold">
                  (+{annualContributionGrowthRate}%/año)
                </span>
              )}
          </div>
          {isInvesting ? <div className="flex items-center gap-1">
            <span className="text-text-muted">Tasa Asumida:</span>{" "}
            <strong className="text-dark">{expectedAnnualRate}% anual</strong>
            <ConceptHelp
              term="Tasa anual asumida"
              description="El crecimiento anual que suponemos para esta simulación."
            />
          </div> : <div><span className="text-text-muted">Ahorro:</span>{" "}<strong className="text-dark">sin rendimiento</strong></div>}
          <div className="flex items-center gap-1">
            <span className="text-text-muted">Inflación Asumida:</span>{" "}
            <strong className="text-dark">{annualInflationRate}% anual</strong>
            <ConceptHelp
              term="Inflación anual asumida"
              description="La inflación que suponemos para estimar cuánto perdería poder de compra el dinero."
            />
          </div>
          <div>
            <span className="text-text-muted">Plazo:</span>{" "}
            <strong className="text-dark">{durationYears} años</strong>
          </div>
        </div>
      </div>

      {/* Uncertainty contextual disclaimer */}
      <div className="flex items-center gap-2 px-1 text-[11px] text-text-muted">
        <Info className="w-3.5 h-3.5 text-electric-blue shrink-0" />
        <span>
          <strong>Nota de simulación: </strong>
          Los resultados son proyecciones matemáticas calculadas bajo los
          supuestos ingresados. {isInvesting ? "El rendimiento no está garantizado ni es una predicción de mercado." : "La simulación usa rendimiento 0% y mantiene la inflación como factor separado."}
        </span>
      </div>
    </div>
  );
}
