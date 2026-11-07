import React from "react";

export function ConceptSection() {
  return (
    <section
      id="manifiesto"
      className="py-20 sm:py-28 bg-surface-subtle border-b border-line-subtle relative overflow-hidden"
    >
      {/* Decorative vertical trajectory beam */}
      <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-electric-blue/20 via-transparent to-hot-orange/20 hidden lg:block" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Manifesto Headline */}
          <div className="lg:col-span-5 space-y-6">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue block">
              {"// 01 MANIFIESTO"}
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-dark leading-tight">
              Empezá sin registrarte.
            </h2>

            <p className="text-base sm:text-lg text-text-secondary leading-relaxed font-normal">
              Creemos que el acceso a la claridad financiera debe ser inmediato.
              Sin pedirte un correo, sin tarjetas de crédito y sin barreras
              artificiales.
            </p>

            <div className="pt-4 border-l-2 border-hot-orange pl-4">
              <p className="text-xs sm:text-sm font-mono text-text-muted uppercase tracking-wider">
                Premisa FINLIFE
              </p>
              <p className="text-sm font-semibold text-dark mt-1">
                La autonomía financiera empieza por la privacidad de tus
                cálculos.
              </p>
            </div>
          </div>

          {/* Right Column: Editorial Three-Point Linear Architecture (NO CARDS) */}
          <div className="lg:col-span-7 flex flex-col justify-between divide-y divide-line-subtle">
            {/* Point 01 */}
            <div className="py-6 first:pt-0 group">
              <div className="flex items-start gap-4 sm:gap-6">
                <span className="font-mono text-xs font-bold text-electric-blue uppercase tracking-widest pt-1">
                  [ 01 ]
                </span>
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-lg sm:text-xl font-bold text-dark tracking-tight">
                    Cero fricción de entrada
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Accedé a cualquier simulador con un solo clic. Ajustá tasas,
                    horizontes y aportes en tiempo real sin tener que crear un
                    usuario ni confirmar emails.
                  </p>
                </div>
              </div>
            </div>

            {/* Point 02 */}
            <div className="py-6 group">
              <div className="flex items-start gap-4 sm:gap-6">
                <span className="font-mono text-xs font-bold text-electric-blue uppercase tracking-widest pt-1">
                  [ 02 ]
                </span>
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-lg sm:text-xl font-bold text-dark tracking-tight">
                    Realidad financiera latinoamericana
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Las tasas, la inflación y la moneda elegida cambian cómo
                    interpretamos una proyección. FinancialLife permite explorar
                    esos supuestos de forma explícita, sin tomar una tasa
                    hipotética como un dato de mercado.
                  </p>
                </div>
              </div>
            </div>

            {/* Point 03 */}
            <div className="py-6 last:pb-0 group">
              <div className="flex items-start gap-4 sm:gap-6">
                <span className="font-mono text-xs font-bold text-hot-orange uppercase tracking-widest pt-1">
                  [ 03 ]
                </span>
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-lg sm:text-xl font-bold text-dark tracking-tight">
                    Simulación matemática transparente
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Sin algoritmos opacos ni promesas mágicas de
                    enriquecimiento. Modelos basados en interés compuesto,
                    rendimiento real ajustado y amortización pura.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
