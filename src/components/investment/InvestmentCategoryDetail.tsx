"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  UserCheck,
  UserX,
  HelpCircle,
  Globe,
  Clock,
  Compass,
} from "lucide-react";
import {
  InvestmentCategoryData,
  INVESTMENT_CATEGORIES,
} from "@/lib/investment/education-data";
import { TradingViewChart } from "./TradingViewChart";

export interface InvestmentCategoryDetailProps {
  category: InvestmentCategoryData;
  onBack: () => void;
  onSelectCategory: (categoryId: string) => void;
}

export function InvestmentCategoryDetail({
  category,
  onBack,
  onSelectCategory,
}: InvestmentCategoryDetailProps) {
  // Find current index to provide previous / next navigation
  const currentIndex = INVESTMENT_CATEGORIES.findIndex(
    (c) => c.id === category.id,
  );
  const prevCategory =
    currentIndex > 0 ? INVESTMENT_CATEGORIES[currentIndex - 1] : null;
  const nextCategory =
    currentIndex < INVESTMENT_CATEGORIES.length - 1
      ? INVESTMENT_CATEGORIES[currentIndex + 1]
      : null;

  const formattedIndex = String(currentIndex + 1).padStart(2, "0");
  const totalCount = String(INVESTMENT_CATEGORIES.length).padStart(2, "0");

  return (
    <div className="space-y-10 animate-in fade-in duration-200">
      {/* Top Navigation Bar: Back Button & Category Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line-subtle">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-dark transition-colors self-start group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Volver a todas las categorías</span>
        </button>

        {/* Category Switcher Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none max-w-full">
          {INVESTMENT_CATEGORIES.map((cat) => {
            const isActive = cat.id === category.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-1 text-xs font-mono rounded-xs transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-dark text-white font-bold"
                    : "bg-surface-subtle text-text-muted hover:text-dark hover:bg-line-subtle/50"
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Header & ¿Qué son? */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-electric-blue bg-electric-blue/10 px-2.5 py-0.5 rounded-xs">
            {category.tag}
          </span>
          <span className="font-mono text-xs text-text-muted">
            Categoría {formattedIndex} de {totalCount}
          </span>
        </div>

        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-dark tracking-tight">
            {category.title}
          </h1>
          <p className="text-base sm:text-lg text-text-muted mt-1 font-medium">
            {category.shortDescription}
          </p>
        </div>

        {/* Contexto Regional (Argentina / LATAM) si aplica */}
        {category.regionalContext && (
          <div className="p-4 bg-surface-subtle/70 border-l-3 border-hot-orange border-y border-r border-line-subtle rounded-r-xs space-y-1">
            <div className="flex items-center gap-2 text-dark font-mono font-bold text-xs uppercase tracking-wider text-hot-orange">
              <Globe className="w-3.5 h-3.5" />
              <span>Contexto regional // Argentina y América Latina</span>
            </div>
            <p className="text-xs sm:text-sm text-dark/90 leading-relaxed font-sans">
              {category.regionalContext}
            </p>
          </div>
        )}

        {/* ¿Qué son? explanation block */}
        <div className="p-5 bg-white border-l-4 border-electric-blue border-y border-r border-line-subtle rounded-r-xs">
          <h2 className="font-mono text-xs uppercase tracking-wider text-text-muted font-bold mb-2">
            1. ¿Qué son?
          </h2>
          <p className="text-base sm:text-lg text-dark leading-relaxed font-sans">
            {category.whatIs}
          </p>
        </div>
      </div>

      {/* 2 & 3. Representative Example & Official TradingView Chart / Non-bursatile Visual */}
      <div className="space-y-4 bg-white p-5 sm:p-6 border border-line-subtle rounded-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line-subtle">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted">
                2. Ejemplo representativo
              </span>
              <span className="font-mono text-xs bg-dark text-white px-2 py-0.5 rounded-xs font-bold">
                {category.example.symbol}
              </span>
            </div>
            <h3 className="font-heading text-xl font-bold text-dark mt-1">
              {category.example.name}
            </h3>
            <p className="text-xs text-text-muted font-mono mt-0.5">
              Mercado: {category.example.exchange} · Moneda: {category.example.currency}
              {category.example.tradingViewSymbol && ` · Símbolo TV: ${category.example.tradingViewSymbol}`}
            </p>
          </div>

          {category.example.note && (
            <p className="text-xs text-text-muted max-w-md bg-surface-subtle p-2.5 rounded-xs border border-line-subtle/70 leading-relaxed">
              <strong className="text-dark font-medium">Contexto:</strong>{" "}
              {category.example.note}
            </p>
          )}
        </div>

        {/* Chart or Educational Timeline */}
        {category.example.tradingViewSymbol ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-text-muted font-mono">
              <span>3. Gráfico oficial en tiempo real</span>
              <span>Tecnología provista por TradingView</span>
            </div>

            <div className="border border-line-subtle rounded-xs overflow-hidden bg-white shadow-xs">
              <TradingViewChart
                symbol={category.example.tradingViewSymbol}
                height={440}
                interval="D"
                theme="light"
                autosize={true}
                hideSideToolbar={true}
                allowSymbolChange={false}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-text-muted font-mono">
              <span>3. Dinámica temporal y operativa</span>
              <span>Instrumento contractual no cotizante en bolsa</span>
            </div>

            <div className="border border-line-subtle rounded-xs p-8 bg-surface-subtle/40 text-center flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-electric-blue flex items-center justify-center border border-blue-200">
                <Clock className="w-6 h-6" />
              </div>
              <div className="max-w-md space-y-2">
                <h4 className="font-heading text-base font-bold text-dark">
                  Instrumento sin cotización bursátil continua
                </h4>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  Un plazo fijo bancario no se negocia en los mercados bursátiles ni oscila minuto a minuto como una acción o bono.
                  Se trata de un acuerdo contractual directo con la entidad financiera donde los fondos quedan inmovilizados durante el plazo convenido a cambio de una tasa prefijada.
                </p>
              </div>

              {/* Sequential Progression */}
              <div className="w-full max-w-lg mt-2 pt-4 border-t border-line-subtle grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-3 bg-white border border-line-subtle rounded-xs space-y-0.5">
                  <span className="font-mono text-[10px] text-text-muted uppercase block">Día 0</span>
                  <span className="font-semibold text-dark block">Depósito</span>
                  <span className="text-[11px] text-text-muted">Pacto de tasa</span>
                </div>
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xs space-y-0.5">
                  <span className="font-mono text-[10px] text-amber-800 uppercase block">Plazo (ej. 30d)</span>
                  <span className="font-semibold text-amber-900 block">Inmovilizado</span>
                  <span className="text-[11px] text-amber-700">Sin liquidez</span>
                </div>
                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xs space-y-0.5">
                  <span className="font-mono text-[10px] text-emerald-800 uppercase block">Vencimiento</span>
                  <span className="font-semibold text-emerald-900 block">Liquidación</span>
                  <span className="text-[11px] text-emerald-700">Capital + Interés</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. ¿Qué estás viendo? */}
        <div className="mt-4 p-4 bg-surface-subtle rounded-xs border border-line-subtle space-y-1.5">
          <div className="flex items-center gap-2 text-dark font-heading font-bold text-sm">
            <Info className="w-4 h-4 text-electric-blue shrink-0" />
            <span>4. ¿Qué estás viendo?</span>
          </div>
          <p className="text-sm text-dark/90 leading-relaxed font-sans pl-6">
            {category.whatYouAreSeeing}
          </p>
        </div>
      </div>

      {/* Essential Difference (If present, e.g. Index vs ETF, Gold vs GLD, CEDEAR vs Subyacente) */}
      {category.essentialDifference && (
        <div className="p-5 bg-amber-50/60 border border-amber-200 rounded-xs space-y-2">
          <div className="flex items-center gap-2 text-amber-900 font-heading font-bold text-sm">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Diferencia conceptual fundamental</span>
          </div>
          <p className="text-sm text-amber-950 leading-relaxed font-sans pl-6 font-medium">
            {category.essentialDifference}
          </p>
        </div>
      )}

      {/* 5 & 6. Lo Bueno vs. Lo Malo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Lo Bueno */}
        <div className="bg-white p-6 border border-line-subtle rounded-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-line-subtle">
            <div className="w-6 h-6 rounded-xs bg-emerald-100 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="font-heading text-lg font-bold text-dark">
              5. Lo bueno
            </h3>
          </div>

          <ul className="space-y-3">
            {category.pros.map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-dark leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Lo Malo */}
        <div className="bg-white p-6 border border-line-subtle rounded-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-line-subtle">
            <div className="w-6 h-6 rounded-xs bg-rose-100 flex items-center justify-center text-rose-700">
              <XCircle className="w-4 h-4" />
            </div>
            <h3 className="font-heading text-lg font-bold text-dark">
              6. Lo malo
            </h3>
          </div>

          <ul className="space-y-3">
            {category.cons.map((con, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-dark leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-2 shrink-0" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 7. ¿Qué riesgos tiene? */}
      <div className="p-6 bg-white border border-line-subtle rounded-xs space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-xs bg-amber-100 flex items-center justify-center text-amber-700">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <h3 className="font-heading text-lg font-bold text-dark">
            7. ¿Qué riesgos tiene?
          </h3>
        </div>

        <p className="text-sm sm:text-base text-dark leading-relaxed pl-8">
          {category.risks}
        </p>
      </div>

      {/* 8 & 9. ¿Para quién puede tener sentido? vs. ¿Para quién puede NO ser adecuado? */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Para quién puede tener sentido */}
        <div className="bg-white p-6 border border-line-subtle rounded-xs space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-line-subtle">
            <div className="w-6 h-6 rounded-xs bg-blue-100 flex items-center justify-center text-electric-blue">
              <UserCheck className="w-4 h-4" />
            </div>
            <h3 className="font-heading text-base font-bold text-dark">
              8. ¿Para quién puede tener sentido?
            </h3>
          </div>
          <p className="text-sm text-dark/90 leading-relaxed font-sans">
            {category.suitableFor}
          </p>

          {/* Conexión con FinLife si está disponible */}
          {category.finlifeConnection && (
            <div className="pt-3 mt-3 border-t border-line-subtle/60 flex items-start gap-2 text-xs text-text-muted">
              <Compass className="w-3.5 h-3.5 text-electric-blue shrink-0 mt-0.5" />
              <span>{category.finlifeConnection}</span>
            </div>
          )}
        </div>

        {/* Para quién puede NO ser adecuado */}
        <div className="bg-white p-6 border border-line-subtle rounded-xs space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-line-subtle">
            <div className="w-6 h-6 rounded-xs bg-amber-100 flex items-center justify-center text-amber-700">
              <UserX className="w-4 h-4" />
            </div>
            <h3 className="font-heading text-base font-bold text-dark">
              9. ¿Para quién puede NO ser adecuado?
            </h3>
          </div>
          <p className="text-sm text-dark/90 leading-relaxed font-sans">
            {category.notSuitableFor}
          </p>
        </div>
      </div>

      {/* Microexplicaciones / Conceptos Clave */}
      {category.keyConcepts && category.keyConcepts.length > 0 && (
        <div className="p-6 bg-surface-subtle/80 border border-line-subtle rounded-xs space-y-4">
          <div className="flex items-center gap-2 text-dark font-heading font-bold text-base">
            <HelpCircle className="w-4 h-4 text-electric-blue shrink-0" />
            <span>Conceptos clave para entender esta herramienta</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {category.keyConcepts.map((item, idx) => (
              <div
                key={idx}
                className="bg-white p-3.5 border border-line-subtle rounded-xs space-y-1"
              >
                <span className="font-mono text-xs font-bold text-electric-blue uppercase tracking-wider block">
                  {item.term}
                </span>
                <p className="text-xs text-dark/80 leading-snug">
                  {item.definition}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Category Navigation (Previous / Next) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-6 border-t border-line-subtle">
        {prevCategory ? (
          <button
            type="button"
            onClick={() => onSelectCategory(prevCategory.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-line-subtle hover:border-dark text-xs font-mono rounded-xs transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Anterior: {prevCategory.title}</span>
          </button>
        ) : (
          <div />
        )}

        {nextCategory ? (
          <button
            type="button"
            onClick={() => onSelectCategory(nextCategory.id)}
            className="inline-flex items-center justify-end gap-2 px-4 py-2.5 bg-white border border-line-subtle hover:border-dark text-xs font-mono rounded-xs transition-colors group ml-auto"
          >
            <span>Siguiente: {nextCategory.title}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-end gap-2 px-4 py-2.5 bg-white border border-line-subtle hover:border-dark text-xs font-mono rounded-xs transition-colors group ml-auto"
          >
            <span>Volver al inicio de la guía</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>

      {/* Discreet Educational / Legal Disclaimer */}
      <div className="pt-4 border-t border-line-subtle text-center sm:text-left">
        <p className="text-xs text-text-muted/80 italic font-sans leading-relaxed">
          * La información presentada en esta sección tiene fines exclusivamente
          educativos y no constituye una recomendación de inversión ni
          asesoramiento financiero.
        </p>
      </div>
    </div>
  );
}
