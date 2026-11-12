"use client";

import React, { useState } from "react";
import { ConceptHelp, type ConceptHelpProps } from "@/components/ui/concept-help";
import { cn } from "@/lib/utils";

export interface NumberInputProps {
  label: string;
  conceptHelp?: Omit<ConceptHelpProps, "term"> & { term?: string };
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  error?: string;
  id?: string;
  className?: string;
}

export function NumberInput({
  label,
  conceptHelp,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max = 1_000_000_000_000,
  step = 1000,
  hint,
  error,
  id,
  className,
}: NumberInputProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

  const [invalid, setInvalid] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const num = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(num) || num < min || num > max) {
      setDraft(raw); setInvalid(`Ingresá un número entre ${min} y ${max}.`); return;
    }
    setInvalid(null); onChange(num);
  };

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <label
          htmlFor={inputId}
          className="min-w-0 break-words font-mono text-xs font-bold uppercase tracking-wider text-dark"
        >
          {label}
        </label>
        {conceptHelp && <ConceptHelp {...conceptHelp} term={conceptHelp.term ?? label} />}
        {hint && <span className="break-words text-[11px] text-text-muted">{hint}</span>}
      </div>

      <div className="relative flex min-w-0 items-center">
        {prefix && (
          <span className="absolute left-3 font-mono text-xs font-semibold text-text-muted select-none pointer-events-none">
            {prefix}
          </span>
        )}

        <input
          id={inputId}
          type="number"
          min={min}
          max={max}
          step={step}
          value={invalid !== null ? draft : value}
          aria-invalid={!!(invalid || error)}
          aria-describedby={(invalid || error) ? `${inputId}-error` : undefined}
          placeholder="0"
          onChange={handleChange}
          className={cn(
            "min-w-0 w-full bg-white text-dark font-mono text-sm px-3.5 py-2 rounded-xs border border-line-subtle transition-colors",
            "focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue",
            prefix && "pl-9",
            suffix && "pr-12",
            error && "border-error focus:border-error focus:ring-error",
          )}
        />

        {suffix && (
          <span className="absolute right-3 font-mono text-xs text-text-muted select-none pointer-events-none">
            {suffix}
          </span>
        )}
      </div>

      {(invalid || error) && <p id={`${inputId}-error`} role="alert" className="text-xs text-red-700 font-medium">{invalid || error}</p>}
    </div>
  );
}
