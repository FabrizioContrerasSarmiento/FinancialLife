"use client";

import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ActualComparison } from "@/components/budget/ActualComparison";
import { GoalLinks } from "@/components/budget/GoalLinks";
import React, { useState, useEffect } from "react";
import { Tabs } from "@/components/ui/tabs";
import { CurrencyCode, Frequency } from "@/lib/finance/types";
import {
  Budget,
  BudgetResult,
  IncomeCategory,
  SavingsType,
  calculateBudget,
  getStarterBudget,
  createEmptyBudget,
} from "@/lib/budget";
import { SavePlanButton } from "@/components/persistence";
import { AIAnalyzeButton } from "@/components/assistant";
import { persistenceService } from "@/lib/persistence";
import {
  BudgetHeader,
  BudgetMetrics,
  ZeroBasedBanner,
  FundsStructureTab,
  DistributionTab,
  WhatIfTab,
  ProjectionsTab,
  AddItemModal,
  AddItemKind,
  ResetConfirmModal,
} from "@/components/budget";

export default function PresupuestoPage() {
  const [budget, setBudget] = useState<Budget>(() => ({ id: "draft", name: "Mi presupuesto", currency: "ARS", period: "MONTHLY", incomes: [], expenses: [], savings: [], goals: [] }));
  const [activeTab, setActiveTab] = useState<string>("structure");
  const [loadedPlanName, setLoadedPlanName] = useState<string | null>(null);

  const [month, setMonth] = useState(() => new Date().toISOString().slice(0,7));

  // Modal states
  const [editing, setEditing] = useState<{group:"incomes"|"expenses"|"savings"|"goals";id:string}|null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalKind, setAddModalKind] = useState<AddItemKind>("INCOME");
  const [resetModalAction, setResetModalAction] = useState<
    "RESET" | "CLEAR" | null
  >(null);

  const router = useRouter();
  const [savedId, setSavedId] = useState<string | undefined>();
  const [loadError, setLoadError] = useState("");
  const [loadingPlan, setLoadingPlan] = useState(false);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return;
    if (!getFirebaseServices().auth.currentUser) { router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`); return; }
    let active = true;
    Promise.resolve().then(() => { if (active) setLoadingPlan(true); });
    persistenceService.getBudget(id).then(saved => {
      if (!active) return;
      setBudget(saved.budget); setMonth(saved.month);
      setLoadedPlanName(saved.name); setSavedId(saved.id);
    }).catch(error => { if(active) setLoadError(friendlyError(error)); }).finally(() => { if(active) setLoadingPlan(false); });
    return () => { active = false; };
  }, [router]);

  const result: BudgetResult = calculateBudget(budget);

  const handleSaveBudget = async (name: string) => {
    const request = { name, currency: budget.currency, totalIncome: result.totalIncome, totalExpenses: result.totalExpenses,
      budget, month };
    const saved = savedId ? await persistenceService.updateBudget(savedId, request) : await persistenceService.createBudget(request);
    setSavedId(saved.id); setLoadedPlanName(saved.name);
  };
  // Keep the draft in memory; only the Save action persists it.
  const updateBudget = (newBudget: Budget) => {
    setBudget(newBudget);

  };

  // Changing denomination never implies an exchange rate.
  const handleCurrencyChange = (newCurrency: CurrencyCode) => {
    if (newCurrency === budget.currency) return;
    if (!window.confirm("Cambiar la moneda inicia un presupuesto vacío. No convierte importes. ¿Continuar?")) return;
    setBudget(createEmptyBudget(newCurrency)); setSavedId(undefined); setLoadedPlanName(null);
  };

  // Add Item handler
  const handleOpenAddModal = (kind: AddItemKind) => {
    setEditing(null);
    setAddModalKind(kind);
    setIsAddModalOpen(true);
  };

  const handleAddItem = (data: {
    name: string;
    amount: number;
    frequency: Frequency;
    category: string;
    type?: "FIXED" | "VARIABLE";
    savingsType?: string;
  }) => {
    if(editing) {
      const {group,id}=editing;
      updateBudget({...budget,[group]:budget[group].map(row=>row.id===id?{...row,name:data.name,amount:data.amount,frequency:data.frequency,category:data.category,...(data.type?{type:data.type}:{}),...(data.savingsType?{type:data.savingsType}:{})}:row)});
      setEditing(null); return;
    }
    const id = `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

    if (addModalKind === "INCOME") {
      updateBudget({
        ...budget,
        incomes: [
          ...budget.incomes,
          {
            id,
            name: data.name,
            amount: data.amount,
            frequency: data.frequency,
            category: data.category as IncomeCategory,
          },
        ],
      });
    } else if (
      addModalKind === "FIXED_EXPENSE" ||
      addModalKind === "VARIABLE_EXPENSE"
    ) {
      updateBudget({
        ...budget,
        expenses: [
          ...budget.expenses,
          {
            id,
            name: data.name,
            amount: data.amount,
            frequency: data.frequency,
            type:
              data.type ??
              (addModalKind === "FIXED_EXPENSE" ? "FIXED" : "VARIABLE"),
            category: data.category,
          },
        ],
      });
    } else if (addModalKind === "SAVINGS") {
      updateBudget({
        ...budget,
        savings: [
          ...budget.savings,
          {
            id,
            name: data.name,
            amount: data.amount,
            frequency: data.frequency,
            type: (data.savingsType ?? "GENERAL") as SavingsType,
          },
        ],
      });
    } else if (addModalKind === "GOAL") {
      updateBudget({
        ...budget,
        goals: [
          ...budget.goals,
          {
            id,
            name: data.name,
            amount: data.amount,
            frequency: data.frequency,
            category: data.category,
          },
        ],
      });
    }
  };

  // Delete item handler
  const handleDeleteItem = (
    collection: "incomes" | "expenses" | "savings" | "goals",
    id: string,
  ) => {
    if (collection === "incomes") {
      updateBudget({
        ...budget,
        incomes: budget.incomes.filter((item) => item.id !== id),
      });
    } else if (collection === "expenses") {
      updateBudget({
        ...budget,
        expenses: budget.expenses.filter((item) => item.id !== id),
      });
    } else if (collection === "savings") {
      updateBudget({
        ...budget,
        savings: budget.savings.filter((item) => item.id !== id),
      });
    } else if (collection === "goals") {
      updateBudget({
        ...budget,
        goals: budget.goals.filter((item) => item.id !== id),
      });
    }
  };

  // Reset confirmation
  const handleResetConfirm = () => {
    const fresh = getStarterBudget(budget.currency);
    setBudget(fresh);
  };

  // Clear confirmation
  const handleClearConfirm = () => {
    const empty = createEmptyBudget(budget.currency);
    setBudget(empty);
  };

  const totalItemsCount =
    budget.incomes.length +
    budget.expenses.length +
    budget.savings.length +
    budget.goals.length;

  const tabs = [
    { id: "structure", label: "Estructura de Fondos", count: totalItemsCount },
    { id: "distribution", label: "Distribución y 50/30/20" },
    { id: "whatif", label: "Simulador What-If" },
    { id: "projections", label: "Proyección Temporal" },
  ];

  if (loadingPlan) return <main className="workspace" role="status">Cargando plan…</main>;
  if (loadError) return <main className="workspace"><p role="alert">{loadError}</p><Link href="/presupuesto" onClick={()=>{setLoadError("");setSavedId(undefined);}} className="action">Nueva simulación</Link></main>;


  return (
    <div className="min-h-screen bg-white text-dark flex flex-col font-sans selection:bg-electric-blue selection:text-white">


      <main className="flex-1 py-8 sm:py-12 bg-surface-subtle/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <label className="block text-sm font-bold">Período <input type="month" min="1900-01" max="2099-12" value={month} onChange={e=>setMonth(e.target.value)} className="ml-3 border border-line-strong p-2" /></label>
          <p className="text-xs text-text-muted">Simulación mensual. Solo se guarda al pulsar Guardar. Restaurar carga un ejemplo educativo, no tus movimientos reales.</p>
          {/* Header & Controls */}
          <BudgetHeader
            currency={budget.currency}
            onCurrencyChange={handleCurrencyChange}
            onReset={() => setResetModalAction("RESET")}
            onClear={() => setResetModalAction("CLEAR")}
          />

          {/* Save Action & Loaded Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {loadedPlanName ? (
              <div className="p-2.5 bg-electric-blue/10 border border-electric-blue/20 rounded-xs flex items-center justify-between text-xs text-electric-blue font-mono flex-1">
                <span>Presupuesto guardado cargado: <strong>{loadedPlanName}</strong></span>
                <button
                  type="button"
                  onClick={() => setLoadedPlanName(null)}
                  className="text-text-muted hover:text-dark cursor-pointer text-xs ml-2"
                >
                  ✕
                </button>
              </div>
            ) : <div />}

            <div className="flex flex-wrap gap-2"><AIAnalyzeButton tool="Presupuesto personal" origin="/presupuesto" parameters={{currency:budget.currency,period:budget.period,incomesCount:budget.incomes.length,expensesCount:budget.expenses.length,savingsCount:budget.savings.length,goalsCount:budget.goals.length}} results={{...result}}/><SavePlanButton
              defaultName={budget.name && budget.name !== "starter-budget" ? budget.name : "Presupuesto Mensual"}
              itemTypeLabel="presupuesto"
              onSave={handleSaveBudget}
              draftKey="existing-budget"
              returnPath="/presupuesto"
              draft={{budget,month}}
              onRestoreDraft={(value)=>{const p=value as {budget:Budget;month:string};setBudget(p.budget);setMonth(p.month);}}
            /></div>
          </div>

          {/* Telemetry Metrics */}
          <ActualComparison budget={budget} month={month} />
          <GoalLinks budget={budget} onChange={updateBudget} />
          <BudgetMetrics result={result} />

          {/* Zero-Based Status Banner */}
          <ZeroBasedBanner
            zeroBased={result.zeroBased}
            currency={budget.currency}
          />

          {/* Tabs Navigation */}
          <div className="pt-2">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          </div>

          {/* Tab Content */}
          <div className="pt-2">
            {activeTab === "structure" && (
              <FundsStructureTab
                budget={budget}
                result={result}
                onOpenAddModal={handleOpenAddModal}
                onDeleteItem={handleDeleteItem}
              onEditItem={(group,id)=>{ const row=budget[group].find(r=>r.id===id); if(!row)return;setEditing({group,id});setAddModalKind(group==="incomes"?"INCOME":group==="savings"?"SAVINGS":group==="goals"?"GOAL":("type" in row && row.type==="FIXED"?"FIXED_EXPENSE":"VARIABLE_EXPENSE"));setIsAddModalOpen(true); }}
              />
            )}

            {activeTab === "distribution" && (
              <DistributionTab result={result} />
            )}

            {activeTab === "whatif" && (
              <WhatIfTab budget={budget} baselineResult={result} />
            )}

            {activeTab === "projections" && <ProjectionsTab result={result} />}
          </div>
        </div>
      </main>



      {/* Add Item Modal */}
      <AddItemModal
        key={`${addModalKind}-${editing?.id??"new"}-${isAddModalOpen}`}
        initial={editing ? budget[editing.group].find(row=>row.id===editing.id) : undefined}
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        kind={addModalKind}
        currency={budget.currency}
        onAdd={handleAddItem}
      />

      {/* Reset / Clear Confirmation Modal */}
      <ResetConfirmModal
        isOpen={resetModalAction !== null}
        onClose={() => setResetModalAction(null)}
        actionType={resetModalAction ?? "RESET"}
        onConfirm={() => {
          if (resetModalAction === "RESET") {
            handleResetConfirm();
          } else if (resetModalAction === "CLEAR") {
            handleClearConfirm();
          }
        }}
      />
    </div>
  );
}
