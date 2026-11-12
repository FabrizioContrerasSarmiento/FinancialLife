"use client";

import React, { useState, useMemo } from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import {
  BENCHMARK_ASSETS,
  INSTRUMENT_CATALOG,
  getCatalogAsset,
  getBenchmarkPrices,
  simulatePortfolioHistory,
  InvestmentAsset,
  PortfolioPosition,
  HistoricalPricePoint,
} from "@/lib/investment";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { ConceptHelp } from "@/components/ui/concept-help";
import { AssetCatalogModal } from "./AssetCatalogModal";
import {
  Layers,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Plus,
  Trash2,
  RefreshCw,
  PieChart as PieIcon,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Search,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { UniversalSaveButton } from "@/components/persistence";

export interface PortfolioSimulatorViewProps {
  currency: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
}

interface PortfolioPreset {
  id: string;
  name: string;
  description: string;
  allocations: { assetId: string; weightPercent: number }[];
}

const PRESETS: PortfolioPreset[] = [
  {
    id: "classic_60_40",
    name: "60/40 Clásica",
    description: "60% Acciones globales (SPY) + 40% Bonos del Tesoro (AGG). La referencia histórica de equilibrio.",
    allocations: [
      { assetId: "SPY", weightPercent: 60 },
      { assetId: "AGG", weightPercent: 40 },
    ],
  },
  {
    id: "balanced_gold",
    name: "Equilibrada Global",
    description: "50% SPY + 30% AGG + 20% Oro (GLD). Agrega cobertura ante inflación y devaluaciones.",
    allocations: [
      { assetId: "SPY", weightPercent: 50 },
      { assetId: "AGG", weightPercent: 30 },
      { assetId: "GLD", weightPercent: 20 },
    ],
  },
  {
    id: "all_equity",
    name: "100% Crecimiento",
    description: "70% S&P 500 (SPY) + 30% Tecnología Nasdaq (QQQ). Mayor potencial a cambio de caídas más pronunciadas.",
    allocations: [
      { assetId: "SPY", weightPercent: 70 },
      { assetId: "QQQ", weightPercent: 30 },
    ],
  },
  {
    id: "defensive",
    name: "Defensiva Renta Fija",
    description: "20% SPY + 50% AGG + 30% GLD. Prioriza la estabilidad y caídas mínimas de capital.",
    allocations: [
      { assetId: "SPY", weightPercent: 20 },
      { assetId: "AGG", weightPercent: 50 },
      { assetId: "GLD", weightPercent: 30 },
    ],
  },
];

export function PortfolioSimulatorView({ currency, onCurrencyChange }: PortfolioSimulatorViewProps) {
  const isUSD = currency === "USD";

  const [positions, setPositions] = useState<PortfolioPosition[]>([
    { assetId: "SPY", weightPercent: 60 },
    { assetId: "AGG", weightPercent: 40 },
  ]);

  const [initialCapital, setInitialCapital] = useState<number>(isUSD ? 10000 : 1000000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(isUSD ? 300 : 50000);
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(false);

  const [prevCurrency, setPrevCurrency] = useState(currency);

  if (prevCurrency !== currency) {
    setPrevCurrency(currency);
    if (isUSD) {
      if (initialCapital > 100000) setInitialCapital(10000);
      if (monthlyContribution > 10000) setMonthlyContribution(300);
    } else {
      if (initialCapital < 50000) setInitialCapital(1000000);
      if (monthlyContribution < 5000) setMonthlyContribution(50000);
    }
  }

  // Total weight validation
  const totalWeight = useMemo(() => {
    return positions.reduce((acc, p) => acc + p.weightPercent, 0);
  }, [positions]);

  const isExact100 = Math.abs(totalWeight - 100) < 0.1;

  // Handlers for modifying positions
  const handleWeightChange = (assetId: string, newWeight: number) => {
    setPositions((prev) =>
      prev.map((pos) =>
        pos.assetId === assetId ? { ...pos, weightPercent: newWeight } : pos
      )
    );
  };

  const handleRemoveAsset = (assetId: string) => {
    if (positions.length <= 1) return;
    setPositions((prev) => prev.filter((pos) => pos.assetId !== assetId));
  };

  const handleAddAsset = (assetId: string) => {
    if (positions.some((p) => p.assetId === assetId)) return;
    setPositions((prev) => [...prev, { assetId, weightPercent: 10 }]);
  };

  const handleApplyPreset = (preset: PortfolioPreset) => {
    setPositions(preset.allocations);
  };

  const handleNormalizeWeights = () => {
    if (totalWeight <= 0) return;
    const factor = 100 / totalWeight;
    setPositions((prev) =>
      prev.map((pos) => ({
        ...pos,
        weightPercent: Math.round(pos.weightPercent * factor),
      }))
    );
  };

  // Assets map for calculation across entire catalog
  const assetsMap = useMemo(() => {
    const map: Record<string, { asset: InvestmentAsset; prices: HistoricalPricePoint[] }> = {};
    for (const asset of INSTRUMENT_CATALOG) {
      const prices = getBenchmarkPrices(asset.id);
      if (prices && prices.length > 0) {
        map[asset.id] = {
          asset,
          prices,
        };
      }
    }
    return map;
  }, []);

  // Assets available to add (from benchmark quick chips)
  const availableToAdd = useMemo(() => {
    return BENCHMARK_ASSETS.filter(
      (a) => !positions.some((p) => p.assetId === a.id)
    );
  }, [positions]);

  // Portfolio simulation result
  const simulation = useMemo(() => {
    if (!isExact100 || positions.some(p => assetsMap[p.assetId]?.asset.currency !== currency)) return null;
    try {
      return simulatePortfolioHistory(
        positions,
        assetsMap,
        initialCapital,
        monthlyContribution
      );
    } catch {
      return null;
    }
  }, [isExact100, positions, assetsMap, initialCapital, monthlyContribution, currency]);

  return (
    <div className="space-y-8">
      {/* 1. Presets & Intro */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
          <div>
            <h2 className="text-base font-bold text-dark flex items-center gap-2">
              <Layers className="w-4 h-4 text-electric-blue" />
              Constructor de Cartera de Inversión
            </h2>
            <p className="text-xs text-text-secondary">
              Combiná diferentes activos asignando un porcentaje a cada uno hasta completar el 100%.
            </p>
          </div>
          <span className="font-mono text-[11px] text-text-muted">
            {positions.length} activos en la cartera
          </span>
        </div>

        {/* Preset Buttons */}
        <div className="space-y-1.5">
          <label className="font-mono text-[11px] text-text-muted uppercase flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-electric-blue" />
            Estructuras predefinidas habituales:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="p-3 bg-surface-subtle/40 border border-line-subtle hover:border-line-strong rounded-xs text-left transition-all cursor-pointer flex flex-col justify-between gap-1"
              >
                <div className="font-mono font-bold text-xs text-dark">
                  {preset.name}
                </div>
                <div className="text-[11px] text-text-muted leading-tight">
                  {preset.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Position Weights & Validation */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
            <PieIcon className="w-4 h-4 text-electric-blue" />
            Ponderación de Activos (Suma = 100%)
          </h3>

          {/* Validation Status Badge */}
          <div className="flex items-center gap-2">
            {isExact100 ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-xs font-mono font-bold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                100% Asignado
              </span>
            ) : totalWeight < 100 ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-300 rounded-xs font-mono font-bold text-xs">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Suma: {totalWeight}% (Faltan {100 - totalWeight}%)
                </span>
                <button
                  type="button"
                  onClick={handleNormalizeWeights}
                  className="px-2 py-1 bg-white border border-line-subtle text-dark font-mono text-[11px] rounded-xs hover:border-dark transition-colors cursor-pointer flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3 text-text-muted" />
                  Ajustar a 100%
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-800 border border-red-300 rounded-xs font-mono font-bold text-xs">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                  Suma: {totalWeight}% (Excede por {totalWeight - 100}%)
                </span>
                <button
                  type="button"
                  onClick={handleNormalizeWeights}
                  className="px-2 py-1 bg-white border border-line-subtle text-dark font-mono text-[11px] rounded-xs hover:border-dark transition-colors cursor-pointer flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3 text-text-muted" />
                  Ajustar a 100%
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Position Rows */}
        <div className="space-y-4">
          {positions.map((pos) => {
            const asset = getCatalogAsset(pos.assetId) || BENCHMARK_ASSETS.find((a) => a.id === pos.assetId);
            if (!asset) return null;

            return (
              <div
                key={pos.assetId}
                className="p-3.5 bg-surface-subtle/30 border border-line-subtle rounded-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: asset.color }}
                    />
                    <span className="font-mono font-bold text-sm text-dark">
                      {asset.ticker}
                    </span>
                    <span className="text-xs text-text-secondary hidden sm:inline">
                      {asset.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-xs bg-dark/5 text-dark font-mono text-[10px]">
                      {asset.assetClass}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-xs text-dark">
                      {pos.weightPercent}%
                    </span>
                    {positions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAsset(pos.assetId)}
                        className="text-text-muted hover:text-red-600 p-1 transition-colors cursor-pointer"
                        title="Quitar activo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Slider with input */}
                <SliderWithInput
                  value={pos.weightPercent}
                  onChange={(val) => handleWeightChange(pos.assetId, val)}
                  min={0}
                  max={100}
                  step={5}
                  unit="%"
                  inputWidthClass="w-20"
                />
              </div>
            );
          })}
        </div>

        {/* Add Asset Section */}
        <div className="pt-2 border-t border-line-subtle flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-text-muted flex items-center gap-1">
              <Plus className="w-3.5 h-3.5 text-electric-blue" />
              Accesos rápidos:
            </span>
            {availableToAdd.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => handleAddAsset(asset.id)}
                className="px-2.5 py-1 bg-white border border-line-subtle hover:border-dark text-xs font-mono rounded-xs transition-colors cursor-pointer flex items-center gap-1.5 text-dark"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: asset.color }}
                />
                + {asset.ticker}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsCatalogOpen(true)}
            className="px-3 py-1.5 bg-electric-blue/10 hover:bg-electric-blue/20 text-electric-blue border border-electric-blue/30 text-xs font-mono font-bold rounded-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            Buscar en catálogo para agregar
          </button>
        </div>

        {/* Capital & Monthly Contribution Inputs */}
        <div className="pt-4 border-t border-line-subtle grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-dark flex items-center gap-1">
                Capital inicial de la cartera
                <ConceptHelp
                  term="Capital Inicial de Cartera"
                  description="Monto distribuido entre los activos según sus ponderaciones iniciales."
                />
              </label>
              <span className="font-mono text-xs font-bold text-dark">
                {formatCurrency(initialCapital, currency, { decimals: 0 })}
              </span>
            </div>
            <SliderWithInput
              value={initialCapital}
              onChange={setInitialCapital}
              min={0}
              max={isUSD ? 100000 : 20000000}
              step={isUSD ? 500 : 50000}
              unit={currency === "USD" ? "USD" : "$"}
              unitPosition="prefix"
              inputWidthClass="w-32"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-dark flex items-center gap-1">
                Aporte mensual a la cartera
                <ConceptHelp
                  term="Aporte Mensual Ponderado"
                  description="Aporte dividido mensualmente entre cada activo según su porcentaje de asignación."
                />
              </label>
              <span className="font-mono text-xs font-bold text-dark">
                {formatCurrency(monthlyContribution, currency, { decimals: 0 })}
              </span>
            </div>
            <SliderWithInput
              value={monthlyContribution}
              onChange={setMonthlyContribution}
              min={0}
              max={isUSD ? 5000 : 1000000}
              step={isUSD ? 50 : 10000}
              unit={currency === "USD" ? "USD" : "$"}
              unitPosition="prefix"
              inputWidthClass="w-32"
            />
          </div>
        </div>
      </div>

      {isExact100 && !simulation && <p role="status" className="notice-error">No hay series mensuales completas y coincidentes en la moneda seleccionada para esta cartera. Elegí activos con datos disponibles; no se rellenan cotizaciones faltantes.</p>}
      {/* 3. Portfolio Simulation Results (When valid 100%) */}
      {isExact100 && simulation ? (
        <div className="space-y-6">
          <div className="flex justify-end"><UniversalSaveButton toolId="portfolio-simulator" toolLabel="Cartera de inversión" category="INVESTMENT" route="/mercados" currency={currency} defaultName="Cartera simulada" resultSummary={`Valor final: ${formatCurrency(simulation.finalValue,currency,{decimals:0})} · Retorno: ${formatPercent(simulation.performance.cumulativeReturnPercent)}`} parameters={{currency,positions,initialCapital,monthlyContribution,mode:"SIMULATE_PORTFOLIO"}} result={{...simulation}} onRestore={(p)=>{onCurrencyChange?.(p.currency as CurrencyCode);setPositions(p.positions as PortfolioPosition[]);setInitialCapital(Number(p.initialCapital));setMonthlyContribution(Number(p.monthlyContribution));}} /></div>
          {/* Telemetry KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider">
                Total Invertido
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-dark truncate">
                {formatCurrency(simulation.totalInvested, currency, { decimals: 0 })}
              </div>
              <div className="mt-1 text-[11px] text-text-secondary">
                {formatCurrency(simulation.initialCapital, currency, { decimals: 0 })} inicial + {formatCurrency(simulation.totalContributions, currency, { decimals: 0 })} aportes
              </div>
            </div>

            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Valor Final Cartera</span>
                <span className="font-bold text-electric-blue font-mono text-xs">
                  {simulation.performance.cumulativeReturnPercent >= 0 ? "+" : ""}
                  {formatPercent(simulation.performance.cumulativeReturnPercent)}
                </span>
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-dark truncate">
                {formatCurrency(simulation.finalValue, currency, { decimals: 0 })}
              </div>
              <div className="mt-1 text-[11px] font-mono text-text-secondary flex items-center gap-1">
                {simulation.performance.netProfit >= 0 ? (
                  <span className="text-emerald-600 font-semibold flex items-center">
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                    +{formatCurrency(simulation.performance.netProfit, currency, { decimals: 0 })}
                  </span>
                ) : (
                  <span className="text-red-600 font-semibold flex items-center">
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                    {formatCurrency(simulation.performance.netProfit, currency, { decimals: 0 })}
                  </span>
                )}
                <span>ganancia neta</span>
              </div>
            </div>

            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Máxima Caída Cartera</span>
                <ConceptHelp
                  term="Drawdown de Cartera"
                  description="La caída máxima sufrida por el conjunto de la cartera. Gracias a la diversificación, suele ser significativamente menor que la caída del activo más riesgoso."
                />
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-red-600">
                {formatPercent(simulation.risk.maxDrawdownPercent)}
              </div>
              <div className="mt-1 text-[11px] text-text-secondary font-mono truncate">
                Piso: {simulation.risk.maxDrawdownTroughDate || "Sin caídas"}
              </div>
            </div>

            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Riesgo Combinado</span>
                <ConceptHelp
                  term="Volatilidad de Cartera"
                  description="Fluctuación anualizada de los rendimientos de la cartera combinada."
                />
              </div>
              <div className="mt-1 text-base sm:text-lg font-mono font-bold text-dark flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{formatPercent(simulation.risk.annualizedVolatilityPercent)}</span>
              </div>
              <div className="mt-1 text-[11px] text-text-secondary font-mono">
                Tasa Anual (CAGR): {formatPercent(simulation.performance.annualizedReturnPercent)}
              </div>
            </div>
          </div>

          {/* Diversification Insight Card */}
          <div className="p-4 bg-emerald-50/60 border border-emerald-300 rounded-xs space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-900 uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Efecto Diversificación: Amortiguación del Riesgo
            </div>
            <p className="text-xs text-emerald-950 leading-relaxed">
              Al combinar activos con distintas dinámicas de mercado, la caída máxima de tu cartera fue de{" "}
              <strong>{formatPercent(simulation.risk.maxDrawdownPercent)}</strong>.
              Esto permite suavizar las fluctuaciones bruscas de activos individuales y facilita la permanencia psicológica en el plan a largo plazo.
            </p>
          </div>

          {/* Portfolio Evolution Chart */}
          <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-electric-blue" />
                  Evolución Histórica de la Cartera Combinada
                </h3>
                <p className="text-xs text-text-secondary">
                  Valor acumulado de la cartera total vs total de capital aportado a lo largo del tiempo.
                </p>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={simulation.timeline}
                  margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2638D9" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2638D9" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={{ stroke: "#CBD5E1" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      v >= 1000000
                        ? `${(v / 1000000).toFixed(1)}M`
                        : v >= 1000
                        ? `${(v / 1000).toFixed(0)}k`
                        : `${v}`
                    }
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-3 border border-line-strong rounded-xs shadow-technical text-xs font-mono space-y-1">
                            <div className="font-bold text-dark border-b border-line-subtle pb-1">
                              {data.label}
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-text-muted">Capital aportado:</span>
                              <span className="text-text-secondary">
                                {formatCurrency(data.investedCash, currency, { decimals: 0 })}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-text-muted">Valor cartera:</span>
                              <span className="font-bold text-electric-blue">
                                {formatCurrency(data.portfolioValue, currency, { decimals: 0 })}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-text-muted">Caída desde pico:</span>
                              <span className="text-red-600 font-semibold">
                                {formatPercent(data.drawdownPercent)}
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="portfolioValue"
                    stroke="#2638D9"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#portfolioGrad)"
                  />
                  <Line
                    type="monotone"
                    dataKey="investedCash"
                    stroke="#64748B"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Asset Breakdown Table */}
          <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
            <div className="border-b border-line-subtle pb-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Composición Final por Activo
              </h3>
              <p className="text-xs text-text-secondary">
                Detalle del valor final y rendimiento acumulado aportado por cada instrumento.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {simulation.assetBreakdown.map((item) => (
                <div
                  key={item.asset.id}
                  className="p-3.5 bg-surface-subtle/30 border border-line-subtle rounded-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.asset.color }}
                      />
                      <span className="font-mono font-bold text-xs text-dark">
                        {item.asset.ticker}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-dark">
                      {item.weightPercent}%
                    </span>
                  </div>
                  <div className="text-xs font-mono font-bold text-dark">
                    {formatCurrency(item.finalValue, currency, { decimals: 0 })}
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono pt-1 border-t border-line-subtle text-text-muted">
                    <span>Retorno activo:</span>
                    <span
                      className={
                        item.returnPercent >= 0 ? "text-emerald-700 font-semibold" : "text-red-600 font-semibold"
                      }
                    >
                      {item.returnPercent >= 0 ? "+" : ""}
                      {formatPercent(item.returnPercent)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Notice when weights != 100% */
        <div className="p-8 bg-surface-subtle/40 border border-dashed border-line-strong rounded-xs text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
          <h4 className="font-mono font-bold text-sm text-dark uppercase">
            Ajustá las ponderaciones para ver la simulación
          </h4>
          <p className="text-xs text-text-secondary max-w-md mx-auto">
            La suma de las ponderaciones de los activos debe ser exactamente igual al 100%. Actualmente suma {totalWeight}%.
          </p>
          <button
            type="button"
            onClick={handleNormalizeWeights}
            className="px-4 py-2 bg-electric-blue text-white font-mono text-xs font-bold rounded-xs shadow-xs hover:bg-electric-blue/90 transition-colors cursor-pointer"
          >
            Ajustar automáticamente a 100%
          </button>
        </div>
      )}

      {/* Catalog Search & Add Modal */}
      <AssetCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        requireHistoricalData={true}
        onSelectAsset={(asset: InvestmentAsset) => {
          handleAddAsset(asset.id);
        }}
        currency={currency}
      />
    </div>
  );
}
