"use client";

import React from "react";
import { ArrowRight, BookOpen, ShieldCheck, Compass } from "lucide-react";
import {
  INVESTMENT_CATEGORIES,
  InvestmentCategoryData,
} from "@/lib/investment/education-data";

export interface InvestmentCategoryListProps {
  onSelectCategory: (categoryId: string) => void;
}

export function InvestmentCategoryList({
  onSelectCategory,
}: InvestmentCategoryListProps) {
  return (
    <div className="space-y-12">
      {/* Hero Header */}
      <div className="space-y-3 pb-6 border-b border-line-subtle">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-electric-blue/10 text-electric-blue font-mono text-xs font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            Guía Educativa de Instrumentos
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-surface-subtle text-text-muted font-mono text-[11px]">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            100% Neutral · Sin recomendaciones de compra
          </span>
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-dark">
          EXPLORÁ LAS INVERSIONES
        </h1>

        <p className="text-base sm:text-lg text-text-muted max-w-3xl leading-relaxed">
          Conocé cómo funcionan las principales herramientas de inversión, qué
          ventajas tienen y qué riesgos deberías considerar.
        </p>
      </div>

      {/* Main Choice Section: ¿QUÉ QUERÉS CONOCER? */}
      <div className="space-y-6">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-dark tracking-tight">
            ¿QUÉ QUERÉS CONOCER?
          </h2>
          <p className="text-sm text-text-muted mt-1">
            Elegí una categoría para explorar su funcionamiento, observar su
            gráfico oficial en tiempo real o su mecánica operativa, y conocer para quién es adecuada.
          </p>
        </div>

        {/* Editorial Clean Grid of 10 Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {INVESTMENT_CATEGORIES.map((cat: InvestmentCategoryData, index) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="text-left bg-white border border-line-subtle hover:border-electric-blue/70 p-5 rounded-xs transition-all duration-150 hover:shadow-xs group flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-electric-blue/40"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-text-muted group-hover:text-electric-blue transition-colors">
                    {index < 9 ? `0${index + 1}` : `${index + 1}`} {"//"} {cat.tag}
                  </span>
                  <span className="font-mono text-[11px] bg-surface-subtle px-2 py-0.5 rounded-xs text-text-muted font-medium">
                    {cat.example.symbol}
                  </span>
                </div>

                <div>
                  <h3 className="font-heading text-xl font-bold text-dark group-hover:text-electric-blue transition-colors flex items-center gap-2">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-text-muted mt-1 leading-snug">
                    {cat.shortDescription}
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-line-subtle/60 flex items-center justify-between text-xs font-semibold text-electric-blue group-hover:translate-x-0.5 transition-transform">
                <span className="font-mono truncate max-w-[180px]">
                  {cat.example.name}
                </span>
                <span className="inline-flex items-center gap-1 font-mono shrink-0">
                  Explorar
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Conexión con FinLife: Plazo, Liquidez, Riesgo y Objetivo */}
      <div className="pt-8 border-t border-line-subtle space-y-6">
        <div className="space-y-2 max-w-3xl">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-hot-orange">
            Planificación Integrada // FinLife
          </span>
          <h2 className="font-heading text-2xl font-bold text-dark">
            Antes de pensar dónde invertir, también importa cuándo vas a necesitar el dinero
          </h2>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            Ningún instrumento financiero es adecuado de forma aislada. Su utilidad depende
            de cómo se conjugan cuatro factores esenciales:
          </p>
        </div>

        {/* 4 Factores esenciales en composición tipográfica limpia */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-2">
          <div className="space-y-1.5 border-l-2 border-electric-blue pl-3">
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">01. Plazo</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Cuándo vas a usarlo?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              El tiempo disponible determina tu capacidad para sobrellevar caídas temporales de precio sin verte forzado a vender a pérdida.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-electric-blue pl-3">
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">02. Liquidez</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Con qué rapidez podés salir?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              La inmediatez con la que podés convertir tu instrumento en dinero disponible sin sufrir descuentos extraordinarios o penalizaciones.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-electric-blue pl-3">
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">03. Riesgo</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Qué podés tolerar?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              La probabilidad de variación de precio, inflación o solvencia del emisor, y tu tranquilidad personal ante esas oscilaciones.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-hot-orange pl-3">
            <span className="font-mono text-xs font-bold text-hot-orange uppercase">04. Objetivo</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Cuál es el destino?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              La meta concreta (reserva para imprevistos, compras planificadas o jubilación) define qué tipo de herramienta tiene sentido emplear.
            </p>
          </div>
        </div>

        {/* Articulación con Presupuesto, Objetivos y Proyecciones */}
        <div className="pt-4 border-t border-line-subtle/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-hot-orange shrink-0" />
            <span><strong>Presupuesto:</strong> determina cuánto dinero libre podés destinar al ahorro cada mes.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-electric-blue shrink-0" />
            <span><strong>Objetivos:</strong> asigna plazos y prioridades específicas a cada porción de capital.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-dark shrink-0" />
            <span><strong>Proyecciones:</strong> modela la evolución matemática del capital y la inflación en el largo plazo.</span>
          </div>
        </div>
      </div>

      {/* Educational Clarification / Platform Intent */}
      <div className="p-5 bg-surface-subtle/60 border border-line-subtle rounded-xs space-y-2">
        <div className="flex items-center gap-2 text-dark font-heading font-bold text-sm">
          <BookOpen className="w-4 h-4 text-electric-blue" />
          <span>Propósito pedagógico de FinLife</span>
        </div>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          FinLife no es un broker ni una plataforma de trading, y no cobra comisiones
          por transacciones. Los gráficos bursátiles son provistos de forma directa y neutral por
          la tecnología oficial de TradingView para facilitar la comprensión visual.
          Nuestro único objetivo es ayudarte a entender los conceptos financieros antes de
          tomar cualquier decisión patrimonial.
        </p>
      </div>

      {/* Discrete Educational / Legal Disclaimer */}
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
