"use client";

import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import {
  CalculatorLayout,
  NumberInput,
  PercentageInput,
  CalculatorChart,
} from "@/components/calculators";
import { CurrencyCode } from "@/lib/currency/types";
import { formatCurrency, formatPercent } from "@/lib/currency/formatter";
import { ConceptHelp } from "@/components/ui/concept-help";
import { SliderWithInput } from "@/components/ui";
import { getInflationReference, getRateReference } from "@/lib/inflation";
import {
  calculateGoalPlan,
  evaluateGoalScenarios,
  GOAL_TEMPLATES,
  GoalType,
  getGoalTemplate,
} from "@/lib/goals";
import { SavePlanButton } from "@/components/persistence";
import { GoalTracking } from "@/components/goals";
import { persistenceService, type GoalStatus } from "@/lib/persistence";
import { AIAnalyzeButton } from "@/components/assistant";
import {
  Target,
  Plane,
  Car,
  Home,
  ShieldAlert,
  GraduationCap,
  Clock,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Clock3,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Plane,
  Car,
  Home,
  ShieldAlert,
  GraduationCap,
  Clock,
  Target,
};

export default function PlanificadorPage() {
  const [selectedType, setSelectedType] = useState<GoalType>("TRAVEL");
  const [goalName, setGoalName] = useState<string>("Viaje Soñado");
  const [targetAmount, setTargetAmount] = useState<number>(3500);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [targetMonths, setTargetMonths] = useState<number>(18);
  const [currentAmount, setCurrentAmount] = useState<number>(500);
  const [periodicContribution, setPeriodicContribution] = useState<number>(150);
  const [annualInflationRate, setAnnualInflationRate] = useState<number>(4.0);
  const [expectedAnnualRate, setExpectedAnnualRate] = useState<number>(6.0);
  const [loadedPlanName, setLoadedPlanName] = useState<string | null>(null);
  const [loadedGoalId, setLoadedGoalId] = useState<string | null>(null);
  const [goalStatus, setGoalStatus] = useState<GoalStatus>("ACTIVO");

  const router = useRouter();
  const [savedId, setSavedId] = useState<string | undefined>();
  const [loadError, setLoadError] = useState("");
  const [loadingPlan, setLoadingPlan] = useState(false);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) {
      const type=new URLSearchParams(window.location.search).get("tipo");
      const template=GOAL_TEMPLATES.find(t=>t.type===type);
      if(template)Promise.resolve().then(()=>{setSelectedType(template.type);setGoalName(template.defaultName);setTargetMonths(template.defaultMonths);setAnnualInflationRate(template.defaultInflationRate);setExpectedAnnualRate(template.defaultExpectedRate);});
      return;
    }
    if (!getFirebaseServices().auth.currentUser) { router.replace(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`); return; }
    let active = true;
    Promise.resolve().then(() => { if (active) setLoadingPlan(true); });
    persistenceService.getGoal(id).then(saved => {
      if (!active) return;
      setGoalName(saved.name); setTargetAmount(saved.targetAmount); setCurrency(saved.currency as CurrencyCode);
        setTargetMonths(saved.targetMonths ?? Math.round(saved.deadlineYears * 12)); setCurrentAmount(saved.currentAmount ?? 0);
        setSelectedType((saved.selectedType ?? "GENERAL") as GoalType); setPeriodicContribution(saved.periodicContribution);
        setAnnualInflationRate(saved.assumedInflation); setExpectedAnnualRate(saved.assumedReturnRate); setLoadedGoalId(saved.id);
      setGoalStatus(saved.status);
      setLoadedPlanName(saved.name); setSavedId(saved.id);
    }).catch(error => { if(active) setLoadError(friendlyError(error)); }).finally(() => { if(active) setLoadingPlan(false); });
    return () => { active = false; };
  }, [router]);

  const handleSaveGoal = async (name: string) => {
    const request = { name, targetAmount, currency, deadlineYears: targetMonths / 12, targetMonths, currentAmount, selectedType,
      periodicContribution, assumedInflation: annualInflationRate, assumedReturnRate: expectedAnnualRate, status: goalStatus };
    const saved = savedId ? await persistenceService.updateGoal(savedId, request) : await persistenceService.createGoal(request);
    setSavedId(saved.id); setLoadedPlanName(saved.name); setLoadedGoalId(saved.id);
  };
  // What-If exploration states (extraordinary variables, non-duplicated)
  const [showWhatIf, setShowWhatIf] = useState<boolean>(true);
  const [whatIfExtraLumpSum, setWhatIfExtraLumpSum] = useState<number>(0);
  const [whatIfContingencyPercent, setWhatIfContingencyPercent] =
    useState<number>(0);
  const [whatIfRateDelta, setWhatIfRateDelta] = useState<number>(0);
  const [showScenarios, setShowScenarios] = useState<boolean>(false);

  const hasWhatIfModifications =
    whatIfExtraLumpSum !== 0 ||
    whatIfContingencyPercent !== 0 ||
    whatIfRateDelta !== 0;

  const handleResetWhatIf = () => {
    setWhatIfExtraLumpSum(0);
    setWhatIfContingencyPercent(0);
    setWhatIfRateDelta(0);
  };

  // Execute pure math calculation
  const plan = calculateGoalPlan({
    name: goalName,
    type: selectedType,
    targetAmount,
    currency,
    targetMonths,
    currentAmount,
    periodicContribution,
    annualInflationRate,
    expectedAnnualRate,
  });

  // What-If simulation calculation
  const simulatedTargetAmount = Math.round(
    targetAmount * (1 + whatIfContingencyPercent / 100),
  );
  const simulatedCurrentAmount = currentAmount + whatIfExtraLumpSum;
  const simulatedExpectedRate = Math.max(
    0,
    expectedAnnualRate + whatIfRateDelta,
  );

  const simulatedPlan = calculateGoalPlan({
    name: `${goalName} (Simulación)`,
    type: selectedType,
    targetAmount: simulatedTargetAmount,
    currency,
    targetMonths,
    currentAmount: simulatedCurrentAmount,
    periodicContribution,
    annualInflationRate,
    expectedAnnualRate: simulatedExpectedRate,
  });

  const deltaFinalBalance =
    simulatedPlan.projectedFinalBalance - plan.projectedFinalBalance;
  const deltaRequiredContribution =
    simulatedPlan.requiredContribution - plan.requiredContribution;

  const scenarios = evaluateGoalScenarios({
    targetAmount,
    currency,
    targetMonths,
    currentAmount,
    periodicContribution,
    annualInflationRate,
  });

  const handleSelectTemplate = (type: GoalType) => {
    const tmpl = getGoalTemplate(type);
    setSelectedType(type);
    setGoalName(tmpl.defaultName);
    setTargetMonths(tmpl.defaultMonths);
    setAnnualInflationRate(tmpl.defaultInflationRate);
    setExpectedAnnualRate(tmpl.defaultExpectedRate);
  };

  const chartSeries = [
    {
      dataKey: "balance",
      name: "Fondos Proyectados",
      color: "#2638D9",
      fillColor: "#2638D922",
    },
    {
      dataKey: "target",
      name: "Meta con Inflación",
      color: "#FF6A00",
      type: "line" as const,
    },
  ];

  const getStatusBadge = () => {
    switch (plan.status) {
      case "ACHIEVED":
        return {
          icon: CheckCircle2,
          bgColor: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
          dotColor: "bg-emerald-500",
        };
      case "ON_TRACK":
        return {
          icon: CheckCircle2,
          bgColor:
            "bg-electric-blue/10 text-electric-blue border-electric-blue/30",
          dotColor: "bg-electric-blue",
        };
      case "AT_RISK":
        return {
          icon: AlertCircle,
          bgColor: "bg-amber-500/10 text-amber-700 border-amber-500/30",
          dotColor: "bg-amber-500",
        };
      case "BEHIND":
        return {
          icon: AlertCircle,
          bgColor: "bg-hot-orange/10 text-hot-orange border-hot-orange/30",
          dotColor: "bg-hot-orange",
        };
      case "NOT_STARTED":
      default:
        return {
          icon: Clock3,
          bgColor: "bg-surface-subtle text-text-muted border-line-subtle",
          dotColor: "bg-text-muted",
        };
    }
  };

  const statusBadge = getStatusBadge();
  const StatusIcon = statusBadge.icon;

  if (loadingPlan) return <main className="workspace" role="status">Cargando plan…</main>;
  if (loadError) return <main className="workspace"><p role="alert">{loadError}</p><Link href="/planificador" onClick={()=>{setLoadError("");setSavedId(undefined);}} className="action">Nueva simulación</Link></main>;


  return (
    <CalculatorLayout
      category="PLANIFICACIÓN // METAS & HORIZONTES"
      title="Planificador de Objetivos Financieros"
      description="Convertí cualquier meta de vida en un plan financiero con números claros. Analizá el impacto de la inflación, evaluá aportes necesarios, simulá escenarios What-If y monitoreá tu trayectoria sin registrarte."
      currency={currency}
      onCurrencyChange={setCurrency}
      toolName="planificador de objetivos"
      saveAction={loadedGoalId
        ? <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Meta guardada</span>
        : <AIAnalyzeButton tool="Planificador de objetivos" origin="/planificador" parameters={{selectedType,currency,targetAmount,targetMonths,currentAmount,periodicContribution,annualInflationRate,expectedAnnualRate}} results={{progressPercentage:plan.progressPercentage,requiredContribution:plan.requiredContribution,projectedFinalBalance:plan.projectedFinalBalance,gap:plan.gap,status:plan.statusLabel}}/>}
      disclaimer="Este simulador proyecta capital en base a matemática de valor tiempo del dinero. No garantiza rendimientos reales ni constituye asesoramiento de inversión. Las tasas e inflación son supuestos del usuario."
      inputs={
        <div className="space-y-6">
          {/* Step 1: Goal Templates Selector */}
          <div className="space-y-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block">
              1. Elegí una Plantilla de Objetivo
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GOAL_TEMPLATES.map((tmpl) => {
                const IconComponent = ICON_MAP[tmpl.iconName] || Target;
                const isSelected = selectedType === tmpl.type;
                return (
                  <button
                    key={tmpl.type}
                    type="button"
                    onClick={() => handleSelectTemplate(tmpl.type)}
                    className={`p-2.5 rounded-xs border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? "border-electric-blue bg-electric-blue/5 text-dark font-bold"
                        : "border-line-subtle bg-white text-text-muted hover:border-line-strong"
                    }`}
                  >
                    <IconComponent
                      className={`w-4 h-4 mb-2 ${
                        isSelected ? "text-electric-blue" : "text-text-muted"
                      }`}
                    />
                    <span className="font-mono text-[11px] leading-tight block">
                      {tmpl.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Goal Details Form */}
          <div className="space-y-4 pt-2 border-t border-line-subtle">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block">
                2. Parámetros del Objetivo
              </span>
              <SavePlanButton
                defaultName={goalName}
                itemTypeLabel="objetivo"
                onSave={handleSaveGoal}
                draftKey="existing-goal"
                returnPath="/planificador"
                draft={{selectedType,goalName,targetAmount,currency,targetMonths,currentAmount,periodicContribution,annualInflationRate,expectedAnnualRate}}
                onRestoreDraft={(value)=>{const p=value as {selectedType:GoalType;goalName:string;targetAmount:number;currency:CurrencyCode;targetMonths:number;currentAmount:number;periodicContribution:number;annualInflationRate:number;expectedAnnualRate:number};setSelectedType(p.selectedType);setGoalName(p.goalName);setTargetAmount(p.targetAmount);setCurrency(p.currency);setTargetMonths(p.targetMonths);setCurrentAmount(p.currentAmount);setPeriodicContribution(p.periodicContribution);setAnnualInflationRate(p.annualInflationRate);setExpectedAnnualRate(p.expectedAnnualRate);}}
              />
            </div>

            {loadedPlanName && (
              <div className="p-2.5 bg-electric-blue/10 border border-electric-blue/20 rounded-xs flex items-center justify-between text-xs text-electric-blue font-mono">
                <span>Plan guardado cargado: <strong>{loadedPlanName}</strong></span>
                <button
                  type="button"
                  onClick={() => { setLoadedPlanName(null); setLoadedGoalId(null); }}
                  className="text-text-muted hover:text-dark cursor-pointer text-xs ml-2"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="goal-name"
                className="font-mono text-[11px] font-semibold text-text-muted uppercase block"
              >
                Nombre del Plan
              </label>
              <input
                id="goal-name"
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="w-full bg-white border border-line-strong text-dark font-sans text-sm font-semibold px-3 py-2 rounded-xs focus:outline-none focus:border-electric-blue"
              />
            </div>

            <NumberInput
              label="Costo Hoy (Precio Actual)"
              hint="Presupuesto a precios de hoy"
              value={targetAmount}
              onChange={setTargetAmount}
              prefix={currency}
              min={1}
              step={100}
            />

            <NumberInput
              label="Capital Ahorrado Inicial"
              hint="Fondos ya reunidos para esta meta"
              value={currentAmount}
              onChange={setCurrentAmount}
              prefix={currency}
              min={0}
              step={100}
            />

            <NumberInput
              label="Aporte Periódico Planificado"
              hint="Ahorro mensual previsto"
              value={periodicContribution}
              onChange={setPeriodicContribution}
              prefix={currency}
              min={0}
              step={50}
            />

            {/* Target horizon in months (Slider + Input numérico editable hasta 50 años) */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-baseline">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="target-months-slider"
                    className="font-mono text-xs font-bold uppercase tracking-wider text-dark"
                  >
                    Plazo
                  </label>
                  <ConceptHelp
                    term="Plazo del objetivo"
                    description="El tiempo total durante el cual vas a ahorrar o invertir para concretar tu meta."
                  />
                </div>
                <span className="font-mono text-[10px] text-text-muted">
                  Meta: {plan.goal.targetDate} ({(targetMonths / 12).toFixed(1)}{" "}
                  años)
                </span>
              </div>
              <SliderWithInput
                id="target-months-slider"
                value={targetMonths}
                onChange={setTargetMonths}
                min={3}
                max={600}
                step={3}
                unit="m"
                inputWidthClass="w-20"
                sliderColorClass="accent-electric-blue"
                marks={[
                  { value: 6, label: "6m" },
                  { value: 12, label: "1a" },
                  { value: 60, label: "5a" },
                  { value: 120, label: "10a" },
                  { value: 300, label: "25a" },
                  { value: 600, label: "50a" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <PercentageInput
                label="Inflación Estimada"
                hint="Anual constante"
                value={annualInflationRate}
                onChange={setAnnualInflationRate}
                min={0}
                max={150}
                step={0.5}
                conceptHelp={{
                  term: "Inflación estimada",
                  description:
                    "Aumento general de precios proyectado para estimar cuánto costará esta meta en el futuro.",
                  reference: getInflationReference(currency),
                }}
              />
              <PercentageInput
                label="Rendimiento Esperado"
                hint="Tasa anual de inversión"
                value={expectedAnnualRate}
                onChange={setExpectedAnnualRate}
                min={0}
                max={50}
                step={0.5}
                conceptHelp={{
                  term: "Rendimiento anual esperado",
                  description:
                    "La ganancia anual que estimás obtener invirtiendo los ahorros de este plan.",
                  reference: getRateReference(currency),
                }}
              />
            </div>
          </div>
        </div>
      }
      results={
        <div className="space-y-6">
          {loadedGoalId && (
            <GoalTracking
              goalId={loadedGoalId}
              goalName={goalName}
              currency={currency}
              targetAmount={targetAmount}
              category={selectedType}
              status={goalStatus}
              onStatusChange={setGoalStatus}
            />
          )}
          {/* Main Status & Trajectory Card */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Target className="w-4 h-4 text-electric-blue" />
                Diagnóstico de Trayectoria
              </span>

              {/* Status Badge */}
              <div
                className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-xs border ${statusBadge.bgColor}`}
                aria-label={`Estado del objetivo: ${plan.statusLabel}`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${statusBadge.dotColor}`}
                />
                <StatusIcon className="w-3.5 h-3.5" />
                <span>{plan.statusLabel}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="font-mono text-xs text-text-muted uppercase">
                Capital Proyectado al Plazo ({targetMonths} meses):
              </span>
              <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
                {formatCurrency(plan.projectedFinalBalance, currency)}
              </div>
            </div>

            {/* Progress Bar & Contextual Progress */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between items-baseline font-mono text-xs">
                <span className="text-text-muted">
                  Progreso actual:{" "}
                  <strong className="text-dark font-bold">
                    {formatCurrency(currentAmount, currency)}
                  </strong>
                </span>
                <span className="font-bold text-electric-blue">
                  {plan.progressPercentage.toFixed(1)}% de meta presente
                </span>
              </div>
              <div className="w-full bg-line-subtle h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-electric-blue h-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, plan.progressPercentage)}%`,
                  }}
                />
              </div>
            </div>

            <p className="text-xs text-text-muted leading-relaxed pt-1">
              {plan.statusDescription}
            </p>
          </div>

          {/* Key Metric Breakdown Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Required Saving */}
            <div className="border border-line-subtle p-4 rounded-xs bg-white space-y-1">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase">
                Aporte Requerido
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-dark">
                {formatCurrency(plan.requiredContribution, currency)}
                <span className="text-xs text-text-muted font-normal">
                  /mes
                </span>
              </p>
              <span className="text-[11px] text-text-muted block">
                Para cubrir meta en {targetMonths}m
              </span>
            </div>

            {/* Target adjusted for inflation */}
            <div className="border border-line-subtle p-4 rounded-xs bg-white space-y-1">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase">
                Meta con Inflación
              </span>
              <p className="font-mono text-xl sm:text-2xl font-bold text-hot-orange">
                {formatCurrency(plan.targetAmountFuture, currency)}
              </p>
              <span className="text-[11px] text-text-muted block">
                Hoy: {formatCurrency(plan.targetAmountToday, currency)}
              </span>
            </div>

            {/* Gap / Surplus */}
            <div className="border border-line-subtle p-4 rounded-xs bg-white space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-text-muted uppercase">
                  {plan.gap > 0 ? "Déficit Estimado" : "Superávit Estimado"}
                </span>
                <ConceptHelp
                  term={
                    plan.gap > 0
                      ? "Déficit del objetivo"
                      : "Superávit del objetivo"
                  }
                  description={
                    plan.gap > 0
                      ? "La diferencia que te faltaría alcanzar para cubrir la meta en el tiempo previsto."
                      : "El monto adicional que tendrías por encima de la meta fijada."
                  }
                />
              </div>
              <p
                className={`font-mono text-xl sm:text-2xl font-bold ${
                  plan.gap > 0 ? "text-hot-orange" : "text-emerald-600"
                }`}
              >
                {plan.gap > 0
                  ? `-${formatCurrency(plan.gap, currency)}`
                  : `+${formatCurrency(Math.abs(plan.gap), currency)}`}
              </p>
              <span className="text-[11px] text-text-muted block">
                {plan.gap > 0
                  ? `Faltan ${formatCurrency(plan.additionalContributionNeeded, currency)}/m`
                  : "Meta 100% cubierta"}
              </span>
            </div>
          </div>

          {/* Interactive What-If Controls */}
          <div className="border border-line-subtle bg-white p-5 rounded-xs space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-2">
              <div className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-electric-blue" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                  Exploración What-If: Variables Extraordinarias
                </span>
                <ConceptHelp
                  term="Simulador What-If"
                  description="Permite explorar cómo impactan factores complementarios: inyecciones extraordinarias de capital, imprevistos o sobrecostos en la meta, y fluctuaciones en la tasa de retorno."
                />
              </div>
              <div className="flex items-center gap-2">
                {hasWhatIfModifications && (
                  <button
                    type="button"
                    onClick={handleResetWhatIf}
                    className="inline-flex items-center gap-1 font-mono text-xs text-text-muted hover:text-dark px-2 py-0.5 rounded-xs border border-line-subtle hover:border-line-strong transition-colors"
                    title="Restablecer simulación a valores base"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restablecer</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowWhatIf(!showWhatIf)}
                  className="font-mono text-xs text-electric-blue hover:text-dark font-semibold"
                >
                  {showWhatIf ? "▲ Ocultar" : "▼ Ajustar"}
                </button>
              </div>
            </div>

            {showWhatIf && (
              <div className="space-y-5 pt-1">
                {/* 1. Inyección Extraordinaria */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="text-dark font-semibold">
                        Inyección Extraordinaria / Bono Único
                      </span>
                      <ConceptHelp
                        term="Inyección extraordinaria"
                        description="Monto único de dinero adicional (aguinaldo, bono laboral o venta de un bien) que podés sumar hoy a esta meta."
                      />
                    </div>
                    <strong className="text-electric-blue">
                      +{formatCurrency(whatIfExtraLumpSum, currency)}
                    </strong>
                  </div>
                  <SliderWithInput
                    id="what-if-lump-sum"
                    value={whatIfExtraLumpSum}
                    onChange={setWhatIfExtraLumpSum}
                    min={0}
                    max={Math.max(targetAmount * 1.5, 5000)}
                    step={targetAmount > 10000 ? 500 : 50}
                    unit={currency}
                    unitPosition="prefix"
                    inputWidthClass="w-24"
                    sliderColorClass="accent-electric-blue"
                    marks={[
                      { value: 0, label: "$0 (Sin bono)" },
                      {
                        value: Math.round(targetAmount * 0.25),
                        label: "+25% meta",
                      },
                      {
                        value: Math.round(targetAmount * 0.5),
                        label: "+50% meta",
                      },
                      {
                        value: Math.round(targetAmount),
                        label: "+100% meta",
                      },
                    ]}
                  />
                </div>

                {/* 2. Margen de Sobrecostos / Imprevistos */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="text-dark font-semibold">
                        Margen de Sobrecostos / Contingencia
                      </span>
                      <ConceptHelp
                        term="Margen de sobrecostos"
                        description="Porcentaje adicional de seguridad por imprevistos o encarecimiento del costo de tu meta respecto al presupuesto original."
                      />
                    </div>
                    <strong
                      className={
                        whatIfContingencyPercent > 0
                          ? "text-amber-700"
                          : "text-text-muted"
                      }
                    >
                      +{whatIfContingencyPercent}% (
                      {formatCurrency(simulatedTargetAmount, currency)})
                    </strong>
                  </div>
                  <SliderWithInput
                    id="what-if-contingency"
                    value={whatIfContingencyPercent}
                    onChange={setWhatIfContingencyPercent}
                    min={0}
                    max={40}
                    step={5}
                    unit="%"
                    inputWidthClass="w-20"
                    sliderColorClass="accent-amber-600"
                    marks={[
                      { value: 0, label: "+0% (Base)" },
                      { value: 10, label: "+10%" },
                      { value: 20, label: "+20%" },
                      { value: 30, label: "+30%" },
                      { value: 40, label: "+40%" },
                    ]}
                  />
                </div>

                {/* 3. Variación de Rendimiento de Inversión */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="text-dark font-semibold">
                        Shock / Variación en Rentabilidad Anual
                      </span>
                      <ConceptHelp
                        term="Variación en rentabilidad"
                        description="Evalúa qué ocurriría si el rendimiento de tus inversiones supera o rinde por debajo de tu tasa esperada original."
                      />
                    </div>
                    <strong
                      className={
                        whatIfRateDelta > 0
                          ? "text-emerald-700"
                          : whatIfRateDelta < 0
                            ? "text-rose-700"
                            : "text-text-muted"
                      }
                    >
                      {whatIfRateDelta > 0
                        ? `+${whatIfRateDelta}%`
                        : `${whatIfRateDelta}%`}{" "}
                      (Tasa final: {simulatedExpectedRate.toFixed(1)}%)
                    </strong>
                  </div>
                  <SliderWithInput
                    id="what-if-rate-delta"
                    value={whatIfRateDelta}
                    onChange={setWhatIfRateDelta}
                    min={-4}
                    max={4}
                    step={0.5}
                    unit="%"
                    inputWidthClass="w-20"
                    sliderColorClass="accent-purple-600"
                    marks={[
                      { value: -4, label: "-4%" },
                      { value: -2, label: "-2%" },
                      { value: 0, label: "0% (Base)" },
                      { value: 2, label: "+2%" },
                      { value: 4, label: "+4%" },
                    ]}
                  />
                </div>

                {/* Live Comparison Card */}
                <div className="mt-4 p-4 rounded-xs border border-electric-blue/20 bg-electric-blue/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-electric-blue" />
                      Impacto Comparativo en Tiempo Real
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-xs border ${
                        hasWhatIfModifications
                          ? "bg-electric-blue text-white border-electric-blue"
                          : "bg-surface-subtle text-text-muted border-line-subtle"
                      }`}
                    >
                      {hasWhatIfModifications
                        ? "Simulación Activa"
                        : "Valores Base"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white p-2.5 rounded-xs border border-line-subtle space-y-0.5">
                      <span className="text-[10px] font-mono text-text-muted block">
                        Saldo Final Proyectado
                      </span>
                      <span className="font-mono text-sm font-bold text-dark block">
                        {formatCurrency(
                          simulatedPlan.projectedFinalBalance,
                          currency,
                        )}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-semibold block ${
                          deltaFinalBalance >= 0
                            ? "text-emerald-700"
                            : "text-rose-700"
                        }`}
                      >
                        {deltaFinalBalance >= 0 ? "+" : ""}
                        {formatCurrency(deltaFinalBalance, currency)} vs. base
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xs border border-line-subtle space-y-0.5">
                      <span className="text-[10px] font-mono text-text-muted block">
                        Aporte Mensual Necesario
                      </span>
                      <span className="font-mono text-sm font-bold text-dark block">
                        {formatCurrency(
                          simulatedPlan.requiredContribution,
                          currency,
                        )}
                        /m
                      </span>
                      <span
                        className={`text-[10px] font-mono font-semibold block ${
                          deltaRequiredContribution <= 0
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        {deltaRequiredContribution <= 0
                          ? `Ahorrás ${formatCurrency(Math.abs(deltaRequiredContribution), currency)}/m`
                          : `+${formatCurrency(deltaRequiredContribution, currency)}/m necesario`}
                      </span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xs border border-line-subtle space-y-0.5">
                      <span className="text-[10px] font-mono text-text-muted block">
                        Estado de la Meta
                      </span>
                      <span className="font-mono text-sm font-bold text-dark block">
                        {simulatedPlan.statusLabel}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted block">
                        {simulatedPlan.gap <= 0
                          ? `Superávit: +${formatCurrency(Math.abs(simulatedPlan.gap), currency)}`
                          : `Brecha: ${formatCurrency(simulatedPlan.gap, currency)}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Milestones Timeline */}
          <div className="border border-line-subtle bg-white p-5 rounded-xs space-y-3">
            <div className="flex items-center justify-between border-b border-line-subtle pb-2">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark block">
                  Hitos Intermedios del Plan
                </span>
                <ConceptHelp
                  term="Hitos del plan"
                  description="Etapas porcentuales (25%, 50%, 75%, 100%) para monitorear tu avance hacia la meta final."
                />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {plan.milestones.map((m) => (
                <div
                  key={m.percentage}
                  className={`p-3 rounded-xs border text-left space-y-1 ${
                    m.achieved
                      ? "bg-emerald-50 border-emerald-300"
                      : "bg-surface-subtle/50 border-line-subtle"
                  }`}
                >
                  <div className="flex justify-between items-center font-mono text-[11px]">
                    <span className="font-bold text-dark">{m.percentage}%</span>
                    {m.achieved && (
                      <span className="text-[10px] text-emerald-700 font-bold">
                        ✓ Logrado
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-sm font-extrabold text-dark">
                    {formatCurrency(m.amount, currency)}
                  </div>
                  <div className="text-[10px] text-text-muted">
                    {m.achieved
                      ? "Fondos disponibles"
                      : m.monthsNeeded < 9999
                        ? `En ~${m.monthsNeeded} meses`
                        : "Requiere ahorro"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scenarios Comparison Section */}
          <div className="border border-line-subtle bg-white p-5 rounded-xs space-y-3">
            <div className="flex items-center justify-between border-b border-line-subtle pb-2">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                  Comparativa de Escenarios
                </span>
                <ConceptHelp
                  term="Escenarios de rendimiento"
                  description="Compara cómo cambiaría el resultado final si los rendimientos anuales fueran más conservadores o más optimistas."
                />
              </div>
              <button
                type="button"
                onClick={() => setShowScenarios(!showScenarios)}
                className="font-mono text-xs text-electric-blue hover:text-dark font-semibold"
              >
                {showScenarios ? "▲ Ocultar" : "▼ Ver Sensibilidad"}
              </button>
            </div>

            {showScenarios && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs space-y-1">
                  <span className="font-mono text-[10px] text-text-muted uppercase block">
                    Conservador (3% anual)
                  </span>
                  <span className="font-mono text-base font-extrabold text-dark block">
                    {formatCurrency(
                      scenarios.conservative.projectedFinalBalance,
                      currency,
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-text-muted block">
                    Aporte nec:{" "}
                    {formatCurrency(
                      scenarios.conservative.requiredContribution,
                      currency,
                    )}
                    /m
                  </span>
                </div>

                <div className="p-3 bg-electric-blue/5 border border-electric-blue/30 rounded-xs space-y-1">
                  <span className="font-mono text-[10px] text-electric-blue uppercase font-bold block">
                    Base ({expectedAnnualRate}% anual)
                  </span>
                  <span className="font-mono text-base font-extrabold text-dark block">
                    {formatCurrency(plan.projectedFinalBalance, currency)}
                  </span>
                  <span className="font-mono text-[11px] text-text-muted block">
                    Aporte nec:{" "}
                    {formatCurrency(plan.requiredContribution, currency)}/m
                  </span>
                </div>

                <div className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs space-y-1">
                  <span className="font-mono text-[10px] text-text-muted uppercase block">
                    Optimista (9% anual)
                  </span>
                  <span className="font-mono text-base font-extrabold text-dark block">
                    {formatCurrency(
                      scenarios.optimistic.projectedFinalBalance,
                      currency,
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-text-muted block">
                    Aporte nec:{" "}
                    {formatCurrency(
                      scenarios.optimistic.requiredContribution,
                      currency,
                    )}
                    /m
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Projection Chart */}
          <div className="border border-line-subtle p-6 rounded-xs bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                  Proyección del Plan en el Tiempo
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Evolución mensual del capital acumulado vs trayectoria del
                  objetivo con inflación
                </p>
              </div>
            </div>

            <CalculatorChart
              data={
                plan.projection.timeline as unknown as Array<
                  Record<string, unknown>
                >
              }
              xAxisKey="period"
              series={chartSeries}
              type="area"
              height={280}
              currencySymbol=""
              xAxisFormatter={(m) => `Mes ${m}`}
              tooltipFormatter={(val, name) => [
                formatCurrency(val, currency),
                name,
              ]}
            />
          </div>

          {/* Explicit Transparent Assumptions */}
          <div className="bg-surface-subtle p-4 rounded-xs border border-line-subtle space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-dark">
              <HelpCircle className="w-3.5 h-3.5 text-text-muted" />
              <span>Supuestos Matemáticos del Plan</span>
            </div>
            <p className="text-text-muted leading-relaxed">
              {plan.feasibilitySummary}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 font-mono text-[10px] text-text-muted border-t border-line-subtle">
              <span>Moneda: {currency}</span>
              <span>Tasa rendimiento: {formatPercent(expectedAnnualRate)}</span>
              <span>
                Inflación estimada: {formatPercent(annualInflationRate)}
              </span>
              <span>Horizonte: {targetMonths} meses</span>
            </div>
          </div>
        </div>
      }
    />
  );
}
