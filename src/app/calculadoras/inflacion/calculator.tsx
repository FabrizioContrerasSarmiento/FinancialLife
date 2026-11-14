"use client";

import React, { useState } from "react";
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
  CalculatorChart,
} from "@/components/calculators";
import { CurrencyCode, formatCurrency, formatPercent } from "@/lib/formatting";
import {
  calculatePurchasingPower,
  evaluateInflationScenarios,
} from "@/lib/inflation";
import {
  Flame,
  ShieldAlert,
  ArrowDownRight,
  Layers,
  Sliders,
} from "lucide-react";
import { UniversalSaveButton } from "@/components/persistence";

export default function InflacionPage() {
  const [currency, setCurrency] = useState<CurrencyCode>("ARS");
  const [initialAmount, setInitialAmount] = useState<number>(1000000);
  const [annualInflationRate, setAnnualInflationRate] = useState<number>(5.0);
  const [years, setYears] = useState<number>(10);

  // Optional custom scenarios for comparison
  const [showScenarios, setShowScenarios] = useState<boolean>(false);
  const [lowRate, setLowRate] = useState<number>(3.0);
  const [baseRate, setBaseRate] = useState<number>(5.0);
  const [highRate, setHighRate] = useState<number>(8.0);

  const result = calculatePurchasingPower(
    initialAmount,
    annualInflationRate,
    years,
  );
  const scenariosResult = evaluateInflationScenarios(initialAmount, years, {
    low: lowRate,
    base: baseRate,
    high: highRate,
  });

  const chartSeries = [
    {
      dataKey: "nominalAmount",
      name: "Valor Nominal en Efectivo",
      color: "#101B73",
      fillColor: "#101B7322",
    },
    {
      dataKey: "realPurchasingPower",
      name: "Poder Adquisitivo Real",
      color: "#FF6A00",
      fillColor: "#FF6A0022",
    },
  ];

  return (
    <CalculatorLayout
      category="ECONOMÍA // INFLACIÓN LATAM"
      title="Calculadora de Inflación y Poder Adquisitivo"
      description="Analizá el impacto de la inflación sobre tu dinero en el tiempo. Distinguí claramente entre valor nominal y valor real, calculá el poder adquisitivo futuro equivalente y explorá escenarios hipotéticos sin preconceptos."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="simulación de inflación"
      saveAction={<UniversalSaveButton toolId="inflation" toolLabel="Inflación y poder adquisitivo" category="CALCULATOR" route="/calculadoras/inflacion" currency={currency} defaultName="Escenario de inflación" resultSummary={`Valor real futuro: ${formatCurrency(result.futureRealValue, currency)} · Pérdida: ${result.lossPercentage.toFixed(1)}%`} parameters={{currency,initialAmount,annualInflationRate,years,showScenarios,lowRate,baseRate,highRate}} result={{...result,scenarios:scenariosResult}} onRestore={(p)=>{setCurrency(p.currency as CurrencyCode);setInitialAmount(Number(p.initialAmount));setAnnualInflationRate(Number(p.annualInflationRate));setYears(Number(p.years));setShowScenarios(Boolean(p.showScenarios));setLowRate(Number(p.lowRate));setBaseRate(Number(p.baseRate));setHighRate(Number(p.highRate));}} />}
      disclaimer="Los resultados mostrados son estimaciones matemáticas basadas exclusivamente en la tasa ingresada. No constituyen predicción económica ni garantía oficial. FinLife no determina las tasas futuras de inflación."
      inputs={
        <>
          <NumberInput
            label="Capital Actual"
            hint="Monto a evaluar en valor presente"
            value={initialAmount}
            onChange={setInitialAmount}
            prefix={currency}
            min={1}
            step={10000}
          />

          <PercentageInput
            economicCurrency={currency}
            label="Inflación Anual Estimada"
            hint="Tasa de inflación anual proyectada"
            value={annualInflationRate}
            onChange={(val) => {
              setAnnualInflationRate(val);
              setBaseRate(val);
            }}
            min={0}
            max={500}
            step={0.5}
          />

          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label
                htmlFor="years-slider"
                className="font-mono text-xs font-bold uppercase tracking-wider text-dark"
              >
                Período: {years} {years === 1 ? "año" : "años"}
              </label>
              <span className="text-[11px] text-text-muted">1 a 30 años</span>
            </div>
            <input
              id="years-slider"
              type="range"
              min={1}
              max={30}
              value={years}
              onChange={(e) => setYears(parseInt(e.target.value) || 1)}
              className="w-full accent-electric-blue cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-text-muted">
              <span>1 año</span>
              <span>5 años</span>
              <span>10 años</span>
              <span>20 años</span>
              <span>30 años</span>
            </div>
          </div>

          {/* Toggle scenarios exploration */}
          <div className="pt-2 border-t border-line-subtle">
            <button
              type="button"
              onClick={() => setShowScenarios(!showScenarios)}
              className="w-full flex items-center justify-between py-2 text-xs font-mono font-bold uppercase tracking-wider text-electric-blue hover:text-dark transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                Explorar Escenarios (Bajo / Base / Alto)
              </span>
              <span>{showScenarios ? "▲ Ocultar" : "▼ Ver"}</span>
            </button>

            {showScenarios && (
              <div className="mt-3 space-y-3 bg-surface-subtle p-3 rounded-xs border border-line-subtle">
                <PercentageInput
                  label="Escenario Bajo"
                  hint="Tasa más moderada"
                  value={lowRate}
                  onChange={setLowRate}
                  min={0}
                  max={200}
                  step={0.5}
                />
                <PercentageInput
                  label="Escenario Base"
                  hint="Tasa esperada de referencia"
                  value={baseRate}
                  onChange={setBaseRate}
                  min={0}
                  max={200}
                  step={0.5}
                />
                <PercentageInput
                  label="Escenario Alto"
                  hint="Tasa más severa"
                  value={highRate}
                  onChange={setHighRate}
                  min={0}
                  max={500}
                  step={0.5}
                />
              </div>
            )}
          </div>
        </>
      }
      results={
        <div className="space-y-6">
          {/* Explicit Simulation Assumptions Banner */}
          <div className="bg-electric-blue/5 border border-electric-blue/20 px-4 py-2.5 rounded-xs flex items-center justify-between text-xs font-mono text-dark">
            <span className="font-semibold">
              Simulación bajo una inflación anual constante del{" "}
              {formatPercent(annualInflationRate, 1)}.
            </span>
            <span className="text-text-muted hidden sm:inline">
              Horizonte: {years} años
            </span>
          </div>

          {/* Primary Metric: Purchasing Power Degradation */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-hot-orange" />
                Poder Adquisitivo Residual en {years} Años
              </span>
              <span className="font-mono text-xs font-bold text-hot-orange">
                -{result.lossPercentage.toFixed(1)}% de pérdida
              </span>
            </div>

            <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
              {formatCurrency(result.futureRealValue, currency)}
            </div>

            <p className="mt-2 text-xs text-text-muted leading-relaxed">
              Tus{" "}
              <strong className="text-dark">
                {formatCurrency(initialAmount, currency)}
              </strong>{" "}
              conservados sin rendimientos equivaldrán en poder adquisitivo a
              comprar lo que hoy comprás con{" "}
              <strong className="text-dark">
                {formatCurrency(result.futureRealValue, currency)}
              </strong>
              .
            </p>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <ArrowDownRight className="w-3 h-3 text-hot-orange" />
                Pérdida de Compra
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-hot-orange mt-1">
                -{formatCurrency(result.lossAmount, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Erosión real acumulada
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <Flame className="w-3 h-3 text-text-muted" />
                Valor Nominal Futuro
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark mt-1">
                {formatCurrency(result.futureNominalEquivalent, currency)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Para comprar la misma canasta
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white">
              <span className="font-mono text-[11px] font-semibold text-electric-blue uppercase flex items-center gap-1">
                <Layers className="w-3 h-3 text-electric-blue" />
                Factor de Ajuste
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-electric-blue mt-1">
                x{result.multiplier.toFixed(2)}
              </p>
              <span className="text-[11px] text-text-muted mt-1 block">
                Expansión del nivel de precios
              </span>
            </div>
          </div>

          {/* Scenarios Comparison Grid if open */}
          {showScenarios && (
            <div className="border border-line-subtle bg-white p-5 rounded-xs space-y-3">
              <div className="flex items-center justify-between border-b border-line-subtle pb-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                  Comparativa de Escenarios ({years} años)
                </span>
                <span className="font-mono text-[10px] text-text-muted uppercase">
                  Inputs definidos por el usuario
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs">
                  <span className="font-mono text-[10px] text-text-muted uppercase block">
                    Bajo ({formatPercent(lowRate)})
                  </span>
                  <span className="font-mono text-base font-extrabold text-dark block mt-1">
                    {formatCurrency(
                      scenariosResult.low.futureRealValue,
                      currency,
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-hot-orange">
                    -{scenariosResult.low.lossPercentage.toFixed(1)}% pérdida
                  </span>
                </div>
                <div className="p-3 bg-surface-subtle/50 border border-electric-blue/30 rounded-xs">
                  <span className="font-mono text-[10px] text-electric-blue uppercase font-bold block">
                    Base ({formatPercent(baseRate)})
                  </span>
                  <span className="font-mono text-base font-extrabold text-dark block mt-1">
                    {formatCurrency(
                      scenariosResult.base.futureRealValue,
                      currency,
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-hot-orange">
                    -{scenariosResult.base.lossPercentage.toFixed(1)}% pérdida
                  </span>
                </div>
                <div className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs">
                  <span className="font-mono text-[10px] text-text-muted uppercase block">
                    Alto ({formatPercent(highRate)})
                  </span>
                  <span className="font-mono text-base font-extrabold text-dark block mt-1">
                    {formatCurrency(
                      scenariosResult.high.futureRealValue,
                      currency,
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-hot-orange">
                    -{scenariosResult.high.lossPercentage.toFixed(1)}% pérdida
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Evolution Chart */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                  Evolución del Poder de Compra vs Monto Nominal
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Comparativa año a año: Capital nominal sin cambios vs
                  Capacidad de compra real
                </p>
              </div>
            </div>

            <CalculatorChart
              data={
                result.timeline as unknown as Array<Record<string, unknown>>
              }
              xAxisKey="year"
              series={chartSeries}
              type="area"
              height={280}
              currencySymbol=""
              xAxisFormatter={(y) => `Año ${y}`}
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
