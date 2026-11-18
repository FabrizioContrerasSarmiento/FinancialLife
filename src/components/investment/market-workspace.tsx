"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Info } from "lucide-react";
import { InvestmentHeader, ExploreAssetView, CompareAssetsView, PortfolioSimulatorView } from "@/components/investment";
import type { ExplorationMode } from "@/lib/investment/types";
import type { CurrencyCode } from "@/lib/currency/types";
import { peekPendingSave } from "@/lib/persistence";

export function MarketWorkspace() {
  const [mode, setMode] = useState<ExplorationMode>("EXPLORE_ASSET");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");

  useEffect(() => {
    void Promise.resolve().then(() => {
      const key = peekPendingSave("/mercados")?.key;
      if (key === "portfolio-simulator") setMode("SIMULATE_PORTFOLIO");
      else if (key === "asset-comparison") setMode("COMPARE_ASSETS");
    });
  }, []);

  return (
    <main className="phase3-page mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <InvestmentHeader mode={mode} onModeChange={setMode} currency={currency} onCurrencyChange={setCurrency} />
      <Link href="/backtesting" className="group inline-flex items-center gap-2 text-sm font-bold text-electric-blue hover:underline">
        Evaluar estrategias a través del tiempo en Backtesting <ArrowUpRight className="finance-arrow" size={17} aria-hidden="true" />
      </Link>
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
        <Info size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          Las simulaciones usan los ejemplos de la referencia (2020–2025), sin verificación externa. No son cotizaciones actuales. El widget TradingView es una fuente externa independiente y puede mostrar datos diferidos. Las monedas se usan como denominación; no hay conversión cambiaria.
        </p>
      </div>

      <div key={mode} className="finance-enter min-w-0">
        {mode === "EXPLORE_ASSET" && <ExploreAssetView currency={currency} onCurrencyChange={setCurrency} onNavigateMode={setMode} />}
        {mode === "COMPARE_ASSETS" && <CompareAssetsView currency={currency} onCurrencyChange={setCurrency} />}
        {mode === "SIMULATE_PORTFOLIO" && <PortfolioSimulatorView currency={currency} onCurrencyChange={setCurrency} />}
      </div>

      <p className="text-xs text-text-muted">
        Resultados educativos sin comisiones, impuestos, slippage ni dividendos separados. Los rendimientos pasados no garantizan resultados futuros.
      </p>
    </main>
  );
}
