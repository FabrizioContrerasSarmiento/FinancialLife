"use client";
import { useState } from 'react';
import { NumberInput, type NumberInputProps } from "./NumberInput";
import { EconomicFactor } from './EconomicFactor';
export type PercentageInputProps = Omit<NumberInputProps, "prefix" | "suffix"> & { economicCurrency?: string };
export function PercentageInput({ economicCurrency, ...props }: PercentageInputProps) {
  const [applied, setApplied] = useState<number | null>(null);
  return <div className="space-y-2"><NumberInput min={0} max={100} step={0.5} {...props} onChange={value => { setApplied(null); props.onChange(value); }} suffix="%" />
    {economicCurrency && <><p className="text-[11px] text-text-muted">{applied !== null && applied === props.value ? 'Supuesto basado en IPC observado' : 'Supuesto editable / valor manual'}</p>{economicCurrency === 'ARS' ? <EconomicFactor min={props.min} max={props.max} onApply={value => { setApplied(value); props.onChange(value); }} /> : <p className="text-[11px] text-text-muted">IPC actualizado para {economicCurrency}: proveedor no integrado.</p>}</>}
  </div>;
}
