"use client";

import React from "react";
import { ZeroBasedStatus } from "@/lib/budget/types";
import { CurrencyCode } from "@/lib/currency/types";
import { formatCurrency } from "@/lib/currency/formatter";
import { CheckCircle2, AlertCircle, Sparkles } from "lucide-react";

export interface ZeroBasedBannerProps {
  zeroBased: ZeroBasedStatus;
  currency: CurrencyCode;
}

export function ZeroBasedBanner({ zeroBased, currency }: ZeroBasedBannerProps) {
  const { status, difference, label, description } = zeroBased;

  if (status === "BALANCED") {
    return (
      <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-xs border border-emerald-200 bg-emerald-50/60 text-emerald-950">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
        <div className="flex-1 text-xs sm:text-sm">
          <span className="font-bold font-mono uppercase tracking-wider text-emerald-900 mr-2">
            [{label}]
          </span>
          <span className="text-emerald-800">{description}</span>
        </div>
        <span className="hidden sm:inline-block font-mono text-xs px-2 py-0.5 rounded-xs bg-emerald-200/60 text-emerald-900 font-semibold shrink-0">
          $0.00 remanente
        </span>
      </div>
    );
  }

  if (status === "SURPLUS") {
    return (
      <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-xs border border-line-strong bg-soft-blue/50 text-dark">
        <Sparkles className="w-5 h-5 text-electric-blue shrink-0 mt-0.5 sm:mt-0" />
        <div className="flex-1 text-xs sm:text-sm">
          <span className="font-bold font-mono uppercase tracking-wider text-electric-blue mr-2">
            [{label}]
          </span>
          <span className="text-text-secondary">
            Tenés{" "}
            <strong className="font-mono text-dark">
              {formatCurrency(difference, currency)}
            </strong>{" "}
            mensuales no asignados. Podés destinarlos a acelerar metas
            financieras, robustecer tu fondo de emergencia o inversiones.
          </span>
        </div>
        <span className="hidden sm:inline-block font-mono text-xs px-2 py-0.5 rounded-xs bg-white text-electric-blue border border-line-strong font-semibold shrink-0">
          +{formatCurrency(difference, currency)} / mes
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-xs border border-rose-200 bg-rose-50/70 text-rose-950">
      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 sm:mt-0" />
      <div className="flex-1 text-xs sm:text-sm">
        <span className="font-bold font-mono uppercase tracking-wider text-rose-900 mr-2">
          [{label}]
        </span>
        <span className="text-rose-800">
          Tus gastos y asignaciones superan tus ingresos mensuales en{" "}
          <strong className="font-mono text-rose-900">
            {formatCurrency(Math.abs(difference), currency)}
          </strong>
          . Podés ajustar gastos variables o replantear el ritmo de aportes para
          equilibrar tu flujo.
        </span>
      </div>
      <span className="hidden sm:inline-block font-mono text-xs px-2 py-0.5 rounded-xs bg-rose-200/70 text-rose-900 font-semibold shrink-0">
        -{formatCurrency(Math.abs(difference), currency)} / mes
      </span>
    </div>
  );
}
