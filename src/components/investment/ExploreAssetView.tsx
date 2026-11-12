"use client";

import React, { useState, useMemo } from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import {
  BENCHMARK_ASSETS,
  INSTRUMENT_CATALOG,
  getCatalogAsset,
  getBenchmarkPrices,
  simulateSingleAssetHistory,
  InvestmentAsset,
} from "@/lib/investment";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { ConceptHelp } from "@/components/ui/concept-help";
import { ExplorationMode } from "@/lib/investment/types";
import { AssetCatalogModal } from "./AssetCatalogModal";
import { TradingViewChart } from "./TradingViewChart";
import {
  TrendingUp,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Shield,
  Clock,
  Sparkles,
  Activity,
  DollarSign,
  Search,
  Database,
  Calendar,
  Compass,
  Scale,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line,
} from "recharts";
import { UniversalSaveButton } from "@/components/persistence";

export interface ExploreAssetViewProps {
  currency: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  onNavigateMode?: (mode: ExplorationMode, assetId?: string) => void;
}

const PERIOD_OPTIONS = [
  { years: 1, label: "1 año" },
  { years: 3, label: "3 años" },
  { years: 5, label: "5 años" },
];

export function ExploreAssetView({ currency, onCurrencyChange, onNavigateMode }: ExploreAssetViewProps) {
  const isUSD = currency === "USD";

  const [selectedAssetId, setSelectedAssetId] = useState<string>("SPY");
  const [initialCapital, setInitialCapital] = useState<number>(isUSD ? 10000 : 1000000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(isUSD ? 300 : 50000);
  const [periodYears, setPeriodYears] = useState<number>(5);
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(false);

  const selectedAsset = useMemo(() => {
    return getCatalogAsset(selectedAssetId) || BENCHMARK_ASSETS[0];
  }, [selectedAssetId]);

  const [prevCurrency, setPrevCurrency] = useState(currency);

  // Adjust default numbers when switching currency without effect cascading renders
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

  // Get full price series for asset
  const fullPrices = useMemo(() => {
    return getBenchmarkPrices(selectedAsset.id);
  }, [selectedAsset.id]);

  const hasHistoricalData = selectedAsset.dataAvailability && fullPrices.length > 0 && selectedAsset.currency === currency;

  // Calculate simulation result only when historical prices are available
  const simulation = useMemo(() => {
    if (!hasHistoricalData) return null;

    const totalPoints = periodYears * 12 + 1;
    const slicedPrices =
      fullPrices.length > totalPoints
        ? fullPrices.slice(fullPrices.length - totalPoints)
        : fullPrices;

    return simulateSingleAssetHistory(
      selectedAsset,
      slicedPrices,
      initialCapital,
      monthlyContribution
    );
  }, [selectedAsset, fullPrices, hasHistoricalData, periodYears, initialCapital, monthlyContribution]);

  return (
    <div className="space-y-8">
      {selectedAsset.currency !== currency && <p role="status" className="notice-error">Elegí la moneda del activo ({selectedAsset.currency}) para simular. No se convierten cotizaciones.</p>}
      {/* 1. Asset Selection & Catalog Search Bar */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
          <div>
            <h2 className="text-base font-bold text-dark flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-electric-blue" />
              Seleccioná un Instrumento Financiero
            </h2>
            <p className="text-xs text-text-secondary">
              Elegí un activo del catálogo o usá el buscador para explorar acciones, ETFs, bonos y commodities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCatalogOpen(true)}
            className="px-3 py-1.5 bg-electric-blue/10 hover:bg-electric-blue/20 text-electric-blue border border-electric-blue/30 rounded-xs font-mono text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Search className="w-3.5 h-3.5" />
            Explorar catálogo ({INSTRUMENT_CATALOG.length} activos)
          </button>
        </div>

        {/* Quick Benchmark Chips */}
        <div className="space-y-1.5">
          <span className="font-mono text-[11px] text-text-muted uppercase">
            Accesos directos principales:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {BENCHMARK_ASSETS.map((asset) => {
              const active = asset.id === selectedAssetId;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setSelectedAssetId(asset.id)}
                  className={`p-3 rounded-xs border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    active
                      ? "bg-electric-blue/10 border-electric-blue shadow-xs"
                      : "bg-surface-subtle/40 border-line-subtle hover:border-line-strong"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-dark">
                      {asset.ticker}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: asset.color }}
                    />
                  </div>
                  <div className="text-[11px] text-text-secondary font-medium truncate">
                    {asset.name}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-text-muted pt-1 border-t border-line-subtle/50">
                    <span>{asset.assetClass}</span>
                    <span>{asset.currency}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* 2. Asset Detail Header & TradingView Chart Visualization */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-5">
        {/* Asset Header: Ticker, Name, Market/Exchange, Currency */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line-subtle pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-2xl font-black text-dark tracking-tight">
                {selectedAsset.symbol || selectedAsset.ticker}
              </span>
              <span className="px-2 py-0.5 rounded-xs bg-dark/5 text-dark font-mono text-xs font-semibold">
                {selectedAsset.exchange || selectedAsset.market}
              </span>
              <span className="px-2 py-0.5 rounded-xs bg-electric-blue/10 text-electric-blue font-mono text-xs font-bold border border-electric-blue/30">
                {selectedAsset.currency}
              </span>
              <span className="px-2 py-0.5 rounded-xs bg-surface-subtle text-text-secondary font-mono text-xs border border-line-subtle">
                {selectedAsset.assetClass}
              </span>
            </div>
            <h1 className="text-sm font-semibold text-text-secondary">
              {selectedAsset.name}
            </h1>
            <p className="text-xs text-text-secondary max-w-3xl leading-relaxed pt-1">
              {selectedAsset.description}
            </p>
          </div>

          <div className="shrink-0 text-left sm:text-right font-mono text-xs text-text-muted space-y-1">
            {selectedAsset.benchmark && (
              <div>
                Referencia: <span className="text-dark font-semibold">{selectedAsset.benchmark}</span>
              </div>
            )}
            <div>
              Serie de demostración FinLife:{" "}
              {hasHistoricalData ? (
                <span className="text-emerald-700 font-semibold">2020-2025 ({fullPrices.length} meses)</span>
              ) : (
                <span className="text-amber-700 font-semibold">No disponible</span>
              )}
            </div>
          </div>
        </div>

        {/* [ Gráfico TradingView ] */}
        <div className="space-y-2">
          <TradingViewChart
            symbol={selectedAsset.tradingViewSymbol}
            height={480}
            theme="light"
            interval="D"
          />
        </div>
      </div>

      {/* 3. ¿Qué querés hacer? (Action Bar) */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-3">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-2">
          <Compass className="w-4 h-4 text-electric-blue" />
          ¿Qué querés hacer?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Explorar */}
          <button
            type="button"
            onClick={() => setIsCatalogOpen(true)}
            className="p-3.5 rounded-xs border border-line-subtle bg-surface-subtle/30 hover:border-line-strong hover:bg-surface-subtle/60 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-dark">Explorar</span>
              <Search className="w-4 h-4 text-electric-blue" />
            </div>
            <p className="text-[11px] text-text-secondary leading-snug">
              Abrir catálogo completo y buscar otros activos de inversión.
            </p>
          </button>

          {/* Comparar */}
          <button
            type="button"
            onClick={() => onNavigateMode?.("COMPARE_ASSETS", selectedAsset.id)}
            className="p-3.5 rounded-xs border border-line-subtle bg-surface-subtle/30 hover:border-line-strong hover:bg-surface-subtle/60 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-dark">Comparar</span>
              <Scale className="w-4 h-4 text-electric-blue" />
            </div>
            <p className="text-[11px] text-text-secondary leading-snug">
              Contrastar este activo frente a otro en el comparador.
            </p>
          </button>

          {/* Simular inversión */}
          <button
            type="button"
            onClick={() => {
              if (hasHistoricalData) {
                const el = document.getElementById("simulacion-section");
                el?.scrollIntoView({ behavior: "smooth" });
              } else {
                setSelectedAssetId("SPY");
              }
            }}
            className="p-3.5 rounded-xs border border-line-subtle bg-surface-subtle/30 hover:border-line-strong hover:bg-surface-subtle/60 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-dark">Simular Inversión</span>
              <DollarSign className="w-4 h-4 text-electric-blue" />
            </div>
            <p className="text-[11px] text-text-secondary leading-snug">
              {hasHistoricalData
                ? "Simular aportes mensuales (DCA) y evolución histórica."
                : "Simular con un activo con histórico como SPY."}
            </p>
          </button>

          {/* Agregar a cartera */}
          <button
            type="button"
            onClick={() => onNavigateMode?.("SIMULATE_PORTFOLIO", selectedAsset.id)}
            className="p-3.5 rounded-xs border border-line-subtle bg-surface-subtle/30 hover:border-line-strong hover:bg-surface-subtle/60 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-dark">Agregar a Cartera</span>
              <Layers className="w-4 h-4 text-electric-blue" />
            </div>
            <p className="text-[11px] text-text-secondary leading-snug">
              Incorporar en una cartera diversificada con múltiples activos.
            </p>
          </button>
        </div>
      </div>

      {/* 4. Métricas de FinLife */}
      {!hasHistoricalData ? (
        <div className="bg-white border border-line-subtle rounded-xs p-6 text-center space-y-4 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-surface-subtle text-text-muted flex items-center justify-center mx-auto border border-line-subtle">
            <Database className="w-5 h-5 text-text-secondary" />
          </div>
          <div className="space-y-1 max-w-lg mx-auto">
            <h3 className="font-mono font-bold text-sm text-dark">
              Métricas Cuantitativas y Simulación FinLife
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Las simulaciones de aportes periódicos (DCA) y las métricas de volatilidad y drawdown de FinLife se calculan exclusivamente a partir de series de precios reales verificadas.
            </p>
            <p className="text-[11px] text-text-muted">
              <strong>{selectedAsset.name} ({selectedAsset.symbol || selectedAsset.ticker})</strong> cuenta con gráfico interactivo de mercado vía TradingView en la parte superior. Para simular capital acumulado y drawdowns históricos podés probar con activos que tienen series completas como SPY, QQQ, AGG o GLD.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedAssetId("SPY")}
              className="px-3.5 py-1.5 bg-electric-blue text-white font-mono text-xs font-bold rounded-xs shadow-xs hover:bg-electric-blue/90 transition-colors cursor-pointer"
            >
              Simular S&P 500 (SPY)
            </button>
            <button
              type="button"
              onClick={() => setSelectedAssetId("AL30")}
              className="px-3.5 py-1.5 bg-white border border-line-subtle text-dark font-mono text-xs font-bold rounded-xs hover:border-dark transition-colors cursor-pointer"
            >
              Simular Bono AL30
            </button>
          </div>
        </div>
      ) : simulation ? (
        <div id="simulacion-section" className="space-y-8">
          <div className="flex justify-end"><UniversalSaveButton toolId="asset-exploration" toolLabel="Simulación de activo" category="INVESTMENT" route="/mercados" currency={currency} defaultName={`Simulación ${selectedAsset.ticker}`} resultSummary={`Valor final: ${formatCurrency(simulation.performance.finalValue,currency,{decimals:0})} · Retorno: ${formatPercent(simulation.performance.cumulativeReturnPercent)}`} parameters={{currency,selectedAssetId,initialCapital,monthlyContribution,periodYears,mode:"EXPLORE_ASSET"}} result={{...simulation}} onRestore={(p)=>{onCurrencyChange?.(p.currency as CurrencyCode);setSelectedAssetId(String(p.selectedAssetId));setInitialCapital(Number(p.initialCapital));setMonthlyContribution(Number(p.monthlyContribution));setPeriodYears(Number(p.periodYears));}} /></div>
          {/* 2. Simulation Parameters */}
          <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-electric-blue" />
                Parámetros de Aporte e Historial
              </h3>
              <span className="text-xs text-text-muted font-mono flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-electric-blue" />
                {periodYears} {periodYears === 1 ? "año analizado" : "años analizados"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Initial Capital */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-dark flex items-center gap-1">
                    Capital inicial
                    <ConceptHelp
                      term="Capital Inicial"
                      description="Monto único con el que se compra la primera cuotaparte al precio de inicio del período seleccionado."
                    />
                  </label>
                  <span className="font-mono text-xs font-bold text-dark">
                    {formatCurrency(initialCapital, selectedAsset.currency, { decimals: 0 })}
                  </span>
                </div>
                <SliderWithInput
                  value={initialCapital}
                  onChange={setInitialCapital}
                  min={0}
                  max={isUSD ? 100000 : 20000000}
                  step={isUSD ? 500 : 50000}
                  unit={selectedAsset.currency === "USD" ? "USD" : "$"}
                  unitPosition="prefix"
                  inputWidthClass="w-32"
                />
              </div>

              {/* Monthly Contribution */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-dark flex items-center gap-1">
                    Aporte mensual (DCA)
                    <ConceptHelp
                      term="Aporte Periódico (DCA)"
                      description="Monto recurrente destinado cada mes a comprar cuotapartes al precio de cierre de ese mes. Durante caídas, comprás más cantidad por el mismo dinero."
                    />
                  </label>
                  <span className="font-mono text-xs font-bold text-dark">
                    {formatCurrency(monthlyContribution, selectedAsset.currency, { decimals: 0 })}
                  </span>
                </div>
                <SliderWithInput
                  value={monthlyContribution}
                  onChange={setMonthlyContribution}
                  min={0}
                  max={isUSD ? 5000 : 1000000}
                  step={isUSD ? 50 : 10000}
                  unit={selectedAsset.currency === "USD" ? "USD" : "$"}
                  unitPosition="prefix"
                  inputWidthClass="w-32"
                />
              </div>

              {/* Historical Period Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-dark flex items-center gap-1">
                    Período histórico
                    <ConceptHelp
                      term="Período Histórico"
                      description="Ventana temporal tomada hacia atrás desde enero de 2025. Incluye períodos alcistas, caídas severas y recuperaciones reales."
                    />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PERIOD_OPTIONS.map((opt) => (
                    <button
                      key={opt.years}
                      type="button"
                      onClick={() => setPeriodYears(opt.years)}
                      className={`py-2 px-3 text-xs font-mono font-bold rounded-xs border text-center transition-all cursor-pointer ${
                        periodYears === opt.years
                          ? "bg-electric-blue text-white border-electric-blue shadow-xs"
                          : "bg-surface-subtle/50 text-dark border-line-subtle hover:border-line-strong"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Core Metrics Cards (Telemetry) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {/* Total Invested */}
            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider">
                Total Invertido
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-dark truncate">
                {formatCurrency(simulation.performance.totalInvested, selectedAsset.currency, { decimals: 0 })}
              </div>
              <div className="mt-1 text-[11px] text-text-secondary">
                Inicial + {formatCurrency(simulation.performance.totalContributions, selectedAsset.currency, { decimals: 0 })} aportes
              </div>
            </div>

            {/* Final Value */}
            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Valor Final</span>
                <span className="font-bold text-electric-blue font-mono text-xs">
                  {simulation.performance.cumulativeReturnPercent >= 0 ? "+" : ""}
                  {formatPercent(simulation.performance.cumulativeReturnPercent)}
                </span>
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-dark truncate">
                {formatCurrency(simulation.performance.finalValue, selectedAsset.currency, { decimals: 0 })}
              </div>
              <div className="mt-1 text-[11px] font-mono text-text-secondary flex items-center gap-1">
                {simulation.performance.netProfit >= 0 ? (
                  <span className="text-emerald-600 font-semibold flex items-center">
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                    +{formatCurrency(simulation.performance.netProfit, selectedAsset.currency, { decimals: 0 })}
                  </span>
                ) : (
                  <span className="text-red-600 font-semibold flex items-center">
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                    {formatCurrency(simulation.performance.netProfit, selectedAsset.currency, { decimals: 0 })}
                  </span>
                )}
                <span>ganancia neta</span>
              </div>
            </div>

            {/* Max Drawdown */}
            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Máxima Caída</span>
                <ConceptHelp
                  term="Drawdown Máximo"
                  description="La mayor caída porcentual desde el punto más alto previo hasta el piso durante este período. Mide el estrés que debió soportar la cartera."
                />
              </div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold text-red-600">
                {formatPercent(simulation.risk.maxDrawdownPercent)}
              </div>
              <div className="mt-1 text-[11px] text-text-secondary font-mono truncate">
                Piso: {simulation.risk.maxDrawdownTroughDate || "Sin caídas"}
              </div>
            </div>

            {/* Recovery & Volatility */}
            <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs">
              <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider flex items-center justify-between">
                <span>Recuperación / Riesgo</span>
                <ConceptHelp
                  term="Tiempo de Recuperación"
                  description="Cantidad de meses que demoró el valor en volver a alcanzar el máximo previo tras tocar el piso de la caída."
                />
              </div>
              <div className="mt-1 text-base sm:text-lg font-mono font-bold text-dark flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-electric-blue" />
                {simulation.risk.isRecovered ? (
                  <span>{simulation.risk.recoveryPeriodMonths} meses</span>
                ) : (
                  <span className="text-amber-700 text-sm font-semibold">En recuperación</span>
                )}
              </div>
              <div className="mt-1 text-[11px] text-text-secondary font-mono">
                Volatilidad: {formatPercent(simulation.risk.annualizedVolatilityPercent)}
              </div>
            </div>
          </div>

          {/* 4. Evolution Chart */}
          <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-electric-blue" />
                  Evolución del Valor vs Capital Invertido
                </h3>
                <p className="text-xs text-text-secondary">
                  Comparación mes a mes entre el dinero efectivamente aportado y el valor de mercado acumulado.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: selectedAsset.color || "#2638D9" }}
                  />
                  <span className="text-dark font-medium">Valor de la Inversión</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-slate-400" />
                  <span className="text-text-muted">Capital Aportado</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simulation.timeline} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="assetValGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={selectedAsset.color || "#2638D9"}
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor={selectedAsset.color || "#2638D9"}
                        stopOpacity={0.0}
                      />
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
                              <span className="text-text-muted">Precio cuotaparte:</span>
                              <span className="font-semibold text-dark">
                                {formatCurrency(data.assetPrice, selectedAsset.currency)}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-text-muted">Capital aportado:</span>
                              <span className="text-text-secondary">
                                {formatCurrency(data.investedCash, selectedAsset.currency, { decimals: 0 })}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-text-muted">Valor inversión:</span>
                              <span className="font-bold text-electric-blue">
                                {formatCurrency(data.portfolioValue, selectedAsset.currency, { decimals: 0 })}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-text-muted">Cuotapartes:</span>
                              <span className="text-dark">{data.sharesOwned}</span>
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
                    stroke={selectedAsset.color || "#2638D9"}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#assetValGrad)"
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

          {/* 5. Drawdown Timeline Chart */}
          <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  Perfil de Caídas Históricas (Drawdown)
                </h3>
                <p className="text-xs text-text-secondary">
                  Porcentaje de caída respecto al último máximo histórico alcanzado. Muestra cuándo y cuánto cayó el activo.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-red-600">
                Máx: {formatPercent(simulation.risk.maxDrawdownPercent)}
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simulation.timeline} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="drawdownGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.0} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0.35} />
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
                    domain={["auto", 0]}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-2.5 border border-line-strong rounded-xs shadow-technical text-xs font-mono space-y-1">
                            <div className="font-bold text-dark">{data.label}</div>
                            <div className="text-red-600 font-semibold">
                              Caída desde pico: {formatPercent(data.drawdownPercent)}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="drawdownPercent"
                    stroke="#EF4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#drawdownGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6. Educational What-If Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-soft-blue/20 border border-electric-blue/30 rounded-xs space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-dark uppercase">
                <Sparkles className="w-4 h-4 text-electric-blue" />
                ¿Qué pasó durante las caídas? (Efecto DCA)
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Al realizar un aporte mensual constante, en los meses en que el precio cayó (como en {simulation.risk.maxDrawdownTroughDate || "períodos de corrección"}),
                compraste más cuotapartes con la misma cantidad de dinero. Esto redujo el precio promedio de compra y aceleró el tiempo en que la inversión volvió a tener ganancias.
              </p>
            </div>

            <div className="p-4 bg-surface-subtle/50 border border-line-subtle rounded-xs space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-dark uppercase">
                <Shield className="w-4 h-4 text-emerald-600" />
                Riesgo vs Rentabilidad en este activo
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Este activo tuvo una volatilidad anualizada de {formatPercent(simulation.risk.annualizedVolatilityPercent)} y una caída máxima de {formatPercent(simulation.risk.maxDrawdownPercent)}.
                Cuanto mayor es el rendimiento potencial de un activo, mayor suele ser la volatilidad que el inversor debe estar dispuesto a tolerar psicológicamente.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Asset Catalog Search & Selection Modal */}
      <AssetCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        selectedAssetId={selectedAssetId}
        onSelectAsset={(asset: InvestmentAsset) => {
          setSelectedAssetId(asset.id);
        }}
        currency={currency}
      />
    </div>
  );
}
