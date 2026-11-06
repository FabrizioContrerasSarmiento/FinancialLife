"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onSnapshot, orderBy, query } from "firebase/firestore";
import { useAuth } from "@/components/auth-context";
import { friendlyError } from "@/lib/errors";
import { removeTransaction, saveTransaction, transactionsCollection, validateTransaction } from "@/lib/transactions";
import type { Transaction, TransactionInput } from "@/types/transaction";

const money = (value: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(value);
function empty(): TransactionInput { const d = new Date(); return { type: "expense", amount: 0, category: "", description: "", date: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}` }; }
export function Dashboard() {
  const { user, loading, error } = useAuth();
  const router = useRouter(); const path = usePathname();
  useEffect(() => { if (!loading && !user && !error) router.replace(`/login?next=${encodeURIComponent(path + window.location.search)}`); }, [user, loading, error, path, router]);
  if (error) return <main className="workspace"><p role="alert" className="notice-error">{error}</p></main>;
  if (loading || !user) return <main className="workspace" role="status">Verificando sesión…</main>;
  // Remount on account changes so one user's cached rows never appear to another.
  return <Transactions key={user.uid} />;
}
function Transactions() {
  const [rows, setRows] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [readError, setReadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<string | undefined>();
  const [form, setForm] = useState<TransactionInput>(empty);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    return onSnapshot(query(transactionsCollection(), orderBy("date", "desc")), snapshot => {
      setRows(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Transaction))); setReadError(""); setLoading(false);
    }, e => { setRows([]); setReadError(friendlyError(e)); setLoading(false); });
  }, [retry]);
  const income = rows.filter(r => r.type === "income").reduce((s, r) => s + Math.round(r.amount * 100), 0) / 100;
  const expense = rows.filter(r => r.type === "expense").reduce((s, r) => s + Math.round(r.amount * 100), 0) / 100;
  function cancel() { setEditing(undefined); setForm(empty()); setError(""); }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return;
    const validation = validateTransaction(form); if (validation) { setError(validation); return; }
    setBusy(true); setError(""); setNotice("");
    try { await saveTransaction(form, editing); setNotice(editing ? "Movimiento actualizado." : "Movimiento creado."); cancel(); }
    catch (e) { setError(friendlyError(e)); } finally { setBusy(false); }
  }
  async function remove(row: Transaction) {
    if (busy || !window.confirm(`¿Eliminar ${row.category} por ${money(row.amount)}?`)) return;
    setBusy(true); setError(""); setNotice("");
    try { await removeTransaction(row.id); if (editing === row.id) cancel(); setNotice("Movimiento eliminado."); }
    catch(e) { setError(friendlyError(e)); } finally { setBusy(false); }
  }
  return <main className="workspace">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-line-subtle">
      <div><p className="font-mono text-xs uppercase tracking-widest text-text-muted">Control Financiero // Mi cuenta</p><h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-dark">Presupuesto Personal</h1><p className="mt-2 text-sm text-text-secondary">Tus ingresos, tus gastos y tu balance. Importes en pesos argentinos (ARS).</p></div>
      <button className="action" disabled={busy} onClick={() => { cancel(); document.getElementById("movimiento")?.scrollIntoView(); document.querySelector<HTMLSelectElement>("#movimiento select")?.focus(); }}>Nuevo movimiento</button>
    </div>
    <section aria-label="Resumen financiero" className="my-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
      {[["Ingresos totales", income], ["Gastos totales", expense], ["Balance", income-expense]].map(([label, value], i) => <article key={label} className="metric-card"><h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-text-muted">{label}</h2><p className="mt-3 break-words font-mono text-xl sm:text-2xl font-extrabold tracking-tight">{loading || readError ? "—" : money(Number(value))}</p><span className={`metric-edge ${i === 1 ? "bg-hot-orange" : "bg-electric-blue"}`} /></article>)}
    </section>
    {notice && <p role="status" className="mb-4 text-electric-blue">{notice}</p>}
    {error && <p role="alert" className="notice-error">{error}</p>}
    <div className="dashboard-grid">
      <section id="movimiento" className="panel scroll-mt-24"><h2 className="mb-5 text-xl font-extrabold">{editing ? "Editar movimiento" : "Nuevo movimiento"}</h2>
        <form className="form-grid" onSubmit={submit}>
          <fieldset disabled={busy} className="form-grid">
            <label>Tipo<select value={form.type} onChange={e => setForm({...form, type: e.target.value as TransactionInput["type"]})}><option value="expense">Gasto</option><option value="income">Ingreso</option></select></label>
            <label>Monto (ARS)<input type="number" inputMode="decimal" min="0.01" max="1000000000" step="0.01" required value={form.amount || ""} onChange={e => setForm({...form, amount: Number(e.target.value)})} /></label>
            <label>Categoría<input required maxLength={60} value={form.category} onChange={e => setForm({...form, category: e.target.value})} placeholder="Ej.: Alimentación" /></label>
            <label>Descripción (opcional)<textarea maxLength={500} rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></label>
            <label>Fecha<input type="date" min="1900-01-01" max="2099-12-31" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} /></label>
            <button className="action">{busy ? "Guardando…" : editing ? "Guardar cambios" : "Crear movimiento"}</button>
            {editing && <button className="action secondary" type="button" onClick={cancel}>Cancelar edición</button>}
          </fieldset>
        </form>
      </section>
      <section className="panel min-w-0" aria-labelledby="transactions-title"><h2 id="transactions-title" className="mb-5 text-xl font-extrabold">Movimientos recientes</h2>
        {loading ? <p role="status">Cargando movimientos…</p> : readError ? <div role="alert"><p className="notice-error">{readError}</p><button className="action secondary" onClick={() => { setLoading(true); setRetry(retry+1); }}>Reintentar</button></div> : rows.length === 0 ? <div className="border border-dashed border-line-strong p-8 text-center"><p className="font-bold">Todavía no hay movimientos.</p><p className="mt-2 text-sm text-text-secondary">Registrá tu primer ingreso o gasto para empezar.</p></div> : <ul className="divide-y divide-line-subtle">{rows.map(row => <li key={row.id} className="py-4">
          <div className="flex flex-wrap justify-between gap-3"><div className="min-w-0"><p className="break-words font-bold">{row.category}</p><p className="font-mono text-xs text-text-muted">{row.date.split("-").reverse().join("/")} · {row.type === "income" ? "Ingreso" : "Gasto"}</p></div><strong className={row.type === "income" ? "text-electric-blue" : "text-orange-700"}>{row.type === "income" ? "+" : "−"}{money(row.amount)}</strong></div>
          <p className="my-2 whitespace-pre-wrap break-words text-sm text-text-secondary">{row.description}</p>
          <div className="flex gap-4 text-xs"><button disabled={busy} className="text-electric-blue underline" onClick={() => { setEditing(row.id); setForm({type: row.type, amount: row.amount, category: row.category, description: row.description, date: row.date}); setError(""); document.getElementById("movimiento")?.scrollIntoView(); document.querySelector<HTMLSelectElement>("#movimiento select")?.focus(); }}>Editar<span className="sr-only"> {row.category}</span></button><button disabled={busy} className="text-red-700 underline" onClick={() => remove(row)}>Eliminar<span className="sr-only"> {row.category}</span></button></div>
        </li>)}</ul>}
      </section>
    </div>
  </main>;
}
