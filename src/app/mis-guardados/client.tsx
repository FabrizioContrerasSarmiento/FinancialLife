"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, ExternalLink, Loader2, Pencil, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { friendlyError } from "@/lib/errors";
import {
  deleteSavedItem,
  listSavedItems,
  persistenceService,
  renameSavedItem,
  storePendingSave,
  type HistoryItemType,
  type SavedItem,
  type UnifiedHistoryItem,
} from "@/lib/persistence";

type Category = "ALL" | "CALCULATORS" | "PLANNERS" | "BUDGETS" | "PROJECTIONS" | "INVESTMENTS" | "BACKTESTS";
type Row = {
  key: string;
  id: string;
  source: "existing" | "saved";
  category: Exclude<Category, "ALL">;
  name: string;
  toolLabel: string;
  currency: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
  existing?: UnifiedHistoryItem;
  saved?: SavedItem;
};

const FILTERS: Array<{id:Category;label:string}> = [
  {id:"ALL",label:"Todos"},
  {id:"CALCULATORS",label:"Calculadoras"},
  {id:"PLANNERS",label:"Planificadores y metas"},
  {id:"BUDGETS",label:"Presupuestos"},
  {id:"PROJECTIONS",label:"Proyecciones"},
  {id:"INVESTMENTS",label:"Inversiones y carteras"},
  {id:"BACKTESTS",label:"Backtesting"},
];

function existingCategory(type: HistoryItemType): Row["category"] {
  if (type === "GOAL") return "PLANNERS";
  if (type === "BUDGET") return "BUDGETS";
  if (type === "PROJECTION") return "PROJECTIONS";
  return "BACKTESTS";
}

function categoryLabel(category: Row["category"]) {
  return FILTERS.find((item) => item.id === category)?.label ?? category;
}

function formatDate(value: string) {
  if (!value) return "Pendiente";
  try { return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }
  catch { return "Fecha no disponible"; }
}

