import React from "react";

const STEPS = [
  {
    phase: "01",
    code: "STEP_01 // INPUT",
    title: "PLANIFICÁ",
    subtitle: "Definí tus parámetros reales sin intermediarios",
    description:
      "Ingresá tu capital actual, aportes mensuales proyectados y horizonte en años. No requerimos cuentas bancarias ni datos confidenciales.",
    detail: "Configuración en menos de 60 segundos",
  },
  {
    phase: "02",
    code: "STEP_02 // COMPUTE",
    title: "SIMULÁ",
    subtitle: "Modelá trayectorias con tasas e inflación",
    description:
      "Ajustá variables en tiempo real. Contrastá el efecto de la reinversión frente al costo de oportunidad del dinero ocioso en economías inflacionarias.",
    detail: "Simulación matemática en memoria local",
  },
  {
    phase: "03",
    code: "STEP_03 // DECIDE",
    title: "ENTENDÉ",
    subtitle: "Tomá decisiones informadas con números claros",
    description:
      "Descubrí tu punto de equilibrio, tu fecha estimada de libertad financiera y el desglose de intereses acumulados frente al capital propio invertido.",
    detail: "Métricas transparentes sin jerga bancaria",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="como-funciona"
      className="py-20 sm:py-28 bg-surface-subtle border-b border-line-subtle relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-16 space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">
            {"// 03 CÓMO FUNCIONA"}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-dark">
            Tres pasos hacia tu claridad financiera.
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Un flujo lineal, ágil y directo pensado para que tengas respuestas
            en segundos.
          </p>
        </div>

        {/* Linear Stepper Progression (NO CARDS) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative">
          {/* Subtle horizontal connecting line on desktop */}
          <div className="hidden md:block absolute top-6 left-0 right-0 h-px bg-line-strong -z-0" />

          {STEPS.map((step, idx) => (
            <div key={step.phase} className="relative z-10 space-y-4">
              {/* Telemetry Indicator Node */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 flex items-center justify-center font-mono font-extrabold text-sm rounded-xs border ${
                    idx === 2
                      ? "bg-hot-orange text-white border-hot-orange shadow-xs"
                      : "bg-white text-electric-blue border-line-strong"
                  }`}
                >
                  {step.phase}
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                  {step.code}
                </span>
              </div>

              {/* Title & Content */}
              <div className="space-y-2 pt-2">
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-dark">
                  {step.title}
                </h3>
                <p className="text-sm font-semibold text-electric-blue leading-snug">
                  {step.subtitle}
                </p>
                <p className="text-sm text-text-secondary leading-relaxed pt-1">
                  {step.description}
                </p>
              </div>

              {/* Technical Footnote */}
              <div className="pt-2 border-t border-line-subtle/80">
                <span className="font-mono text-[11px] text-text-muted">
                  {"//"} {step.detail}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
