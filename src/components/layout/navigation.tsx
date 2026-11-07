"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { friendlyError } from "@/lib/errors";

export function Navigation() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = usePathname(); const router = useRouter();
  const toggle = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function close(event: KeyboardEvent) { if (event.key === "Escape") { setOpen(false); container.current?.querySelectorAll("details").forEach(el => el.open = false); toggle.current?.focus(); } }
    function outside(event: PointerEvent) { if (!container.current?.contains(event.target as Node)) { setOpen(false); container.current?.querySelectorAll("details").forEach(el => el.open = false); } }
    document.addEventListener("keydown", close); document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", outside); };
  }, []);
  async function exit() { setBusy(true); setError(""); try { await logout(); setOpen(false); router.replace("/"); } catch(e) { setError(friendlyError(e)); } finally { setBusy(false); } }
  return <div ref={container}>
    <button ref={toggle} className="lg:hidden p-2 text-dark" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}><span aria-hidden="true">{open ? "✕" : "☰"}</span></button>
    <nav id="site-nav" aria-label="Navegación principal" className={`${open ? "flex" : "hidden"} mobile-navigation lg:flex lg:items-center lg:gap-3 lg:gap-6`}>
      <details className="relative"><summary className="nav-item cursor-pointer">Herramientas</summary><div className="nav-dropdown">
        <Link href="/dashboard" onClick={() => { setOpen(false); container.current?.querySelectorAll("details").forEach(el => el.open = false); }}>Movimientos</Link>
        <Link href="/calculadoras" onClick={() => { setOpen(false); container.current?.querySelectorAll("details").forEach(el => el.open = false); }}>Calculadoras</Link><Link href="/planificador" onClick={() => { setOpen(false); container.current?.querySelectorAll("details").forEach(el => el.open = false); }}>Planificar una meta</Link>
        <Link href="/presupuesto" onClick={()=>setOpen(false)}>Presupuesto</Link><Link href="/proyecciones" onClick={()=>setOpen(false)}>Proyecciones y retiro</Link><Link href="/calculadoras/conversor" onClick={()=>setOpen(false)}>Conversor</Link>
      </div></details>
      <details className="relative"><summary className="nav-item cursor-pointer">Inversiones</summary><div className="nav-dropdown">
        {[['/inversiones','Educación de inversiones'],['/mercados','Mercados y carteras'],['/backtesting','Backtesting'],...(user ? [['/historial/backtesting','Estrategias guardadas']] : [])].map(([href,label])=><Link key={href} href={href} onClick={()=>{setOpen(false);container.current?.querySelectorAll('details').forEach(el=>el.open=false);}}>{label}</Link>)}
      </div></details>
      <Link className="nav-item hidden xl:inline-flex" href="/#como-funciona" onClick={() => setOpen(false)}>Cómo funciona</Link>
      {loading ? <span className="text-xs" role="status">Cargando…</span> : user ? <>
        <Link aria-current={path === "/dashboard" ? "page" : undefined} className="nav-item" href="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
        <details className="relative"><summary className="nav-item cursor-pointer">Mi cuenta</summary><div className="nav-dropdown">{[["/historial","Historial"],["/cuenta","Perfil y seguridad"],["/alertas","Alertas"],["/asistente","Asistente"]].map(([href,label])=><Link key={href} href={href} onClick={()=>{setOpen(false);container.current?.querySelectorAll('details').forEach(el=>el.open=false);}}>{label}</Link>)}</div></details>
        <button className="action" disabled={busy} onClick={exit}>{busy ? "Saliendo…" : "Salir"}</button>
      </> : <><Link className="nav-item" href="/login" onClick={() => setOpen(false)}>Login</Link><Link className="action" href="/login?mode=register" onClick={() => setOpen(false)}>Registro</Link></>}
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
    </nav>
  </div>;
}
