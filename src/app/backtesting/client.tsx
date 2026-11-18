"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BacktestingConfig as ConfigType,
  BacktestingResult,
} from "@/lib/backtesting/types";
import { runBacktest } from "@/lib/backtesting/engine";
import { generateEducationalInsights } from "@/lib/backtesting/interpretation";
import {
  BacktestingHeader,
  BacktestingConfig,
  BacktestingMetrics,
  BacktestingEvolutionChart,
  BacktestingDrawdownSection,
  BacktestingStrategyComparison,
  BacktestingEducationalInsights,
  BacktestingWhatIf,
} from "@/components/backtesting";
import { SavePlanButton } from "@/components/persistence";
import { AIAnalyzeButton } from "@/components/assistant";
import { saveBacktest, loadBacktest } from "@/lib/backtesting/storage";
import { useAuth } from "@/components/auth-context";
import { friendlyError } from "@/lib/errors";
import { AlertCircle, Loader2 } from "lucide-react";

const AVAILABLE_ASSETS = [
  { id: "SPY", name: "S&P 500 ETF (SPDR)", currency: "USD" },
  { id: "QQQ", name: "Nasdaq-100 ETF (Invesco)", currency: "USD" },
  { id: "AGG", name: "iShares US Aggregate Bond ETF", currency: "USD" },
  { id: "GLD", name: "SPDR Gold Shares (Oro Físico)", currency: "USD" },
  { id: "AL30", name: "Bono Soberano Argentina 2030", currency: "USD" },
  { id: "MERVAL", name: "Índice S&P Merval", currency: "ARS" },
];

