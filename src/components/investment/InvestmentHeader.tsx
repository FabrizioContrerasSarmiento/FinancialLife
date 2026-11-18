"use client";

import type { CurrencyCode } from "@/lib/currency/types";
import type { ExplorationMode } from "@/lib/investment/types";
import { CurrencySelector } from "@/components/currency";
import { ConceptHelp } from "@/components/ui/concept-help";
import { FinanceHeader } from "@/components/ui/finance-header";
import { ChartCandlestick, Check, Compass, Database, Layers, Scale, type LucideIcon } from "lucide-react";

export interface InvestmentHeaderProps {
  mode: ExplorationMode;
  onModeChange: (mode: ExplorationMode) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

const modes: { id: ExplorationMode; title: string; description: string; icon: LucideIcon }[] = [
  {
    id: "EXPLORE_ASSET",
    title: "Explorar un activo",
    description: "Analizá un instrumento específico: rendimiento acumulado, caídas históricas y el efecto del aporte mensual (DCA).",
    icon: Compass,
  },
  {
    id: "COMPARE_ASSETS",
    title: "Comparar inversiones",
    description: "Compará múltiples activos lado a lado bajo una misma base normalizada. Análisis neutral de retorno vs volatilidad.",
    icon: Scale,
  },
  {
    id: "SIMULATE_PORTFOLIO",
    title: "Simular una cartera",
    description: "Construí una cartera balanceada con ponderaciones que sumen 100% y descubrí el efecto reductor de riesgo por diversificación.",
    icon: Layers,
  },
];

export function InvestmentHeader({
  mode,
  onModeChange,
  currency,
  onCurrencyChange,
}: InvestmentHeaderProps) {
  return (
    <div className="space-y-6">
      <FinanceHeader
        eyebrow="Inversiones"
        title="Mercados: activos y carteras"
        description="Explorá activos con TradingView, compará alternativas y analizá la composición de una cartera. Las simulaciones usan series de demostración; para evaluar estrategias, aportes y resultados a lo largo del tiempo, usá Backtesting."
        icon={ChartCandlestick}
      >
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900">
            <Database size={15} className="shrink-0" aria-hidden="true" />
            Datos de demostración (simulación)
          </span>
          <ConceptHelp
            term="Datos de Simulación"
            description="Los cálculos usan series mensuales de demostración (2020-2025), sin históricos verificados. La herramienta es 100% educativa: no se conecta a brokers reales ni provee cotizaciones en tiempo real."
          />
        </div>
        <CurrencySelector value={currency} onChange={onCurrencyChange} size="sm" label="Moneda:" />
      </FinanceHeader>

      <section className="space-y-4" aria-labelledby="market-modes-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="market-modes-title" className="finance-section-title">¿Qué querés explorar?</h2>
          <p className="text-sm text-text-muted">Seleccioná una modalidad de análisis</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {modes.map(({ id, title, description, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onModeChange(id)}
              aria-pressed={mode === id}
              className="finance-panel finance-choice flex cursor-pointer flex-col items-start gap-2.5 p-4 text-left sm:p-5"
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="finance-icon"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
                {mode === id && <Check size={18} className="text-electric-blue" aria-hidden="true" />}
              </span>
              <span className="font-extrabold tracking-tight">{title}</span>
              <span className="text-sm leading-relaxed text-text-secondary">{description}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
