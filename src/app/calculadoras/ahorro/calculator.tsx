'use client';

import React, { useState } from 'react';
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
  CalculatorChart,
  SavingsInvestmentChoice,
} from '@/components/calculators';
import { CurrencyCode, formatCurrency } from '@/lib/formatting';
import { calculateSavings, SavingsInput } from '@/lib/finance';
import { PiggyBank, Target, Calendar, CheckCircle } from 'lucide-react';
import { UniversalSaveButton } from '@/components/persistence';
import { annualRateForSavings, resolveInvestmentChoice } from '@/lib/finance/savings/investment-choice';

export default function AhorroPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [calculationMode, setCalculationMode] = useState<'by_target' | 'by_contribution'>('by_target');
  const [targetAmount, setTargetAmount] = useState<number>(10000);
  const [currentSavings, setCurrentSavings] = useState<number>(1500);
  const [targetMonths, setTargetMonths] = useState<number>(24);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(350);
  const [isInvesting, setIsInvesting] = useState(false);
  const [annualRate, setAnnualRate] = useState<number>(0);
  const appliedAnnualRate = annualRateForSavings(isInvesting, annualRate);

  const inputConfig: SavingsInput =
    calculationMode === 'by_target'
      ? {
          mode: 'by_target',
          targetAmount,
          currentSavings,
          months: targetMonths,
          annualRate: appliedAnnualRate,
        }
      : {
          mode: 'by_contribution',
          currentSavings,
          monthlyContribution,
          months: targetMonths,
          annualRate: appliedAnnualRate,
        };

  const result = calculateSavings(inputConfig);

  const chartSeries = [
    {
      dataKey: 'accumulated',
      name: 'Ahorro Acumulado',
      color: '#2638D9',
      fillColor: '#2638D933',
    },
    {
      dataKey: 'target',
      name: 'Objetivo Total',
      color: '#FF6A00',
      type: 'line' as const,
    },
  ];

  const chartData = result.timeline.map((p) => ({
    month: p.month,
    accumulated: p.accumulated,
    target: calculationMode === 'by_target' ? targetAmount : result.futureTotal,
  }));

  return (
    <CalculatorLayout
      category="ACUMULACIÓN // PLANIFICACIÓN"
      title="Calculadora de Ahorro Mensual"
      description="Planificá tu meta de ahorro con total claridad. Podés calcular cuánto debés apartar por mes para alcanzar una fecha límite, o proyectar cuánto acumularás según tu aporte mensual."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="plan de ahorro"
      saveAction={<UniversalSaveButton toolId="savings" toolLabel="Ahorro mensual" category="CALCULATOR" route="/calculadoras/ahorro" currency={currency} defaultName="Plan de ahorro" resultSummary={calculationMode === 'by_target' ? `Aporte requerido: ${formatCurrency(result.monthlySavings, currency)} por mes` : `Total proyectado: ${formatCurrency(result.futureTotal, currency)}`} parameters={{currency,calculationMode,targetAmount,currentSavings,targetMonths,monthlyContribution,isInvesting,annualRate:appliedAnnualRate}} result={{...result}} onRestore={(p)=>{const restoredRate=Number(p.annualRate);setCurrency(p.currency as CurrencyCode);setCalculationMode(p.calculationMode as 'by_target'|'by_contribution');setTargetAmount(Number(p.targetAmount));setCurrentSavings(Number(p.currentSavings));setTargetMonths(Number(p.targetMonths));setMonthlyContribution(Number(p.monthlyContribution));setIsInvesting(resolveInvestmentChoice(p.isInvesting,restoredRate));setAnnualRate(Number.isFinite(restoredRate)?restoredRate:0);}} />}
      disclaimer={isInvesting ? "El rendimiento es un supuesto editable y no está garantizado. Las referencias disponibles son optativas y pueden cambiar." : "La proyección considera solo el capital inicial y tus aportes, sin rendimiento."}
      inputs={
        <>
          {/* Mode Selector */}
          <div className="space-y-1.5">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block">
              ¿Qué querés calcular?
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCalculationMode('by_target')}
                className={`py-2 px-3 text-xs font-mono rounded-xs border text-left transition-colors ${
                  calculationMode === 'by_target'
                    ? 'border-electric-blue bg-electric-blue/10 text-electric-blue font-bold'
                    : 'border-line-subtle bg-white text-text-muted hover:border-dark'
                }`}
              >
                Ahorro necesario por mes
              </button>
              <button
                type="button"
                onClick={() => setCalculationMode('by_contribution')}
                className={`py-2 px-3 text-xs font-mono rounded-xs border text-left transition-colors ${
                  calculationMode === 'by_contribution'
                    ? 'border-electric-blue bg-electric-blue/10 text-electric-blue font-bold'
                    : 'border-line-subtle bg-white text-text-muted hover:border-dark'
                }`}
              >
                Acumulación con aporte fijo
              </button>
            </div>
          </div>

          {calculationMode === 'by_target' && (
            <NumberInput
              label="Objetivo Monetario"
              hint="Suma que querés reunir"
              value={targetAmount}
              onChange={setTargetAmount}
              prefix={currency}
              min={1}
              step={500}
            />
          )}

          <NumberInput
            label="Ahorro Actual"
            hint="Capital ya disponible"
            value={currentSavings}
            onChange={setCurrentSavings}
            prefix={currency}
            min={0}
            step={200}
          />

          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label htmlFor="target-months-slider" className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Plazo: {targetMonths} meses ({Math.floor(targetMonths / 12)}a {targetMonths % 12}m)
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
              <span>12m (1a)</span>
              <span>36m (3a)</span>
              <span>60m (5a)</span>
              <span>120m</span>
            </div>
          </div>

          {calculationMode === 'by_contribution' && (
            <NumberInput
              label="Aporte Mensual Disponible"
              hint="Capacidad de ahorro por mes"
              value={monthlyContribution}
              onChange={setMonthlyContribution}
              prefix={currency}
              min={1}
              step={50}
            />
          )}

          <SavingsInvestmentChoice
            isInvesting={isInvesting}
            onChange={(value) => {
              setIsInvesting(value);
              if (!value) setAnnualRate(0);
            }}
          >
            <PercentageInput
              economicCurrency={currency}
              economicIndicator="savings-rate"
              rateBasis="nominal"
              label="Rendimiento Anual Esperado"
              hint="TNA con capitalización mensual"
              value={annualRate}
              onChange={setAnnualRate}
              min={0}
              max={100}
              step={0.5}
            />
          </SavingsInvestmentChoice>
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-electric-blue" />
                {calculationMode === 'by_target'
                  ? 'Ahorro Mensual Recomendado'
                  : 'Total Acumulado al Finalizar'}
              </span>
              <span className="font-mono text-xs font-bold text-electric-blue">
                Plazo: {targetMonths} meses
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {calculationMode === 'by_target'
                ? `${formatCurrency(result.monthlySavings, currency)} / mes`
                : formatCurrency(result.futureTotal, currency)}
            </div>

            <div className="mt-4 pt-4 border-t border-line-subtle flex items-center justify-between">
              <span className="font-mono text-xs text-text-muted">
                Progreso actual hacia la meta:
              </span>
              <span className="font-mono text-xs font-bold text-dark">
                {result.progressPercentage.toFixed(1)}% completado
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-surface-subtle h-2 rounded-xs overflow-hidden mt-2 border border-line-subtle">
              <div
                className="bg-electric-blue h-full transition-all duration-300"
                style={{ width: `${Math.min(100, result.progressPercentage)}%` }}
              />
            </div>
          </div>

          {/* Breakdown cards */}
          <div className={`grid grid-cols-1 gap-4 ${isInvesting ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            {isInvesting && <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <PiggyBank className="w-3 h-3 text-text-muted" />
                Capital Faltante
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.remainingAmount, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Por cubrir
              </span>
            </div>}

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Calendar className="w-3 h-3 text-text-muted" />
                Aporte Total Propio
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.totalContributed, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Sin contar rendimientos
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-electric-blue uppercase flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-electric-blue" />
                Intereses Ganados
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-electric-blue mt-1">
                {formatCurrency(result.totalInterestEarned, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Aporte del rendimiento
              </span>
            </div>
          </div>

          {/* Evolution Chart */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                  Trayectoria de Acumulación
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Proyección mes a mes hasta el mes {targetMonths}
                </p>
              </div>
            </div>

            <CalculatorChart
              data={chartData as unknown as Array<Record<string, unknown>>}
              xAxisKey="month"
              series={chartSeries}
              type="area"
              height={280}
              currencySymbol=""
              xAxisFormatter={(m) => `Mes ${m}`}
              tooltipFormatter={(val, name) => [formatCurrency(val, currency), name]}
            />
          </div>
        </div>
      }
    />
  );
}
