"use client";

import type { ReactNode } from "react";

export function SavingsInvestmentChoice({
  isInvesting,
  onChange,
  children,
}: {
  isInvesting: boolean;
  onChange: (value: boolean) => void;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-3">
      <fieldset className="space-y-1.5">
        <legend className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
          ¿Vas a invertir tus ahorros?
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            { value: false, label: "No, solo ahorrar" },
            { value: true, label: "Sí, invertir mis ahorros" },
          ].map((option) => (
            <label
              key={String(option.value)}
              className={`flex cursor-pointer items-center gap-2 rounded-xs border px-3 py-2 text-xs transition-colors ${
                isInvesting === option.value
                  ? "border-electric-blue bg-electric-blue/10 font-bold text-electric-blue"
                  : "border-line-subtle bg-white text-text-muted hover:border-dark"
              }`}
            >
              <input
                type="radio"
                name="savings-investment-choice"
                checked={isInvesting === option.value}
                onChange={() => onChange(option.value)}
                className="accent-electric-blue"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {isInvesting && children}
    </div>
  );
}
