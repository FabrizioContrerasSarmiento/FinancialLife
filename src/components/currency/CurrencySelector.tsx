"use client";

import React from "react";
import { CurrencyCode } from "@/lib/currency/types";
import { CurrencyRegistry } from "@/lib/currency/registry";
import { Coins } from "lucide-react";

export interface CurrencySelectorProps {
  value: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
  className?: string;
  label?: string;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
}

export function CurrencySelector({
  value,
  onChange,
  className = "",
  label = "Moneda:",
  showIcon = true,
  size = "md",
}: CurrencySelectorProps) {
  const currencies = CurrencyRegistry.getSupportedCurrencies();

  const sizeClasses = {
    sm: "py-1 pl-2.5 pr-7 text-[11px]",
    md: "py-1.5 pl-3 pr-8 text-xs",
    lg: "py-2.5 pl-3.5 pr-9 text-sm",
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {label && (
        <label
          htmlFor="finlife-currency-select"
          className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5 shrink-0"
        >
          {showIcon && (
            <Coins className="w-3.5 h-3.5 text-electric-blue shrink-0" />
          )}
          <span>{label}</span>
        </label>
      )}
      <div className="relative inline-block w-full sm:w-auto">
        <select
          id="finlife-currency-select"
          value={value}
          onChange={(e) => onChange(e.target.value as CurrencyCode)}
          className={`w-full appearance-none bg-surface-subtle border border-line-strong hover:border-electric-blue text-dark font-mono font-bold rounded-xs cursor-pointer focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue transition-colors ${sizeClasses[size]}`}
          aria-label="Seleccionar moneda de cálculo"
        >
          {currencies.map((curr) => (
            <option key={curr.code} value={curr.code}>
              {curr.symbol} {curr.code} — {curr.name}
            </option>
          ))}
        </select>
        <span
          className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted text-[10px]"
          aria-hidden="true"
        >
          ▼
        </span>
      </div>
    </div>
  );
}
