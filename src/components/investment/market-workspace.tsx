"use client";
import Link from "next/link";
import { useState } from "react";
import { InvestmentHeader, ExploreAssetView, CompareAssetsView, PortfolioSimulatorView } from "@/components/investment";
import type { ExplorationMode } from "@/lib/investment/types";
import type { CurrencyCode } from "@/lib/currency/types";
export function MarketWorkspace() {
 const [mode,setMode]=useState<ExplorationMode>("EXPLORE_ASSET");
 const [currency,setCurrency]=useState<CurrencyCode>("USD");
 return <main className="phase3-page max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
 <InvestmentHeader mode={mode} onModeChange={setMode} currency={currency} onCurrencyChange={setCurrency} />
 <Link href="/backtesting" className="inline-block text-sm text-electric-blue underline">Evaluar estrategias a través del tiempo en Backtesting →</Link>
 <p className="p-4 border-l-2 border-hot-orange bg-orange-50 text-sm">Las simulaciones usan los ejemplos de la referencia (2020–2025), sin verificación externa. No son cotizaciones actuales. El widget TradingView es una fuente externa independiente y puede mostrar datos diferidos. Las monedas se usan como denominación; no hay conversión cambiaria.</p>
 {mode === "EXPLORE_ASSET" ? <ExploreAssetView currency={currency} onNavigateMode={setMode} /> : mode === "COMPARE_ASSETS" ? <CompareAssetsView currency={currency} /> : <PortfolioSimulatorView currency={currency} />}
 <p className="text-xs text-text-muted">Resultados educativos sin comisiones, impuestos, slippage ni dividendos separados. Los rendimientos pasados no garantizan resultados futuros.</p>
 </main>;
}
