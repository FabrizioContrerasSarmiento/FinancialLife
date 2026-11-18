"use client";

import { useState } from "react";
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
  ArrowUpRight,
  ArrowLeftRight,
  Calculator,
  HandCoins,
  ShieldCheck,
  Search,
  Wallet,
  Home,
  type LucideIcon,
} from "lucide-react";
import { SavePlanPrompt } from "@/components/calculators";
import { FinanceHeader } from "@/components/ui/finance-header";

interface CalculatorInfo {
  href?: string;
  id: string;
  slug: string;
  title: string;
  tag: string;
  category: "crecimiento" | "metas" | "seguridad" | "divisas";
  description: string;
  icon: LucideIcon;
  highlight: string;
  badge?: string;
}

const CALCULATORS: CalculatorInfo[] = [
  {
    id: "casa",
    slug: "casa",
    href: "/planificador?tipo=HOME",
    title: "Casa y vivienda",
    tag: "VIVIENDA",
    category: "metas",
    description: "Planificá el capital y los aportes para una vivienda, con inflación y rendimiento asumidos.",
    icon: Home,
    highlight: "Plantilla de vivienda del planificador original",
  },
  {
    id: "conversor",
    slug: "conversor",
    title: "Conversor de monedas",
    tag: "DIVISAS",
    category: "divisas",
    description: "Conversión con cotizaciones automáticas de referencia. Fuente pública, fecha y estado de disponibilidad.",
    icon: ArrowLeftRight,
    highlight: "Conversión explícita y redondeo por moneda",
  },
  {
    id: "prestamos",
    slug: "prestamos",
    title: "Préstamos y cuotas",
    tag: "FINANCIACIÓN",
    category: "metas",
    description: "Cuota fija, costo total y tabla de amortización mensual sin comisiones ni impuestos.",
    icon: HandCoins,
    highlight: "Sistema francés con el motor original",
  },
  {
    id: "interes-compuesto",
    slug: "interes-compuesto",
    title: "Interés Compuesto",
    tag: "CRECIMIENTO // INVERSIÓN",
    category: "crecimiento",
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
    description:
      "Proyectá tu patrimonio para el retiro bajo la regla del 4% y descubrí si tu ritmo actual te permitirá jubilarte tranquilo.",
    icon: Clock,
    highlight: "Regla del 4% y horizonte de independencia",
  },
];

const plannerSlugs = ["auto", "casa", "viaje", "jubilacion", "fondo-emergencia", "objetivo"];

type Filter = "all" | CalculatorInfo["category"];

