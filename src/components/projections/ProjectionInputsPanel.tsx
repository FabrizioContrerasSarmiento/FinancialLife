"use client";

import React from "react";
import { LongTermProjectionInput } from "@/lib/projections/types";
import { Frequency } from "@/lib/finance/types";
import { NumberInput, PercentageInput, SavingsInvestmentChoice } from "@/components/calculators";
import { FREQUENCY_LABELS } from "@/lib/budget/normalization";
import { ConceptHelp, SliderWithInput } from "@/components/ui";
import { getInflationReference, getRateReference } from "@/lib/inflation/references";
import { Sliders, ArrowUpRight } from "lucide-react";

export interface ProjectionInputsPanelProps {
  input: LongTermProjectionInput;
  onChange: (updated: Partial<LongTermProjectionInput>) => void;
}

export function ProjectionInputsPanel({
  input,
  onChange,
}: ProjectionInputsPanelProps) {
  const isGrowing = input.contributionGrowthStrategy === "GROWING";

  return (
    <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-soft-blue text-electric-blue rounded-xs">
            <Sliders className="w-4 h-4" />
          </span>
          <h3 className="font-extrabold text-base text-dark tracking-tight">
            Parámetros de Simulación
          </h3>
        </div>
        <span className="font-mono text-xs text-text-muted">
          Ajuste en tiempo real
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* 1. Capital Inicial */}
        <NumberInput
          label="Capital Inicial"
          value={input.initialCapital}
          onChange={(val) => onChange({ initialCapital: val })}
          prefix={input.currency}
          hint="Ahorro disponible hoy"
          conceptHelp={{
            description: "El monto de dinero con el que comenzás tu proyección hoy.",
          }}
        />

        {/* 2. Aporte Periódico */}
        <NumberInput
          label="Dinero que Aportás"
          value={input.periodicContribution}
          onChange={(val) => onChange({ periodicContribution: val })}
          prefix={input.currency}
          hint="Aporte regular"
          conceptHelp={{
            description: "Monto que sumás periódicamente para acelerar el crecimiento de tu ahorro.",
          }}
        />

        {/* 3. Frecuencia de Aporte */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-baseline">
            <div className="flex items-center gap-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Frecuencia de Aporte
              </label>
              <ConceptHelp
                term="Frecuencia de aporte"
                description="Cada cuánto tiempo realizás el aporte de dinero a tu plan."
              />
            </div>
            <span className="text-[11px] text-text-muted">
              Periodicidad
            </span>
          </div>
          <select
            value={input.contributionFrequency}
            onChange={(e) =>
              onChange({ contributionFrequency: e.target.value as Frequency })
            }
            className="w-full bg-white text-dark text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue cursor-pointer font-sans"
          >
            {(["MONTHLY", "QUARTERLY", "YEARLY"] as Frequency[]).map((f) => (
              <option key={f} value={f}>
                {FREQUENCY_LABELS[f]}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Horizonte Temporal (Slider + Input numérico editable) */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-baseline">
            <div className="flex items-center gap-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Plazo
              </label>
              <ConceptHelp
                term="Plazo de la proyección"
                description="Cantidad de años durante los cuales se proyecta la acumulación del capital."
              />
            </div>
            <span className="text-[11px] text-text-muted">
              {input.durationYears} años
            </span>
          </div>
          <SliderWithInput
            id="projection-duration-years"
            value={input.durationYears}
            onChange={(val) => onChange({ durationYears: val })}
            min={1}
            max={50}
            step={1}
            unit="años"
            inputWidthClass="w-20"
            sliderColorClass="accent-electric-blue"
            marks={[
              { value: 5, label: "5a" },
              { value: 10, label: "10a" },
              { value: 20, label: "20a" },
              { value: 30, label: "30a" },
              { value: 50, label: "50a" },
            ]}
          />
        </div>

        {/* 5. Inversión y tasa anual */}
        <SavingsInvestmentChoice
          isInvesting={input.isInvesting ?? input.expectedAnnualRate !== 0}
          onChange={(isInvesting) =>
            onChange({
              isInvesting,
              expectedAnnualRate: isInvesting ? input.expectedAnnualRate : 0,
            })
          }
        >
          <div className="space-y-3">
            <PercentageInput
              economicCurrency={input.currency}
              economicIndicator="savings-rate"
              rateBasis="effective"
              label="Rendimiento Anual Esperado"
              value={input.expectedAnnualRate}
              onChange={(val) => onChange({ expectedAnnualRate: val })}
              min={0}
              max={100}
              step={0.5}
              hint="Tasa efectiva anual"
              conceptHelp={{
                description: "El crecimiento anual que suponemos para esta simulación.",
                reference: getRateReference(input.currency),
              }}
            />
            <div className="space-y-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Frecuencia de capitalización
              </label>
              <select
                value={input.compoundingFrequency ?? input.contributionFrequency}
                onChange={(event) =>
                  onChange({ compoundingFrequency: event.target.value as Frequency })
                }
                className="w-full cursor-pointer rounded-xs border border-line-subtle bg-white px-3.5 py-2 text-sm text-dark focus:border-electric-blue focus:outline-none"
              >
                {(["MONTHLY", "QUARTERLY", "YEARLY"] as Frequency[]).map((frequency) => (
                  <option key={frequency} value={frequency}>
                    {FREQUENCY_LABELS[frequency]}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-text-muted">
              El rendimiento es un supuesto y no está garantizado.
            </p>
          </div>
        </SavingsInvestmentChoice>

        {/* 6. Inflación Anual Asumida (Slider + Input numérico editable + Referencia) */}
        <div className="space-y-1.5">
          <PercentageInput
            economicCurrency={input.currency}
            label="Inflación Anual Asumida"
            value={input.annualInflationRate}
            onChange={(val) => onChange({ annualInflationRate: val })}
            min={0}
            max={30}
            step={0.5}
            hint="Erosión de compra"
            conceptHelp={{
              description:
                "La inflación que suponemos para estimar cuánto perdería poder de compra el dinero.",
              reference: getInflationReference(input.currency),
            }}
          />
          <input
            type="range"
            min="0"
            max="30"
            step="0.5"
            value={input.annualInflationRate}
            onChange={(e) =>
              onChange({ annualInflationRate: Number(e.target.value) })
            }
            className="w-full accent-hot-orange cursor-pointer"
          />
        </div>
      </div>

      {/* Contribution Growth Option */}
      <div className="pt-3 border-t border-line-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isGrowing}
            onChange={(e) =>
              onChange({
                contributionGrowthStrategy: e.target.checked
                  ? "GROWING"
                  : "CONSTANT",
                annualContributionGrowthRate: e.target.checked
                  ? (input.annualContributionGrowthRate ?? 3.0)
                  : undefined,
              })
            }
            className="w-4 h-4 rounded-xs text-electric-blue accent-electric-blue cursor-pointer"
          />
          <span className="text-xs font-semibold text-dark flex items-center gap-1.5">
            <ArrowUpRight className="w-3.5 h-3.5 text-electric-blue" />
            Incrementar aportes anualmente (estrategia de ahorro creciente)
          </span>
        </label>

        {isGrowing && (
          <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs">
            <span className="text-text-muted">Aumento anual:</span>
            <input
              type="number"
              min="1"
              max="20"
              step="0.5"
              value={input.annualContributionGrowthRate ?? 3.0}
              onChange={(e) =>
                onChange({
                  annualContributionGrowthRate: Number(e.target.value),
                })
              }
              className="w-16 bg-white text-dark font-mono text-xs px-2 py-1 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
            />
            <span className="text-dark font-bold">% / año</span>
          </div>
        )}
      </div>
    </div>
  );
}
