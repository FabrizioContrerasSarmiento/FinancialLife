"use client";

import React from "react";
import { ProjectionResult } from "@/lib/projections/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { ConceptHelp } from "@/components/ui/concept-help";
import { TrendingUp, ShieldAlert, Wallet, Sparkles, Zap } from "lucide-react";

export interface ProjectionMetricsProps {
  result: ProjectionResult;
}

export function ProjectionMetrics({ result }: ProjectionMetricsProps) {
  const {
    currency,
    initialCapital,
    totalContributions,
    totalGrowth,
    nominalFinalValue,
    realFinalValue,
    growthMultiplier,
    contributionsSharePercent,
    growthSharePercent,
    purchasingPowerRatio,
  } = result;

  const totalOutOfPocket = initialCapital + totalContributions;
  const inflationLossPercent = Math.max(0, (1 - purchasingPowerRatio) * 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {/* 1. Capital Final Nominal */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-visible group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-dark">
              Capital Final Nominal
            </span>
            <ConceptHelp
              term="Capital final nominal"
              description="El monto que tendrías al final, sin descontar la inflación."
            />
          </div>
          <TrendingUp className="w-4 h-4 text-electric-blue" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-electric-blue tracking-tight">
          {formatCurrency(nominalFinalValue, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
          <span className="font-mono text-[11px] text-text-secondary font-semibold">
            {result.durationYears} años
          </span>
          <span>al {result.annualRate}% anual</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-electric-blue opacity-70" />
      </div>

      {/* 2. Poder Adquisitivo Real */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-visible group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-dark">
              Poder Adquisitivo Real
            </span>
            <ConceptHelp
              term="Poder adquisitivo real"
              description="Lo que ese dinero representaría en términos de hoy."
            />
          </div>
          <ShieldAlert className="w-4 h-4 text-hot-orange" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-dark tracking-tight">
          {formatCurrency(realFinalValue, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
          <span className="font-mono text-[11px] text-hot-orange font-bold">
            -{formatPercent(inflationLossPercent)}
          </span>
          <span>erosión inflacionaria</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-hot-orange opacity-70" />
      </div>

      {/* 3. Total Aportado */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-visible group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-dark">
              Total Aportado
            </span>
            <ConceptHelp
              term="Total aportado"
              description="La suma de tu capital inicial más todos los aportes regulares que hiciste."
            />
          </div>
          <Wallet className="w-4 h-4 text-text-secondary" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-dark tracking-tight">
          {formatCurrency(totalOutOfPocket, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted font-mono text-[11px]">
          <span className="text-dark font-semibold">
            {formatPercent(
              contributionsSharePercent + result.initialSharePercent,
            )}
          </span>
          <span>del capital final</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-text-secondary opacity-40" />
      </div>

      {/* 4. Crecimiento Compuesto */}
      <div className="bg-white border border-line-subtle rounded-xs p-4 shadow-xs relative overflow-visible group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-dark">
              Crecimiento Compuesto
            </span>
            <ConceptHelp
              term="Crecimiento compuesto"
              description="Los rendimientos también generan nuevos rendimientos con el tiempo."
            />
          </div>
          <Sparkles className="w-4 h-4 text-purple-600" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-purple-700 tracking-tight">
          {formatCurrency(totalGrowth, currency)}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted font-mono text-[11px]">
          <span className="text-purple-600 font-bold">
            {formatPercent(growthSharePercent)}
          </span>
          <span>generado por interés</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600 opacity-70" />
      </div>

      {/* 5. Multiplicador */}
      <div className="bg-soft-blue/40 border border-line-strong rounded-xs p-4 shadow-xs relative overflow-visible group">
        <div className="flex items-center justify-between text-text-muted mb-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-electric-blue">
              Multiplicador
            </span>
            <ConceptHelp
              term="Multiplicador de capital"
              description="Cuántas veces creció el dinero que efectivamente aportaste de tu bolsillo."
            />
          </div>
          <Zap className="w-4 h-4 text-electric-blue" />
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-electric-blue tracking-tight">
          {growthMultiplier}×
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted font-mono text-[11px]">
          <span className="text-dark font-semibold">
            Retorno sobre bolsillo
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-electric-blue" />
      </div>
    </div>
  );
}
