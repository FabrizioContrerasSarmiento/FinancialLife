"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  PiggyBank,
  Target,
  Flame,
  Plane,
  Car,
  ShieldAlert,
  Clock,
  ArrowRight,
  Sparkles,
  Search,
  Wallet,
  Home,
} from "lucide-react";
import { SavePlanPrompt } from "@/components/calculators";

interface CalculatorInfo {
  href?: string;
  id: string;
  slug: string;
  title: string;
  tag: string;
  category: "crecimiento" | "metas" | "seguridad" | "divisas";
  categoryLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight: string;
  badge?: string;
}

const CALCULATORS: CalculatorInfo[] = [
 {id:"casa",slug:"casa",href:"/planificador?tipo=HOME",title:"Casa y vivienda",tag:"VIVIENDA",category:"metas",categoryLabel:"Metas",description:"Planificá el capital y los aportes para una vivienda, con inflación y rendimiento asumidos.",icon:Home,highlight:"Plantilla de vivienda del planificador original"},
 {id:"conversor",slug:"conversor",title:"Conversor de monedas",tag:"DIVISAS",category:"divisas",categoryLabel:"Divisas",description:"Conversión con cotizaciones automáticas de referencia. Fuente pública, fecha y estado de disponibilidad.",icon:Wallet,highlight:"Conversión explícita y redondeo por moneda"},
 {id:"prestamos",slug:"prestamos",title:"Préstamos y cuotas",tag:"FINANCIACIÓN",category:"metas",categoryLabel:"Metas",description:"Cuota fija, costo total y tabla de amortización mensual sin comisiones ni impuestos.",icon:Wallet,highlight:"Sistema francés con el motor original"},
  {
    id: "interes-compuesto",
    slug: "interes-compuesto",
    title: "Interés Compuesto",
    tag: "CRECIMIENTO // INVERSIÓN",
    category: "crecimiento",
    categoryLabel: "Crecimiento",
    description:
      "Proyectá cómo se multiplica tu capital a lo largo del tiempo con aportes regulares y reinversión de rendimientos.",
    icon: TrendingUp,
    highlight: "Curva exponencial y aportes vs intereses",
    badge: "Popular",
  },
  {
    id: "ahorro",
    slug: "ahorro",
    title: "Ahorro Mensual",
    tag: "ACUMULACIÓN // PLANIFICACIÓN",
    category: "metas",
    categoryLabel: "Metas",
    description:
      "Calculá cuánto necesitás ahorrar por mes para alcanzar una suma o en cuánto tiempo llegarás según tu capacidad de ahorro.",
    icon: PiggyBank,
    highlight: "Cálculo bidireccional por meta o por aporte",
  },
  {
    id: "objetivo",
    slug: "objetivo",
    title: "Objetivo Financiero",
    tag: "METAS // HITOS",
    category: "metas",
    categoryLabel: "Metas",
    description:
      "Planificá cualquier proyecto personal con fecha límite, hitos intermedios del 25%, 50%, 75% y evaluación de viabilidad.",
    icon: Target,
    highlight: "Hitos temporales y ritmo semanal/mensual",
  },
  {
    id: "inflacion",
    slug: "inflacion",
    title: "Inflación y Poder Adquisitivo",
    tag: "ECONOMÍA // DEVALUACIÓN",
    category: "crecimiento",
    categoryLabel: "Crecimiento",
    description:
      "Medí el impacto de la inflación en tus ahorros a través de los años y descubrí cuánto rinde proteger tu dinero.",
    icon: Flame,
    highlight: "Valor nominal vs poder adquisitivo real",
  },
  {
    id: "viaje",
    slug: "viaje",
    title: "Planificador de Viaje",
    tag: "PRESUPUESTO // AVENTURA",
    category: "metas",
    categoryLabel: "Metas",
    description:
      "Desglosá vuelos, estadía, viáticos diarios y fondo de imprevistos para saber cuánto reservar por día y por mes.",
    icon: Plane,
    highlight: "Desglose por rubros y cuenta regresiva",
  },
  {
    id: "auto",
    slug: "auto",
    title: "Compra de Auto",
    tag: "VEHÍCULO // ADQUISICIÓN",
    category: "metas",
    categoryLabel: "Metas",
    description:
      "Calculá el costo total real de compra (incluyendo transferencia y patentamiento) y estimá el mantenimiento mensual post-compra.",
    icon: Car,
    highlight: "Costo de compra + mantenimiento mensual real",
  },
  {
    id: "fondo-emergencia",
    slug: "fondo-emergencia",
    title: "Fondo de Emergencia",
    tag: "SEGURIDAD // TRANQUILIDAD",
    category: "seguridad",
    categoryLabel: "Seguridad",
    description:
      "Determiná cuántos meses de gastos básicos tenés cubiertos y qué colchón de tranquilidad necesitás para imprevistos.",
    icon: ShieldAlert,
    highlight: "Runway en meses: 3, 6 o 12 meses recomendados",
    badge: "Fundamental",
  },
  {
    id: "jubilacion",
    slug: "jubilacion",
    title: "Jubilación y Retiro",
    tag: "FUTURO // LIBERTAD FINANCIERA",
    category: "seguridad",
    categoryLabel: "Seguridad",
    description:
      "Proyectá tu patrimonio para el retiro bajo la regla del 4% y descubrí si tu ritmo actual te permitirá jubilarte tranquilo.",
    icon: Clock,
    highlight: "Regla del 4% y horizonte de independencia",
  },

];

