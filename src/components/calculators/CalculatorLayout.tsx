"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Calculator, HelpCircle, SlidersHorizontal, Target } from "lucide-react";
import { FinanceHeader } from "@/components/ui/finance-header";
import { CurrencyCode } from "@/lib/formatting";
import { CurrencySelector } from "./CurrencySelector";
import { SavePlanPrompt } from "./SavePlanPrompt";

export interface CalculatorLayoutProps {
  showCurrencySelector?: boolean;
  modeLabel?: string;
  inputNotice?: string;
  category?: string;
  title: string;
  description: string;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  inputs: React.ReactNode;
  results: React.ReactNode;
  disclaimer?: string;
  toolName?: string;
  saveAction?: React.ReactNode;
  className?: string;
}

export function CalculatorLayout({
  showCurrencySelector = true,
  modeLabel = "SIMULACIÓN LOCAL",
  inputNotice = "Los valores iniciales son ejemplos hipotéticos. Reemplazalos por tus supuestos. Ante un campo inválido se conserva el último cálculo válido.",
  category = "CALCULADORA FINANCIERA",
  title,
  description,
  currency,
  onCurrencyChange,
  inputs,
  results,
  disclaimer = "Esta herramienta realiza simulaciones matemáticas estimativas. No constituye asesoramiento financiero ni garantía de rendimientos futuros. La inflación y rendimientos proyectados son hipotéticos.",
  toolName,
  saveAction,
  className = "",
}: CalculatorLayoutProps) {
  const path=usePathname();
  const planner=path === "/planificador" || ["auto","viaje","jubilacion","fondo-emergencia","objetivo"].some(slug=>path===`/calculadoras/${slug}`);
  return (
    <main className={`min-h-screen min-w-0 w-full max-w-full overflow-x-clip bg-white ${className}`}>
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <Link
          href={planner ? "/planificadores" : "/calculadoras"}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-bold text-electric-blue hover:underline"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          {planner ? "Todos los planificadores" : "Todas las calculadoras"}
        </Link>

        <FinanceHeader eyebrow={category} title={title} description={description} icon={planner ? Target : Calculator}>
          <span className="font-mono text-xs uppercase tracking-wide text-text-muted">{modeLabel}</span>
          {showCurrencySelector && <CurrencySelector value={currency} onChange={onCurrencyChange} />}
        </FinanceHeader>

        {/* Split Editorial Grid */}
        <div className="grid min-w-0 grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Telemetry & Controls */}
          <div className="min-w-0 lg:col-span-5 space-y-6">
            <div className="finance-panel space-y-5 p-4 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-line-subtle pb-3">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-dark">
                  <SlidersHorizontal size={18} aria-hidden="true" className="text-electric-blue" />
                  Parámetros de cálculo
                </h2>
                <span className="font-mono text-[10px] text-text-muted uppercase">
                  Ajuste en tiempo real
                </span>
              </div>
              <p className="break-words text-xs text-text-muted">{inputNotice}</p><div className="min-w-0 space-y-5">{inputs}</div>
            </div>
          </div>

          {/* Right Column: Key Metrics, Visuals & Evolution */}
          <div className="min-w-0 lg:col-span-7 space-y-6">{results}</div>
        </div>

        {/* Save Plan Invitation */}
        {saveAction ? (
          <aside className="rounded-2xl border border-line-subtle bg-surface-subtle p-5 sm:px-8 my-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-dark">Guardá esta configuración y su resultado.</h2>
              <p className="mt-1 text-sm text-text-muted">La simulación sigue siendo libre. Solo necesitás una cuenta para conservarla.</p>
            </div>
            {saveAction}
          </aside>
        ) : <SavePlanPrompt toolName={toolName || title.toLowerCase()} />}

        {/* Legal / Mathematical Disclaimer */}
        {disclaimer && (
          <div className="pt-4 border-t border-line-subtle flex items-start gap-2.5 text-xs text-text-muted max-w-4xl">
            <HelpCircle className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-dark font-medium">
                Nota legal y matemática:
              </strong>{" "}
              {disclaimer}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
