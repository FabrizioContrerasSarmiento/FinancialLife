"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-compat";
import {
  persistenceService,
  UnifiedHistoryItem,
  HistoryItemType,
  GoalResponse,
} from "@/lib/persistence";
import { Button } from "@/components/ui/button";
import {
  Target,
  Wallet,
  TrendingUp,
  History as HistoryIcon,
  Archive,
  Trash2,
  ExternalLink,
  Layers,
  Sparkles,
  AlertCircle,
  Loader2,
  Clock,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

type FilterTab = "ALL" | HistoryItemType;

export default function HistorialPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [data, setData] = useState<{
    items: UnifiedHistoryItem[];
    isFetching: boolean;
    error: string | null;
  }>({
    items: [],
    isFetching: true,
    error: null,
  });
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>("ALL");

  // Deletion modal state
  const [itemToDelete, setItemToDelete] = useState<UnifiedHistoryItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Fetch all history items
  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) return;

    setData((prev) => ({ ...prev, isFetching: true, error: null }));
    try {
      const summary = await persistenceService.getHistory();
      const unified = persistenceService.toUnifiedItems(summary);
      setData({ items: unified, isFetching: false, error: null });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Error al cargar el historial.";
      setData((prev) => ({ ...prev, isFetching: false, error: msg }));
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let isMounted = true;
    if (isAuthLoading || !isAuthenticated) return;

    persistenceService
      .getHistory()
      .then((summary) => {
        if (isMounted) {
          const unified = persistenceService.toUnifiedItems(summary);
          setData({ items: unified, isFetching: false, error: null });
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const msg =
            err instanceof Error ? err.message : "Error al cargar el historial.";
          setData({ items: [], isFetching: false, error: msg });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthLoading, isAuthenticated]);

  const isLoading = isAuthLoading || (isAuthenticated && data.isFetching && data.items.length === 0);
  const items = data.items;
  const error = data.error;

  // Handle Archive Goal
  const handleToggleArchive = async (item: UnifiedHistoryItem) => {
    if (item.type !== "GOAL") return;
    try {
      await persistenceService.archiveGoal(item.id);
      await loadHistory();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Error al cambiar estado del objetivo.";
      alert(msg);
    }
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      switch (itemToDelete.type) {
        case "GOAL":
          await persistenceService.deleteGoal(itemToDelete.id);
          break;
        case "BUDGET":
          await persistenceService.deleteBudget(itemToDelete.id);
          break;
        case "PROJECTION":
          await persistenceService.deleteProjection(itemToDelete.id);
          break;
        case "BACKTEST":
          await persistenceService.deleteBacktest(itemToDelete.id);
          break;
      }
      setItemToDelete(null);
      await loadHistory();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Error al eliminar el elemento.";
      alert(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter items by type
  const filteredItems = useMemo(() => {
    if (selectedFilter === "ALL") return items;
    return items.filter((i) => i.type === selectedFilter);
  }, [items, selectedFilter]);

  // Counts
  const counts = useMemo(() => {
    return {
      all: items.length,
      goals: items.filter((i) => i.type === "GOAL").length,
      budgets: items.filter((i) => i.type === "BUDGET").length,
      projections: items.filter((i) => i.type === "PROJECTION").length,
      backtests: items.filter((i) => i.type === "BACKTEST").length,
    };
  }, [items]);

  const formatDate = (isoString: string) => {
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
  };

  const getItemTypeBadge = (type: HistoryItemType) => {
    switch (type) {
      case "GOAL":
        return {
          label: "OBJETIVO",
          icon: Target,
          className: "bg-electric-blue/10 text-electric-blue border-electric-blue/20",
        };
      case "BUDGET":
        return {
          label: "PRESUPUESTO",
          icon: Wallet,
          className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
        };
      case "PROJECTION":
        return {
          label: "PROYECCIÓN",
          icon: TrendingUp,
          className: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
        };
      case "BACKTEST":
        return {
          label: "BACKTESTING",
          icon: HistoryIcon,
          className: "bg-hot-orange/10 text-hot-orange border-hot-orange/20",
        };
    }
  };

  return (
    <div className="min-h-screen bg-white text-dark flex flex-col font-sans selection:bg-electric-blue selection:text-white">


      <main className="flex-1 py-8 sm:py-12 bg-surface-subtle/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header */}
          <div className="border-b border-line-strong pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-electric-blue">
                  GESTIÓN PERSONAL
                </span>
                <span className="font-mono text-xs text-text-muted">
                  {"// HISTORIAL DE PLANES"}
                </span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-dark">
                Tus Planes Guardados
              </h1>
              <p className="mt-2 text-sm sm:text-base text-text-muted max-w-2xl leading-relaxed">
                Revisá, retomá y gestioná tus metas de ahorro, presupuestos
                personales, proyecciones patrimoniales y simulaciones históricas.
              </p>
            </div>

            {isAuthenticated && (
              <div className="flex items-center gap-2">
                <Link href="/planificador">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                    Nuevo objetivo
                  </span>
                </Link>
                <Link href="/presupuesto">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                    Nuevo presupuesto
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* GUEST BANNER */}
          {!isAuthenticated && !isAuthLoading && (
            <div className="border border-line-strong bg-white p-8 rounded-xs shadow-xs space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-electric-blue/10 text-electric-blue rounded-xs shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-heading text-xl font-bold text-dark">
                    Tu historial se sincroniza con tu cuenta gratuita
                  </h2>
                  <p className="text-sm text-text-muted leading-relaxed max-w-2xl">
                    Podés usar todas las calculadoras, planificadores y simuladores
                    de FinLife de manera 100% libre e ilimitada. Si querés guardar
                    tus planes, hacerles seguimiento y reabrirlos en cualquier momento,
                    creá tu cuenta gratuita en menos de un minuto.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-line-subtle">
                <Link href="/login?mode=register">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                    <span>Crear cuenta gratuita</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </span>
                </Link>
                <Link href="/login">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                    Iniciar sesión
                  </span>
                </Link>
                <Link href="/calculadoras">
                  <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                    Explorar herramientas sin cuenta
                  </span>
                </Link>
              </div>
            </div>
          )}

          {/* AUTHENTICATED CONTENT */}
          {isAuthenticated && (
            <>
              {/* Telemetry Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="border border-line-subtle bg-white p-4 rounded-xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-text-muted block">
                    Total Guardados
                  </span>
                  <span className="font-heading text-2xl font-black text-dark block mt-1">
                    {counts.all}
                  </span>
                </div>
                <div className="border border-line-subtle bg-white p-4 rounded-xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-electric-blue block">
                    Objetivos
                  </span>
                  <span className="font-heading text-2xl font-black text-dark block mt-1">
                    {counts.goals}
                  </span>
                </div>
                <div className="border border-line-subtle bg-white p-4 rounded-xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-emerald-600 block">
                    Presupuestos
                  </span>
                  <span className="font-heading text-2xl font-black text-dark block mt-1">
                    {counts.budgets}
                  </span>
                </div>
                <div className="border border-line-subtle bg-white p-4 rounded-xs">
                  <span className="font-mono text-[10px] uppercase font-bold text-indigo-600 block">
                    Proyecciones / Backtests
                  </span>
                  <span className="font-heading text-2xl font-black text-dark block mt-1">
                    {counts.projections + counts.backtests}
                  </span>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 border-b border-line-subtle pb-3 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setSelectedFilter("ALL")}
                  className={`px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-xs transition-colors shrink-0 ${
                    selectedFilter === "ALL"
                      ? "bg-dark text-white"
                      : "bg-surface-subtle text-text-muted hover:text-dark"
                  }`}
                >
                  Todos ({counts.all})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("GOAL")}
                  className={`px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-xs transition-colors shrink-0 ${
                    selectedFilter === "GOAL"
                      ? "bg-electric-blue text-white"
                      : "bg-surface-subtle text-text-muted hover:text-dark"
                  }`}
                >
                  Objetivos ({counts.goals})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("BUDGET")}
                  className={`px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-xs transition-colors shrink-0 ${
                    selectedFilter === "BUDGET"
                      ? "bg-emerald-700 text-white"
                      : "bg-surface-subtle text-text-muted hover:text-dark"
                  }`}
                >
                  Presupuestos ({counts.budgets})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("PROJECTION")}
                  className={`px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-xs transition-colors shrink-0 ${
                    selectedFilter === "PROJECTION"
                      ? "bg-indigo-700 text-white"
                      : "bg-surface-subtle text-text-muted hover:text-dark"
                  }`}
                >
                  Proyecciones ({counts.projections})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("BACKTEST")}
                  className={`px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-xs transition-colors shrink-0 ${
                    selectedFilter === "BACKTEST"
                      ? "bg-hot-orange text-white"
                      : "bg-surface-subtle text-text-muted hover:text-dark"
                  }`}
                >
                  Backtesting ({counts.backtests})
                </button>
              </div>

              {/* State handling: Loading, Error, Empty, List */}
              {isLoading ? (
                <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-electric-blue" />
                  <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
                    Cargando tus planes...
                  </span>
                </div>
              ) : error ? (
                <div className="border border-red-200 bg-red-50 p-6 rounded-xs flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-heading font-bold text-sm text-red-900">
                      Error al cargar el historial
                    </h3>
                    <p className="text-xs text-red-700 mt-1">{error}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadHistory}
                      className="mt-3 text-xs"
                    >
                      Reintentar
                    </Button>
                  </div>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="border border-line-subtle bg-white p-12 rounded-xs text-center space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-surface-subtle flex items-center justify-center text-text-muted">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-heading text-base font-bold text-dark">
                      {selectedFilter === "ALL"
                        ? "Todavía no guardaste ningún plan"
                        : "No tenés planes en esta categoría"}
                    </h3>
                    <p className="text-xs text-text-muted max-w-md mx-auto">
                      Podés guardar objetivos, presupuestos o simulaciones desde
                      cada herramienta con el botón &ldquo;Guardar&rdquo;.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link href="/planificador">
                      <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                        Planificador de objetivos
                      </span>
                    </Link>
                    <Link href="/presupuesto">
                      <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                        Presupuesto personal
                      </span>
                    </Link>
                    <Link href="/proyecciones">
                      <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                        Proyecciones de largo plazo
                      </span>
                    </Link>
                    <Link href="/backtesting">
                      <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-line-strong hover:border-electric-blue text-dark">
                        Backtesting histórico
                      </span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredItems.map((item) => {
                    const badge = getItemTypeBadge(item.type);
                    const BadgeIcon = badge.icon;
                    const isArchived =
                      item.type === "GOAL" &&
                      (item.raw as GoalResponse).status === "ARCHIVADO";

                    return (
                      <div
                        key={`${item.type}-${item.id}`}
                        className={`border rounded-xs p-5 bg-white transition-all hover:shadow-xs flex flex-col justify-between gap-4 ${
                          isArchived
                            ? "opacity-60 border-line-subtle bg-surface-subtle/40"
                            : "border-line-subtle hover:border-line-strong"
                        }`}
                      >
                        <div className="space-y-3">
                          {/* Top Badges */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs border ${badge.className}`}
                            >
                              <BadgeIcon className="w-3 h-3" />
                              {badge.label}
                            </span>

                            <div className="flex items-center gap-2">
                              {item.status && (
                                <span
                                  className={`font-mono text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-xs ${
                                    isArchived
                                      ? "bg-gray-200 text-gray-700"
                                      : "bg-emerald-100 text-emerald-800"
                                  }`}
                                >
                                  {item.status}
                                </span>
                              )}
                              <span className="font-mono text-[10px] text-text-muted flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDate(item.updatedAt)}
                              </span>
                            </div>
                          </div>

                          {/* Title */}
                          <h3 className="font-heading text-lg font-bold text-dark leading-snug">
                            {item.name}
                          </h3>

                          {/* Telemetry Summary */}
                          <p className="font-mono text-xs text-text-muted leading-relaxed">
                            {item.summary}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-line-subtle flex items-center justify-between gap-2">
                          <Link href={item.openUrl}>
                            <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                              <span>Abrir</span>
                              <ExternalLink className="w-3 h-3 ml-1" />
                            </span>
                          </Link>

                          <div className="flex items-center gap-1.5">
                            {item.type === "GOAL" && (
                              <button
                                type="button"
                                onClick={() => handleToggleArchive(item)}
                                title={
                                  isArchived
                                    ? "Reactivar objetivo"
                                    : "Archivar objetivo"
                                }
                                className="p-1.5 text-text-muted hover:text-dark hover:bg-surface-subtle rounded-xs transition-colors cursor-pointer"
                              >
                                <Archive className="w-4 h-4" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setItemToDelete(item)}
                              title="Eliminar plan"
                              className="p-1.5 text-text-muted hover:text-red-600 hover:bg-red-50 rounded-xs transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Deletion Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-white border border-line-strong rounded-xs max-w-sm w-full p-6 shadow-elevation space-y-4 animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center gap-2 text-red-600">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="font-heading text-base font-bold text-dark">
                ¿Eliminar este plan?
              </h3>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              Vas a eliminar{" "}
              <strong className="text-dark font-semibold">
                &ldquo;{itemToDelete.name}&rdquo;
              </strong>
              . Esta acción es definitiva y no se puede deshacer.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-line-subtle">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
              <Button
                variant="accent"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    <span>Eliminando...</span>
                  </>
                ) : (
                  <span>Eliminar plan</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
