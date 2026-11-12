'use client';

import React, { useState } from 'react';
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
} from '@/components/calculators';
import { CurrencyCode, formatCurrency } from '@/lib/formatting';
import { calculateTrip } from '@/lib/finance';
import { Plane, Calendar, ShieldCheck, Wallet, Compass } from 'lucide-react';
import { UniversalSaveButton } from '@/components/persistence';

export default function ViajePage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [destination, setDestination] = useState<string>('Tokio & Kioto');
  const [transportCost, setTransportCost] = useState<number>(1400);
  const [lodgingCost, setLodgingCost] = useState<number>(1200);
  const [foodAndDailyCost, setFoodAndDailyCost] = useState<number>(900);
  const [activitiesCost, setActivitiesCost] = useState<number>(500);
  const [contingencyPercent, setContingencyPercent] = useState<number>(10);
  const [monthsLeft, setMonthsLeft] = useState<number>(8);
  const [savedSoFar, setSavedSoFar] = useState<number>(800);

  const baseTotal = transportCost + lodgingCost + foodAndDailyCost + activitiesCost;
  const contingencyAmount = (baseTotal * contingencyPercent) / 100;
  const totalBudget = baseTotal + contingencyAmount;

  const result = calculateTrip({
    destination,
    estimatedBudget: totalBudget,
    currentSavings: savedSoFar,
    monthlySavings: Math.max(0, Math.ceil((totalBudget - savedSoFar) / monthsLeft)),
    monthsUntilTrip: monthsLeft,
  });

  const weeklySavings = Math.ceil(result.requiredMonthlySavings / 4.33);
  const dailySavings = Math.ceil(result.requiredMonthlySavings / 30);

  const categories = [
    { label: 'Transporte / Vuelos', amount: transportCost, color: 'bg-electric-blue', pct: totalBudget > 0 ? (transportCost / totalBudget) * 100 : 0 },
    { label: 'Alojamiento', amount: lodgingCost, color: 'bg-blue-600', pct: totalBudget > 0 ? (lodgingCost / totalBudget) * 100 : 0 },
    { label: 'Comidas y Viáticos', amount: foodAndDailyCost, color: 'bg-amber-500', pct: totalBudget > 0 ? (foodAndDailyCost / totalBudget) * 100 : 0 },
    { label: 'Actividades y Paseos', amount: activitiesCost, color: 'bg-emerald-500', pct: totalBudget > 0 ? (activitiesCost / totalBudget) * 100 : 0 },
    { label: 'Margen Imprevistos', amount: contingencyAmount, color: 'bg-hot-orange', pct: totalBudget > 0 ? (contingencyAmount / totalBudget) * 100 : 0 },
  ];

  return (
    <CalculatorLayout
      category="PRESUPUESTO // AVENTURA"
      title="Planificador Financiero de Viaje"
      description="Armá el presupuesto completo de tu próxima aventura sin sorpresas. Desglosá vuelos, estadía, comidas y fondo de imprevistos para saber exactamente cuánto reservar por mes hasta el día de partida."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="plan de viaje"
      saveAction={<UniversalSaveButton toolId="trip" toolLabel="Planificador de viaje" category="PLANNER" route="/calculadoras/viaje" currency={currency} defaultName={`Viaje a ${destination}`} resultSummary={`Presupuesto: ${formatCurrency(result.estimatedBudget, currency)} · Ahorro mensual: ${formatCurrency(result.requiredMonthlySavings, currency)}`} parameters={{currency,destination,transportCost,lodgingCost,foodAndDailyCost,activitiesCost,contingencyPercent,monthsLeft,savedSoFar}} result={{...result,weeklySavings,dailySavings}} onRestore={(p)=>{setCurrency(p.currency as CurrencyCode);setDestination(String(p.destination));setTransportCost(Number(p.transportCost));setLodgingCost(Number(p.lodgingCost));setFoodAndDailyCost(Number(p.foodAndDailyCost));setActivitiesCost(Number(p.activitiesCost));setContingencyPercent(Number(p.contingencyPercent));setMonthsLeft(Number(p.monthsLeft));setSavedSoFar(Number(p.savedSoFar));}} />}
      inputs={
        <>
          <div className="space-y-1.5">
            <label htmlFor="destination-input" className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-electric-blue" />
              Destino
            </label>
            <input
              id="destination-input"
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Ej: Río de Janeiro, Madrid, Sudeste Asiático"
              className="w-full bg-white text-dark font-sans text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue"
            />
          </div>

          <NumberInput
            label="Pasajes y Traslados"
            hint="Vuelos, trenes, combustible o peajes"
            value={transportCost}
            onChange={setTransportCost}
            prefix={currency}
            min={0}
            step={100}
          />

          <NumberInput
            label="Alojamiento Total"
            hint="Hoteles, departamentos o posadas"
            value={lodgingCost}
            onChange={setLodgingCost}
            prefix={currency}
            min={0}
            step={100}
          />

          <NumberInput
            label="Comidas y Gastos Diarios"
            hint="Alimentación, cafeterías y transporte local"
            value={foodAndDailyCost}
            onChange={setFoodAndDailyCost}
            prefix={currency}
            min={0}
            step={50}
          />

          <NumberInput
            label="Actividades y Extras"
            hint="Excursiones, entradas, paseos y compras"
            value={activitiesCost}
            onChange={setActivitiesCost}
            prefix={currency}
            min={0}
            step={50}
          />

          <PercentageInput
            label="Margen de Imprevistos"
            hint="Recomendado: 10% a 15% para emergencias"
            value={contingencyPercent}
            onChange={setContingencyPercent}
            min={0}
            max={30}
            step={1}
          />

          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label htmlFor="months-left-slider" className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Meses hasta el Viaje: {monthsLeft} meses
              </label>
              <span className="text-[11px] text-text-muted">1 a 36 meses</span>
            </div>
            <input
              id="months-left-slider"
              type="range"
              min={1}
              max={36}
              value={monthsLeft}
              onChange={(e) => setMonthsLeft(parseInt(e.target.value) || 1)}
              className="w-full accent-electric-blue cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-text-muted">
              <span>1 mes</span>
              <span>6m</span>
              <span>12m (1a)</span>
              <span>24m</span>
              <span>36m</span>
            </div>
          </div>

          <NumberInput
            label="Ahorro ya Disponible"
            hint="Fondos reservados para este viaje"
            value={savedSoFar}
            onChange={setSavedSoFar}
            prefix={currency}
            min={0}
            step={100}
          />
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-electric-blue" />
                Ahorro Mensual para &ldquo;{result.destination}&rdquo;
              </span>
              <span className="font-mono text-xs font-bold text-electric-blue">
                en {monthsLeft} meses
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {formatCurrency(result.requiredMonthlySavings, currency)}
              <span className="text-sm sm:text-lg font-normal text-text-muted ml-2">/ mes</span>
            </div>

            <div className="mt-4 pt-4 border-t border-line-subtle grid grid-cols-2 gap-4">
              <div>
                <span className="font-mono text-xs text-text-muted block">Ritmo semanal:</span>
                <span className="font-mono text-base font-bold text-dark">
                  {formatCurrency(weeklySavings, currency)} / sem
                </span>
              </div>
              <div>
                <span className="font-mono text-xs text-text-muted block">Ritmo por día:</span>
                <span className="font-mono text-base font-bold text-dark">
                  {formatCurrency(dailySavings, currency)} / día
                </span>
              </div>
            </div>

            {/* Progress to trip */}
            <div className="mt-4 pt-4 border-t border-line-subtle">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-text-muted">Ahorro actual completado:</span>
                <span className="font-bold text-dark">{result.progressPercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-surface-subtle h-2 rounded-xs overflow-hidden border border-line-subtle">
                <div
                  className="bg-electric-blue h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, result.progressPercentage)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Wallet className="w-3 h-3 text-text-muted" />
                Presupuesto Total
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.estimatedBudget, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Con imprevistos incluidos
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Calendar className="w-3 h-3 text-text-muted" />
                Capital Faltante
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.remainingAmount, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Por reunir en {monthsLeft} meses
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-hot-orange uppercase flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-hot-orange" />
                Colchón Imprevistos
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-hot-orange mt-1">
                {formatCurrency(contingencyAmount, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                {contingencyPercent}% de seguridad
              </span>
            </div>
          </div>

          {/* Budget Composition Breakdown */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider border-b border-line-subtle pb-3">
              Desglose y Distribución del Presupuesto
            </h2>

            {/* Category stacked bar */}
            <div className="w-full h-3 rounded-xs overflow-hidden flex border border-line-subtle">
              {categories.map((cat, idx) => (
                <div
                  key={idx}
                  className={`${cat.color} h-full transition-all`}
                  style={{ width: `${cat.pct}%` }}
                  title={`${cat.label}: ${cat.pct.toFixed(1)}%`}
                />
              ))}
            </div>

            {/* Category table/list */}
            <div className="divide-y divide-line-subtle">
              {categories.map((cat, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${cat.color}`} />
                    <span className="font-sans text-dark font-medium">{cat.label}</span>
                  </div>
                  <div className="font-mono text-right flex items-center gap-3">
                    <span className="text-text-muted">{cat.pct.toFixed(1)}%</span>
                    <span className="font-bold text-dark">{formatCurrency(cat.amount, currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}
