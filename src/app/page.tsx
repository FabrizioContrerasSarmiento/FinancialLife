import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ChartNoAxesCombined,
  Target,
} from "lucide-react";
import { HomeMotion } from "@/components/landing/home-motion";
import "./home.css";

const tools = [
  {
    title: "Calculadoras",
    description: "Simulá ahorro, interés compuesto, inflación y préstamos.",
    href: "/calculadoras",
    icon: Calculator,
  },
  {
    id: "planificacion",
    title: "Planificadores",
    description: "Trazá un plan para un viaje, un auto o tu próxima meta.",
    href: "/planificadores",
    icon: Target,
  },
  {
    id: "educacion",
    title: "Inversiones",
    description: "Aprendé a comparar escenarios de riesgo y rendimiento.",
    href: "/inversiones",
    icon: ChartNoAxesCombined,
  },
];

export default function Home() {
  return (
    <HomeMotion>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-shell home-hero-layout">
          <div className="home-hero-copy">
            <p className="home-eyebrow" data-hero-reveal>Educación financiera</p>
            <h1 id="home-title" className="home-title">
              <span className="sr-only">Tu dinero. Tu plan. Tu futuro.</span>
              <span className="home-title-line" aria-hidden="true"><span data-home-split>Tu dinero.</span></span>
              <span className="home-title-line home-blue" aria-hidden="true"><span data-home-split>Tu plan.</span></span>
              <span className="home-title-line" aria-hidden="true"><span data-home-split>Tu futuro.</span></span>
            </h1>
            <p className="home-intro" data-hero-reveal>
              Simulá, organizá y planificá tus finanzas personales. Podés empezar sin registrarte.
            </p>
            <div className="home-hero-actions" data-hero-reveal>
              <Link href="/calculadoras" className="home-primary">
                Empezá a calcular <ArrowUpRight aria-hidden="true" size={19} />
              </Link>
              <a href="#herramientas" className="home-jump">
                Ver herramientas <ArrowDown aria-hidden="true" size={16} />
              </a>
            </div>
          </div>

          <div className="home-visual home-hero-visual" data-hero-visual>
            <Image
              src="/home/crecimiento.webp"
              alt=""
              fill
              preload
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1260px) 45vw, 568px"
              className="home-hero-image"
              data-home-parallax
            />
          </div>
        </div>
      </section>

      <section id="herramientas" className="home-shell home-tools" aria-labelledby="tools-title" tabIndex={-1}>
        <div className="home-tools-heading" data-home-reveal>
          <p className="home-eyebrow">Herramientas</p>
          <h2 id="tools-title" className="home-section-title">¿Qué querés hacer hoy?</h2>
        </div>

        <div className="home-tools-layout" data-home-reveal>
          <div className="home-visual home-tools-visual">
            <Image
              src="/home/planificacion.webp"
              alt=""
              fill
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1260px) 43vw, 540px"
              className="home-tools-image"
              data-home-parallax
            />
          </div>

          <ul className="home-tool-list">
            {tools.map(({ id, title, description, href, icon: Icon }) => (
              <li key={href} id={id}>
                <Link href={href} className="home-tool">
                  <span className="home-tool-icon"><Icon aria-hidden="true" size={22} strokeWidth={1.7} /></span>
                  <span className="home-tool-text">
                    <span className="home-tool-title">{title}</span>
                    <span className="home-tool-description">{description}</span>
                  </span>
                  <ArrowUpRight className="home-tool-arrow" aria-hidden="true" size={20} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="manifiesto" className="home-shell home-closing" aria-labelledby="plan-title">
        <div id="como-funciona" className="home-closing-inner" data-home-reveal>
          <div className="home-closing-copy">
            <h2 id="plan-title">Dale forma a tu plan.</h2>
            <p>Creá una cuenta para guardar tus simulaciones y seguir tus metas.</p>
          </div>
          <Link href="/login?mode=register" className="home-primary">
            Crear cuenta <ArrowRight aria-hidden="true" size={19} />
          </Link>
        </div>
      </section>
    </HomeMotion>
  );
}
