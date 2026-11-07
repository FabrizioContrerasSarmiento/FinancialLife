import React from "react";
import Link from "next/link";


export function Footer() {
  return (
    <footer className="w-full bg-dark text-white border-t border-line-dark pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12">
          {/* Brand & Manifesto Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-hot-orange" />
              <span className="text-lg font-extrabold tracking-tight">
                FINANCIALLIFE UMAI
              </span>
              <span className="font-mono text-xs text-text-inverse-muted">
                {"// LATAM"}
              </span>
            </div>

            <p className="text-sm text-text-inverse-muted max-w-sm leading-relaxed">
              Plataforma de planificación financiera personal de alta velocidad.
              Recursos educativos accesibles y transparentes para entender tu
              dinero y construir tu futuro.
            </p>

            <div className="font-mono text-xs text-electric-blue flex items-center gap-2 pt-2">
              <span className="w-2 h-2 rounded-full bg-electric-blue animate-pulse" />
              <span>PLANIFICACIÓN FINANCIERA PERSONAL</span>
            </div>
          </div>

          {/* Navigation Links Column */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              Herramientas
            </h4>
            <ul className="space-y-2 text-sm text-text-inverse-muted">
              <li><Link href="/inversiones" className="hover:text-white">Inversiones</Link></li><li><Link href="/mercados" className="hover:text-white">Mercados</Link></li><li><Link href="/backtesting" className="hover:text-white">Backtesting</Link></li>
              <li><Link href="/calculadoras" className="hover:text-white">Calculadoras y simuladores</Link></li>
              <li><Link href="/presupuesto" className="hover:text-white">Presupuesto</Link></li>
              <li><Link href="/planificador" className="hover:text-white">Objetivos</Link></li>
              <li><Link href="/proyecciones" className="hover:text-white">Proyecciones y retiro</Link></li>
              <li><Link href="/historial" className="hover:text-white">Historial</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Movimientos</Link></li>
              <li><Link href="/login" className="hover:text-white">Iniciar sesión</Link></li>
              <li><Link href="/login?mode=register" className="hover:text-white">Crear cuenta</Link></li>
              <li><Link href="/#manifiesto" className="hover:text-white">La propuesta</Link></li>
            </ul>
          </div>

          {/* Architecture & Engineering Column */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              Ingeniería y Privacidad
            </h4>
            <ul className="space-y-2 text-sm text-text-inverse-muted">
              <li>Proyecto académico · Programación III · UMAI.</li>
              <li>Contenido financiero educativo. No constituye asesoramiento de inversión.</li>
              <li>Tus movimientos están asociados a tu cuenta personal.</li>
            </ul>
          </div>
        </div>

        <hr className="border-line-dark my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-inverse-muted font-mono">
          <p>
            &copy; 2026 FINANCIALLIFE UMAI. Tu dinero. Tu plan. Tu
            futuro.
          </p>
          <div className="flex items-center gap-6">
            <span>PROYECTO ACADÉMICO</span>
            <span>NEXT.js 16</span>
            <span>FIREBASE</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
