'use client';

import React, { useState } from 'react';
import {
  CalculatorLayout,
  NumberInput,
} from '@/components/calculators';
import { CurrencyCode, formatCurrency } from '@/lib/formatting';
import { calculateEmergencyFund } from '@/lib/finance';
import { ShieldAlert, ShieldCheck, HeartPulse, Clock } from 'lucide-react';
import { UniversalSaveButton } from '@/components/persistence';

export default function FondoEmergenciaPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [housingExpense, setHousingExpense] = useState<number>(600);
  const [foodExpense, setFoodExpense] = useState<number>(400);
  const [utilitiesExpense, setUtilitiesExpense] = useState<number>(150);
  const [healthcareExpense, setHealthcareExpense] = useState<number>(120);
  const [transportExpense, setTransportExpense] = useState<number>(80);
  const [otherEssentialExpense, setOtherEssentialExpense] = useState<number>(50);

  const [currentEmergencySavings, setCurrentEmergencySavings] = useState<number>(2800);
  const [targetMonthsOption, setTargetMonthsOption] = useState<3 | 6 | 12>(6);
  const [monthlySavingsContribution, setMonthlySavingsContribution] = useState<number>(300);

  const totalMonthlyExpenses =
    housingExpense +
    foodExpense +
    utilitiesExpense +
    healthcareExpense +
    transportExpense +
    otherEssentialExpense;

  const result = calculateEmergencyFund({
    monthlyExpenses: totalMonthlyExpenses,
    targetMonths: targetMonthsOption,
    currentSavings: currentEmergencySavings,
    monthlyContribution: monthlySavingsContribution,
  });

  return (
    <CalculatorLayout
      category="SEGURIDAD // TRANQUILIDAD"
      title="Calculadora de Fondo de Emergencia"
      description="Tu primer escudo financiero. Calculá con precisión cuántos meses de gastos básicos tenés cubiertos ante imprevistos (pérdida de empleo, emergencias médicas o crisis) y trazá tu ruta para alcanzar 3, 6 o 12 meses de tranquilidad."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="fondo de emergencia"
      saveAction={<UniversalSaveButton toolId="emergency-fund" toolLabel="Fondo de emergencia" category="PLANNER" route="/calculadoras/fondo-emergencia" currency={currency} defaultName="Mi fondo de emergencia" resultSummary={`Fondo recomendado: ${formatCurrency(result.recommendedFund, currency)} · Cobertura actual: ${result.currentRunwayMonths.toFixed(1)} meses`} parameters={{currency,housingExpense,foodExpense,utilitiesExpense,healthcareExpense,transportExpense,otherEssentialExpense,currentEmergencySavings,targetMonthsOption,monthlySavingsContribution}} result={{...result}} onRestore={(p)=>{setCurrency(p.currency as CurrencyCode);setHousingExpense(Number(p.housingExpense));setFoodExpense(Number(p.foodExpense));setUtilitiesExpense(Number(p.utilitiesExpense));setHealthcareExpense(Number(p.healthcareExpense));setTransportExpense(Number(p.transportExpense));setOtherEssentialExpense(Number(p.otherEssentialExpense));setCurrentEmergencySavings(Number(p.currentEmergencySavings));setTargetMonthsOption(Number(p.targetMonthsOption) as 3|6|12);setMonthlySavingsContribution(Number(p.monthlySavingsContribution));}} />}
      inputs={
        <>
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5 text-electric-blue" />
            Gastos Esenciales Mensuales
          </span>

          <NumberInput
            label="Vivienda (Alquiler / Hipoteca)"
            value={housingExpense}
            onChange={setHousingExpense}
            prefix={currency}
            min={0}
            step={50}
          />

          <NumberInput
            label="Alimentación y Supermercado"
            value={foodExpense}
            onChange={setFoodExpense}
            prefix={currency}
            min={0}
            step={50}
          />

          <NumberInput
            label="Servicios (Luz, Gas, Internet, Agua)"
            value={utilitiesExpense}
            onChange={setUtilitiesExpense}
            prefix={currency}
            min={0}
            step={20}
          />

          <NumberInput
            label="Salud y Medicamentos"
            value={healthcareExpense}
            onChange={setHealthcareExpense}
            prefix={currency}
            min={0}
            step={20}
          />

          <NumberInput
            label="Transporte Básico"
            value={transportExpense}
            onChange={setTransportExpense}
            prefix={currency}
            min={0}
            step={20}
          />

          <NumberInput
            label="Otros Gastos Indispensables"
            value={otherEssentialExpense}
            onChange={setOtherEssentialExpense}
            prefix={currency}
            min={0}
            step={20}
          />

          {/* Section: Coverage Settings */}
          <div className="pt-4 border-t border-line-subtle space-y-4">
            <div className="space-y-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block">
                Nivel de Cobertura Deseado
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { m: 3 as const, label: '3 Meses', desc: 'Asalariados' },
                  { m: 6 as const, label: '6 Meses', desc: 'Recomendado' },
                  { m: 12 as const, label: '12 Meses', desc: 'Independientes' },
                ].map((tier) => (
                  <button
                    key={tier.m}
                    type="button"
                    onClick={() => setTargetMonthsOption(tier.m)}
                    className={`py-2 px-2 text-center rounded-xs border transition-colors ${
                      targetMonthsOption === tier.m
                        ? 'border-electric-blue bg-electric-blue/10 text-electric-blue font-bold'
                        : 'border-line-subtle bg-white text-text-muted hover:border-dark'
                    }`}
                  >
                    <span className="font-mono text-xs block">{tier.label}</span>
                    <span className="text-[10px] block opacity-75">{tier.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <NumberInput
              label="Ahorro Actual para Emergencias"
              hint="Fondos líquidos disponibles"
              value={currentEmergencySavings}
              onChange={setCurrentEmergencySavings}
              prefix={currency}
              min={0}
              step={200}
            />

            <NumberInput
              label="Capacidad de Aporte Mensual"
              hint="Monto a destinar mes a mes"
              value={monthlySavingsContribution}
              onChange={setMonthlySavingsContribution}
              prefix={currency}
              min={1}
              step={50}
            />
          </div>
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric: Runway */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-electric-blue" />
                Runway de Tranquilidad Actual
              </span>
              <span className="font-mono text-xs font-bold text-electric-blue">
                Meta elegida: {targetMonthsOption} meses
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {result.currentRunwayMonths.toFixed(1)}{' '}
              <span className="text-xl sm:text-3xl font-semibold text-text-muted">
                {result.currentRunwayMonths === 1 ? 'mes cubierto' : 'meses cubiertos'}
              </span>
            </div>

            {/* Progress bar to target months */}
            <div className="mt-4 pt-4 border-t border-line-subtle">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-text-muted">
                  Progreso hacia la meta de {targetMonthsOption} meses:
                </span>
                <span className="font-bold text-dark">{result.progressPercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-surface-subtle h-2.5 rounded-xs overflow-hidden border border-line-subtle">
                <div
                  className={`h-full transition-all duration-300 ${
                    result.progressPercentage >= 100 ? 'bg-emerald-500' : 'bg-electric-blue'
                  }`}
                  style={{ width: `${Math.min(100, result.progressPercentage)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <HeartPulse className="w-3 h-3 text-text-muted" />
                Gasto Básico Mensual
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.monthlyExpenses, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Costo de vida indispensable
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-electric-blue uppercase flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-electric-blue" />
                Fondo Objetivo ({targetMonthsOption}m)
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-electric-blue mt-1">
                {formatCurrency(result.recommendedFund, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Faltan {formatCurrency(result.remainingAmount, currency)}
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-dark uppercase flex items-center gap-1">
                <Clock className="w-3 h-3 text-text-muted" />
                Tiempo para Completar
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {result.remainingAmount === 0
                  ? '¡Completo!'
                  : `${result.monthsToComplete} meses`}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                {result.remainingAmount === 0 ? 'Meta alcanzada' : `Aporte: ${formatCurrency(monthlySavingsContribution, currency)}/m`}
              </span>
            </div>
          </div>

          {/* Tiers Comparison Table */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-electric-blue" />
                  Comparativa de Niveles de Seguridad
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Evolución recomendada según tu perfil y estabilidad de ingresos
                </p>
              </div>
            </div>

            <div className="divide-y divide-line-subtle">
              {result.tiers.map((tier) => {
                const isSelected = tier.months === targetMonthsOption;
                const isCovered = currentEmergencySavings >= tier.targetAmount;
                const tierRecommendations: Record<number, string> = {
                  3: 'Asalariados con contratos fijos y bajo riesgo de despido',
                  6: 'Recomendado estándar: familias, alquiler o independientes con clientes estables',
                  12: 'Independientes, freelancers o sectores con alta volatilidad económica',
                };

                return (
                  <div
                    key={tier.months}
                    className={`py-3.5 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xs transition-colors ${
                      isSelected ? 'bg-electric-blue/5 border border-electric-blue/20' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-dark uppercase">
                          {tier.label} ({tier.months} meses)
                        </span>
                        {isSelected && (
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-electric-blue text-white px-2 py-0.5 rounded-xs">
                            Seleccionado
                          </span>
                        )}
                        {isCovered && (
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-xs">
                            Cubierto
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-text-muted block mt-0.5">
                        Perfil sugerido: {tierRecommendations[tier.months] || 'Seguridad financiera'}
                      </span>
                    </div>

                    <div className="font-mono text-right flex items-center sm:gap-6 justify-between sm:justify-end">
                      <div>
                        <span className="text-[10px] text-text-muted uppercase block">Monto objetivo</span>
                        <span className="font-bold text-dark text-sm sm:text-base">
                          {formatCurrency(tier.targetAmount, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      }
    />
  );
}
