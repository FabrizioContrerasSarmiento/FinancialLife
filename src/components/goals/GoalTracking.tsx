"use client";

import { FormEvent, useEffect, useState } from "react";
import { AIAnalyzeButton } from "@/components/assistant";
import { formatCurrency } from "@/lib/currency/formatter";
import type { CurrencyCode } from "@/lib/currency/types";
import { persistenceService, type GoalStatus, type GoalTrackingResponse } from "@/lib/persistence";

interface GoalTrackingProps {
  goalId: string;
  goalName: string;
  currency: string;
  targetAmount: number;
  category: string;
  status: GoalStatus;
  onStatusChange?: (status: GoalStatus) => void;
}

export function GoalTracking(props: GoalTrackingProps) {
  const [tracking, setTracking] = useState<GoalTrackingResponse | null>(null);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    persistenceService.getGoalTracking(props.goalId).then(setTracking).catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : "No pudimos cargar el seguimiento.");
    });
  }, [props.goalId]);

  async function registerContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Ingresá un monto mayor a cero."); return;
    }
    setIsSaving(true); setError(null);
    try {
      const updated = await persistenceService.addGoalContribution(props.goalId, {
        amount: numericAmount,
        currency: props.currency,
        contributionDate: date,
        note: note.trim() || undefined,
      });
      setTracking(updated); setAmount(""); setNote("");
      if (updated.savedAmount >= props.targetAmount) props.onStatusChange?.("COMPLETADO");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No pudimos registrar el aporte.");
    } finally { setIsSaving(false); }
  }

  async function togglePaused() {
    setIsSaving(true); setError(null);
    try {
      const updated = await persistenceService.setGoalPaused(props.goalId, props.status !== "PAUSADO");
      props.onStatusChange?.(updated.status);
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "No pudimos cambiar el estado.");
    } finally { setIsSaving(false); }
  }

  async function removeContribution(contributionId: string) {
    if (!window.confirm("¿Eliminar este aporte registrado?")) return;
    setIsSaving(true); setError(null);
    try {
      await persistenceService.deleteGoalContribution(props.goalId, contributionId);
      const updated = await persistenceService.getGoalTracking(props.goalId);
      const goal = await persistenceService.getGoal(props.goalId);
      setTracking(updated); props.onStatusChange?.(goal.status);
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "No se pudo eliminar.");
    } finally { setIsSaving(false); }
  }

  return <section className="border-y border-line-subtle py-6">
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-electric-blue">Seguimiento persistente</p><h2 className="mt-1 text-xl font-extrabold tracking-tight">{props.goalName}</h2></div>
      <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[10px] font-bold uppercase text-text-muted">{props.category} · {props.status}</span><button type="button" onClick={togglePaused} disabled={isSaving||props.status==="COMPLETADO"||props.status==="ARCHIVADO"} className="text-xs font-bold text-electric-blue underline disabled:text-text-muted disabled:no-underline">{props.status==="PAUSADO"?"Reactivar":"Pausar"}</button></div>
    </div>

    {tracking ? <>
      <div className="grid gap-4 border-b border-line-subtle pb-5 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Monto objetivo" value={formatCurrency(props.targetAmount, props.currency as CurrencyCode)}/>
        <Metric label="Monto ahorrado" value={formatCurrency(tracking.savedAmount, props.currency as CurrencyCode)}/>
        <Metric label="Progreso" value={`${tracking.progressPercentage.toLocaleString("es-AR",{maximumFractionDigits:1})}%`}/>
        <Metric label="Dinero restante" value={formatCurrency(tracking.remainingAmount, props.currency as CurrencyCode)}/>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden bg-line-subtle" role="progressbar" aria-label="Progreso de la meta" aria-valuemin={0} aria-valuemax={100} aria-valuenow={tracking.progressPercentage}><div className="h-full bg-electric-blue transition-all" style={{width:`${Math.min(100,tracking.progressPercentage)}%`}}/></div>
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-text-muted">Capital inicial: <strong className="text-dark">{formatCurrency(tracking.initialAmount,props.currency as CurrencyCode)}</strong> · Aportes registrados: <strong className="text-dark">{formatCurrency(tracking.contributionsAmount,props.currency as CurrencyCode)}</strong> · Aporte previsto: <strong className="text-dark">{formatCurrency(tracking.periodicContribution,props.currency as CurrencyCode)}/mes</strong> · Fecha estimada: <strong className="text-dark">{tracking.estimatedCompletionDate?new Date(`${tracking.estimatedCompletionDate}T12:00:00`).toLocaleDateString("es-AR",{month:"long",year:"numeric"}):"Sin estimación"}</strong></p>
        <AIAnalyzeButton tool="Meta de ahorro" origin="/planificador" privateContext parameters={{category:props.category,currency:props.currency,targetAmount:props.targetAmount,periodicContribution:tracking.periodicContribution,status:props.status}} results={{savedAmount:tracking.savedAmount,remainingAmount:tracking.remainingAmount,progressPercentage:tracking.progressPercentage,estimatedCompletionDate:tracking.estimatedCompletionDate??"Sin estimación"}}/>
      </div>
    </> : <p className="text-sm text-text-muted">Cargando seguimiento…</p>}

    <form onSubmit={registerContribution} className="mt-6 grid gap-3 border-t border-line-subtle pt-5 sm:grid-cols-[1fr_10rem_1.4fr_auto] sm:items-end">
      <label className="block text-xs font-semibold">Monto<input value={amount} onChange={event=>setAmount(event.target.value)} type="number" min="0.01" max="1000000000" step="0.01" required placeholder={`Monto en ${props.currency}`} className="mt-1.5 h-10 w-full border border-line-strong px-3 text-sm"/></label>
      <label className="block text-xs font-semibold">Fecha<input value={date} onChange={event=>setDate(event.target.value)} type="date" min="1900-01-01" max="2099-12-31" required className="mt-1.5 h-10 w-full border border-line-strong px-3 text-sm"/></label>
      <label className="block text-xs font-semibold">Nota <span className="font-normal text-text-muted">(opcional)</span><input value={note} onChange={event=>setNote(event.target.value)} maxLength={500} className="mt-1.5 h-10 w-full border border-line-strong px-3 text-sm"/></label>
      <button type="submit" disabled={isSaving||props.status==="PAUSADO"||props.status==="ARCHIVADO"} className="h-10 bg-dark px-4 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50">{isSaving?"Guardando":"Registrar aporte"}</button>
    </form>
    {error&&<p role="alert" className="mt-3 text-xs text-hot-orange">{error}</p>}
    {tracking&&tracking.contributions.length>0&&<div className="mt-6 border-t border-line-subtle pt-5"><h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-text-muted">Historial de aportes</h3><div className="mt-2 divide-y divide-line-subtle">{tracking.contributions.map(contribution=><div key={contribution.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><p className="font-semibold">{formatCurrency(contribution.amount,contribution.currency as CurrencyCode)}</p>{contribution.note&&<p className="text-xs text-text-muted">{contribution.note}</p>}</div><time className="font-mono text-[10px] text-text-muted">{new Date(`${contribution.contributionDate}T12:00:00`).toLocaleDateString("es-AR")}</time><button type="button" disabled={isSaving} onClick={()=>void removeContribution(contribution.id)} className="text-xs text-red-700 underline">Eliminar</button></div>)}</div></div>}
  </section>;
}

function Metric({label,value}:{label:string;value:string}) {
  return <div><p className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{label}</p><p className="mt-1 text-lg font-extrabold tracking-tight">{value}</p></div>;
}
