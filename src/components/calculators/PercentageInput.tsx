"use client";
import { useState } from 'react';
import { NumberInput, type NumberInputProps } from "./NumberInput";
import { EconomicFactor } from './EconomicFactor';
import type { IndicatorKind, RateBasis } from '@/lib/economic/indicators';
export type PercentageInputProps = Omit<NumberInputProps, "prefix" | "suffix"> & { economicCurrency?: string; economicIndicator?: IndicatorKind; rateBasis?: RateBasis };
export function PercentageInput({ economicCurrency, economicIndicator = 'inflation', rateBasis = 'nominal', ...props }: PercentageInputProps) {
  const [applied, setApplied] = useState<number | null>(null);
  return <div className="space-y-2"><NumberInput min={0} max={100} step={0.5} {...props} onChange={value => { setApplied(null); props.onChange(value); }} suffix="%" />
    {economicCurrency && <><p className="text-[11px] text-text-muted">{applied !== null && applied === props.value ? (economicIndicator === 'inflation' ? 'Supuesto basado en IPC observado' : 'Supuesto basado en una referencia elegida') : 'Supuesto editable / valor manual'}</p>{economicCurrency === 'ARS' ? <EconomicFactor kind={economicIndicator} rateBasis={rateBasis} min={props.min} max={props.max} onApply={value => { setApplied(value); props.onChange(value); }} /> : <p className="text-[11px] text-text-muted">{economicIndicator === 'inflation' ? 'IPC actualizado' : 'Referencia de tasa'} para {economicCurrency}: proveedor no integrado.</p>}</>}
  </div>;
}
