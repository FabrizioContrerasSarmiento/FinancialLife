"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { GoalTrackingResponse, persistenceService } from "@/lib/persistence";
import { formatCurrency } from "@/lib/currency/formatter";
import { CurrencyCode } from "@/lib/currency/types";

interface GoalTrackingProps {
  goalId: string;
  goalName: string;
  currency: string;
  targetAmount: number;
}

export function GoalTracking({ goalId, goalName, currency, targetAmount }: GoalTrackingProps) {
  const [tracking, setTracking] = useState<GoalTrackingResponse | null>(null);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    persistenceService.getGoalTracking(goalId).then(setTracking).catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : "No pudimos cargar el seguimiento.");
    });
  }, [goalId]);

  const registerContribution = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Ingresá un monto mayor a cero.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const updated = await persistenceService.addGoalContribution(goalId, {
        amount: numericAmount,
        currency,
        contributionDate: date,
        note: note.trim() || undefined,
      });
      setTracking(updated);
      setAmount("");
      setNote("");
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "No pudimos registrar el aporte.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="border-y border-line-subtle py-6">
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-electric-blue">Seguimiento</p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight">{goalName}</h2>
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-text-muted">Registrado es lo que indicás manualmente. No se completa con aportes planificados.</p>
      </div>

      {tracking ? <>
        <div className="grid gap-4 border-b border-line-subtle pb-5 sm:grid-cols-3">
          <Metric label="Objetivo" value={formatCurrency(targetAmount, currency as CurrencyCode)} />
          <Metric label="Registrado" value={formatCurrency(Number(tracking.registeredAmount), currency as CurrencyCode)} />
          <Metric label="Progreso real" value={`${Number(tracking.progressPercentage).toLocaleString("es-AR", { maximumFractionDigits: 1 })}%`} />
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden bg-line-subtle">
          <div className="h-full bg-electric-blue transition-all" style={{ width: `${Math.min(100, Number(tracking.progressPercentage))}%` }} />
        </div>
        <p className="mt-3 text-xs text-text-muted">Aporte planificado: <strong className="font-semibold text-dark">{formatCurrency(Number(tracking.periodicContribution), currency as CurrencyCode)}/mes</strong>. Es el monto que elegiste intentar separar periódicamente.</p>
      </> : <p className="text-sm text-text-muted">Cargando seguimiento…</p>}

      <form onSubmit={registerContribution} className="mt-6 grid gap-3 border-t border-line-subtle pt-5 sm:grid-cols-[1fr_10rem_1.4fr_auto] sm:items-end">
        <label className="block text-xs font-semibold text-dark">Monto
          <input value={amount} onChange={(event) => setAmount(event.target.value)} type="number" min="0.01" step="0.01" placeholder={`Monto en ${currency}`} className="mt-1.5 h-10 w-full border border-line-strong bg-white px-3 text-sm outline-none focus:border-electric-blue" />
        </label>
        <label className="block text-xs font-semibold text-dark">Fecha
          <input value={date} onChange={(event) => setDate(event.target.value)} type="date" className="mt-1.5 h-10 w-full border border-line-strong bg-white px-3 text-sm outline-none focus:border-electric-blue" />
        </label>
        <label className="block text-xs font-semibold text-dark">Nota <span className="font-normal text-text-muted">(opcional)</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} placeholder="Ej. Ahorro de septiembre" className="mt-1.5 h-10 w-full border border-line-strong bg-white px-3 text-sm outline-none focus:border-electric-blue" />
        </label>
        <button type="submit" disabled={isSaving} className="h-10 cursor-pointer bg-dark px-4 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-electric-blue disabled:cursor-not-allowed disabled:opacity-50">{isSaving ? "Guardando" : "Registrar aporte"}</button>
      </form>
      {error && <p className="mt-3 text-xs text-hot-orange">{error}</p>}

      {tracking && tracking.contributions.length > 0 && <div className="mt-6 border-t border-line-subtle pt-5">
        <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-text-muted">Últimos aportes</h3>
        <div className="mt-2 divide-y divide-line-subtle">
          {tracking.contributions.slice(0, 5).map((contribution) => <div key={contribution.id} className="flex items-center justify-between gap-3 py-3 text-sm">
            <div><p className="font-semibold text-dark">{formatCurrency(Number(contribution.amount), contribution.currency as CurrencyCode)}</p>{contribution.note && <p className="mt-0.5 text-xs text-text-muted">{contribution.note}</p>}</div>
            <button type="button" disabled={isSaving} className="text-xs text-red-700 underline" onClick={async()=>{if(!window.confirm("¿Eliminar este aporte registrado?"))return;setIsSaving(true);try{await persistenceService.deleteGoalContribution(goalId,contribution.id);setTracking(await persistenceService.getGoalTracking(goalId));}catch(e){setError(e instanceof Error?e.message:"No se pudo eliminar.");}finally{setIsSaving(false);}}}>Eliminar</button><time className="font-mono text-[10px] text-text-muted">{new Date(`${contribution.contributionDate}T12:00:00`).toLocaleDateString("es-AR")}</time>
          </div>)}
        </div>
      </div>}
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-text-muted">{label}</p><p className="mt-1 text-lg font-extrabold tracking-tight text-dark">{value}</p></div>;
}
