"use client";

import React, { useState, useMemo } from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import {
  BENCHMARK_ASSETS,
  getCatalogAsset,
  getBenchmarkPrices,
  compareAssetsHistory,
  InvestmentAsset,
} from "@/lib/investment";
import { ConceptHelp } from "@/components/ui/concept-help";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { AssetCatalogModal } from "./AssetCatalogModal";
import {
  Scale,
  Activity,
  Check,
  Info,
  Search,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { UniversalSaveButton } from "@/components/persistence";

export interface CompareAssetsViewProps {
  currency: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
}

const PERIOD_OPTIONS = [
  { years: 1, label: "1 año" },
  { years: 3, label: "3 años" },
  { years: 5, label: "5 años" },
];

export function CompareAssetsView({ currency, onCurrencyChange }: CompareAssetsViewProps) {
  const isUSD = currency === "USD";

  // Default selected assets: SPY, QQQ, AGG, GLD
  const [selectedIds, setSelectedIds] = useState<string[]>(["SPY", "QQQ", "AGG", "GLD"]);
  const [initialCapital, setInitialCapital] = useState<number>(isUSD ? 10000 : 1000000);
  const [periodYears, setPeriodYears] = useState<number>(5);
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(false);

  const [prevCurrency, setPrevCurrency] = useState(currency);

  if (prevCurrency !== currency) {
    setPrevCurrency(currency);
    if (isUSD) {
      if (initialCapital > 100000) setInitialCapital(10000);
    } else {
      if (initialCapital < 50000) setInitialCapital(1000000);
    }
  }

  const toggleAsset = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 2) {
        setSelectedIds(selectedIds.filter((item) => item !== id));
      }
    } else {
      if (selectedIds.length < 5) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  // Prepare data for comparison
  const comparisonResult = useMemo(() => {
    const assetsData = selectedIds.map((id) => {
      const asset = getCatalogAsset(id) || BENCHMARK_ASSETS[0];
      const fullPrices = getBenchmarkPrices(id);
      const totalPoints = periodYears * 12 + 1;
      const sliced =
        fullPrices.length > totalPoints
          ? fullPrices.slice(fullPrices.length - totalPoints)
          : fullPrices;

      return {
        asset,
        prices: sliced,
      };
    });

    try { if (assetsData.some(item => item.asset.currency !== currency)) throw new Error("Monedas incompatibles"); return compareAssetsHistory(assetsData, initialCapital, 0); }
    catch { return {items:[],startDate:"",endDate:"",initialCapital,isDemonstrationData:true,sourceNotice:"No hay series completas con fechas coincidentes para comparar estos activos."}; }
  }, [selectedIds, periodYears, initialCapital, currency]);

  // Combine timelines into a single normalized multi-line chart data structure
  const chartData = useMemo(() => {
    if (!comparisonResult.items || comparisonResult.items.length === 0) return [];
    const baseTimeline = comparisonResult.items[0].timeline;

    return baseTimeline.map((pt, idx) => {
      const row: Record<string, string | number> = {
        date: pt.date,
        label: pt.label,
      };

      for (const item of comparisonResult.items) {
        const itemPoint = item.timeline[idx];
        if (itemPoint) {
          row[item.asset.id] = itemPoint.portfolioValue;
        }
      }

      return row;
    });
  }, [comparisonResult]);

  return (
    <div className="space-y-8">
      {/* 1. Asset Selection & Filters */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
          <div>
            <h2 className="text-base font-bold text-dark flex items-center gap-2">
              <Scale className="w-4 h-4 text-electric-blue" />
              Comparación de Instrumentos
            </h2>
            <p className="text-xs text-text-secondary">
              Seleccioná entre 2 y 5 activos para comparar su evolución histórica normalizada.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-text-muted hidden sm:inline">
              {selectedIds.length} activos (mín. 2, máx. 5)
            </span>
            <button
              type="button"
              onClick={() => setIsCatalogOpen(true)}
              className="px-3 py-1.5 bg-electric-blue/10 hover:bg-electric-blue/20 text-electric-blue border border-electric-blue/30 rounded-xs font-mono text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Buscar en catálogo
            </button>
          </div>
        </div>

        {/* Assets Chips / Toggles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {BENCHMARK_ASSETS.map((asset) => {
            const isSelected = selectedIds.includes(asset.id);
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => toggleAsset(asset.id)}
                className={`p-3 rounded-xs border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? "bg-white border-dark shadow-xs ring-1 ring-dark/10"
                    : "bg-surface-subtle/30 border-line-subtle text-text-muted opacity-70 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-dark">
                    {asset.ticker}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: asset.color }}
                    />
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-electric-blue" />
                    )}
                  </div>
                </div>
                <div className="text-[11px] text-text-secondary truncate">
                  {asset.name}
                </div>
                <div className="text-[10px] font-mono text-text-muted">
                  {asset.assetClass} • {asset.currency}
                </div>
              </button>
            );
          })}
        </div>

        {/* Global Controls */}
        <div className="pt-2 border-t border-line-subtle grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-dark flex items-center gap-1">
                Capital base normalizado
                <ConceptHelp
                  term="Base Normalizada"
                  description="Mismo monto inicial aplicado a todos los activos simultáneamente para permitir una comparación justa e intuitiva."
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
            <label className="text-xs font-bold text-dark block">
              Período histórico de comparación
            </label>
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

      {comparisonResult.items.length === 0 && <p role="status" className="notice-error">No hay series mensuales completas y coincidentes en la moneda seleccionada. No se sustituyen ni interpolan precios.</p>}
      {comparisonResult.items.length > 0 && <div className="flex justify-end"><UniversalSaveButton toolId="asset-comparison" toolLabel="Comparación de activos" category="INVESTMENT" route="/mercados" currency={currency} defaultName="Comparación de activos" resultSummary={`${comparisonResult.items.length} activos · ${periodYears} años · Capital ${formatCurrency(initialCapital,currency,{decimals:0})}`} parameters={{currency,selectedIds,initialCapital,periodYears,mode:"COMPARE_ASSETS"}} result={{...comparisonResult}} onRestore={(p)=>{onCurrencyChange?.(p.currency as CurrencyCode);setSelectedIds(p.selectedIds as string[]);setInitialCapital(Number(p.initialCapital));setPeriodYears(Number(p.periodYears));}} /></div>}
      {/* 2. Comparative Normalized Chart */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line-subtle pb-3">
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-electric-blue" />
              Evolución Comparativa Normalizada (Base {formatCurrency(initialCapital, currency, { decimals: 0 })})
            </h3>
            <p className="text-xs text-text-secondary">
              Comportamiento del capital a lo largo del tiempo bajo cotizaciones mensuales históricas.
            </p>
          </div>
          <div className="text-[11px] font-mono text-text-muted">
            Ventana: {comparisonResult.startDate} a {comparisonResult.endDate}
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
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
                    const row = payload[0].payload;
                    return (
                      <div className="bg-white p-3 border border-line-strong rounded-xs shadow-technical text-xs font-mono space-y-1.5 min-w-[200px]">
                        <div className="font-bold text-dark border-b border-line-subtle pb-1">
                          {row.label}
                        </div>
                        {comparisonResult.items.map((item) => (
                          <div
                            key={item.asset.id}
                            className="flex items-center justify-between gap-3"
                          >
                            <span className="flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: item.asset.color }}
                              />
                              <span className="font-semibold text-dark">
                                {item.asset.ticker}
                              </span>
                            </span>
                            <span className="text-dark font-medium">
                              {formatCurrency(Number(row[item.asset.id]) || 0, currency, { decimals: 0 })}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => {
                  const asset = getCatalogAsset(value) || BENCHMARK_ASSETS.find((a) => a.id === value);
                  return (
                    <span className="font-mono text-xs text-dark font-medium mr-4">
                      {asset?.ticker || value} ({asset?.name})
                    </span>
                  );
                }}
              />
              {comparisonResult.items.map((item) => (
                <Line
                  key={item.asset.id}
                  type="monotone"
                  dataKey={item.asset.id}
                  stroke={item.asset.color || "#2638D9"}
                  strokeWidth={2.2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Strict Neutrality Comparative Table */}
      <div className="bg-white border border-line-subtle rounded-xs p-5 shadow-xs space-y-4">
        <div className="border-b border-line-subtle pb-3">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-electric-blue" />
            Matriz Neutral de Rendimiento y Riesgo
          </h3>
          <p className="text-xs text-text-secondary">
            Los perfiles de inversión presentan compensaciones estructurales: los activos con mayores rendimientos históricos suelen acarrear mayor volatilidad y caídas más pronunciadas.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-line-subtle text-text-muted uppercase text-[11px] tracking-wider">
                <th className="py-2.5 px-3">Activo</th>
                <th className="py-2.5 px-3">Clase / Mercado</th>
                <th className="py-2.5 px-3 text-right">Rendimiento Total</th>
                <th className="py-2.5 px-3 text-right">Tasa Anual (CAGR)</th>
                <th className="py-2.5 px-3 text-right">Volatilidad Anual</th>
                <th className="py-2.5 px-3 text-right">Máxima Caída</th>
                <th className="py-2.5 px-3 text-right">Recuperación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {comparisonResult.items.map((item) => (
                <tr key={item.asset.id} className="hover:bg-surface-subtle/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.asset.color }}
                      />
                      <div>
                        <div className="font-bold text-dark">{item.asset.ticker}</div>
                        <div className="text-[10px] text-text-muted truncate max-w-[140px]">
                          {item.asset.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-text-secondary">
                    <div>{item.asset.assetClass}</div>
                    <div className="text-[10px] text-text-muted">{item.asset.market}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-dark">
                    <span
                      className={
                        item.performance.cumulativeReturnPercent >= 0
                          ? "text-emerald-700"
                          : "text-red-600"
                      }
                    >
                      {item.performance.cumulativeReturnPercent >= 0 ? "+" : ""}
                      {formatPercent(item.performance.cumulativeReturnPercent)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-dark">
                    {formatPercent(item.performance.annualizedReturnPercent)}
                  </td>
                  <td className="py-3 px-3 text-right text-text-secondary">
                    {formatPercent(item.risk.annualizedVolatilityPercent)}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-red-600">
                    {formatPercent(item.risk.maxDrawdownPercent)}
                  </td>
                  <td className="py-3 px-3 text-right text-text-secondary">
                    {item.risk.isRecovered ? (
                      <span>{item.risk.recoveryPeriodMonths} meses</span>
                    ) : (
                      <span className="text-amber-700 font-semibold">En recuperación</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Neutral Educational Insight */}
      <div className="p-4 bg-surface-subtle/50 border border-line-subtle rounded-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-electric-blue shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs text-text-secondary leading-relaxed">
          <div className="font-mono font-bold text-dark uppercase text-[11px]">
            Nota educativa sobre comparación neutral
          </div>
          <p>
            No existe un &quot;ganador&quot; universal ni la &quot;mejor inversión&quot;. Cada instrumento cumple una función distinta dentro de una estrategia patrimonial:
            mientras la renta variable (como el S&amp;P 500 o Nasdaq) busca maximizar el crecimiento a costa de soportar caídas de más del 25% o 30%,
            los bonos y los commodities ofrecen estabilidad o descorrelación para proteger el capital en momentos de turbulencia.
          </p>
        </div>
      </div>

      {/* Catalog Selection Modal */}
      <AssetCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        requireHistoricalData={true}
        onSelectAsset={(asset: InvestmentAsset) => {
          if (!selectedIds.includes(asset.id)) {
            if (selectedIds.length < 5) {
              setSelectedIds([...selectedIds, asset.id]);
            }
          }
        }}
        currency={currency}
      />
    </div>
  );
}
