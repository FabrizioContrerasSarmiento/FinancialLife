'use client';

import React, { useState, useId } from 'react';
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
  CalculatorChart,
} from '@/components/calculators';
import { CurrencyCode, formatCurrency, formatPercent } from '@/lib/formatting';
import {
  calculateCompoundInterest,
  Frequency,
} from '@/lib/finance';
import { TrendingUp, Layers, Award } from 'lucide-react';
import { UniversalSaveButton } from '@/components/persistence';

export default function InteresCompuestoPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [initialCapital, setInitialCapital] = useState<number>(1000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(200);
  const [annualRate, setAnnualRate] = useState<number>(8.5);
  const [years, setYears] = useState<number>(10);
  const [compoundingFrequency, setCompoundingFrequency] =
    useState<Frequency>('MONTHLY');
  const freqSelectId = useId();

  // Run calculation directly with Financial Engine
  const result = calculateCompoundInterest({
    initialCapital,
    periodicContribution: monthlyContribution,
    annualRate,
    years,
    compoundingFrequency,
  });

  const chartSeries = [
    {
      dataKey: 'totalContributed',
      name: 'Capital Aportado',
      color: '#101B73',
      fillColor: '#101B7322',
    },
    {
      dataKey: 'futureValue',
      name: 'Valor Total Proyectado',
      color: '#2638D9',
      fillColor: '#2638D933',
    },
  ];

  const interestRatio =
    result.totalContributions > 0
      ? (result.totalGrowth / result.totalContributions) * 100
      : 0;

  return (
    <CalculatorLayout
      category="CRECIMIENTO // INVERSIÓN"
      title="Calculadora de Interés Compuesto"
      description="Simulá el impacto del tiempo y la capitalización de rendimientos en tu patrimonio. Observá cómo los aportes constantes y la tasa compuesta aceleran tu crecimiento financiero."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="plan de interés compuesto"
      saveAction={<UniversalSaveButton toolId="compound-interest" toolLabel="Interés compuesto" category="CALCULATOR" route="/calculadoras/interes-compuesto" currency={currency} defaultName="Proyección de interés compuesto" resultSummary={`Capital final: ${formatCurrency(result.finalBalance, currency)} · ${years} años · ${formatPercent(annualRate)}`} parameters={{currency,initialCapital,monthlyContribution,annualRate,years,compoundingFrequency}} result={{...result}} onRestore={(p)=>{setCurrency(p.currency as CurrencyCode);setInitialCapital(Number(p.initialCapital));setMonthlyContribution(Number(p.monthlyContribution));setAnnualRate(Number(p.annualRate));setYears(Number(p.years));setCompoundingFrequency(p.compoundingFrequency as Frequency);}} />}
      disclaimer="Esta herramienta realiza una proyección puramente matemática con capitalización regular. Las tasas de rendimiento del mercado financiero varían en el tiempo y no garantizan ganancias fijas."
      inputs={
        <>
          <NumberInput
            label="Capital Inicial"
            hint="Aporte de arranque"
            value={initialCapital}
            onChange={setInitialCapital}
            prefix={currency}
            min={0}
            step={500}
          />

          <NumberInput
            label="Aporte Mensual"
            hint="Ahorro recurrente"
            value={monthlyContribution}
            onChange={setMonthlyContribution}
            prefix={currency}
            min={0}
            step={50}
          />

          <PercentageInput
            label="Tasa Anual Estimada (TNA)"
            hint="Rendimiento anual esperado"
            value={annualRate}
            onChange={setAnnualRate}
            min={0}
            max={200}
            step={0.5}
          />

          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label htmlFor="years-slider" className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Horizonte Temporal: {years} {years === 1 ? 'año' : 'años'}
              </label>
              <span className="text-[11px] text-text-muted">1 a 40 años</span>
            </div>
            <input
              id="years-slider"
              type="range"
              min={1}
              max={40}
              value={years}
              onChange={(e) => setYears(parseInt(e.target.value) || 1)}
              className="w-full accent-electric-blue cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-text-muted">
              <span>1 año</span>
              <span>10 años</span>
              <span>20 años</span>
              <span>30 años</span>
              <span>40 años</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={freqSelectId}
              className="font-mono text-xs font-bold uppercase tracking-wider text-dark"
            >
              Frecuencia de Capitalización
            </label>
            <select
              id={freqSelectId}
              value={compoundingFrequency}
              onChange={(e) =>
                setCompoundingFrequency(e.target.value as Frequency)
              }
              className="w-full bg-white text-dark font-mono text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
            >
              <option value="MONTHLY">Mensual (12 veces al año - Estándar)</option>
              <option value="QUARTERLY">Trimestral (4 veces al año)</option>
              <option value="YEARLY">Anual (1 vez al año)</option>
            </select>
          </div>
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-electric-blue" />
                Valor Final Estimado
              </span>
              <span className="font-mono text-xs font-bold text-electric-blue">
                en {years} años
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {formatCurrency(result.finalBalance, currency)}
            </div>

            <p className="mt-2 text-xs text-text-muted">
              Al cabo de {years} años con un rendimiento anual del {formatPercent(annualRate)}.
            </p>
          </div>

          {/* Breakdown Telemetry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Layers className="w-3 h-3 text-text-muted" />
                Capital Aportado
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.totalContributions, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                {result.finalBalance > 0
                  ? `${((result.totalContributions / result.finalBalance) * 100).toFixed(0)}% del total`
                  : '0%'}
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-electric-blue uppercase flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-electric-blue" />
                Intereses Generados
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-electric-blue mt-1">
                {formatCurrency(result.totalGrowth, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                {result.finalBalance > 0
                  ? `${((result.totalGrowth / result.finalBalance) * 100).toFixed(0)}% del total`
                  : '0%'}
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-hot-orange uppercase flex items-center gap-1">
                <Award className="w-3 h-3 text-hot-orange" />
                Multiplicador
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                +{interestRatio.toFixed(1)}%
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Ganancia sobre aporte
              </span>
            </div>
          </div>

          {/* Visual Evolution Chart */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                  Evolución Temporal del Patrimonio
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Proyección año a año: Capital aportado vs Valor total con intereses
                </p>
              </div>
            </div>

            <CalculatorChart
              data={result.yearlyEvolution as unknown as Array<Record<string, unknown>>}
              xAxisKey="year"
              series={chartSeries}
              type="area"
              height={290}
              currencySymbol=""
              xAxisFormatter={(val) => `Año ${val}`}
              tooltipFormatter={(val, name) => [formatCurrency(val, currency), name]}
            />
          </div>
        </div>
      }
    />
  );
}
