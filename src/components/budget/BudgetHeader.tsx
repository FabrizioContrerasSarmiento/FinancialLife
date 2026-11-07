"use client";

import React from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { CurrencySelector } from "@/components/calculators";
import { Button } from "@/components/ui/button";
import { RotateCcw, Trash2, Wallet } from "lucide-react";

export interface BudgetHeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onReset: () => void;
  onClear: () => void;
}

export function BudgetHeader({
  currency,
  onCurrencyChange,
  onReset,
  onClear,
}: BudgetHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-line-subtle">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="flex items-center justify-center w-8 h-8 rounded-xs bg-dark text-white font-mono">
            <Wallet className="w-4 h-4 text-hot-orange" />
          </span>
          <span className="font-mono text-xs uppercase tracking-widest text-text-muted">
            Control Financiero // Planificación
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-dark">
          Presupuesto Personal
        </h1>
        <p className="text-sm text-text-secondary max-w-2xl mt-1">
          Planificá y visualizá tus ingresos, gastos fijos, variables, ahorro y
          metas con equilibrio presupuestario en tiempo real. Simulá libremente y guardá en tu cuenta cuando lo decidas.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-44">
          <CurrencySelector value={currency} onChange={onCurrencyChange} />
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="flex items-center gap-1.5 text-text-secondary hover:text-dark"
          title="Restablecer plantilla inicial con valores de ejemplo"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ejemplo</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="flex items-center gap-1.5 text-text-muted hover:text-error"
          title="Borrar todos los ítems y empezar en blanco"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Limpiar</span>
        </Button>
      </div>
    </div>
  );
}
