"use client";

import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useMemo } from "react";
import { Tabs } from "@/components/ui/tabs";
import { CurrencyCode } from "@/lib/currency/types";
import {
  LongTermProjectionInput,
  ProjectionResult,
  calculateLongTermProjection,
} from "@/lib/projections";
import { SavePlanButton } from "@/components/persistence";
import { AIAnalyzeButton } from "@/components/assistant";
import { persistenceService } from "@/lib/persistence";
import { resolveInvestmentChoice } from "@/lib/finance/savings/investment-choice";
import {
  ProjectionHeader,
  ProjectionMetrics,
  AssumptionsBar,
  ProjectionInputsPanel,
  ProjectionEvolutionTab,
  ProjectionScenariosTab,
  ProjectionTableTab,
  RetirementTab,
} from "@/components/projections";

const DEFAULT_INPUT: LongTermProjectionInput = {
  initialCapital: 1000000,
  periodicContribution: 150000,
  contributionFrequency: "MONTHLY",
  durationYears: 15,
  isInvesting: false,
  expectedAnnualRate: 0,
  annualInflationRate: 3.5,
  currency: "ARS",
  contributionGrowthStrategy: "CONSTANT",
};

export default function ProyeccionesPage() {
  const [input, setInput] = useState<LongTermProjectionInput>(DEFAULT_INPUT);
  const [activeTab, setActiveTab] = useState<string>("evolution");
  const [loadedPlanName, setLoadedPlanName] = useState<string | null>(null);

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
    persistenceService.getProjection(id).then(saved => {
      if (!active) return;
      setInput({...saved.input,isInvesting:resolveInvestmentChoice(saved.input.isInvesting,saved.input.expectedAnnualRate)});
      setLoadedPlanName(saved.name); setSavedId(saved.id);
    }).catch(error => { if(active) setLoadError(friendlyError(error)); }).finally(() => { if(active) setLoadingPlan(false); });
    return () => { active = false; };
  }, [router]);

  const handleSaveProjection = async (name: string) => {
    const normalizedInput = {...input,isInvesting:input.isInvesting ?? resolveInvestmentChoice(undefined,input.expectedAnnualRate),expectedAnnualRate:input.isInvesting === false ? 0 : input.expectedAnnualRate};
    const request = { name, initialCapital: normalizedInput.initialCapital, periodicContribution: normalizedInput.periodicContribution,
      frequency: normalizedInput.contributionFrequency, years: normalizedInput.durationYears, assumedRate: normalizedInput.expectedAnnualRate,
      assumedInflation: normalizedInput.annualInflationRate, currency: normalizedInput.currency, input: normalizedInput };
    const saved = savedId ? await persistenceService.updateProjection(savedId, request) : await persistenceService.createProjection(request);
    setSavedId(saved.id); setLoadedPlanName(saved.name);
  };
  // Pure mathematical projection calculation
  const result: ProjectionResult = useMemo(() => {
    return calculateLongTermProjection(input);
  }, [input]);

  const handleUpdateInput = (partial: Partial<LongTermProjectionInput>) => {
    setInput((prev) => ({
      ...prev,
      ...partial,
    }));
  };

  const handleCurrencyChange = (newCurrency: CurrencyCode) => {
    if(newCurrency === input.currency) return;
    if(!window.confirm("La moneda no se convierte automáticamente. Se reinician los importes de esta simulación. ¿Continuar?")) return;
    setInput({...DEFAULT_INPUT, currency:newCurrency, initialCapital:0, periodicContribution:0}); setSavedId(undefined); setLoadedPlanName(null);
  };

  const tabs = [
    { id: "evolution", label: "Evolución y Desglose" },
    { id: "scenarios", label: "Escenarios y Sensibilidad" },
    { id: "table", label: "Tabla Detallada Año a Año" },
    { id: "retirement", label: "Planificación de Retiro" },
  ];

  if (loadingPlan) return <main className="workspace" role="status">Cargando plan…</main>;
  if (loadError) return <main className="workspace"><p role="alert">{loadError}</p><Link href="/proyecciones" onClick={()=>{setLoadError("");setSavedId(undefined);}} className="action">Nueva simulación</Link></main>;


  return (
    <div className="min-h-screen bg-white text-dark flex flex-col font-sans selection:bg-electric-blue selection:text-white">


      <main className="flex-1 py-8 sm:py-12 bg-surface-subtle/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header & Presets */}
          <ProjectionHeader
            currency={input.currency}
            onCurrencyChange={handleCurrencyChange}
            durationYears={input.durationYears}
            onDurationChange={(years) =>
              handleUpdateInput({ durationYears: years })
            }
          />

          {/* Save Action & Loaded Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {loadedPlanName ? (
              <div className="p-2.5 bg-electric-blue/10 border border-electric-blue/20 rounded-xs flex items-center justify-between text-xs text-electric-blue font-mono flex-1">
                <span>Proyección guardada cargada: <strong>{loadedPlanName}</strong></span>
                <button
                  type="button"
                  onClick={() => setLoadedPlanName(null)}
                  className="text-text-muted hover:text-dark cursor-pointer text-xs ml-2"
                >
                  ✕
                </button>
              </div>
            ) : <div />}

            <div className="flex flex-wrap gap-2"><AIAnalyzeButton tool="Proyección financiera" origin="/proyecciones" parameters={{...input}} results={{...result}}/><SavePlanButton
              defaultName={`Proyección ${input.durationYears} Años (${input.currency})`}
              itemTypeLabel="proyección"
              onSave={handleSaveProjection}
              draftKey="existing-projection"
              returnPath="/proyecciones"
              draft={{input}}
              onRestoreDraft={(value)=>{const restored=(value as {input:LongTermProjectionInput}).input;setInput({...restored,isInvesting:resolveInvestmentChoice(restored.isInvesting,restored.expectedAnnualRate)});}}
            /></div>
          </div>

          {/* Interactive Simulation Inputs Panel (Configure first) */}
          <ProjectionInputsPanel input={input} onChange={handleUpdateInput} />

          {/* Core Telemetry Metrics (Results calculated from inputs) */}
          <ProjectionMetrics result={result} />

          {/* Active Assumptions Pill Bar & Disclaimer */}
          <AssumptionsBar input={input} />

          {/* View Tabs Navigation */}
          <div className="pt-2">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          </div>

          {/* Tab Views */}
          <div className="pt-2">
            {activeTab === "evolution" && (
              <ProjectionEvolutionTab result={result} />
            )}

            {activeTab === "scenarios" && (
              <ProjectionScenariosTab input={input} />
            )}

            {activeTab === "table" && <ProjectionTableTab result={result} />}

            {activeTab === "retirement" && (
              <RetirementTab input={input} onApplyInput={handleUpdateInput} />
            )}
          </div>
        </div>
      </main>


    </div>
  );
}
