import React from "react";
import Link from "next/link";

export function CtaSection() {
  return (
    <section className="py-20 sm:py-28 bg-dark text-white relative overflow-hidden border-b border-line-dark">
      {/* Dynamic kinetic background grid */}
      <div className="absolute inset-0 bg-tech-grid-dark opacity-40 pointer-events-none" />

      {/* Futuristic diagonal light streak */}
      <div className="absolute top-0 right-1/3 w-96 h-96 rounded-full bg-electric-blue/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-64 h-64 rounded-full bg-hot-orange/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-dark-alt border border-line-dark rounded-xs">
            <span className="w-2 h-2 rounded-full bg-hot-orange" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-white">
              Acceso abierto
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Empezá a planificar.
          </h2>

          <p className="text-base sm:text-lg text-text-inverse-muted max-w-xl leading-relaxed">
            Tu dinero merece una estrategia clara y cuantificable. Poné los
            números a trabajar a tu favor en minutos, desde cualquier
            dispositivo y sin necesidad de crear una cuenta.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <Link href="#herramientas">
              <span className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm text-base font-bold bg-hot-orange text-dark w-full sm:w-auto">
                Calcular ahora
              </span>
            </Link>
            <Link href="/login?mode=register">
              <span className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm text-base font-bold border border-line-strong w-full sm:w-auto text-white border-line-dark hover:bg-dark-alt hover:border-electric-blue">
                Crear cuenta
              </span>
            </Link>
          </div>

          <div className="pt-6 font-mono text-xs text-text-inverse-muted flex items-center gap-4">
            <span>{"// PLATAFORMA DE ACCESO LIBRE"}</span>
            <span>•</span>
            <span className="text-electric-blue">LATINOAMÉRICA</span>
          </div>
        </div>
      </div>
    </section>
  );
}
