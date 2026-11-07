"use client";
import { useEffect,useState } from "react";
import { useAuth } from "@/components/auth-context";
import { persistenceService, type GoalResponse } from "@/lib/persistence";
import type { Budget } from "@/lib/budget/types";
import { friendlyError } from "@/lib/errors";
export function GoalLinks({budget,onChange}:{budget:Budget;onChange:(b:Budget)=>void}) {
 const {user}=useAuth();const [goals,setGoals]=useState<GoalResponse[]>([]);const [error,setError]=useState("");
 useEffect(()=>{let active=true;if(user)persistenceService.getGoals().then(g=>{if(active)setGoals(g);}).catch(e=>{if(active)setError(friendlyError(e));});return ()=>{active=false;};},[user]);
 if(!user||!budget.goals.length)return null;
 return <section className="border-t border-line-subtle py-5"><h2 className="font-bold">Vincular aportes planificados a objetivos</h2><p className="my-2 text-xs text-text-muted">Solo metas en {budget.currency}. Vincular no registra un aporte real.</p>{error&&<p role="alert">{error}</p>}{budget.goals.map(row=><label className="my-3 flex flex-wrap items-center gap-3 text-sm" key={row.id}>{row.name}<select aria-label={`Objetivo de ${row.name}`} className="max-w-full border p-2" value={row.goalId??""} onChange={e=>onChange({...budget,goals:budget.goals.map(g=>g.id===row.id?{...g,goalId:e.target.value}:g)})}><option value="">Sin vincular</option>{goals.filter(g=>g.currency===budget.currency).map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>)}</section>;
}
