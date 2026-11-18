"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bitcoin,
  BookOpen,
  ChartCandlestick,
  ChartNoAxesCombined,
  Compass,
  Droplet,
  Globe,
  Hourglass,
  Landmark,
  Layers,
  LockKeyhole,
  Pickaxe,
  PieChart,
  ShieldAlert,
  ShieldCheck,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { FinanceHeader } from "@/components/ui/finance-header";
import { INVESTMENT_CATEGORIES } from "@/lib/investment/education-data";

const categoryIcons: Record<string, LucideIcon> = {
  acciones: ChartCandlestick,
  indices: ChartNoAxesCombined,
  etfs: Layers,
  bonos: Landmark,
  fondos: PieChart,
  commodities: Pickaxe,
  criptomonedas: Bitcoin,
  cedears: Globe,
  "plazo-fijo": LockKeyhole,
  "money-market": Wallet,
};

export interface InvestmentCategoryListProps {
  onSelectCategory: (categoryId: string) => void;
}

export function InvestmentCategoryList({
  onSelectCategory,
}: InvestmentCategoryListProps) {
  return (
    <div className="space-y-10 sm:space-y-12">
      <FinanceHeader
        eyebrow="Guía educativa de instrumentos"
        title="Explorá las inversiones"
        description="Conocé cómo funcionan las principales herramientas de inversión, qué ventajas tienen y qué riesgos deberías considerar."
        icon={BookOpen}
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary">
          <ShieldCheck size={17} className="shrink-0 text-electric-blue" aria-hidden="true" />
          100% neutral · Sin recomendaciones de compra
        </span>
        <Link href="/mercados" className="group inline-flex items-center gap-1.5 text-sm font-bold text-electric-blue hover:underline">
          Ir a Mercados y carteras <ArrowUpRight className="finance-arrow" size={16} aria-hidden="true" />
        </Link>
      </FinanceHeader>

      <section className="space-y-5" aria-labelledby="investment-categories-title">
        <div className="space-y-2">
          <h2 id="investment-categories-title" className="finance-section-title">¿Qué querés conocer?</h2>
          <p className="max-w-3xl text-sm leading-relaxed text-text-secondary">
            Elegí una categoría para explorar su funcionamiento, observar su
            gráfico oficial en tiempo real o su mecánica operativa, y conocer para quién es adecuada.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {INVESTMENT_CATEGORIES.map((category) => {
            const Icon = categoryIcons[category.id] ?? Compass;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="finance-panel finance-choice group flex cursor-pointer flex-col gap-4 p-5 text-left sm:p-6"
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="finance-icon"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
                  <span className="rounded-md bg-surface-subtle px-2 py-1 font-mono text-xs text-text-secondary">
                    {category.example.symbol}
                  </span>
                </span>
                <span className="grow">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-text-muted">{category.tag}</span>
                  <span className="mt-1 block text-xl font-extrabold tracking-tight text-dark group-hover:text-electric-blue">{category.title}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-text-secondary">{category.shortDescription}</span>
                </span>
                <span className="flex items-end justify-between gap-3 border-t border-line-subtle pt-3">
                  <span className="text-xs leading-relaxed text-text-secondary">{category.example.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-electric-blue">
                    Explorar <ArrowUpRight className="finance-arrow" size={16} aria-hidden="true" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Conexión con FinLife: Plazo, Liquidez, Riesgo y Objetivo */}
      <div className="rounded-2xl border border-line-subtle bg-surface-subtle p-5 sm:p-8 space-y-6">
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
            <span className="finance-icon mb-2"><Hourglass size={19} aria-hidden="true" /></span>
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">Plazo</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Cuándo vas a usarlo?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              El tiempo disponible determina tu capacidad para sobrellevar caídas temporales de precio sin verte forzado a vender a pérdida.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-electric-blue pl-3">
            <span className="finance-icon mb-2"><Droplet size={19} aria-hidden="true" /></span>
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">Liquidez</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Con qué rapidez podés salir?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              La inmediatez con la que podés convertir tu instrumento en dinero disponible sin sufrir descuentos extraordinarios o penalizaciones.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-electric-blue pl-3">
            <span className="finance-icon mb-2"><ShieldAlert size={19} aria-hidden="true" /></span>
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">Riesgo</span>
            <h4 className="font-heading text-sm font-bold text-dark">¿Qué podés tolerar?</h4>
            <p className="text-xs text-text-muted leading-relaxed">
              La probabilidad de variación de precio, inflación o solvencia del emisor, y tu tranquilidad personal ante esas oscilaciones.
            </p>
          </div>

          <div className="space-y-1.5 border-l-2 border-hot-orange pl-3">
            <span className="finance-icon mb-2"><Target size={19} aria-hidden="true" /></span>
            <span className="font-mono text-xs font-bold text-electric-blue uppercase">Objetivo</span>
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
      <div className="finance-panel p-5 space-y-2">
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
