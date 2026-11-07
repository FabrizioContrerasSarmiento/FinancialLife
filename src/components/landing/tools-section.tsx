'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Sparkles } from 'lucide-react';

interface ToolItem {
  id: string;
  code: string;
  title: string;
  tag: string;
  href: string;
  description: string;
  formula: string;
  sampleMetric: string;
  sampleLabel: string;
  impact: string;
}

const TOOLS: ToolItem[] = [
  {
    id: 'compound',
    code: '01 // EXPONENTIAL',
    title: 'Interés Compuesto',
    tag: 'Simulador Dinámico',
    href: '/calculadoras/interes-compuesto',
    description:
      'Descubrí el impacto multiplicador del tiempo y la reinversión de utilidades en tu capital a largo plazo.',
    formula: 'A = P(1 + r/n)^(nt)',
    sampleMetric: '+314.8%',
    sampleLabel: 'Retorno acumulado proyectado a 20 años',
    impact: 'La fuerza más potente para construir patrimonio',
  },
  {
    id: 'savings',
    code: '02 // SAVINGS',
    title: 'Ahorro Mensual',
    tag: 'Acumulación y Metas',
    href: '/calculadoras/ahorro',
    description:
      'Calculá cuánto debés apartar por mes o en cuántos meses alcanzarás una suma objetivo con o sin rendimiento.',
    formula: 'PMT = (FV - PV) / Meses',
    sampleMetric: 'US$ 350/mes',
    sampleLabel: 'Aporte mensual para meta de US$ 10k',
    impact: 'Planificación de metas con o sin fecha límite',
  },
  {
    id: 'emergency',
    code: '03 // RUNWAY',
    title: 'Fondo de Emergencia',
    tag: 'Seguridad y Liquidez',
    href: '/calculadoras/fondo-emergencia',
    description:
      'Medí tu autonomía en meses de libertad de gasto ante imprevistos, despidos o transiciones de carrera.',
    formula: 'Runway = Liquidez Total / Gasto Mensual Base',
    sampleMetric: '8.4 Meses',
    sampleLabel: 'Autonomía de tranquilidad financiera',
    impact: 'Protección absoluta contra deuda destructiva',
  },
  {
    id: 'retirement',
    code: '04 // FREEDOM',
    title: 'Jubilación y Retiro',
    tag: 'Independencia Financiera',
    href: '/calculadoras/jubilacion',
    description:
      'Calculá tu número de retiro objetivo según la regla del 4% y tu costo de vida real proyectado.',
    formula: 'Target = Gasto Anual × 25 (Regla del 4%)',
    sampleMetric: 'US$ 300,000',
    sampleLabel: 'Capital para renta pasiva perpetua',
    impact: 'Sin depender de sistemas jubilatorios estatales',
  },
  {
    id: 'goals',
    code: '05 // MILESTONES',
    title: 'Objetivos Financieros',
    tag: 'Hitos Temporales',
    href: '/calculadoras/objetivo',
    description:
      'Planes de ahorro estructurado con hitos intermedios del 25%, 50% y 75% y evaluación de viabilidad.',
    formula: 'Ritmo = Capital Faltante / Plazo Meses',
    sampleMetric: 'US$ 450/mes',
    sampleLabel: 'Aporte mensual desglosado en hitos',
    impact: 'Metas grandes desglosadas en pasos ejecutables',
  },
  {
    id: 'inflation',
    code: '06 // DEFENSE',
    title: 'Inflación y Poder Adquisitivo',
    tag: 'Poder Adquisitivo',
    href: '/calculadoras/inflacion',
    description:
      'Visualizá la erosión del dinero en efectivo en el tiempo y cómo proteger tu patrimonio en monedas locales.',
    formula: 'Valor Real = Valor Nominal / (1 + i)^t',
    sampleMetric: '-68.2%',
    sampleLabel: 'Pérdida de poder de compra en 5 años sin invertir',
    impact: 'El costo invisible pero implacable de no planificar',
  },
];

export function ToolsSection() {
  const [selectedTool, setSelectedTool] = useState<ToolItem>(TOOLS[0]);

  return (
    <section id="herramientas" className="py-20 sm:py-28 bg-white border-b border-line-subtle relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-line-subtle">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {"// 02 HERRAMIENTAS FINANCIERAS SIN REGISTRO"}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-dark">
              Modelos de cálculo claros.
            </h2>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              Herramientas matemáticas directas, privadas y sin sesgos comerciales para cada momento de tu trayectoria financiera.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2 font-mono text-xs text-text-muted">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>9 CALCULADORAS ACTIVAS</span>
            </div>
            <Link
              href="/calculadoras"
              className="font-mono text-xs font-bold uppercase tracking-wider text-electric-blue hover:underline inline-flex items-center gap-1"
            >
              <span>Ver directorio completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Editorial Split Showcase (NO CARDS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8">
          {/* Left Column: Interactive List of Tools */}
          <div className="lg:col-span-6 divide-y divide-line-subtle">
            {TOOLS.map((tool) => {
              const isSelected = selectedTool.id === tool.id;

              return (
                <button
                  key={tool.id}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTool(tool)}
                  className={`w-full text-left py-5 px-3 transition-all duration-200 cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-surface-subtle border-l-3 border-electric-blue pl-4'
                      : 'hover:bg-surface-subtle/50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isSelected ? 'text-electric-blue' : 'text-text-muted'
                        }`}
                      >
                        {tool.code}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-line-subtle/50 text-text-secondary rounded-xs">
                        {tool.tag}
                      </span>
                    </div>
                    <h3
                      className={`text-lg sm:text-xl font-bold tracking-tight transition-colors ${
                        isSelected ? 'text-electric-blue' : 'text-dark group-hover:text-electric-blue'
                      }`}
                    >
                      {tool.title}
                    </h3>
                  </div>

                  <ArrowUpRight
                    className={`w-5 h-5 transition-transform ${
                      isSelected
                        ? 'text-electric-blue translate-x-0.5 -translate-y-0.5'
                        : 'text-text-muted group-hover:text-dark'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: Live Editorial Preview Plane */}
          <div className="lg:col-span-6 bg-dark text-white p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            {/* Background subtle telemetry lines */}
            <div className="absolute inset-0 bg-tech-grid-dark opacity-30 pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between border-b border-line-dark pb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">
                  {selectedTool.code}
                </span>
                <span className="font-mono text-xs text-hot-orange uppercase tracking-wider font-semibold">
                  DISPONIBLE AHORA
                </span>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                  {selectedTool.title}
                </h3>
                <p className="text-sm text-text-inverse-muted leading-relaxed">
                  {selectedTool.description}
                </p>
              </div>

              {/* Mathematical Equation Plane */}
              <div className="p-4 bg-dark-alt border-l-2 border-electric-blue space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-inverse-muted block">
                  Ecuación del Modelo
                </span>
                <code className="font-mono text-xs sm:text-sm font-bold text-electric-blue block">
                  {selectedTool.formula}
                </code>
              </div>

              <p className="text-sm text-text-inverse-muted">Ingresá tus propios supuestos en la calculadora para obtener una simulación. No son rendimientos garantizados.</p>
            </div>

            {/* Bottom Insight & Action Strip */}
            <div className="relative z-10 pt-8 mt-8 border-t border-line-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs font-mono text-text-inverse-muted">
                {selectedTool.impact}
              </span>
              <Link
                href={selectedTool.href}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-electric-blue text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xs hover:bg-electric-blue-hover transition-colors shadow-xs"
              >
                <span>Abrir Calculadora</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
