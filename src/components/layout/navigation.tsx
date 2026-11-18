"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Calculator,
  ChartCandlestick,
  ChevronDown,
  History,
  Menu,
  ReceiptText,
  Target,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { friendlyError } from "@/lib/errors";

export function Navigation() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = usePathname();
  const router = useRouter();
  const toggle = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);

  function closeMenu() {
    setOpen(false);
    container.current?.querySelectorAll("details[open]").forEach((element) => {
      element.removeAttribute("open");
    });
  }

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const disclosure = container.current?.querySelector<HTMLDetailsElement>("details[open]");
      if (!open && !disclosure) return;
      closeMenu();
      if (open) toggle.current?.focus();
      else disclosure?.querySelector("summary")?.focus();
    }
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) closeMenu();
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  async function exit() {
    setBusy(true);
    setError("");
    try {
      await logout();
      closeMenu();
      router.replace("/");
    } catch (error) {
      setError(friendlyError(error));
    } finally {
      setBusy(false);
    }
  }

  const sections = [
    {
      label: "Herramientas",
      links: [
        ...(user ? [{ href: "/movimientos", label: "Movimientos", icon: ReceiptText }] : []),
        { href: "/calculadoras", label: "Calculadoras", icon: Calculator },
        { href: "/planificadores", label: "Planificadores", icon: Target },
        { href: "/presupuesto", label: "Presupuesto", icon: Wallet },
        { href: "/proyecciones", label: "Proyecciones", icon: TrendingUp },
      ],
    },
    {
      label: "Inversiones",
      links: [
        { href: "/inversiones", label: "Educación de inversiones", icon: BookOpen },
        { href: "/mercados", label: "Mercados y carteras", icon: ChartCandlestick },
        { href: "/backtesting", label: "Backtesting", icon: History },
        ...(user ? [{ href: "/historial/backtesting", label: "Estrategias guardadas", icon: Bookmark }] : []),
      ],
    },
  ];

  return (
    <div ref={container}>
      <button
        ref={toggle}
        type="button"
        className="grid size-10 cursor-pointer place-items-center rounded-lg text-dark transition-colors hover:bg-surface-subtle lg:hidden"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={open ? closeMenu : () => setOpen(true)}
      >
        {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
      </button>
      <nav id="site-nav" aria-label="Navegación principal" className={`${open ? "flex" : "hidden"} mobile-navigation lg:flex lg:items-center lg:gap-3`}>
        {sections.map(({ label, links }) => (
          <details key={label} name="primary-navigation" className="nav-disclosure group/disclosure relative">
            <summary className="nav-item flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg px-3 transition-colors hover:bg-surface-subtle group-open/disclosure:bg-soft-blue group-open/disclosure:text-electric-blue">
              {label}
              <ChevronDown size={14} className="ml-auto shrink-0 transition-transform group-open/disclosure:rotate-180" aria-hidden="true" />
            </summary>
            <div className="nav-dropdown">
              {links.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                  onClick={closeMenu}
                  className="group flex items-center gap-2.5 rounded-lg p-2 text-sm font-bold text-dark transition-colors hover:bg-surface-subtle hover:text-electric-blue aria-[current=page]:bg-surface-subtle aria-[current=page]:text-electric-blue"
                >
                  <span className="finance-icon !size-8"><Icon size={16} strokeWidth={1.75} aria-hidden="true" /></span>
                  <span className="grow">{label}</span>
                  <ArrowUpRight size={14} className="finance-arrow" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </details>
        ))}

        {loading ? <span className="text-xs" role="status">Cargando…</span> : user ? (
          <>
            <Link aria-current={path === "/dashboard" ? "page" : undefined} className="nav-item" href="/dashboard" onClick={closeMenu}>Dashboard</Link>
            <details name="primary-navigation" className="nav-disclosure group/disclosure relative">
              <summary className="nav-item flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg px-3 transition-colors hover:bg-surface-subtle group-open/disclosure:bg-soft-blue">
                Mi cuenta
                <ChevronDown size={14} className="ml-auto shrink-0 transition-transform group-open/disclosure:rotate-180" aria-hidden="true" />
              </summary>
              <div className="nav-dropdown">
                {[
                  ["/mis-guardados", "Mis guardados"],
                  ["/historial", "Historial"],
                  ["/cuenta", "Perfil y seguridad"],
                  ["/alertas", "Alertas"],
                  ["/asistente", "Asistente"],
                ].map(([href, label]) => (
                  <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={closeMenu} className="rounded-lg px-3 py-2 text-sm font-bold hover:bg-surface-subtle hover:text-electric-blue aria-[current=page]:text-electric-blue">{label}</Link>
                ))}
              </div>
            </details>
            <button className="action" disabled={busy} onClick={exit}>{busy ? "Saliendo…" : "Cerrar sesión"}</button>
          </>
        ) : <Link className="action" href="/login" onClick={closeMenu}>Iniciar sesión</Link>}
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      </nav>
    </div>
  );
}
