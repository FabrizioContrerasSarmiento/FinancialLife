"use client";

import { FinanceHeader } from "@/components/ui/finance-header";
import { CurrencyCode } from "@/lib/currency/types";
import { CurrencySelector } from "@/components/calculators";
import { Button } from "@/components/ui/button";
import { CalendarDays, RotateCcw, Trash2, Wallet } from "lucide-react";

export interface BudgetHeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  month: string;
  onMonthChange: (month: string) => void;
  onReset: () => void;
  onClear: () => void;
}

export function BudgetHeader({
  currency,
  onCurrencyChange,
  month,
  onMonthChange,
  onReset,
  onClear,
}: BudgetHeaderProps) {
  return (
    <div className="space-y-4">
      <FinanceHeader
        eyebrow="Control financiero · Planificación"
        title="Presupuesto Personal"
        description="Planificá y visualizá tus ingresos, gastos fijos, variables, ahorro y metas con equilibrio presupuestario en tiempo real. Simulá libremente y guardá en tu cuenta cuando lo decidas."
        icon={Wallet}
      />

      <div className="finance-panel space-y-3 p-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <CalendarDays size={17} className="text-electric-blue" aria-hidden="true" />
            Período
            <input
              type="month"
              min="1900-01"
              max="2099-12"
              value={month}
              onChange={(event) => onMonthChange(event.target.value)}
              className="rounded-lg border border-line-strong px-2.5 py-1.5 text-sm"
            />
          </label>

          <div className="w-fit max-w-full">
            <CurrencySelector value={currency} onChange={onCurrencyChange} />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg text-text-secondary hover:text-dark"
            title="Restablecer plantilla inicial con valores de ejemplo"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ejemplo</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="flex items-center gap-1.5 rounded-lg text-text-muted hover:text-error"
            title="Borrar todos los ítems y empezar en blanco"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar</span>
          </Button>
        </div>
        <p className="border-t border-line-subtle pt-3 text-xs leading-relaxed text-text-secondary">
          Simulación mensual. Solo se guarda al pulsar Guardar. Restaurar carga un ejemplo educativo, no tus movimientos reales.
        </p>
      </div>
    </div>
  );
}
