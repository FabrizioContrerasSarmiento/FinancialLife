"use client";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
export interface SavePlanPromptProps { toolName?: string; className?: string; }
export function SavePlanPrompt({ className = "" }: SavePlanPromptProps) {
 const { user, loading } = useAuth();
 return <aside className={`rounded-2xl border border-line-subtle bg-surface-subtle p-5 sm:px-8 my-8 ${className}`}><div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
 <div><h2 className="font-bold text-dark">Tus simulaciones se calculan en este dispositivo.</h2><p className="mt-2 text-sm text-text-muted">No se guardan ni se envían a terceros. El historial de simulaciones todavía no está disponible. Tu cuenta permite organizar ingresos y gastos.</p></div>
 {!loading && <Link href={user ? "/dashboard" : "/login?mode=register"} className="shrink-0 action self-start !rounded-md md:self-auto">{user ? "Ver mis movimientos" : "Crear cuenta"}</Link>}
 </div></aside>;
}
