"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, HelpCircle } from "lucide-react";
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
  className = "",
}: CalculatorLayoutProps) {
  const path=usePathname();
  const planner=path === "/planificador" || ["auto","viaje","jubilacion","fondo-emergencia","objetivo"].some(slug=>path===`/calculadoras/${slug}`);
  return (
    <div className={`min-h-screen bg-white ${className}`}>
      {/* Top Header Bar */}
      <div className="border-b border-line-subtle bg-surface-subtle/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Link
            href={planner ? "/planificadores" : "/calculadoras"}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-text-muted hover:text-electric-blue transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{planner ? "Todos los planificadores" : "Todas las calculadoras"}</span>
          </Link>

          {showCurrencySelector && <CurrencySelector value={currency} onChange={onCurrencyChange} />}
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Title Area */}
        <div className="border-b border-line-strong pb-6 mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">
              {category}
            </span>
            <span className="font-mono text-xs text-text-muted">
              {`// ${modeLabel}`}
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-dark">
            {title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-text-muted max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>

        {/* Split Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Telemetry & Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs space-y-6">
              <div className="flex items-center justify-between border-b border-line-subtle pb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                  Parámetros de cálculo
                </span>
                <span className="font-mono text-[10px] text-text-muted uppercase">
                  Ajuste en tiempo real
                </span>
              </div>
              <p className="text-xs text-text-muted">{inputNotice}</p><div className="space-y-5">{inputs}</div>
            </div>
          </div>

          {/* Right Column: Key Metrics, Visuals & Evolution */}
          <div className="lg:col-span-7 space-y-6">{results}</div>
        </div>

        {/* Save Plan Invitation */}
        <SavePlanPrompt toolName={toolName || title.toLowerCase()} />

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
    </div>
  );
}
