"use client";

import { Transactions } from "@/components/dashboard";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-compat";
import {
  persistenceService,
  DashboardResponse,
  HistoryItemType,
  AlertResponse,
} from "@/lib/persistence";
import {
  Target,
  Wallet,
  TrendingUp,
  History as HistoryIcon,
  ArrowRight,
  ExternalLink,
  Plus,
  Clock,
  Layers,
  Loader2,
  AlertCircle,
} from "lucide-react";

const NEW_GOAL_HREF = "/planificador?tipo=GENERAL";

function formatRelativeTime(isoString: string): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "hace instantes";
    if (diffMins < 60)
      return `hace ${diffMins} ${diffMins === 1 ? "minuto" : "minutos"}`;
    if (diffHours < 24)
      return `hace ${diffHours} ${diffHours === 1 ? "hora" : "horas"}`;
    if (diffDays === 1) return "ayer";
    if (diffDays < 7) return `hace ${diffDays} días`;
    if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} sem`;
    return date.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return isoString;
  }
}

function formatDate(isoString: string): string {
  if (!isoString) return "-";
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return isoString;
  }
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [alertsToReview, setAlertsToReview] = useState<AlertResponse[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Authentication check with a post-login destination.
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login?next=/dashboard");
    }
  }, [isAuthLoading, isAuthenticated, router]);

  // Fetch dashboard data
  useEffect(() => {
    let isMounted = true;
    if (isAuthLoading || !isAuthenticated) return;

    persistenceService
      .getDashboard()
      .then((data) => {
        if (isMounted) {
          setDashboard(data);
          setIsFetching(false);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const msg =
            err instanceof Error
              ? err.message
              : "Error al cargar el panel personal.";
          setError(msg);
          setIsFetching(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthLoading, isAuthenticated]);

  useEffect(() => {
    if (isAuthLoading || !isAuthenticated) return;
    persistenceService.getAlerts().then((alerts) => setAlertsToReview(alerts.filter((alert) => alert.status === "UNREAD").slice(0, 3))).catch(() => setAlertsToReview([]));
  }, [isAuthLoading, isAuthenticated]);

  if (isAuthLoading || (!isAuthenticated && isFetching)) {
    return (
      <div className="min-h-screen bg-white text-dark flex flex-col justify-between font-sans">

        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-electric-blue" />
          <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Verificando credenciales...
          </span>
        </main>

      </div>
    );
  }

  const totalPlans = dashboard
    ? dashboard.activeGoalsCount +
      dashboard.budgetsCount +
      dashboard.projectionsCount +
      dashboard.backtestsCount
    : 0;

  const getActivityBadge = (type: HistoryItemType) => {
    switch (type) {
      case "GOAL":
        return {
          label: "Objetivo",
          icon: Target,
          className: "text-electric-blue bg-electric-blue/10",
        };
      case "BUDGET":
        return {
          label: "Presupuesto",
          icon: Wallet,
          className: "text-emerald-700 bg-emerald-500/10",
        };
      case "PROJECTION":
        return {
          label: "Proyección",
          icon: TrendingUp,
          className: "text-indigo-700 bg-indigo-500/10",
        };
      case "BACKTEST":
        return {
          label: "Backtesting",
          icon: HistoryIcon,
          className: "text-hot-orange bg-hot-orange/10",
        };
    }
  };

  return (
    <div className="min-h-screen bg-white text-dark flex flex-col font-sans selection:bg-electric-blue selection:text-white">


      <main className="flex-1 py-8 sm:py-12 bg-surface-subtle/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="border-b border-line-strong pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">
                  PANEL PERSONAL
                </span>
                {user?.email && (
                  <span className="font-mono text-[11px] text-text-muted">
                    {"// " + user.email}
                  </span>
                )}
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-dark">
                Tu planificación financiera
              </h1>
              <p className="text-sm sm:text-base text-text-muted max-w-2xl leading-relaxed">
                Esto es lo que estás planificando en FinLife. Un resumen claro de
                tus metas activas, presupuestos, proyecciones y simulaciones
                históricas.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link href={NEW_GOAL_HREF}>
                <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  <span>Nuevo objetivo</span>
                </span>
              </Link>
              <Link href="/mis-guardados">
                <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                  <span>Mis guardados</span>
                  <ArrowRight className="w-3 h-3 ml-1" />
                </span>
              </Link>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="border border-red-200 bg-red-50 p-5 rounded-xs flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-heading font-bold text-sm text-red-900">
                  No se pudo cargar el panel
                </h3>
                <p className="text-xs text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          <Transactions />
          {isFetching && <p role="status" className="text-sm text-text-muted">Cargando tus planes…</p>}
          {/* Activity Metrics Banner */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="border-b-2 border-electric-blue bg-white p-4">
                <span className="font-mono text-[10px] uppercase font-bold text-electric-blue block">
                  Objetivos Activos
                </span>
                <span className="font-heading text-3xl font-black text-dark block mt-1">
                  {isFetching || error ? "—" : (dashboard?.activeGoalsCount ?? 0)}
                </span>
              </div>

              <div className="border-b-2 border-emerald-600 bg-white p-4">
                <span className="font-mono text-[10px] uppercase font-bold text-emerald-700 block">
                  Presupuestos Guardados
                </span>
                <span className="font-heading text-3xl font-black text-dark block mt-1">
                  {isFetching || error ? "—" : (dashboard?.budgetsCount ?? 0)}
                </span>
              </div>

              <div className="border-b-2 border-indigo-600 bg-white p-4">
                <span className="font-mono text-[10px] uppercase font-bold text-indigo-700 block">
                  Proyecciones Guardadas
                </span>
                <span className="font-heading text-3xl font-black text-dark block mt-1">
                  {isFetching || error ? "—" : (dashboard?.projectionsCount ?? 0)}
                </span>
              </div>

              <div className="border-b-2 border-hot-orange bg-white p-4">
                <span className="font-mono text-[10px] uppercase font-bold text-hot-orange block">
                  Backtests Guardados
                </span>
                <span className="font-heading text-3xl font-black text-dark block mt-1">
                  {isFetching || error ? "—" : (dashboard?.backtestsCount ?? 0)}
                </span>
              </div>
            </div>

            <p className="font-mono text-[11px] text-text-muted leading-relaxed">
              Métricas de planes y simulaciones guardadas en tu cuenta. No
              representan patrimonio neto ni saldos bancarios reales.
            </p>
          </div>

          {alertsToReview.length > 0 && (
            <section className="border-y border-line-subtle bg-white py-5">
              <div className="flex items-center justify-between gap-4 px-1">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-electric-blue">Seguimiento</p>
                  <h2 className="mt-1 text-lg font-extrabold tracking-tight text-dark">Para revisar</h2>
                </div>
                <Link href="/alertas" className="text-xs font-bold text-electric-blue hover:underline">Ver todas</Link>
              </div>
              <div className="mt-4 divide-y divide-line-subtle border-t border-line-subtle">
                {alertsToReview.map((alert) => (
                  <Link key={alert.id} href={alert.actionUrl || "/alertas"} className="block py-3 text-sm text-dark transition-colors hover:text-electric-blue">
                    <span className="mr-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-text-muted">{alert.category}</span>
                    {alert.message}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Empty State */}
          {!isFetching && !error && totalPlans === 0 && (
            <div className="border border-line-subtle bg-white p-8 sm:p-12 text-center space-y-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-electric-blue/10 flex items-center justify-center text-electric-blue">
                <Layers className="w-7 h-7" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="font-heading text-xl font-bold text-dark">
                  Todavía no guardaste ningún plan
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  Podés empezar creando un objetivo financiero, armando tu
                  presupuesto mensual o explorando proyecciones de largo plazo.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href={NEW_GOAL_HREF}>
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                    <span>Crear objetivo</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </span>
                </Link>
                <Link href="/presupuesto">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                    Armar presupuesto
                  </span>
                </Link>
                <Link href="/calculadoras">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                    Explorar herramientas
                  </span>
                </Link>
              </div>
            </div>
          )}

          {/* Main Dashboard Layout when data exists */}
          {dashboard && totalPlans > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column (8 cols): Goals, Budgets, Projections, Backtests */}
              <div className="lg:col-span-8 space-y-8">
                {/* 1. Mis Objetivos */}
                <div className="bg-white border-t-2 border-dark p-6 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-line-subtle">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-electric-blue" />
                      <h2 className="font-heading text-base font-bold text-dark uppercase tracking-wider">
                        Mis Objetivos Activos
                      </h2>
                    </div>
                    <Link
                      href={NEW_GOAL_HREF}
                      className="font-mono text-xs text-electric-blue hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>Nuevo</span>
                      <Plus className="w-3 h-3" />
                    </Link>
                  </div>

                  {dashboard.recentGoals.length === 0 ? (
                    <div className="py-6 text-center text-xs text-text-muted">
                      No tenés objetivos activos en este momento.{" "}
                      <Link
                        href={NEW_GOAL_HREF}
                        className="text-electric-blue font-semibold hover:underline"
                      >
                        Crear nuevo objetivo →
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-line-subtle">
                      {dashboard.recentGoals.map((g) => (
                        <div
                          key={g.id}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-heading font-bold text-base text-dark">
                                {g.name}
                              </span>
                              <span className="font-mono text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-xs bg-emerald-100 text-emerald-800">
                                {g.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-text-muted">
                              <span>
                                Meta:{" "}
                                <strong className="text-dark font-semibold">
                                  {g.currency}{" "}
                                  {Number(g.targetAmount).toLocaleString()}
                                </strong>
                              </span>
                              <span>•</span>
                              <span>
                                Plazo:{" "}
                                <strong className="text-dark font-semibold">
                                  {g.deadlineYears}{" "}
                                  {g.deadlineYears === 1 ? "año" : "años"}
                                </strong>
                              </span>
                              <span>•</span>
                              <span>
                                Aporte mensual:{" "}
                                <strong className="text-dark font-semibold">
                                  {g.currency}{" "}
                                  {Number(
                                    g.periodicContribution
                                  ).toLocaleString()}
                                </strong>
                              </span>
                            </div>
                            {g.tracking && <div className="max-w-xl pt-2">
                              <div className="flex justify-between gap-3 font-mono text-[10px] text-text-muted"><span>Ahorrado: <strong className="text-dark">{g.currency} {g.tracking.savedAmount.toLocaleString()}</strong></span><span>{g.tracking.progressPercentage.toLocaleString("es-AR",{maximumFractionDigits:1})}% · Restan {g.currency} {g.tracking.remainingAmount.toLocaleString()}</span></div>
                              <div className="mt-1 h-1.5 overflow-hidden bg-line-subtle" role="progressbar" aria-label={`Progreso de ${g.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={g.tracking.progressPercentage}><div className="h-full bg-electric-blue" style={{width:`${Math.min(100,g.tracking.progressPercentage)}%`}}/></div>
                            </div>}
                          </div>

                          <Link
                            href={`/planificador?id=${g.id}`}
                            className="shrink-0"
                          >
                            <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                              <span>Ver objetivo</span>
                              <ExternalLink className="w-3 h-3 ml-1" />
                            </span>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Presupuestos y Proyecciones Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Presupuestos */}
                  <div className="bg-white border-t-2 border-emerald-600 p-5 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
                      <div className="flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-emerald-600" />
                        <h3 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                          Presupuestos
                        </h3>
                      </div>
                      <Link
                        href="/presupuesto"
                        className="font-mono text-[11px] text-emerald-700 hover:underline font-semibold"
                      >
                        Nuevo
                      </Link>
                    </div>

                    {dashboard.recentBudgets.length === 0 ? (
                      <p className="text-xs text-text-muted py-4">
                        Sin presupuestos guardados aún.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {dashboard.recentBudgets.map((b) => (
                          <div
                            key={b.id}
                            className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs flex items-center justify-between gap-3"
                          >
                            <div className="space-y-0.5">
                              <span className="font-heading font-bold text-sm text-dark block leading-tight">
                                {b.name}
                              </span>
                              <span className="font-mono text-[10px] text-text-muted block">
                                {b.currency} • Actualizado:{" "}
                                {formatDate(b.updatedAt)}
                              </span>
                            </div>
                            <Link href={`/presupuesto?id=${b.id}`}>
                              <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                                Ver
                              </span>
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Proyecciones */}
                  <div className="bg-white border-t-2 border-indigo-600 p-5 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-indigo-600" />
                        <h3 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                          Proyecciones
                        </h3>
                      </div>
                      <Link
                        href="/proyecciones"
                        className="font-mono text-[11px] text-indigo-700 hover:underline font-semibold"
                      >
                        Nueva
                      </Link>
                    </div>

                    {dashboard.recentProjections.length === 0 ? (
                      <p className="text-xs text-text-muted py-4">
                        Sin proyecciones guardadas aún.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {dashboard.recentProjections.map((p) => (
                          <div
                            key={p.id}
                            className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs flex items-center justify-between gap-3"
                          >
                            <div className="space-y-0.5">
                              <span className="font-heading font-bold text-sm text-dark block leading-tight">
                                {p.name}
                              </span>
                              <span className="font-mono text-[10px] text-text-muted block">
                                {p.years} años • {p.currency} •{" "}
                                {formatDate(p.updatedAt)}
                              </span>
                            </div>
                            <Link href={`/proyecciones?id=${p.id}`}>
                              <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                                Ver
                              </span>
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Backtesting */}
                <div className="bg-white border-t-2 border-hot-orange p-5 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
                    <div className="flex items-center gap-1.5">
                      <HistoryIcon className="w-4 h-4 text-hot-orange" />
                      <h3 className="font-heading text-sm font-bold text-dark uppercase tracking-wider">
                        Estrategias de Backtesting
                      </h3>
                    </div>
                    <Link
                      href="/backtesting"
                      className="font-mono text-[11px] text-hot-orange hover:underline font-semibold"
                    >
                      Nuevo
                    </Link>
                  </div>

                  {dashboard.recentBacktests.length === 0 ? (
                    <p className="text-xs text-text-muted py-4">
                      Sin simulaciones históricas guardadas aún.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {dashboard.recentBacktests.map((bt) => (
                        <div
                          key={bt.id}
                          className="p-3 bg-surface-subtle/50 border border-line-subtle rounded-xs flex items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <span className="font-heading font-bold text-sm text-dark block leading-tight">
                              {bt.name}
                            </span>
                            <span className="font-mono text-[10px] text-text-muted block">
                              {bt.currency} • Actualizado:{" "}
                              {formatDate(bt.updatedAt)}
                            </span>
                          </div>
                          <Link href={`/backtesting?id=${bt.id}`}>
                            <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                              Ver
                            </span>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column (4 cols): Quick Actions, Activity Feed, Historial Link */}
              <div className="lg:col-span-4 space-y-6">
                {/* Accesos Rápidos */}
                <div className="bg-white border-t-2 border-electric-blue p-5 space-y-4">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-dark">
                    Accesos rápidos
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    <Link
                      href={NEW_GOAL_HREF}
                      className="p-2.5 rounded-xs border border-line-subtle hover:border-electric-blue transition-colors flex items-center justify-between group"
                    >
                      <span className="font-sans text-xs font-semibold text-dark group-hover:text-electric-blue">
                        Nuevo objetivo financiero
                      </span>
                      <Target className="w-3.5 h-3.5 text-text-muted group-hover:text-electric-blue" />
                    </Link>

                    <Link
                      href="/presupuesto"
                      className="p-2.5 rounded-xs border border-line-subtle hover:border-emerald-600 transition-colors flex items-center justify-between group"
                    >
                      <span className="font-sans text-xs font-semibold text-dark group-hover:text-emerald-700">
                        Nuevo presupuesto personal
                      </span>
                      <Wallet className="w-3.5 h-3.5 text-text-muted group-hover:text-emerald-600" />
                    </Link>

                    <Link
                      href="/proyecciones"
                      className="p-2.5 rounded-xs border border-line-subtle hover:border-indigo-600 transition-colors flex items-center justify-between group"
                    >
                      <span className="font-sans text-xs font-semibold text-dark group-hover:text-indigo-700">
                        Nueva proyección de largo plazo
                      </span>
                      <TrendingUp className="w-3.5 h-3.5 text-text-muted group-hover:text-indigo-600" />
                    </Link>

                    <Link
                      href="/backtesting"
                      className="p-2.5 rounded-xs border border-line-subtle hover:border-hot-orange transition-colors flex items-center justify-between group"
                    >
                      <span className="font-sans text-xs font-semibold text-dark group-hover:text-hot-orange">
                        Nuevo análisis de backtesting
                      </span>
                      <HistoryIcon className="w-3.5 h-3.5 text-text-muted group-hover:text-hot-orange" />
                    </Link>
                  </div>
                </div>

                {/* Actividad Reciente */}
                <div className="bg-white border-t-2 border-line-strong p-5 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-line-subtle">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-text-muted" />
                      <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-dark">
                        Actividad reciente
                      </h3>
                    </div>
                  </div>

                  {dashboard.recentActivity.length === 0 ? (
                    <p className="text-xs text-text-muted py-2">
                      Sin actividad registrada recientemente.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.recentActivity.map((act) => {
                        const badge = getActivityBadge(act.type);
                        const Icon = badge.icon;
                        return (
                          <Link
                            key={`${act.type}-${act.id}-${act.timestamp}`}
                            href={act.targetUrl}
                            className="block p-2.5 rounded-xs hover:bg-surface-subtle transition-colors group"
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`p-1 rounded-xs shrink-0 mt-0.5 ${badge.className}`}
                              >
                                <Icon className="w-3 h-3" />
                              </span>
                              <div className="space-y-0.5 min-w-0 flex-1">
                                <p className="text-xs font-medium text-dark leading-tight group-hover:text-electric-blue truncate">
                                  {act.title}
                                </p>
                                <p className="font-mono text-[10px] text-text-muted flex items-center gap-1">
                                  <span>{act.description}</span>
                                  <span>•</span>
                                  <span>
                                    {formatRelativeTime(act.timestamp)}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Saved items card */}
                <div className="p-4 border border-line-subtle bg-surface-subtle/50 rounded-xs space-y-2">
                  <span className="font-mono text-[10px] uppercase font-bold text-electric-blue block">
                    Mis guardados
                  </span>
                  <p className="text-xs text-text-muted leading-relaxed">
                    Consultá todos tus planes, calculadoras, carteras y simulaciones
                    guardadas desde un solo lugar.
                  </p>
                  <Link
                    href="/mis-guardados"
                    className="inline-flex items-center gap-1 text-xs font-mono font-bold uppercase tracking-wider text-dark hover:text-electric-blue transition-colors pt-1"
                  >
                    <span>Ver Mis guardados</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>


    </div>
  );
}
