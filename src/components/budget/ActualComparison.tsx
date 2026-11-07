"use client";
import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { useAuth } from "@/components/auth-context";
import { transactionsCollection } from "@/lib/transactions";
import { friendlyError } from "@/lib/errors";
import { formatCurrency } from "@/lib/currency/formatter";
import { normalizeToMonthly } from "@/lib/budget/normalization";
import { getCategoryLabel } from "@/lib/budget/categories";
import type { Budget } from "@/lib/budget/types";
import type { Transaction } from "@/types/transaction";
export function ActualComparison({budget,month}:{budget:Budget;month:string}) {
 const {user}=useAuth(); const [rows,setRows]=useState<Transaction[]|null>(null);const [error,setError]=useState("");
 useEffect(()=>{if(!user)return;return onSnapshot(transactionsCollection(),snap=>{setRows(snap.docs.map(d=>({...d.data(),id:d.id,currency:d.data().currency??"ARS"} as Transaction)));},e=>setError(friendlyError(e)));},[user]);
 if(!user)return <p className="text-sm text-text-muted">Iniciá sesión para comparar con tus movimientos reales.</p>;
 if(error)return <p role="alert">{error}</p>;
 if(!rows)return <p role="status">Cargando movimientos para comparar…</p>;
 const actual=rows.filter(r=>r.type==="expense"&&r.currency===budget.currency&&r.date.startsWith(month));
 const categories=[...new Set([...budget.expenses.map(e=>e.category),...actual.map(t=>t.category)])];
 return <section className="border-t border-line-subtle pt-6"><h2 className="text-lg font-bold">Gasto real y previsto · {month} · {budget.currency}</h2><p className="my-2 text-xs text-text-muted">Se comparan categorías con el mismo código, moneda y mes. Las partidas semanales o anuales se normalizan a un mes; no se convierten monedas.</p>{!actual.length&&<p className="my-4 text-sm">Sin gastos registrados para este período y moneda.</p>}<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b"><th className="p-2 text-left">Categoría</th><th>Previsto</th><th>Real</th><th>Diferencia</th></tr></thead><tbody>{categories.map(c=>{const planned=budget.expenses.filter(e=>e.category===c).reduce((sum,e)=>sum+normalizeToMonthly(e.amount,e.frequency),0);const spent=actual.filter(r=>r.category===c).reduce((sum,r)=>sum+r.amount,0);return <tr key={c} className="border-b"><td className="p-2">{getCategoryLabel(c)}</td>{[planned,spent,planned-spent].map((v,i)=><td className="p-2 whitespace-nowrap text-right font-mono" key={i}>{formatCurrency(v,budget.currency)}</td>)}</tr>;})}</tbody></table></div></section>;
}
