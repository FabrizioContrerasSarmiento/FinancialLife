"use client";
import { collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, setDoc, serverTimestamp, writeBatch, runTransaction, type DocumentData, type CollectionReference, type Timestamp } from "firebase/firestore";
import { getFirebaseServices } from "@/lib/firebase";
import { validateGoal, validateBudget, validateProjection, bounded, text, date } from "./validation";
import type { GoalRequest, GoalResponse, BudgetRequest, BudgetResponse, ProjectionRequest, ProjectionResponse, BacktestResponse, HistorySummaryResponse, UnifiedHistoryItem, DashboardResponse, GoalContributionRequest, GoalContributionResponse, GoalTrackingResponse, AlertResponse, AlertPreferences } from "./types";
import type { Budget } from "@/lib/budget/types";
import type { BacktestingConfig } from "@/lib/backtesting/types";
import { deleteBacktest } from "@/lib/backtesting/storage";
import { calculateGoalTracking } from "@/lib/goals/tracking";
import { withoutInvestmentChoice } from "@/lib/finance/savings/investment-choice";
function own(kind: string, expectedUid?: string) { const {auth,db}=getFirebaseServices(); if (!auth.currentUser || (expectedUid !== undefined && auth.currentUser.uid !== expectedUid)) throw new Error("Iniciá sesión para acceder a tus planes."); return collection(db,"users",auth.currentUser.uid,kind); }
function iso(v: Timestamp | undefined) { return v?.toDate?.().toISOString() ?? ""; }
function unpack(id: string, d: DocumentData) { return { ...d,id,createdAt:iso(d.createdAt),updatedAt:iso(d.updatedAt) }; }
function safeId(id: string) { text(id,150); if (id.includes('/')) throw new Error("Identificador inválido."); return id; }
async function list<T>(kind: string, uid?: string): Promise<T[]> { const q=await getDocs(own(kind,uid)); return q.docs.map(d=>unpack(d.id,d.data()) as T).sort((a,b)=>((b as {updatedAt:string}).updatedAt??'').localeCompare((a as {updatedAt:string}).updatedAt??'')); }
async function get<T>(kind:string,id:string,uid?:string):Promise<T> { const d=await getDoc(doc(own(kind,uid),safeId(id))); if (!d.exists()) throw new Error("El plan no existe en tu cuenta o fue eliminado."); return unpack(d.id,d.data()) as T; }
async function save<T>(kind:string,data:DocumentData,id?:string,uid?:string):Promise<T> {
 const ref=own(kind,uid); const value=JSON.parse(JSON.stringify(data));
 if (id) { await updateDoc(doc(ref,safeId(id)),{...value,updatedAt:serverTimestamp()}); return get<T>(kind,id,uid); }
 const made=await addDoc(ref,{...value,unit:"major",createdAt:serverTimestamp(),updatedAt:serverTimestamp()}); return get<T>(kind,made.id,uid);
}
async function clearCollection(ref: CollectionReference) {
 const docs=await getDocs(ref);
 for(let i=0;i<docs.docs.length;i+=400) { const batch=writeBatch(ref.firestore); docs.docs.slice(i,i+400).forEach(d=>batch.delete(d.ref)); await batch.commit(); }
}
async function remove(kind:string,id:string,child?:string,uid?:string) { const ref=doc(own(kind,uid),safeId(id)); if(child) await clearCollection(collection(ref,child)); await deleteDoc(ref); }
class PersistenceService {
 constructor(private uid: string) {}
 async renameHistoryItem(type: "GOAL"|"BUDGET"|"PROJECTION"|"BACKTEST", id: string, name: string) {
  text(name,100);
  const kinds={GOAL:"goals",BUDGET:"budgets",PROJECTION:"projections",BACKTEST:"backtests"} as const;
  await updateDoc(doc(own(kinds[type],this.uid),safeId(id)),{name:name.trim(),updatedAt:serverTimestamp()});
 }
 getGoals() { return list<GoalResponse>("goals",this.uid); }
 getGoal(id:string) { return get<GoalResponse>("goals",id,this.uid); }
 private saveGoal(v:GoalRequest,id?:string) {
  validateGoal(v);
  const compatibleGoal = withoutInvestmentChoice(v);
  return save<GoalResponse>("goals",{...compatibleGoal,selectedType:v.selectedType??"GENERAL",currentAmount:v.currentAmount??0,targetMonths:v.targetMonths??Math.round(v.deadlineYears*12),status:v.status??"ACTIVO"},id,this.uid);
 }
 async createGoal(v:GoalRequest) { return this.saveGoal({...v,status:(v.currentAmount??0)>=v.targetAmount?"COMPLETADO":(v.status??"ACTIVO")}); }
 async updateGoal(id:string,v:GoalRequest) { const previous=await this.getGoal(id); if(previous.currency !== v.currency) throw new Error("Para cambiar la moneda, creá un nuevo objetivo. Los aportes conservan su moneda original."); await this.saveGoal({...v,status:v.status??previous.status},id); await this.syncGoalStatus(id); return this.getGoal(id); }
 deleteGoal(id:string) { return remove("goals",id,"contributions",this.uid); }
 async archiveGoal(id:string) { const ref=doc(own("goals",this.uid),safeId(id)); await updateDoc(ref,{status:"ARCHIVADO",updatedAt:serverTimestamp()}); return this.getGoal(id); }
 async setGoalPaused(id:string,paused:boolean) {
  const goal=await this.getGoal(id);
  if(goal.status==="ARCHIVADO") throw new Error("La meta archivada no se puede reactivar.");
  if(paused) await updateDoc(doc(own("goals",this.uid),safeId(id)),{status:"PAUSADO",updatedAt:serverTimestamp()});
  else await this.syncGoalStatus(id,true);
  return this.getGoal(id);
 }
 private async syncGoalStatus(id:string,forceReactivate=false) {
  const goal=await this.getGoal(id);
  if(goal.status==="ARCHIVADO" || (goal.status==="PAUSADO"&&!forceReactivate)) return goal;
  const tracking=await this.getGoalTracking(id);
  const status=tracking.savedAmount>=goal.targetAmount?"COMPLETADO":"ACTIVO";
  if(status!==goal.status) await updateDoc(doc(own("goals",this.uid),safeId(id)),{status,updatedAt:serverTimestamp()});
  return this.getGoal(id);
 }
 async getGoalTracking(id:string):Promise<GoalTrackingResponse> {
  const ref=doc(own("goals",this.uid),safeId(id)); const goal=await this.getGoal(id);
  const docs=await getDocs(collection(ref,"contributions"));
  const contributions=docs.docs.map(d=>({...unpack(d.id,d.data()),goalId:id} as unknown as GoalContributionResponse)).sort((a,b)=>b.contributionDate.localeCompare(a.contributionDate));
  const summary=calculateGoalTracking(goal.targetAmount,goal.currentAmount??0,contributions.filter(c=>c.currency===goal.currency).map(c=>c.amount),goal.periodicContribution);
  return {...summary,registeredAmount:summary.savedAmount,periodicContribution:goal.periodicContribution,currency:goal.currency,contributions};
 }
 async addGoalContribution(id:string,v:GoalContributionRequest) {
  bounded(v.amount,0.01); date(v.contributionDate); text(v.note??"",500,0);
  const ref=doc(own("goals",this.uid),safeId(id)); const goal=await this.getGoal(id);
  if(v.currency!==goal.currency) throw new Error("La moneda del aporte debe coincidir con el objetivo.");
  await addDoc(collection(ref,"contributions"),{...v,note:v.note??"",unit:"major",createdAt:serverTimestamp()}); await this.syncGoalStatus(id); return this.getGoalTracking(id);
 }
 async deleteGoalContribution(id:string,contributionId:string) { await deleteDoc(doc(own("goals",this.uid),safeId(id),"contributions",safeId(contributionId))); await this.syncGoalStatus(id); }
 getBudgets() { return list<BudgetResponse>("budgets",this.uid); }
 async getBudget(id:string):Promise<BudgetResponse> {
  const ref=doc(own("budgets",this.uid),safeId(id)); const saved=await this.getBudgets().then(rows=>rows.find(b=>b.id===id));
  if(!saved) throw new Error("El presupuesto no existe en tu cuenta.");
  const rows=await getDocs(collection(ref,"entries"));
  const budget:Budget={id,name:saved.name,currency:saved.currency as Budget["currency"],period:"MONTHLY",incomes:[],expenses:[],savings:[],goals:[]};
  for(const row of rows.docs) { const {kind,currency:rowCurrency,unit,...entry}=row.data(); void unit; if(rowCurrency!==saved.currency) throw new Error("Partida con moneda incompatible."); if(["incomes","expenses","savings","goals"].includes(kind)) (budget[kind as "incomes"] as unknown[]).push({...entry,id:row.id}); }
  return {...saved,budget,distributionJson:JSON.stringify(budget)};
 }
 private async saveBudget(v:BudgetRequest,id?:string):Promise<BudgetResponse> {
  validateBudget(v); const ref=id?doc(own("budgets",this.uid),safeId(id)):doc(own("budgets",this.uid));
  const old=id?await getDocs(collection(ref,"entries")):null;
  const batch=writeBatch(ref.firestore);
  const parent={name:v.name.trim(),currency:v.currency,unit:"major",period:"MONTHLY",month:v.month,totalIncome:v.totalIncome,totalExpenses:v.totalExpenses,updatedAt:serverTimestamp()};
  if(id) batch.update(ref,parent); else batch.set(ref,{...parent,createdAt:serverTimestamp()});
  old?.docs.forEach(d=>batch.delete(d.ref));
  for(const kind of ["incomes","expenses","savings","goals"] as const) for(const entry of v.budget[kind]) {
   const {id:entryId,...data}=entry;
   batch.set(doc(ref,"entries",safeId(entryId)),JSON.parse(JSON.stringify({...data,kind,currency:v.currency,unit:"major"})));
  }
  await batch.commit(); return this.getBudget(ref.id);
 }
 createBudget(v:BudgetRequest) { return this.saveBudget(v); }
 updateBudget(id:string,v:BudgetRequest) { return this.saveBudget(v,id); }
 deleteBudget(id:string) { return remove("budgets",id,"entries",this.uid); }
 getProjections() { return list<ProjectionResponse>("projections",this.uid); }
 getProjection(id:string) { return get<ProjectionResponse>("projections",id,this.uid); }
 private saveProjection(v:ProjectionRequest,id?:string) {
  validateProjection(v);
  return save<ProjectionResponse>("projections",{...v,input:withoutInvestmentChoice(v.input)},id,this.uid);
 }
 createProjection(v:ProjectionRequest) { return this.saveProjection(v); }
 updateProjection(id:string,v:ProjectionRequest) { return this.saveProjection(v,id); }
 deleteProjection(id:string) { return remove("projections",id,undefined,this.uid); }
 async getBacktests():Promise<BacktestResponse[]> {
  const rows=await list<{id:string;name:string;config:BacktestingConfig;createdAt:string;updatedAt:string}>("backtests",this.uid);
  return rows.map(r=>({...r,strategy:r.config.strategy,assetsConfig:JSON.stringify(r.config.allocations??[]),initialCapital:r.config.initialCapital,periodicContribution:r.config.periodicContribution,frequency:r.config.frequency,currency:r.config.currency}));
 }
 deleteBacktest=deleteBacktest;
 async getHistory():Promise<HistorySummaryResponse> { const [rawGoals,budgets,projections,backtests]=await Promise.all([this.getGoals(),this.getBudgets(),this.getProjections(),this.getBacktests()]); const goals=await Promise.all(rawGoals.map(async goal=>({...goal,tracking:await this.getGoalTracking(goal.id)}))); return {goals,budgets,projections,backtests,totalItems:goals.length+budgets.length+projections.length+backtests.length}; }
 async getDashboard():Promise<DashboardResponse> {
  const h=await this.getHistory();return {activeGoalsCount:h.goals.filter(g=>g.status==="ACTIVO").length,budgetsCount:h.budgets.length,projectionsCount:h.projections.length,backtestsCount:h.backtests.length,recentGoals:h.goals.slice(0,4),recentBudgets:h.budgets.slice(0,3),recentProjections:h.projections.slice(0,3),recentBacktests:h.backtests.slice(0,4),recentActivity:this.toUnifiedItems(h).slice(0,8).map(i=>({id:i.id,type:i.type,action:i.updatedAt===i.createdAt?"CREATED":"UPDATED",title:i.name,description:i.currency,targetUrl:i.openUrl,timestamp:i.updatedAt}))};
 }
 async getAlertPreferences():Promise<AlertPreferences> { const snap=await getDoc(doc(own("preferences",this.uid),"alerts"));return snap.exists()?snap.data() as AlertPreferences:{goalReminders:true,contributionReminders:true,budgetAlerts:true,reviewReminders:true}; }
 async updateAlertPreferences(v:AlertPreferences) { if(Object.values(v).some(x=>typeof x!=="boolean")) throw new Error("Preferencias inválidas.");await setDoc(doc(own("preferences",this.uid),"alerts"),v);return v; }
 async getAlerts():Promise<AlertResponse[]> {
  const alertsRef=own("alerts",this.uid);
  const [goals,budgets,prefs]=await Promise.all([this.getGoals(),this.getBudgets(),this.getAlertPreferences()]);
  const now=new Date(); const alerts:AlertResponse[]=[];
  const add=(id:string,category:AlertResponse["category"],level:AlertResponse["level"],message:string,actionUrl:string,createdAt:string)=>{alerts.push({id,category,level,message,actionUrl,createdAt,status:"UNREAD"});};
  for(const g of goals.filter(g=>g.status==="ACTIVO")) {
   const url=`/planificador?id=${g.id}`;
   if(prefs.contributionReminders&&g.periodicContribution>0) add(`contribution-${g.id}-${now.getUTCFullYear()}-${now.getUTCMonth()+1}`,"APORTES","INFO",`Tu aporte planificado para ${g.name} es de ${g.currency} ${g.periodicContribution}.`,url,g.updatedAt);
   if(prefs.goalReminders) { const deadline=new Date(g.createdAt); const day=deadline.getUTCDate(); deadline.setUTCDate(1);deadline.setUTCMonth(deadline.getUTCMonth()+Math.round(g.deadlineYears*12)); const last=new Date(Date.UTC(deadline.getUTCFullYear(),deadline.getUTCMonth()+1,0)).getUTCDate();deadline.setUTCDate(Math.min(day,last)); const days=Math.ceil((Date.UTC(deadline.getUTCFullYear(),deadline.getUTCMonth(),deadline.getUTCDate())-Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()))/86400000);if(days>=0&&days<=90) add(`deadline-${g.id}`,"VENCIMIENTOS","ATENCION",`Faltan ${days} días para la fecha objetivo que definiste para ${g.name}.`,url,g.createdAt); }
   const tracking=await this.getGoalTracking(g.id);
   if(tracking.registeredAmount>=g.targetAmount) add(`completed-${g.id}`,"OBJETIVOS","INFO",`El monto registrado para ${g.name} alcanzó el objetivo definido.`,url,g.updatedAt);
  }
  if(prefs.budgetAlerts) for(const b of budgets) if(now.getTime()-new Date(b.updatedAt).getTime()>30*86400000) add(`review-${b.id}-${new Date(b.updatedAt).getTime()}`,"PRESUPUESTO","INFO",`Tu presupuesto ${b.name} todavía no fue revisado recientemente.`,`/presupuesto?id=${b.id}`,b.updatedAt);
  // Same deduplication/retention as Java: create reminders once, retain read/dismissed state.
  for(const candidate of alerts) {
    const ref=doc(alertsRef,candidate.id);
    await runTransaction(alertsRef.firestore,async tx=>{const existing=await tx.get(ref);if(!existing.exists()){const {id,createdAt,...data}=candidate;void id;void createdAt;tx.set(ref,{...data,createdAt:serverTimestamp(),readAt:null});}});
  }
  const stored=await getDocs(alertsRef);
  return stored.docs.map(d=>({...unpack(d.id,d.data()),readAt:iso(d.data().readAt)} as unknown as AlertResponse)).filter(a=>a.status!=="DISMISSED").sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 }
 async markAlertRead(id:string) { await updateDoc(doc(own("alerts",this.uid),safeId(id)),{status:"READ",readAt:serverTimestamp()});return (await this.getAlerts()).find(a=>a.id===id)!; }
 async dismissAlert(id:string) { await updateDoc(doc(own("alerts",this.uid),safeId(id)),{status:"DISMISSED"}); }
 async markAllAlertsRead() { const ref=own("alerts",this.uid);const alerts=await getDocs(ref);for(const a of alerts.docs.filter(a=>a.data().status==="UNREAD")) await updateDoc(a.ref,{status:"READ",readAt:serverTimestamp()}); }
  // --- UTILITY: CONVERT SUMMARY TO UNIFIED ITEMS ---
  public toUnifiedItems(summary: HistorySummaryResponse): UnifiedHistoryItem[] {
    const items: UnifiedHistoryItem[] = [];

    (summary.goals || []).forEach((g) => {
      items.push({
        id: g.id,
        type: "GOAL",
        name: g.name,
        currency: g.currency,
        summary: `Meta: ${g.currency} ${Number(g.targetAmount).toLocaleString()} • Ahorrado: ${g.currency} ${Number(g.tracking?.savedAmount??g.currentAmount??0).toLocaleString()} (${Number(g.tracking?.progressPercentage??0).toLocaleString("es-AR",{maximumFractionDigits:1})}%) • Aporte: ${g.currency} ${Number(g.periodicContribution).toLocaleString()}/mes`,
        updatedAt: g.updatedAt,
        createdAt: g.createdAt,
        status: g.status,
        openUrl: `/planificador?id=${g.id}`,
        raw: g,
      });
    });

    (summary.budgets || []).forEach((b) => {
      items.push({
        id: b.id,
        type: "BUDGET",
        name: b.name,
        currency: b.currency,
        summary: `Ingresos: ${b.currency} ${Number(b.totalIncome).toLocaleString()} • Gastos: ${b.currency} ${Number(b.totalExpenses).toLocaleString()} • Ahorro: ${b.currency} ${Number(b.totalIncome - b.totalExpenses).toLocaleString()}`,
        updatedAt: b.updatedAt,
        createdAt: b.createdAt,
        openUrl: `/presupuesto?id=${b.id}`,
        raw: b,
      });
    });

    (summary.projections || []).forEach((p) => {
      items.push({
        id: p.id,
        type: "PROJECTION",
        name: p.name,
        currency: p.currency,
        summary: `Capital inicial: ${p.currency} ${Number(p.initialCapital).toLocaleString()} • Plazo: ${p.years} años • Tasa: ${p.assumedRate}% anual`,
        updatedAt: p.updatedAt,
        createdAt: p.createdAt,
        openUrl: `/proyecciones?id=${p.id}`,
        raw: p,
      });
    });

    (summary.backtests || []).forEach((bt) => {
      items.push({
        id: bt.id,
        type: "BACKTEST",
        name: bt.name,
        currency: bt.currency,
        summary: `Estrategia: ${bt.strategy} • Aporte: ${bt.currency} ${Number(bt.periodicContribution).toLocaleString()} • Inicial: ${bt.currency} ${Number(bt.initialCapital).toLocaleString()}`,
        updatedAt: bt.updatedAt,
        createdAt: bt.createdAt,
        openUrl: `/backtesting?id=${bt.id}`,
        raw: bt,
      });
    });

    return items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }
}
// Each operation captures the active UID. Follow-up reads/writes fail if the session changes.
export const persistenceService = new Proxy({} as PersistenceService, {
 get(_target, key: keyof PersistenceService) {
  const instance=new PersistenceService(getFirebaseServices().auth.currentUser?.uid??"");
  const value=instance[key]; return typeof value === "function" ? value.bind(instance) : value;
 }
});
// Explicit account deletion only. Data first; Auth last. Safe to retry after a partial failure.
export async function eraseAccountData() {
 const collections=Object.fromEntries(["goals","budgets","projections","backtests","savedItems","transactions","preferences","alerts"].map(name=>[name,own(name)]));
 const goals=await getDocs(collections.goals);for(const d of goals.docs) await clearCollection(collection(d.ref,"contributions"));
 const budgets=await getDocs(collections.budgets);for(const d of budgets.docs) await clearCollection(collection(d.ref,"entries"));
 for(const name of ["goals","budgets","projections","backtests","savedItems","transactions","preferences","alerts"]) await clearCollection(collections[name]);
}