export default function MisGuardadosPage() {
  const router = useRouter();
  const [rows,setRows]=useState<Row[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState<Category>("ALL");
  const [busy,setBusy]=useState("");
  const [renaming,setRenaming]=useState<Row|null>(null);
  const [renameValue,setRenameValue]=useState("");

  const load = useCallback(async()=>{
    setLoading(true);setError("");
    try {
      const [history,saved]=await Promise.all([persistenceService.getHistory(),listSavedItems()]);
      const existingRows:Row[]=persistenceService.toUnifiedItems(history).map(item=>({
        key:`existing-${item.type}-${item.id}`,id:item.id,source:"existing",category:existingCategory(item.type),
        name:item.name,toolLabel:item.type==="GOAL"?"Objetivo":item.type==="BUDGET"?"Presupuesto personal":item.type==="PROJECTION"?"Proyección financiera":"Backtesting",
        currency:item.currency,summary:item.summary,createdAt:item.createdAt,updatedAt:item.updatedAt,existing:item,
      }));
      const savedRows:Row[]=saved.map(item=>({
        key:`saved-${item.id}`,id:item.id,source:"saved",category:item.category==="CALCULATOR"?"CALCULATORS":item.category==="PLANNER"?"PLANNERS":"INVESTMENTS",
        name:item.name,toolLabel:item.toolLabel,currency:item.currency,summary:item.resultSummary,createdAt:item.createdAt,updatedAt:item.updatedAt,saved:item,
      }));
      setRows([...existingRows,...savedRows].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)));
    } catch(e) { setError(e instanceof Error?e.message:friendlyError(e)); }
    finally { setLoading(false); }
  },[]);

  useEffect(()=>{void Promise.resolve().then(load);},[load]);

  const visible=useMemo(()=>{
    const term=query.trim().toLocaleLowerCase("es");
    return rows.filter(row=>(filter==="ALL"||row.category===filter)&&(!term||`${row.name} ${row.toolLabel} ${row.summary} ${row.currency}`.toLocaleLowerCase("es").includes(term)));
  },[rows,filter,query]);

  function open(row:Row) {
    if(row.saved){
      storePendingSave({
        version:1,
        key:row.saved.toolId,
        path:row.saved.route,
        intent:"restore",
        data:{
          parameters:row.saved.parameters,
          result:row.saved.result,
          resultSummary:row.saved.resultSummary,
          currency:row.saved.currency,
        },
      });
      router.push(row.saved.route);
    } else if(row.existing) router.push(row.existing.openUrl);
  }

  async function rename(event:React.FormEvent) {
    event.preventDefault();if(!renaming||!renameValue.trim())return;
    setBusy(renaming.key);
    try {
      if(renaming.saved) await renameSavedItem(renaming.id,renameValue);
      else if(renaming.existing) await persistenceService.renameHistoryItem(renaming.existing.type,renaming.id,renameValue);
      setRenaming(null);await load();
    } catch(e){setError(e instanceof Error?e.message:friendlyError(e));}
    finally{setBusy("");}
  }

  async function remove(row:Row) {
    if(!window.confirm(`¿Eliminar "${row.name}"? Esta acción no se puede deshacer.`))return;
    setBusy(row.key);setError("");
    try {
      if(row.saved) await deleteSavedItem(row.id);
      else if(row.existing) {
        if(row.existing.type==="GOAL") await persistenceService.deleteGoal(row.id);
        else if(row.existing.type==="BUDGET") await persistenceService.deleteBudget(row.id);
        else if(row.existing.type==="PROJECTION") await persistenceService.deleteProjection(row.id);
        else await persistenceService.deleteBacktest(row.id);
      }
      await load();
    } catch(e){setError(e instanceof Error?e.message:friendlyError(e));}
    finally{setBusy("");}
  }

  return <main className="min-h-screen bg-surface-subtle/30 py-8 sm:py-12">
    <div className="mx-auto max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">{"GESTIÓN PERSONAL // BIBLIOTECA"}</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-dark sm:text-4xl">Mis guardados</h1>
        <p className="mt-2 max-w-3xl text-sm text-text-muted">Recuperá parámetros y resultados históricos de tus calculadoras, metas, presupuestos, proyecciones, carteras y backtests.</p>
      </header>

      <section className="space-y-4" aria-label="Buscar y filtrar guardados">
        <label className="relative block max-w-xl"><Search className="absolute left-3 top-2.5 h-4 w-4 text-text-muted"/><span className="sr-only">Buscar guardados</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por nombre, herramienta o moneda" className="w-full border border-line-strong bg-white py-2 pl-10 pr-3 text-sm"/></label>
        <div className="flex gap-2 overflow-x-auto pb-1">{FILTERS.map(item=><button key={item.id} type="button" onClick={()=>setFilter(item.id)} className={`shrink-0 px-3 py-2 font-mono text-[11px] font-bold uppercase ${filter===item.id?"bg-dark text-white":"border border-line-subtle bg-white text-text-muted"}`}>{item.label}</button>)}</div>
      </section>

      {error&&<p role="alert" className="notice-error">{error}</p>}
      {loading?<div className="flex items-center gap-2 py-16 text-sm text-text-muted" role="status"><Loader2 className="h-5 w-5 animate-spin"/>Cargando guardados…</div>:
      visible.length===0?<section className="border border-dashed border-line-strong bg-white p-10 text-center"><Bookmark className="mx-auto h-8 w-8 text-text-muted"/><h2 className="mt-3 font-bold">No hay guardados para mostrar.</h2><p className="mt-1 text-sm text-text-muted">Usá cualquier herramienta y elegí Guardar resultado.</p></section>:
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-live="polite">{visible.map(row=><article key={row.key} className="flex flex-col justify-between gap-5 border border-line-subtle bg-white p-5">
        <div><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-[10px] font-bold uppercase tracking-wider text-electric-blue">{categoryLabel(row.category)} {"//"} {row.toolLabel}</span><span className="font-mono text-[10px] text-text-muted">{row.currency}</span></div><h2 className="mt-3 text-lg font-bold text-dark">{row.name}</h2><p className="mt-2 text-xs leading-relaxed text-text-muted">{row.summary}</p><dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line-subtle pt-3 text-[11px]"><div><dt className="font-mono uppercase text-text-muted">Creado</dt><dd className="mt-1 text-dark">{formatDate(row.createdAt)}</dd></div><div><dt className="font-mono uppercase text-text-muted">Modificado</dt><dd className="mt-1 text-dark">{formatDate(row.updatedAt)}</dd></div></dl></div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-3"><Button size="sm" variant="accent" onClick={()=>open(row)}><ExternalLink className="mr-1 h-3.5 w-3.5"/>Abrir</Button><div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>{setRenaming(row);setRenameValue(row.name);}} disabled={busy===row.key}><Pencil className="mr-1 h-3.5 w-3.5"/>Renombrar</Button><Button size="sm" variant="outline" onClick={()=>void remove(row)} disabled={busy===row.key} className="text-red-700"><Trash2 className="h-3.5 w-3.5"/><span className="sr-only">Eliminar {row.name}</span></Button></div></div>
      </article>)}</section>}
    </div>

    {renaming&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/50 p-4"><form onSubmit={rename} className="w-full max-w-md space-y-4 border border-line-strong bg-white p-6" role="dialog" aria-modal="true" aria-labelledby="rename-title"><div className="flex items-center justify-between"><h2 id="rename-title" className="font-bold">Renombrar guardado</h2><button type="button" onClick={()=>setRenaming(null)} aria-label="Cerrar"><X className="h-4 w-4"/></button></div><label className="block text-sm">Nombre<input autoFocus required maxLength={100} value={renameValue} onChange={e=>setRenameValue(e.target.value)} className="mt-1 w-full border border-line-strong p-2"/></label><div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={()=>setRenaming(null)}>Cancelar</Button><Button type="submit" variant="accent" disabled={busy===renaming.key}>{busy===renaming.key?"Guardando…":"Guardar nombre"}</Button></div></form></div>}
  </main>;
}
