'use client';

import React, { useState } from 'react';
import {
  CalculatorLayout,
  NumberInput,
} from '@/components/calculators';
import { CurrencyCode, formatCurrency } from '@/lib/formatting';
import { calculateCar } from '@/lib/finance';
import { Car, Fuel, Shield, Wrench, AlertCircle, Coins } from 'lucide-react';
import { UniversalSaveButton } from '@/components/persistence';

export default function AutoPage() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [vehiclePrice, setVehiclePrice] = useState<number>(14000);
  const [transferExpenses, setTransferExpenses] = useState<number>(1200);
  const [currentSavings, setCurrentSavings] = useState<number>(3000);
  const [targetMonths, setTargetMonths] = useState<number>(18);

  // Post-purchase monthly expenses
  const [monthlyInsurance, setMonthlyInsurance] = useState<number>(120);
  const [monthlyFuel, setMonthlyFuel] = useState<number>(150);
  const [monthlyTaxes, setMonthlyTaxes] = useState<number>(60);
  const [monthlyMaintenanceAndGarage, setMonthlyMaintenanceAndGarage] = useState<number>(90);

  const totalMonthlyPostPurchaseCost =
    monthlyInsurance + monthlyFuel + monthlyTaxes + monthlyMaintenanceAndGarage;
  const annualMaintenanceCost = totalMonthlyPostPurchaseCost * 12;

  const result = calculateCar({
    vehiclePrice,
    initialExpenses: transferExpenses,
    currentSavings,
    targetMonths,
    monthlySavings: 0,
  });

  const progressPercent = Math.min(
    100,
    Math.max(0, (currentSavings / (result.totalAcquisitionCost || 1)) * 100)
  );

  return (
    <CalculatorLayout
      category="VEHÍCULO // ADQUISICIÓN"
      title="Calculadora de Compra de Auto"
      description="Descubrí el costo real de comprar y mantener un vehículo. No te limites al precio de lista: calculá los gastos de transferencia iniciales y proyectá con exactitud cuánto te costará tenerlo en la calle cada mes."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="plan de compra de auto"
      inputNotice="Ingresá valores manuales respaldados por una cotización propia. FinLife no aplica precios de vehículos ni gastos externos automáticamente; los valores iniciales son ejemplos hipotéticos."
      saveAction={<UniversalSaveButton toolId="car" toolLabel="Compra de auto" category="PLANNER" route="/calculadoras/auto" currency={currency} defaultName="Plan para comprar un auto" resultSummary={`Costo de adquisición: ${formatCurrency(result.totalAcquisitionCost, currency)} · Ahorro mensual: ${formatCurrency(result.requiredMonthlySavings, currency)}`} parameters={{currency,vehiclePrice,transferExpenses,currentSavings,targetMonths,monthlyInsurance,monthlyFuel,monthlyTaxes,monthlyMaintenanceAndGarage}} result={{...result,totalMonthlyPostPurchaseCost,annualMaintenanceCost}} onRestore={(p)=>{setCurrency(p.currency as CurrencyCode);setVehiclePrice(Number(p.vehiclePrice));setTransferExpenses(Number(p.transferExpenses));setCurrentSavings(Number(p.currentSavings));setTargetMonths(Number(p.targetMonths));setMonthlyInsurance(Number(p.monthlyInsurance));setMonthlyFuel(Number(p.monthlyFuel));setMonthlyTaxes(Number(p.monthlyTaxes));setMonthlyMaintenanceAndGarage(Number(p.monthlyMaintenanceAndGarage));}} />}
      inputs={
        <>
          <NumberInput
            label="Precio de Lista del Auto"
            hint="Valor de venta del vehículo"
            value={vehiclePrice}
            onChange={setVehiclePrice}
            prefix={currency}
            min={1}
            step={500}
          />

          <NumberInput
            label="Gastos de Transferencia / Patentamiento"
            hint="Gestoría, seguro inicial, tasas e impuestos"
            value={transferExpenses}
            onChange={setTransferExpenses}
            prefix={currency}
            min={0}
            step={100}
          />

          <NumberInput
            label="Ahorro Disponible para el Auto"
            hint="Capital ya reservado"
            value={currentSavings}
            onChange={setCurrentSavings}
            prefix={currency}
            min={0}
            step={500}
          />

          <div className="space-y-1.5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <label htmlFor="target-months-slider" className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Plazo de Compra: {targetMonths} meses ({Math.floor(targetMonths / 12)}a {targetMonths % 12}m)
              </label>
              <span className="text-[11px] text-text-muted">1 a 60 meses</span>
            </div>
            <input
              id="target-months-slider"
              type="range"
              min={1}
              max={60}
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
            </div>
          </div>

          {/* Section: Post-Purchase Real Expenses */}
          <div className="pt-4 border-t border-line-subtle space-y-4">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-electric-blue" />
              Gastos Mensuales Posteriores a la Compra
            </span>

            <NumberInput
              label="Seguro Automotor Mensual"
              value={monthlyInsurance}
              onChange={setMonthlyInsurance}
              prefix={currency}
              min={0}
              step={10}
            />

            <NumberInput
              label="Combustible / Recarga Estimada"
              value={monthlyFuel}
              onChange={setMonthlyFuel}
              prefix={currency}
              min={0}
              step={20}
            />

            <NumberInput
              label="Patente e Impuestos (mes)"
              value={monthlyTaxes}
              onChange={setMonthlyTaxes}
              prefix={currency}
              min={0}
              step={10}
            />

            <NumberInput
              label="Cochera, Mantenimiento y Lavados (mes)"
              value={monthlyMaintenanceAndGarage}
              onChange={setMonthlyMaintenanceAndGarage}
              prefix={currency}
              min={0}
              step={20}
            />
          </div>
        </>
      }
      results={
        <div className="space-y-6">
          {/* Main Primary Metric: Savings to Buy */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-electric-blue" />
                Ahorro Mensual para Comprarlo
              </span>
              <span className="font-mono text-xs font-bold text-electric-blue">
                en {targetMonths} meses
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {formatCurrency(result.requiredMonthlySavings, currency)}
              <span className="text-sm sm:text-lg font-normal text-text-muted ml-2">/ mes</span>
            </div>

            {/* Progress to target */}
            <div className="mt-4 pt-4 border-t border-line-subtle">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-text-muted">Progreso hacia el costo total:</span>
                <span className="font-bold text-dark">{progressPercent.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-surface-subtle h-2 rounded-xs overflow-hidden border border-line-subtle">
                <div
                  className="bg-electric-blue h-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Coins className="w-3 h-3 text-text-muted" />
                Costo Total Adquisición
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.totalAcquisitionCost, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Auto + Transferencia
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-text-muted" />
                Capital Faltante
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.remainingAmount, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Por cubrir antes de comprar
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-hot-orange uppercase flex items-center gap-1">
                <Wrench className="w-3 h-3 text-hot-orange" />
                Transferencia
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-hot-orange mt-1">
                {formatCurrency(transferExpenses, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Gastos iniciales obligatorios
              </span>
            </div>
          </div>

          {/* Post Purchase Monthly Reality Callout */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider flex items-center gap-2">
                  <Fuel className="w-4 h-4 text-electric-blue" />
                  Realidad Post-Compra: Mantenimiento Mensual
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Una vez que compres el auto, este será el impacto permanente en tu flujo mensual
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="border border-line-subtle bg-surface-subtle/40 p-4 rounded-xs">
                <span className="font-mono text-xs text-text-muted uppercase">
                  Costo Mensual de Mantenimiento
                </span>
                <p className="font-mono text-2xl sm:text-3xl font-extrabold text-dark mt-1">
                  {formatCurrency(totalMonthlyPostPurchaseCost, currency)}
                  <span className="text-xs font-normal text-text-muted ml-1">/ mes</span>
                </p>
                <span className="font-mono text-xs text-text-muted mt-1 block">
                  {formatCurrency(annualMaintenanceCost, currency)} al año
                </span>
              </div>

              <div className="divide-y divide-line-subtle text-xs">
                <div className="py-1.5 flex justify-between">
                  <span className="text-text-muted flex items-center gap-1.5">
                    <Shield className="w-3 h-3 text-text-muted" /> Seguro automotor:
                  </span>
                  <span className="font-mono font-bold text-dark">
                    {formatCurrency(monthlyInsurance, currency)}
                  </span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-text-muted flex items-center gap-1.5">
                    <Fuel className="w-3 h-3 text-text-muted" /> Combustible estimado:
                  </span>
                  <span className="font-mono font-bold text-dark">
                    {formatCurrency(monthlyFuel, currency)}
                  </span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-text-muted flex items-center gap-1.5">
                    <Coins className="w-3 h-3 text-text-muted" /> Patente e impuestos:
                  </span>
                  <span className="font-mono font-bold text-dark">
                    {formatCurrency(monthlyTaxes, currency)}
                  </span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-text-muted flex items-center gap-1.5">
                    <Wrench className="w-3 h-3 text-text-muted" /> Cochera & mantenimiento:
                  </span>
                  <span className="font-mono font-bold text-dark">
                    {formatCurrency(monthlyMaintenanceAndGarage, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    />
  );
}
