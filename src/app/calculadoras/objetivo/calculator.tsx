"use client";

import React, { useState } from "react";
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
  CalculatorChart,
  SavingsInvestmentChoice,
} from "@/components/calculators";
import { CurrencyCode, formatCurrency, formatPercent } from "@/lib/formatting";
import { calculateGoalPlan } from "@/lib/goals";
import {
  Target,
  Flag,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Flame,
} from "lucide-react";
import { UniversalSaveButton } from "@/components/persistence";
import { annualRateForSavings, resolveInvestmentChoice } from "@/lib/finance/savings/investment-choice";

export default function ObjetivoPage() {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [goalName, setGoalName] = useState<string>("Maestría en el exterior");
  const [targetCost, setTargetCost] = useState<number>(15000);
  const [currentSavings, setCurrentSavings] = useState<number>(3000);
  const [targetMonths, setTargetMonths] = useState<number>(18);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
  const [isInvesting, setIsInvesting] = useState(false);
  const [expectedAnnualReturn, setExpectedAnnualReturn] = useState<number>(0);
  const [annualInflationRate, setAnnualInflationRate] = useState<number>(3.0);
  const appliedAnnualReturn = annualRateForSavings(isInvesting, expectedAnnualReturn);

  const plan = calculateGoalPlan({
    name: goalName,
    targetAmount: targetCost,
    currentAmount: currentSavings,
    targetMonths,
    periodicContribution: monthlyContribution,
    expectedAnnualRate: appliedAnnualReturn,
    annualInflationRate,
    currency,
  });

  const weeklyRequired = Math.ceil(plan.requiredContribution / 4.33);
  const dailyRequired = Math.ceil(plan.requiredContribution / 30);

  const chartSeries = [
    {
      dataKey: "balance",
      name: "Fondos Proyectados",
      color: "#2638D9",
      fillColor: "#2638D933",
    },
    {
      dataKey: "target",
      name: "Meta con Inflación",
      color: "#FF6A00",
      type: "line" as const,
    },
  ];

  return (
    <CalculatorLayout
      category="METAS // HITOS"
      title="Calculadora de Objetivo Financiero"
      description="Convertí cualquier proyecto personal en un plan de acción medible. Definí tu meta, visualizá los hitos intermedios del 25%, 50% y 75%, y conocé el ritmo exacto de ahorro que necesitás mantener considerando inflación y rendimiento."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="plan de objetivo financiero"
      inputNotice="El costo es manual. Reemplazá el ejemplo por un presupuesto o cotización verificable; FinLife no aplica precios externos automáticamente."
      saveAction={<UniversalSaveButton toolId="goal-calculator" toolLabel="Objetivo financiero" category="PLANNER" route="/calculadoras/objetivo" currency={currency} defaultName={goalName || "Objetivo financiero"} resultSummary={`Meta: ${formatCurrency(targetCost, currency)} · Aporte requerido: ${formatCurrency(plan.requiredContribution, currency)}/mes`} parameters={{currency,goalName,targetCost,currentSavings,targetMonths,monthlyContribution,isInvesting,expectedAnnualReturn:appliedAnnualReturn,annualInflationRate}} result={{...plan}} onRestore={(p)=>{const restoredRate=Number(p.expectedAnnualReturn);setCurrency(p.currency as CurrencyCode);setGoalName(String(p.goalName));setTargetCost(Number(p.targetCost));setCurrentSavings(Number(p.currentSavings));setTargetMonths(Number(p.targetMonths));setMonthlyContribution(Number(p.monthlyContribution));setIsInvesting(resolveInvestmentChoice(p.isInvesting,restoredRate));setExpectedAnnualReturn(Number.isFinite(restoredRate)?restoredRate:0);setAnnualInflationRate(Number(p.annualInflationRate));}} />}
      disclaimer={isInvesting ? "El rendimiento es un supuesto editable y no está garantizado. Las referencias disponibles son optativas y pueden cambiar." : "El capital se proyecta con aportes y rendimiento 0%. La inflación del objetivo se mantiene como un supuesto separado."}
      inputs={
        <>
          <div className="space-y-1.5">
            <label
              htmlFor="goal-name-input"
              className="font-mono text-xs font-bold uppercase tracking-wider text-dark"
            >
              Nombre del Objetivo
            </label>
            <input
              id="goal-name-input"
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="Ej: Posgrado, Mudanza, Equipamiento"
              className="w-full bg-white text-dark font-sans text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
            />
          </div>

          <NumberInput
            label="Costo Estimado del Objetivo (Hoy)"
            hint="Presupuesto a valores actuales"
            value={targetCost}
            onChange={setTargetCost}
            prefix={currency}
            min={1}
            step={500}
          />

          <NumberInput
            label="Ahorro Inicial"
            hint="Fondos ya reservados para esta meta"
            value={currentSavings}
            onChange={setCurrentSavings}
            prefix={currency}
            min={0}
            step={250}
          />

          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label
                htmlFor="target-months-slider"
                className="font-mono text-xs font-bold uppercase tracking-wider text-dark"
              >
                Plazo Deseado: {targetMonths} meses (
                {Math.floor(targetMonths / 12)}a {targetMonths % 12}m)
              </label>
              <span className="text-[11px] text-text-muted">1 a 120 meses</span>
            </div>
            <input
              id="target-months-slider"
              type="range"
              min={1}
              max={120}
              value={targetMonths}
              onChange={(e) => setTargetMonths(parseInt(e.target.value) || 1)}
              className="w-full accent-electric-blue cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-text-muted">
              <span>1 mes</span>
              <span>12m</span>
              <span>24m</span>
              <span>36m</span>
              <span>60m</span>
              <span>120m</span>
            </div>
          </div>

          <NumberInput
            label="Aporte Mensual Planificado"
            hint="Tu capacidad de ahorro mensual"
            value={monthlyContribution}
            onChange={setMonthlyContribution}
            prefix={currency}
            min={0}
            step={50}
          />

          <SavingsInvestmentChoice
            isInvesting={isInvesting}
            onChange={(value) => {
              setIsInvesting(value);
              if (!value) setExpectedAnnualReturn(0);
            }}
          >
            <PercentageInput
              economicCurrency={currency}
              economicIndicator="savings-rate"
              rateBasis="nominal"
              label="Rendimiento Anual Esperado"
              hint="TNA con capitalización mensual"
              value={expectedAnnualReturn}
              onChange={setExpectedAnnualReturn}
              min={0}
              max={100}
              step={0.5}
            />
          </SavingsInvestmentChoice>
          <div className="pt-1">
            <PercentageInput
              economicCurrency={currency}
              label="Inflación Estimada"
              hint="Ajuste anual del costo"
              value={annualInflationRate}
              onChange={setAnnualInflationRate}
              min={0}
              max={100}
              step={0.5}
            />
          </div>
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-electric-blue" />
                Ritmo Requerido para &ldquo;{plan.goal.name}&rdquo;
              </span>
              <span
                className={`font-mono text-xs font-bold uppercase px-2.5 py-0.5 rounded-xs flex items-center gap-1 ${
                  plan.status === "ON_TRACK" || plan.status === "ACHIEVED"
                    ? "bg-emerald-500/10 text-emerald-600"
                    : plan.status === "AT_RISK"
                      ? "bg-amber-500/10 text-amber-600"
                      : "bg-hot-orange/10 text-hot-orange"
                }`}
              >
                {plan.status === "ON_TRACK" || plan.status === "ACHIEVED" ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    {plan.statusLabel}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3" />
                    {plan.statusLabel}
                  </>
                )}
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {formatCurrency(plan.requiredContribution, currency)}
              <span className="text-base sm:text-xl text-text-muted font-normal">
                {" "}
                / mes
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 pt-3 border-t border-line-subtle font-mono text-xs text-text-muted">
              {weeklyRequired > 0 && (
                <span>
                  Ritmo semanal:{" "}
                  <strong className="text-dark font-bold">
                    {formatCurrency(weeklyRequired, currency)} / sem
                  </strong>
                </span>
              )}
              {dailyRequired > 0 && (
                <span>
                  Ritmo diario:{" "}
                  <strong className="text-dark font-bold">
                    {formatCurrency(dailyRequired, currency)} / día
                  </strong>
                </span>
              )}
            </div>
          </div>

          {/* Breakdown Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Flag className="w-3 h-3 text-text-muted" />
                Capital Proyectado
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(plan.projectedFinalBalance, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Al cabo de {targetMonths} meses
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Flame className="w-3 h-3 text-hot-orange" />
                Meta Ajustada
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-hot-orange mt-1">
                {formatCurrency(plan.targetAmountFuture, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Con {formatPercent(annualInflationRate)} de inflación
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-electric-blue" />
                {plan.gap > 0 ? "Faltante al Ritmo Actual" : "Superávit"}
              </span>
              <p
                className={`font-mono text-xl sm:text-2xl font-bold mt-1 ${plan.gap > 0 ? "text-hot-orange" : "text-emerald-600"}`}
              >
                {plan.gap > 0
                  ? `-${formatCurrency(plan.gap, currency)}`
                  : `+${formatCurrency(Math.abs(plan.gap), currency)}`}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                {plan.gap > 0
                  ? `Faltan ${formatCurrency(plan.additionalContributionNeeded, currency)}/m`
                  : "100% cubierto"}
              </span>
            </div>
          </div>

          {/* Milestone timeline */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
              Hitos de Avance
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {plan.milestones.map((m) => (
                <div
                  key={m.percentage}
                  className={`p-3.5 rounded-xs border text-left space-y-1 ${
                    m.achieved
                      ? "bg-emerald-50 border-emerald-300"
                      : "bg-surface-subtle/50 border-line-subtle"
                  }`}
                >
                  <div className="flex justify-between items-center font-mono text-xs">
                    <span className="font-bold text-dark">{m.percentage}%</span>
                    {m.achieved && (
                      <span className="text-[10px] text-emerald-700 font-bold">
                        ✓ Logrado
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-sm font-bold text-dark">
                    {formatCurrency(m.amount, currency)}
                  </div>
                  <div className="text-[11px] text-text-muted">
                    {m.achieved
                      ? "Alcanzado"
                      : m.monthsNeeded < 9999
                        ? `En ~${m.monthsNeeded} meses`
                        : "—"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Projection Chart */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                  Proyección Acumulativa
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Evolución mensual hacia la meta de{" "}
                  {formatCurrency(plan.targetAmountFuture, currency)}
                </p>
              </div>
            </div>

            <CalculatorChart
              data={
                plan.projection.timeline as unknown as Array<
                  Record<string, unknown>
                >
              }
              xAxisKey="period"
              series={chartSeries}
              type="area"
              height={260}
              currencySymbol=""
              xAxisFormatter={(m) => `Mes ${m}`}
              tooltipFormatter={(val, name) => [
                formatCurrency(val, currency),
                name,
              ]}
            />
          </div>
        </div>
      }
    />
  );
}