export default function BacktestingPage() {
 const {user} = useAuth();
 return <BacktestWorkspace key={user?.uid || "guest"} />;
}
function BacktestWorkspace() {
  const {user,loading:authLoading} = useAuth();
  const [demoEnabled,setDemoEnabled]=useState(false);
  const [loadedId,setLoadedId]=useState<string>();
  const [loadError,setLoadError]=useState("");
  const [config, setConfig] = useState<ConfigType>({
    strategy: "PERIODIC_CONTRIBUTION",
    initialCapital: 1000,
    periodicContribution: 100,
    frequency: "MONTHLY",
    currency: "USD",
    assetId: "SPY",
    allocations: [
      { assetId: "SPY", weightPercent: 60 },
      { assetId: "AGG", weightPercent: 40 },
    ],
    periodPreset: "5Y",
    compareMode: "LUMP_SUM_SAME_TOTAL",
  });

  const [result, setResult] = useState<BacktestingResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadedPlanName, setLoadedPlanName] = useState<string | null>(null);

  // Restore only from the current Firebase user's collection.
  useEffect(() => {
    if (authLoading) return;
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return;
    let active = true;
    if (!user) return;
    loadBacktest(id).then(saved => {
      if (!active) return;
      setConfig(saved.config); setLoadedPlanName(saved.name); setLoadedId(saved.id);
    }).catch(error => { if (active) setLoadError(error instanceof Error && !('code' in error) ? error.message : friendlyError(error)); });
    return () => {active=false;};
  }, [user,authLoading]);
  const handleSaveBacktest = async (name: string) => {
    const id = await saveBacktest(name,config,loadedId);
    setLoadedId(id);setLoadedPlanName(name);
  };

  // Update configuration
  const handleConfigChange = useCallback((updated: Partial<ConfigType>) => {
    setIsLoading(true);
    setErrorMessage(null);
    setConfig((prev) => {
      const next = { ...prev, ...updated };
      // Sync currency automatically if single asset selected has defined currency
      if (updated.assetId) {
        const found = AVAILABLE_ASSETS.find((a) => a.id === updated.assetId);
        if (found) {
          next.currency = found.currency as "USD" | "ARS";
        }
      }
      return next;
    });
  }, []);

  // Run backtesting simulation
  useEffect(() => {
    let isMounted = true;

    if (!demoEnabled) return () => { isMounted = false; };
    runBacktest(config)
      .then((res) => {
        if (isMounted) {
          setResult(res);
          setIsLoading(false);
          setErrorMessage(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setResult(null);
          setErrorMessage(
            err.message || "Error al calcular la simulación histórica.",
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [config,demoEnabled]);

  const educationalInsights = result ? generateEducationalInsights(result) : [];

  return (
    <div className="min-h-screen bg-white text-dark flex flex-col font-sans selection:bg-electric-blue selection:text-white">


      <main className="flex-1 py-8 sm:py-12 bg-surface-subtle/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Top-Level Header */}
          <BacktestingHeader
            dataSourceNotice={result?.dataSourceNotice}
            isDemonstrationData={result?.isDemonstrationData ?? true}
          />

          {/* Save Action & Loaded Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {loadedPlanName ? (
              <div className="p-2.5 bg-electric-blue/10 border border-electric-blue/20 rounded-xs flex items-center justify-between text-xs text-electric-blue font-mono flex-1">
                <span>Estrategia histórica cargada: <strong>{loadedPlanName}</strong></span>
                <button
                  type="button"
                  onClick={() => { setLoadedPlanName(null); setLoadedId(undefined); }}
                  className="text-text-muted hover:text-dark cursor-pointer text-xs ml-2"
                >
                  ✕
                </button>
              </div>
            ) : <div />}

            <div className="flex flex-wrap gap-2">{result&&<AIAnalyzeButton tool="Backtesting" origin="/backtesting" parameters={{strategy:config.strategy,assetId:config.assetId,initialCapital:config.initialCapital,periodicContribution:config.periodicContribution,frequency:config.frequency,currency:config.currency,startDate:config.startDate,endDate:config.endDate}} results={{...result}}/>}<SavePlanButton
              defaultName={`Backtest ${config.strategy === "PERIODIC_CONTRIBUTION" ? "DCA" : "Lump Sum"} (${config.assetId || "Cartera"})`}
              itemTypeLabel="estrategia"
              onSave={handleSaveBacktest}
              draftKey="existing-backtest"
              returnPath="/backtesting"
              draft={{config,demoEnabled}}
              onRestoreDraft={(value)=>{const p=value as {config:ConfigType;demoEnabled:boolean};setConfig(p.config);setDemoEnabled(p.demoEnabled);}}
            /></div>
          </div>

          {loadError && <p role="alert" className="notice-error">{loadError}</p>}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 leading-relaxed space-y-3">
            <p>No hay un proveedor de históricos verificados configurado. Podés activar explícitamente los ejemplos de la referencia; no representan un backtest validado de mercado.</p>
            <label className="flex gap-2 items-center font-bold"><input type="checkbox" className="size-4 shrink-0 accent-electric-blue" checked={demoEnabled} onChange={event => {setDemoEnabled(event.target.checked);setResult(null);setIsLoading(event.target.checked);setErrorMessage(null);}} /> Usar series de demostración del original (2020–2025)</label>
            <p>Sin comisiones, impuestos, slippage ni dividendos separados. Las métricas se calculan sobre el saldo con aportes y no equivalen a una TIR. La comparación con todo el capital al inicio presupone que ese capital estaba disponible entonces. Rendimientos pasados no garantizan resultados futuros.</p>
          </div>
          {/* Configuration Panel */}
          <BacktestingConfig
            config={config}
            onChange={handleConfigChange}
            availableAssets={AVAILABLE_ASSETS}
          />

          {/* Error Message if any */}
          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xs flex items-center gap-3 text-rose-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Loading Indicator */}
          {demoEnabled && isLoading && (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-2 text-text-muted">
              <Loader2 className="w-6 h-6 animate-spin text-electric-blue" />
              <span className="text-xs font-mono">
                Calculando simulación histórica...
              </span>
            </div>
          )}

          {/* Results Sections */}
          {demoEnabled && !isLoading && !errorMessage && result && (
            <div className="space-y-8 finance-enter">
              {/* Warning if data does not cover full period */}
              {result.warningNotice && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xs text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{result.warningNotice}</span>
                </div>
              )}

              {/* 1. Core Financial Metrics */}
              <BacktestingMetrics
                metrics={result.metrics}
                currency={result.currency}
                strategyName={result.assetName}
              />

              {/* 2. Evolution Chart */}
              <BacktestingEvolutionChart
                timeline={result.timeline}
                currency={result.currency}
                strategyName={result.assetName}
                isComparison={result.strategy === "COMPARE_STRATEGIES"}
                secondaryStrategyName={result.secondaryStrategyName}
              />

              {/* 3. Strategy Comparison (if comparing) */}
              {result.strategy === "COMPARE_STRATEGIES" &&
                result.secondaryMetrics && (
                  <BacktestingStrategyComparison
                    primaryMetrics={result.metrics}
                    secondaryMetrics={result.secondaryMetrics}
                    currency={result.currency}
                    primaryName="Aporte Periódico (DCA)"
                    secondaryName={result.secondaryStrategyName}
                  />
                )}

              {/* 4. Drawdown Section */}
              <BacktestingDrawdownSection
                timeline={result.timeline}
                metrics={result.metrics}
              />

              {/* 5. Dynamic Educational Insights */}
              <BacktestingEducationalInsights insights={educationalInsights} />

              {/* 6. What-If Exploration */}
              <BacktestingWhatIf
                config={config}
                onChange={handleConfigChange}
              />
            </div>
          )}
        </div>
      </main>


    </div>
  );
}