export default function CalculadorasDirectoryPage({ planners = false }: { planners?: boolean }) {
  const plannerSlugs = ["auto","casa","viaje","jubilacion","fondo-emergencia","objetivo"];
  const catalog=CALCULATORS.filter(c=>plannerSlugs.includes(c.slug) === planners);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filtered = catalog.filter((calc) => {
    const matchesCategory =
      selectedCategory === "all" || calc.category === selectedCategory;
    const matchesSearch =
      calc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      calc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      calc.tag.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Top Banner / Hero */}
      <section className="border-b border-line-subtle bg-surface-subtle/50 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-electric-blue bg-electric-blue/10 px-2.5 py-1 rounded-xs">
              <Sparkles className="w-3.5 h-3.5" />
              FINLIFE // GUEST EXPERIENCE
            </span>
            <span className="font-mono text-xs text-text-muted">
              100% Gratuito y sin registro
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-dark max-w-4xl">
            {planners ? "Planificadores Financieros" : "Calculadoras Financieras"}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-text-muted max-w-2xl leading-relaxed">
            Simulá escenarios, proyectá tus metas y tomá decisiones con números
            claros. Sin registrarte, sin ingresar emails ni conectar bancos: los cálculos se procesan en tu navegador. El conversor consulta únicamente el par de monedas a un proveedor público.
          </p>

          <Link href={planners ? "/calculadoras" : "/planificadores"} className="mt-5 inline-block text-electric-blue underline">{planners ? "Ver calculadoras generales" : "Auto, casa, viaje y retiro: ver planificadores"} →</Link>
          {/* Featured Tools Callouts */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xs border border-electric-blue/30 bg-electric-blue/5 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-electric-blue flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5" />
                  Presupuesto Personal Base Cero
                </span>
                <p className="text-xs text-text-muted">
                  Flujos de fondos, ingresos vs gastos fijos y variables, 50/30/20 y simulador What-If sin registro.
                </p>
              </div>
              <Link
                href="/presupuesto"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-electric-blue text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xs hover:bg-dark transition-colors self-start"
              >
                <span>Abrir Presupuesto</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 rounded-xs border border-line-strong bg-surface-subtle flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-purple-600" />
                  Planificador de Objetivos Financieros
                </span>
                <p className="text-xs text-text-muted">
                  Creá planes completos con inflación, horizonte temporal, análisis de déficit y exploración What-If.
                </p>
              </div>
              <Link
                href={planners ? "/planificador" : "/planificadores"}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-dark text-white font-mono text-xs font-bold uppercase tracking-wider rounded-xs hover:bg-electric-blue transition-colors self-start"
              >
                <span>Abrir Planificador</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Filters and Search Bar */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-6 border-t border-line-subtle">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`font-mono text-xs uppercase px-3.5 py-1.5 rounded-xs transition-colors ${
                  selectedCategory === "all"
                    ? "bg-dark text-white font-bold"
                    : "bg-white border border-line-subtle text-text-muted hover:border-dark hover:text-dark"
                }`}
              >
                Todas ({catalog.length})
              </button>
              {!planners && <button
                type="button"
                onClick={() => setSelectedCategory("crecimiento")}
                className={`font-mono text-xs uppercase px-3.5 py-1.5 rounded-xs transition-colors ${
                  selectedCategory === "crecimiento"
                    ? "bg-electric-blue text-white font-bold"
                    : "bg-white border border-line-subtle text-text-muted hover:border-electric-blue hover:text-electric-blue"
                }`}
              >
                Crecimiento ({catalog.filter(c=>c.category==="crecimiento").length})
              </button>}
              <button
                type="button"
                onClick={() => setSelectedCategory("metas")}
                className={`font-mono text-xs uppercase px-3.5 py-1.5 rounded-xs transition-colors ${
                  selectedCategory === "metas"
                    ? "bg-electric-blue text-white font-bold"
                    : "bg-white border border-line-subtle text-text-muted hover:border-electric-blue hover:text-electric-blue"
                }`}
              >
                {planners ? "Metas y proyectos" : "Cálculos generales"} ({catalog.filter(c=>c.category==="metas").length})
              </button>
              {planners && <button
                type="button"
                onClick={() => setSelectedCategory("seguridad")}
                className={`font-mono text-xs uppercase px-3.5 py-1.5 rounded-xs transition-colors ${
                  selectedCategory === "seguridad"
                    ? "bg-electric-blue text-white font-bold"
                    : "bg-white border border-line-subtle text-text-muted hover:border-electric-blue hover:text-electric-blue"
                }`}
              >
                Seguridad y futuro ({catalog.filter(c=>c.category==="seguridad").length})
              </button>}
              {!planners && <button type="button" className="font-mono text-xs border border-line-subtle px-3.5 py-1.5 rounded-xs" onClick={()=>setSelectedCategory("divisas")}>Divisas ({catalog.filter(c=>c.category==="divisas").length})</button>}

            </div>

            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={planners ? "Buscar planificador..." : "Buscar calculadora..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-line-subtle rounded-xs text-xs font-mono text-dark placeholder:text-text-muted focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Directory Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href ?? `/calculadoras/${item.slug}`}
                className="group relative border border-line-subtle bg-white hover:border-electric-blue transition-all duration-200 p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar inside Item */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xs bg-surface-subtle flex items-center justify-center text-dark group-hover:bg-electric-blue group-hover:text-white transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-text-muted">
                        {item.tag}
                      </span>
                    </div>

                    {item.badge && (
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-electric-blue/10 text-electric-blue px-2 py-0.5 rounded-xs">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h2 className="font-heading text-xl font-bold text-dark group-hover:text-electric-blue transition-colors flex items-center gap-2">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-text-muted leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Footer preview */}
                <div className="mt-6 pt-4 border-t border-line-subtle flex items-center justify-between">
                  <span className="font-mono text-xs text-dark font-medium">
                    {item.highlight}
                  </span>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-electric-blue inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>{planners ? "Planificar" : "Calcular"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 border border-dashed border-line-subtle">
            <p className="font-mono text-sm text-text-muted">
              No se encontraron herramientas con el criterio de búsqueda &ldquo;
              {searchQuery}&rdquo;.
            </p>
          </div>
        )}

        <SavePlanPrompt toolName="plan financiero" />
      </section>
    </div>
  );
}
