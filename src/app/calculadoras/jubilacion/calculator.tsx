'use client';

import React, { useState } from 'react';
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
  CalculatorChart,
} from '@/components/calculators';
import { CurrencyCode, formatCurrency } from '@/lib/formatting';
import { calculateRetirement } from '@/lib/finance';
import { Clock, TrendingUp, AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { UniversalSaveButton } from '@/components/persistence';

export default function JubilacionPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [retirementAge, setRetirementAge] = useState<number>(65);
  const [desiredMonthlyIncome, setDesiredMonthlyIncome] = useState<number>(2500);
  const [currentSavings, setCurrentSavings] = useState<number>(10000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(400);
  const [annualReturnRate, setAnnualReturnRate] = useState<number>(6.0);
  const [annualInflationRate, setAnnualInflationRate] = useState<number>(3.0);
  const [safeWithdrawalRate, setSafeWithdrawalRate] = useState<number>(4.0);

  const result = calculateRetirement({
    currentAge,
    targetRetirementAge: retirementAge,
    currentCapital: currentSavings,
    monthlyContribution,
    expectedAnnualReturn: annualReturnRate,
    annualInflationRate,
    safeWithdrawalRate,
  });

  const targetNestEgg = (desiredMonthlyIncome * 12) / ((safeWithdrawalRate || 4) / 100);
  const gap = result.finalRealCapital - targetNestEgg;
  const isOnTrack = gap >= 0;
  const estimatedMonthlySafeIncomeReal = (result.finalRealCapital * safeWithdrawalRate / 100) / 12;

  const chartSeries = [
    {
      dataKey: 'nominalCapital',
      name: 'Patrimonio Nominal Proyectado',
      color: '#2638D9',
      fillColor: '#2638D933',
    },
    {
      dataKey: 'realCapital',
      name: 'Poder Adquisitivo Real',
      color: '#FF6A00',
      fillColor: '#FF6A0022',
    },
  ];

  return (
    <CalculatorLayout
      category="FUTURO // LIBERTAD FINANCIERA"
      title="Calculadora de Jubilación y Retiro"
      description="Planificá tu independencia financiera a largo plazo. Configurá rendimiento, inflación y tasa de retiro para estimar qué patrimonio necesitás reunir y si tu ritmo de ahorro actual es suficiente."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="plan de jubilación"
      saveAction={<UniversalSaveButton toolId="retirement" toolLabel="Jubilación y retiro" category="PLANNER" route="/calculadoras/jubilacion" currency={currency} defaultName="Plan de jubilación" resultSummary={`Capital real proyectado: ${formatCurrency(result.finalRealCapital, currency)} · Ingreso real estimado: ${formatCurrency(estimatedMonthlySafeIncomeReal, currency)}/mes`} parameters={{currency,currentAge,retirementAge,desiredMonthlyIncome,currentSavings,monthlyContribution,annualReturnRate,annualInflationRate,safeWithdrawalRate}} result={{...result,targetNestEgg,gap,isOnTrack,estimatedMonthlySafeIncomeReal}} onRestore={(p)=>{const restoredInflation=Number(p.annualInflationRate);setCurrency(p.currency as CurrencyCode);setCurrentAge(Number(p.currentAge));setRetirementAge(Number(p.retirementAge));setDesiredMonthlyIncome(Number(p.desiredMonthlyIncome));setCurrentSavings(Number(p.currentSavings));setMonthlyContribution(Number(p.monthlyContribution));setAnnualReturnRate(Number(p.annualReturnRate));setAnnualInflationRate(Number.isFinite(restoredInflation)?restoredInflation:0);setSafeWithdrawalRate(Number(p.safeWithdrawalRate));}} />}
      disclaimer="La regla del 4% (Trinity Study) es un modelo histórico probabilístico que asume una cartera diversificada indexada. Rendimientos reales pasados no garantizan resultados futuros."
      inputs={
        <>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Edad Actual"
              value={currentAge}
              onChange={age => { const next = Math.round(age); setCurrentAge(next); if (retirementAge <= next) setRetirementAge(next + 1); }}
              min={18}
              max={80}
              step={1}
            />
            <NumberInput
              label="Edad de Retiro"
              value={retirementAge}
              onChange={age => setRetirementAge(Math.round(age))}
              min={currentAge + 1}
              max={90}
              step={1}
            />
          </div>

          <NumberInput
            label="Ingreso Mensual Deseado en el Retiro"
            hint="En poder adquisitivo de hoy"
            value={desiredMonthlyIncome}
            onChange={setDesiredMonthlyIncome}
            prefix={currency}
            min={100}
            step={100}
          />

          <NumberInput
            label="Patrimonio / Inversiones Actuales"
            hint="Fondos ya acumulados para el retiro"
            value={currentSavings}
            onChange={setCurrentSavings}
            prefix={currency}
            min={0}
            step={1000}
          />

          <NumberInput
            label="Aporte Mensual Actual"
            hint="Ahorro que destinás hoy al mes"
            value={monthlyContribution}
            onChange={setMonthlyContribution}
            prefix={currency}
            min={0}
            step={50}
          />

          <PercentageInput
            label="Rendimiento Anual Efectivo Esperado"
            hint="Supuesto nominal de la inversión"
            value={annualReturnRate}
            onChange={setAnnualReturnRate}
            min={0}
            max={20}
            step={0.5}
          />

          <PercentageInput
            economicCurrency={currency}
            label="Inflación Anual Estimada"
            hint="Factor separado del rendimiento"
            value={annualInflationRate}
            onChange={setAnnualInflationRate}
            min={0}
            max={100}
            step={0.5}
          />

          <PercentageInput
            label="Tasa de Retiro Seguro (SWR)"
            hint="Estándar 4% anual (Regla de Trinity)"
            value={safeWithdrawalRate}
            onChange={setSafeWithdrawalRate}
            min={2}
            max={8}
            step={0.5}
          />
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-electric-blue" />
                Capital Objetivo para Retirarse a los {retirementAge} Años
              </span>
              <span
                className={`font-mono text-xs font-bold uppercase px-2 py-0.5 rounded-xs flex items-center gap-1 ${
                  isOnTrack
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : 'bg-amber-500/10 text-amber-600'
                }`}
              >
                {isOnTrack ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    En camino
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3" />
                    Requiere ajuste
                  </>
                )}
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {formatCurrency(targetNestEgg, currency)}
            </div>

            <p className="mt-2 text-xs text-text-muted">
              Para generar un ingreso mensual de {formatCurrency(desiredMonthlyIncome, currency)} con una tasa de retiro del {safeWithdrawalRate}%.
            </p>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-text-muted" />
                Patrimonio Proyectado
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.finalRealCapital, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Poder de compra de hoy ({result.yearsRemaining} años)
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-electric-blue uppercase flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-electric-blue" />
                {isOnTrack ? 'Superávit Estimado' : 'Brecha a Cubrir'}
              </span>
              <p
                className={`font-mono text-xl sm:text-2xl font-bold mt-1 ${
                  isOnTrack ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {formatCurrency(Math.abs(gap), currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                {isOnTrack ? 'Por encima de la meta' : 'Faltante al jubilarse'}
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-dark uppercase flex items-center gap-1">
                <Clock className="w-3 h-3 text-text-muted" />
                Renta Segura Estimada
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(estimatedMonthlySafeIncomeReal, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Ingreso mensual real al {safeWithdrawalRate}%
              </span>
            </div>
          </div>

          {/* Projection Chart */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                  Trayectoria de Acumulación por Edad
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Evolución patrimonial desde los {currentAge} hasta los {retirementAge} años
                </p>
              </div>
            </div>

            <CalculatorChart
              data={result.yearlyEvolution as unknown as Array<Record<string, unknown>>}
              xAxisKey="age"
              series={chartSeries}
              type="area"
              height={290}
              currencySymbol=""
              xAxisFormatter={(age) => `${age}a`}
              tooltipFormatter={(val, name) => [formatCurrency(val, currency), name]}
            />
          </div>
        </div>
      }
    />
  );
}
