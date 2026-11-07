"use client";

import React from "react";
import Link from "next/link";
import { History, ShieldAlert, Sparkles } from "lucide-react";

export interface BacktestingHeaderProps {
  dataSourceNotice?: string;
  isDemonstrationData?: boolean;
}

export function BacktestingHeader({
  dataSourceNotice,
  isDemonstrationData = true,
}: BacktestingHeaderProps) {
  return (
    <div className="space-y-4 pb-6 border-b border-line-subtle">
      {/* Top badges */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-electric-blue/10 text-electric-blue font-mono text-xs font-bold uppercase tracking-wider">
          <History className="w-3.5 h-3.5" />
          Backtesting educativo
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xs bg-amber-50 text-amber-800 border border-amber-200/80 font-mono text-[11px] font-semibold">
          <ShieldAlert className="w-3 h-3 text-amber-600" />
          {isDemonstrationData
            ? "Datos de Demostración (2020 - 2025)"
            : "Datos de proveedor externo"}
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xs bg-surface-subtle text-text-muted font-mono text-[11px]">
          <Sparkles className="w-3 h-3 text-electric-blue" />
          100% Educativo · Sin registro
        </span>
      </div>

      {/* Main Titles */}
      <div className="space-y-2">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-dark">
          ¿Qué habría pasado si...?
        </h1>
        <p className="text-base sm:text-lg text-text-muted max-w-3xl leading-relaxed">
          Definí una estrategia, sus aportes, activo o cartera y período. Revisá evolución, capital aportado, rendimiento y caídas en el tiempo. El modo demostración utiliza series de ejemplo, no históricos verificados.
        </p>
      </div>

      <Link href="/mercados" className="inline-block text-sm text-electric-blue underline">Explorar y comparar activos o carteras en Mercados →</Link>
      {/* Educational Notice */}
      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-text-muted/90 italic font-sans">
        <p>
          * Los resultados históricos no garantizan resultados futuros. Esta
          herramienta es de carácter exclusivamente educativo y no constituye
          una recomendación de inversión.
        </p>
        {dataSourceNotice && (
          <span className="font-mono not-italic text-[11px] text-text-muted break-words">
            Fuente: {dataSourceNotice}
          </span>
        )}
      </div>
    </div>
  );
}