export default function CalculadorasDirectoryPage({ planners = false }: { planners?: boolean }) {
  const [selectedCategory, setSelectedCategory] = useState<Filter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const catalog = CALCULATORS.filter((item) => plannerSlugs.includes(item.slug) === planners);
  const filters: { id: Filter; label: string }[] = planners
    ? [
        { id: "all", label: "Todas" },
        { id: "metas", label: "Metas y proyectos" },
        { id: "seguridad", label: "Seguridad y futuro" },
      ]
    : [
        { id: "all", label: "Todas" },
        { id: "crecimiento", label: "Crecimiento" },
        { id: "metas", label: "Cálculos generales" },
        { id: "divisas", label: "Divisas" },
      ];
  const query = searchQuery.toLowerCase();
  const filtered = catalog.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesCategory && [item.title, item.description, item.tag].some((value) => value.toLowerCase().includes(query));
  });
  const shortcuts = [
    {
      href: "/presupuesto",
      title: "Presupuesto Personal Base Cero",
      description: "Flujos de fondos, ingresos vs gastos fijos y variables, 50/30/20 y simulador What-If sin registro.",
      action: "Abrir Presupuesto",
      icon: Wallet,
    },
    {
      href: planners ? "/planificador" : "/planificadores",
      title: "Planificador de Objetivos Financieros",
      description: "Creá planes completos con inflación, horizonte temporal, análisis de déficit y exploración What-If.",
      action: "Abrir Planificador",
      icon: Target,
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <FinanceHeader
        eyebrow="Herramientas"
        title={planners ? "Planificadores financieros" : "Calculadoras financieras"}
        description="Simulá escenarios, proyectá tus metas y tomá decisiones con números claros. Sin registrarte, sin ingresar emails ni conectar bancos: los cálculos se procesan en tu navegador. El conversor consulta únicamente el par de monedas a un proveedor público."
        icon={planners ? Target : Calculator}
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary">
          <ShieldCheck size={17} aria-hidden="true" className="text-electric-blue" />
          100% gratuito y sin registro
        </span>
        <Link href={planners ? "/calculadoras" : "/planificadores"} className="group inline-flex items-center gap-1.5 text-sm font-bold text-electric-blue hover:underline">
          {planners ? "Ver calculadoras generales" : "Auto, casa, viaje y retiro: ver planificadores"}
          <ArrowUpRight className="finance-arrow" size={16} aria-hidden="true" />
        </Link>
      </FinanceHeader>

      <section className="mt-6" aria-label={planners ? "Catálogo de planificadores" : "Catálogo de calculadoras"}>
        <div className="finance-panel mb-5 flex flex-col gap-4 bg-surface-subtle p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por categoría">
            {filters.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedCategory(id)}
                aria-pressed={selectedCategory === id}
                className="min-h-9 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-bold text-text-secondary transition-colors hover:bg-soft-blue hover:text-electric-blue aria-pressed:bg-dark aria-pressed:text-white"
              >
                {label} <span className="ml-0.5 font-mono text-xs">({id === "all" ? catalog.length : catalog.filter((item) => item.category === id).length})</span>
              </button>
            ))}
          </div>

          <label className="flex min-w-0 items-center gap-2 rounded-lg border border-line-subtle bg-white px-3 text-text-muted focus-within:border-electric-blue">
            <Search className="shrink-0 text-electric-blue" size={17} aria-hidden="true" />
            <span className="sr-only">{planners ? "Buscar planificador" : "Buscar calculadora"}</span>
            <input
              type="search"
              placeholder={planners ? "Buscar planificador…" : "Buscar calculadora…"}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="min-h-10 w-full min-w-0 py-2 text-sm text-dark placeholder:text-text-muted lg:w-52 !outline-none"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ id, href, slug, title, tag, badge, description, highlight, icon: Icon }) => (
            <Link
              key={id}
              href={href ?? `/calculadoras/${slug}`}
              className="finance-panel finance-choice finance-enter group flex flex-col gap-4 p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="finance-icon"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
                {badge && <span className="rounded-md bg-soft-blue px-2 py-1 text-xs font-bold text-electric-blue">{badge}</span>}
              </div>
              <div className="grow">
                <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">{tag}</p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-dark group-hover:text-electric-blue">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{description}</p>
              </div>
              <div className="flex items-end justify-between gap-3 border-t border-line-subtle pt-3">
                <span className="text-xs leading-relaxed text-text-secondary">{highlight}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-electric-blue">
                  {planners ? "Planificar" : "Calcular"} <ArrowUpRight className="finance-arrow" size={16} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <p role="status" className="rounded-2xl border border-dashed border-line-strong px-4 py-10 text-center text-sm text-text-secondary">
            No se encontraron herramientas con el criterio de búsqueda &ldquo;{searchQuery}&rdquo;.
          </p>
        )}
      </section>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {shortcuts.map(({ href, title, description, action, icon: Icon }) => (
          <article key={href} className="finance-panel flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
            <span className="finance-icon"><Icon size={20} aria-hidden="true" /></span>
            <div className="min-w-0 space-y-1">
              <h2 className="font-extrabold">{title}</h2>
              <p className="text-sm leading-relaxed text-text-secondary">{description}</p>
              <Link href={href} className="group mt-2 inline-flex items-center gap-1 text-sm font-bold text-electric-blue hover:underline">
                {action}
                <ArrowUpRight className="finance-arrow" size={16} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <SavePlanPrompt toolName="plan financiero" />
    </main>
  );
}
