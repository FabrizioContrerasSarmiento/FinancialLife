"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-compat";
import { AlertPreferences, AlertResponse, persistenceService } from "@/lib/persistence";

const CATEGORY_LABELS: Record<AlertResponse["category"], string> = {
  OBJETIVOS: "Objetivos",
  PRESUPUESTO: "Presupuesto",
  APORTES: "Aportes",
  VENCIMIENTOS: "Fechas",
  PLANIFICACION: "Planificación",
  SISTEMA: "Sistema",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AlertasPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [alerts, setAlerts] = useState<AlertResponse[]>([]);
  const [preferences, setPreferences] = useState<AlertPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const [nextAlerts, nextPreferences] = await Promise.all([
      persistenceService.getAlerts(),
      persistenceService.getAlertPreferences(),
    ]);
    setAlerts(nextAlerts);
    setPreferences(nextPreferences);
  };

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) router.replace("/login?next=/alertas");
  }, [isAuthLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthLoading || !isAuthenticated) return;
    void Promise.resolve().then(load).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "No pudimos cargar las alertas.")).finally(() => setIsLoading(false));
  }, [isAuthLoading, isAuthenticated]);

  const perform = async (action:()=>Promise<unknown>)=>{try{setError(null);await action();await load();}catch(e){setError(e instanceof Error?e.message:"No se pudo actualizar.");}};
  const markRead = (id:string) => perform(()=>persistenceService.markAlertRead(id));
  const dismiss = (id:string) => perform(()=>persistenceService.dismissAlert(id));
  const markAllRead = () => perform(()=>persistenceService.markAllAlertsRead());
  const updatePreference = (key:keyof AlertPreferences) => perform(()=>preferences?persistenceService.updateAlertPreferences({...preferences,[key]:!preferences[key]}):Promise.resolve());

  const unread = alerts.filter((alert) => alert.status === "UNREAD");
  const read = alerts.filter((alert) => alert.status === "READ");

  return (
    <div className="min-h-screen bg-white text-dark">

      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-line-subtle pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-electric-blue">Seguimiento</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Alertas</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-muted">Recordatorios basados únicamente en los planes y datos que guardaste.</p>
          </div>
          {unread.length > 0 && <button type="button" onClick={markAllRead} className="w-fit cursor-pointer text-xs font-bold uppercase tracking-[0.12em] text-electric-blue hover:text-deep-blue">Marcar todas como leídas</button>}
        </div>

        {isLoading ? <p className="py-12 text-sm text-text-muted">Cargando alertas…</p> : error ? <div role="alert" className="py-12 text-sm text-hot-orange"><p>{error}</p><button className="mt-4 underline" onClick={()=>perform(load)}>Reintentar</button></div> : (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="space-y-10">
              <AlertList title="Para revisar" alerts={unread} onRead={markRead} onDismiss={dismiss} empty="No tenés alertas pendientes." />
              <AlertList title="Leídas" alerts={read} onRead={markRead} onDismiss={dismiss} empty="Todavía no hay alertas leídas." />
            </div>
            <aside className="border-t border-line-subtle pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">Preferencias</h2>
              <p className="mt-2 text-xs leading-relaxed text-text-muted">Elegí qué recordatorios querés ver dentro de FinLife.</p>
              <div className="mt-5 space-y-4">
                {preferences && ([
                  ["goalReminders", "Recordatorios de objetivos"],
                  ["contributionReminders", "Recordatorios de aportes"],
                  ["budgetAlerts", "Alertas de presupuesto"],
                  ["reviewReminders", "Recordatorios de revisión"],
                ] as [keyof AlertPreferences, string][]).map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-dark">
                    <input type="checkbox" checked={preferences[key]} onChange={() => updatePreference(key)} className="mt-0.5 accent-electric-blue" />
                    {label}
                  </label>
                ))}
              </div>
            </aside>
          </div>
        )}
      </main>

    </div>
  );
}

function AlertList({ title, alerts, onRead, onDismiss, empty }: { title: string; alerts: AlertResponse[]; onRead: (id: string) => Promise<void>; onDismiss: (id: string) => Promise<void>; empty: string }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-sm font-extrabold uppercase tracking-[0.1em] text-dark">{title}</h2>
        {alerts.length > 0 && <span className="font-mono text-[10px] text-text-muted">{alerts.length}</span>}
      </div>
      {alerts.length === 0 ? <p className="py-4 text-sm text-text-muted">{empty}</p> : <div className="divide-y divide-line-subtle border-t border-line-subtle">
        {alerts.map((alert) => <article key={alert.id} className="py-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="max-w-xl">
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">
                <span>{CATEGORY_LABELS[alert.category]}</span><span>·</span><span>{alert.level}</span><span>·</span><span>{formatDate(alert.createdAt)}</span>
              </div>
              <p className="text-sm leading-relaxed text-dark">{alert.message}</p>
              {alert.actionUrl && <Link href={alert.actionUrl} className="mt-3 inline-block text-xs font-bold text-electric-blue hover:underline">Ver detalle</Link>}
            </div>
            <div className="flex shrink-0 gap-3 text-xs font-bold text-text-secondary">
              {alert.status === "UNREAD" && <button type="button" onClick={() => onRead(alert.id)} className="cursor-pointer hover:text-electric-blue">Leída</button>}
              <button type="button" onClick={() => onDismiss(alert.id)} className="cursor-pointer hover:text-dark">Descartar</button>
            </div>
          </div>
        </article>)}
      </div>}
    </section>
  );
}
