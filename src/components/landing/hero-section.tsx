import React from "react";
import Link from "next/link";
import { HeroVisual } from "@/components/landing/hero-visual";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white pt-8 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-32 border-b border-line-subtle">
      {/* Background subtle telemetry lines */}
      <div className="absolute inset-0 bg-tech-grid opacity-60 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Typographic Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            {/* Telemetry pill / status marker */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1 bg-surface-subtle border border-line-strong rounded-xs">
              <span className="w-2 h-2 rounded-full bg-hot-orange animate-pulse" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-dark">
                Empezá sin registrarte
              </span>
              <span className="text-line-strong">|</span>
              <span className="font-mono text-[11px] text-text-muted">
                ACCESO INMEDIATO
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-dark leading-[1.05]">
              Tu dinero.
              <br />
              <span className="text-electric-blue">Tu plan.</span>
              <br />
              <span className="relative inline-block">
                Tu futuro.
                <span className="absolute bottom-1 sm:bottom-2 left-0 w-full h-1 sm:h-2 bg-hot-orange/20 -z-10" />
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg lg:text-xl text-text-secondary max-w-xl font-normal leading-relaxed">
              Herramientas simples para entender, planificar y construir tu
              futuro financiero. Sin intermediarios, sin comisiones ocultas y
              con foco en Latinoamérica.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link href="#herramientas">
                <span className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm text-base font-bold bg-hot-orange text-dark w-full sm:w-auto">
                  Calcular ahora
                </span>
              </Link>
              <Link href="/calculadoras">
                <span className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm text-base font-bold border border-line-strong w-full sm:w-auto">
                  Explorar herramientas
                </span>
              </Link>
            </div>

            {/* Live Data Strip */}
            <div className="pt-6 border-t border-line-subtle grid grid-cols-3 gap-4 sm:gap-8 max-w-lg">
              <div>
                <span className="block font-mono text-xl sm:text-2xl font-bold text-dark tabular-nums">
                  ABIERTO
                </span>
                <span className="font-mono text-[11px] text-text-muted uppercase tracking-wider">
                  Sin registro
                </span>
              </div>
              <div>
                <span className="block font-mono text-xl sm:text-2xl font-bold text-electric-blue tabular-nums">
                  10ABIERTO
                </span>
                <span className="font-mono text-[11px] text-text-muted uppercase tracking-wider">
                  Cálculo privado
                </span>
              </div>
              <div>
                <span className="block font-mono text-xl sm:text-2xl font-bold text-hot-orange tabular-nums">
                  A TU RITMO
                </span>
                <span className="font-mono text-[11px] text-text-muted uppercase tracking-wider">
                  Explorá escenarios
                </span>
              </div>
            </div>
          </div>

          {/* Hero Visual Column (5 cols) */}
          <div className="lg:col-span-5 flex justify-center">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
