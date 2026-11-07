"use client";

import React, { useState } from "react";
import { LongTermProjectionInput } from "@/lib/projections/types";
import { calculateRetirementProjection } from "@/lib/projections/integrations";
import { formatCurrency } from "@/lib/currency/formatter";
import { persistenceService } from "@/lib/persistence";
import { normalizeToMonthly } from "@/lib/budget/normalization";
import { friendlyError } from "@/lib/errors";
import { calculateBudget } from "@/lib/budget/calculations";
import { Clock, Download, Info } from "lucide-react";
import { ConceptHelp } from "@/components/ui/concept-help";
import { Button } from "@/components/ui/button";

export interface RetirementTabProps {
  input: LongTermProjectionInput;
  onApplyInput: (updated: Partial<LongTermProjectionInput>) => void;
}

export function RetirementTab({ input, onApplyInput }: RetirementTabProps) {
  const {currentAge=30,targetAge=65,safeWithdrawalRate=4}=input.retirement??{};
  const setCurrentAge=(value:number)=>{if(Number.isFinite(value)&&value>=18&&value<=95)onApplyInput({retirement:{currentAge:value,targetAge:Math.max(value+1,targetAge),safeWithdrawalRate}});};
  const setTargetAge=(value:number)=>{if(Number.isFinite(value)&&value>currentAge&&value<=100)onApplyInput({retirement:{currentAge,targetAge:value,safeWithdrawalRate}});};
  const setSafeWithdrawalRate=(value:number)=>{if(Number.isFinite(value)&&value>=0.1&&value<=20)onApplyInput({retirement:{currentAge,targetAge,safeWithdrawalRate:value}});};
  const [importNotification, setImportNotification] = useState<string | null>(
    null,
  );

  const retirement = calculateRetirementProjection({
    currentAge,
    targetRetirementAge: targetAge,
    currentCapital: input.initialCapital,
    monthlyContribution: normalizeToMonthly(input.periodicContribution,input.contributionFrequency),
    expectedAnnualRate: input.expectedAnnualRate,
    annualInflationRate: input.annualInflationRate,
    currency: input.currency,
    safeWithdrawalRate,
  });

  const {
    yearsToRetirement,
    monthlySafeWithdrawalNominal,
    monthlySafeWithdrawalReal,
    annualSafeWithdrawalNominal,
    annualSafeWithdrawalReal,
    projection,
  } = retirement;

  const handleImportFromBudget = async () => {
    try {
    const candidates=(await persistenceService.getBudgets()).filter(b=>b.currency===input.currency);
    if(!candidates.length){setImportNotification("No hay presupuestos guardados en esta moneda. Guardá uno desde Presupuesto.");return;}
    const saved=await persistenceService.getBudget(candidates[0].id);
    const budget=saved.budget;
    const budgetRes = calculateBudget(budget);
    const capacity =
      budgetRes.totalSavings + Math.max(0, budgetRes.availableMoney);
    if (capacity > 0) {
      onApplyInput({
        periodicContribution: capacity,
        contributionFrequency: "MONTHLY",
        durationYears: targetAge - currentAge,
      });
      setImportNotification(
        `Se importó tu capacidad de ahorro mensual (${formatCurrency(capacity, input.currency)}) desde ${saved.name} (${saved.month}).`,
      );
    } else {
      setImportNotification(
        "No se encontraron ahorros programados en tu presupuesto guardado.",
      );
    }
    } catch(error) { setImportNotification(friendlyError(error)); }
  };

  return (
    <div className="space-y-6">
      {/* Intro & Setup */}
      <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line-subtle">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-xs">
              <Clock className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-extrabold text-base text-dark tracking-tight">
                  Planificación Matemática de Retiro
                </h3>
                <ConceptHelp
                  term="Plan de retiro"
                  description="Calcula cuánto capital deberías acumular para vivir de los rendimientos de tus inversiones durante tu jubilación."
                />
              </div>
              <p className="text-xs text-text-muted">
                Proyectá tu patrimonio hacia el retiro y estimá tu renta mensual
                sustentable bajo la regla del 4% (SWR).
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleImportFromBudget}
            className="flex items-center gap-1.5 text-xs text-electric-blue border-blue-300 hover:bg-soft-blue self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Importar último presupuesto</span>
          </Button>
        </div>

        {importNotification && (
          <div className="p-3 bg-soft-blue/50 border border-line-strong rounded-xs text-xs text-dark flex items-center justify-between">
            <span>{importNotification}</span>
            <button
              type="button"
              onClick={() => setImportNotification(null)}
              className="text-text-muted hover:text-dark text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark mb-1">
              Edad Actual
            </label>
            <input
              type="number"
              min="18"
              max="90"
              value={currentAge}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentAge(val);

              }}
              className="w-full bg-white text-dark font-mono text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark mb-1">
              Edad Objetivo de Retiro
            </label>
            <input
              type="number"
              min={currentAge + 1}
              max="100"
              value={targetAge}
              onChange={(e) =>
                setTargetAge(Math.max(currentAge + 1, Number(e.target.value)))
              }
              className="w-full bg-white text-dark font-mono text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Tasa de Retiro Seguro (SWR)
              </label>
              <ConceptHelp
                term="Regla del 4% (SWR)"
                description="Porcentaje anual del fondo acumulado que podrías retirar cada año en tu jubilación sin quedarte sin dinero en el largo plazo."
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1.0"
                max="10.0"
                step="0.5"
                value={safeWithdrawalRate}
                onChange={(e) => setSafeWithdrawalRate(Number(e.target.value))}
                className="w-full bg-white text-dark font-mono text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
              />
              <span className="font-mono text-xs text-text-muted shrink-0">
                % anual
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Results Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Plazo restante */}
        <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-mono text-text-muted uppercase font-bold">
            Horizonte de Acumulación
          </span>
          <div className="font-mono text-2xl font-extrabold text-dark">
            {yearsToRetirement} años
          </div>
          <span className="text-xs text-text-muted block">
            Desde los {currentAge} a los {targetAge} años
          </span>
        </div>

        {/* Capital al Retiro */}
        <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-mono text-text-muted uppercase font-bold">
            Capital Final Proyectado
          </span>
          <div className="font-mono text-2xl font-extrabold text-electric-blue">
            {formatCurrency(projection.nominalFinalValue, input.currency)}
          </div>
          <span className="text-xs text-text-muted block">
            Real: {formatCurrency(projection.realFinalValue, input.currency)}
          </span>
        </div>

        {/* Renta Mensual Nominal */}
        <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-text-muted uppercase font-bold">
              Renta Mensual Nominal ({safeWithdrawalRate}%)
            </span>
            <ConceptHelp
              term="Renta mensual nominal"
              description="El monto bruto mensual que retirarías al momento de retirarte, en la moneda de ese momento futuro."
            />
          </div>
          <div className="font-mono text-2xl font-extrabold text-purple-700">
            {formatCurrency(monthlySafeWithdrawalNominal, input.currency)}
          </div>
          <span className="text-xs text-text-muted block">
            {formatCurrency(annualSafeWithdrawalNominal, input.currency)} / año
          </span>
        </div>

        {/* Renta Mensual Real (Hoy) */}
        <div className="bg-soft-blue/40 border border-line-strong rounded-xs p-4 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-text-muted uppercase font-bold text-electric-blue">
              Poder de Compra Mensual (Hoy)
            </span>
            <ConceptHelp
              term="Renta real equivalente"
              description="Lo que esa renta mensual representaría en bienes y servicios hoy, descontando la inflación acumulada."
            />
          </div>
          <div className="font-mono text-2xl font-extrabold text-electric-blue">
            {formatCurrency(monthlySafeWithdrawalReal, input.currency)}
          </div>
          <span className="text-xs text-text-muted block">
            {formatCurrency(annualSafeWithdrawalReal, input.currency)} / año a
            precios de hoy
          </span>
        </div>
      </div>

      {/* Methodology notice */}
      <div className="p-4 bg-surface-subtle border border-line-subtle rounded-xs flex items-center gap-3 text-xs text-text-secondary">
        <Info className="w-5 h-5 text-electric-blue shrink-0" />
        <p className="leading-relaxed">
          <strong>Regla del 4% (SWR): </strong>
          Es un parámetro histórico de referencia que estima que retirar el 4%
          del capital inicial al año y ajustarlo por inflación permite una
          probabilidad matemática elevada de no agotar el patrimonio durante más
          de 30 años. No considera sistemas de jubilación estatal o reparto
          legal.
        </p>
      </div>
    </div>
  );
}
