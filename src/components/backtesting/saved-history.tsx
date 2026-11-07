"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { friendlyError } from "@/lib/errors";
import { listBacktests, deleteBacktest, type SavedBacktest } from "@/lib/backtesting/storage";
export function SavedHistory() {
 const {user,loading,error}=useAuth(); const router=useRouter();
 useEffect(()=>{if(!loading&&!user&&!error)router.replace('/login?next=%2Fhistorial%2Fbacktesting');},[user,loading,error,router]);
 if(error)return <main className="workspace"><p role="alert">{error}</p></main>;
 if(loading||!user)return <main className="workspace" role="status">Verificando sesión…</main>;
 return <History key={user.uid}/>;
}
function History() {
 const [items,setItems]=useState<SavedBacktest[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [revision,setRevision]=useState(0);const [busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;listBacktests().then(rows=>{if(active){setItems(rows);setError('');setLoading(false);}}).catch(e=>{if(active){setError(friendlyError(e));setLoading(false);}});return()=>{active=false;};},[revision]);
 async function remove(item:SavedBacktest){if(!window.confirm(`¿Eliminar ${item.name}?`))return;setBusy(true);try{await deleteBacktest(item.id);setItems(rows=>rows.filter(row=>row.id!==item.id));}catch(e){setError(friendlyError(e));}finally{setBusy(false);}}
 return <main className="workspace"><p className="eyebrow">MI CUENTA / ESTRATEGIAS</p><h1 className="text-3xl font-bold mt-3">Backtests guardados</h1><p className="my-4 text-sm text-text-muted">Guardás parámetros educativos, no cotizaciones ni resultados garantizados.</p><Link className="action" href="/backtesting">Nueva estrategia</Link>
 {error&&<div role="alert" className="notice-error mt-5">{error}<button className="action secondary ml-3" onClick={()=>{setLoading(true);setRevision(revision+1);}}>Reintentar</button></div>}
 {loading?<p role="status" className="py-8">Cargando estrategias…</p>:!error&&items.length===0?<p className="py-8">Todavía no guardaste estrategias.</p>:<ul className="mt-8 divide-y divide-line-subtle">{items.map(item=><li key={item.id} className="py-5 flex flex-wrap gap-4 justify-between"><div className="min-w-0"><h2 className="font-bold break-words">{item.name}</h2><p className="text-xs font-mono">{item.config.currency} · {item.config.frequency}</p></div><div className="flex gap-4"><Link className="text-electric-blue underline" href={`/backtesting?id=${encodeURIComponent(item.id)}`}>Abrir / editar</Link><button disabled={busy} className="text-red-700" onClick={()=>remove(item)}>Eliminar</button></div></li>)}</ul>}
 </main>;
}
