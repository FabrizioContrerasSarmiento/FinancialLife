import { Brand } from "@/components/brand";

export default function Home() {
  return (
    <>
      <a href="#contenido" className="skip-link">Ir al contenido</a>
      <header className="border-b border-indigo-100 bg-white">
        <div className="shell flex min-h-24 flex-wrap items-center justify-between gap-5 py-5">
          <a href="#" aria-label="FinLife UMAI, inicio"><Brand /></a>
          <nav aria-label="Navegación principal" className="flex gap-6 text-xs font-semibold tracking-widest sm:gap-10">
            <a className="nav-link" href="#propuesta">LA PROPUESTA</a>
            <a className="nav-link" href="#proyecto">EL PROYECTO <span className="text-orange-600">↗</span></a>
          </nav>
        </div>
      </header>
      <main id="contenido">
        <section className="blueprint overflow-hidden" aria-labelledby="hero-title">
          <div className="shell hero-layout">
            <div className="relative z-10">
              <p className="phase-tag"><span className="size-2 rounded-full bg-orange-500" /> EDUCACIÓN FINANCIERA <span className="text-indigo-300">/</span> UMAI</p>
              <h1 id="hero-title" className="hero-title">
                Tu dinero.<br /><span className="text-blue-700">Tu plan.</span><br /><span className="orange-underline">Tu futuro.</span>
              </h1>
              <p className="hero-description">Un espacio para entender tus finanzas y empezar a construir tu futuro. Simple, claro y con foco en Latinoamérica.</p>
              <div className="mt-9 flex flex-wrap items-center gap-4 sm:mt-12">
                <a className="primary-link" href="#propuesta">Conocé la propuesta <span aria-hidden="true">↗</span></a>
                <span className="font-mono text-xs text-slate-500">PRIMER PASO. NUEVA PERSPECTIVA.</span>
              </div>
            </div>
            <div className="plan-art" aria-hidden="true">
              <div className="art-heading"><span>FINLIFE / UNA VISIÓN A FUTURO</span><span>01—03</span></div>
              <div className="art-grid">
                <svg viewBox="0 0 440 310" fill="none">
                  <path d="M20 270H420M20 200H420M20 130H420M20 60H420" stroke="#dfe4fc" strokeDasharray="4 7" />
                  <path d="M20 270C90 270 105 231 165 227C225 223 232 158 288 155C342 152 353 72 415 40" stroke="#2938e7" strokeWidth="3" />
                  <path d="M20 270C90 270 105 231 165 227C225 223 232 158 288 155C342 152 353 72 415 40V290H20Z" fill="url(#area)" />
                  <circle cx="288" cy="155" r="7" fill="#ff6b00" stroke="white" strokeWidth="3" />
                  <circle cx="415" cy="40" r="7" fill="#2938e7" stroke="white" strokeWidth="3" />
                  <defs><linearGradient id="area" x1="220" y1="40" x2="220" y2="290" gradientUnits="userSpaceOnUse"><stop stopColor="#2938e7" stopOpacity=".12" /><stop offset="1" stopColor="#2938e7" stopOpacity="0" /></linearGradient></defs>
                </svg>
                <div className="art-note"><span className="text-orange-600">↗</span> Cada decisión cuenta.</div>
              </div>
              <div className="art-footer"><span>ENTENDER</span><span>PLANIFICAR</span><span>CONSTRUIR</span></div>
              <p className="mt-5 font-mono text-[10px] tracking-wide text-slate-500">ILUSTRACIÓN CONCEPTUAL · SIN DATOS FINANCIEROS</p>
            </div>
          </div>
        </section>
        <section id="propuesta" className="shell scroll-mt-8 py-16 sm:py-24" aria-labelledby="proposal-title">
          <div className="mb-10 flex flex-wrap items-start justify-between gap-6">
            <div><p className="eyebrow">MENOS RUIDO. MÁS CLARIDAD.</p><h2 id="proposal-title" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">El futuro empieza por entender.</h2></div>
            <p className="max-w-sm text-base leading-7 text-slate-600">Una propuesta de educación y organización financiera, pensada para decisiones de todos los días.</p>
          </div>
          <div className="grid gap-7 border-t border-indigo-100 pt-8 md:grid-cols-3">
            {[
              { number: "01", title: "Entendé tu dinero", text: "Hacer lugar a las preguntas es el primer paso para comprender tus finanzas." },
              { number: "02", title: "Dale dirección", text: "Pensar en tus prioridades te ayuda a imaginar un plan con sentido para vos." },
              { number: "03", title: "Mirá hacia adelante", text: "Construir una relación más consciente con el dinero empieza de a poco." },
            ].map((item) => (
              <article key={item.number}>
                <span className="font-mono text-sm text-orange-600">/{item.number}</span>
                <h3 className="mb-3 mt-5 text-xl font-bold">{item.title}</h3>
                <p className="max-w-sm leading-7 text-slate-600">{item.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="proyecto" className="border-y border-indigo-100 bg-slate-50" aria-labelledby="project-title">
          <div className="shell flex flex-wrap items-center justify-between gap-6 py-10">
            <div><p className="eyebrow">FINLIFE UMAI / FASE 0</p><h2 id="project-title" className="mt-3 text-2xl font-bold">Una idea en construcción.</h2></div>
            <p className="max-w-lg leading-7 text-slate-600">Proyecto académico de Programación III · UMAI. Esta primera versión presenta nuestra identidad. Las cuentas y herramientas estarán disponibles en próximas etapas.</p>
          </div>
        </section>
      </main>
      <footer className="shell flex flex-wrap items-center justify-between gap-6 py-8">
        <Brand /><p className="font-mono text-xs text-slate-500">EDUCACIÓN FINANCIERA. UNA DECISIÓN A LA VEZ.</p>
      </footer>
    </>
  );
}
