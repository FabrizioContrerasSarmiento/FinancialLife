"use client";

import React, { useState, useMemo } from "react";
import {
  InvestmentAsset,
  AssetClass,
  AssetFilter,
  INSTRUMENT_CATALOG,
  searchCatalog,
  ASSET_CLASS_EXPLANATIONS,
} from "@/lib/investment";
import { CurrencyCode } from "@/lib/currency/types";
import {
  Search,
  X,
  Check,
  Info,
  Database,
  AlertCircle,
  Layers,
  ArrowRight,
} from "lucide-react";

export interface AssetCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAsset: (asset: InvestmentAsset) => void;
  selectedAssetId?: string;
  requireHistoricalData?: boolean;
  currency?: CurrencyCode;
}

type CategoryTab = "ALL" | "ETF" | "BOND" | "EQUITY" | "INDEX" | "COMMODITY" | "ARGENTINA";

const CATEGORY_TABS: { id: CategoryTab; label: string }[] = [
  { id: "ALL", label: "Todos" },
  { id: "ETF", label: "ETFs" },
  { id: "BOND", label: "Bonos" },
  { id: "EQUITY", label: "Acciones" },
  { id: "INDEX", label: "Índices" },
  { id: "COMMODITY", label: "Commodities" },
  { id: "ARGENTINA", label: "Argentina" },
];

export function AssetCatalogModal({
  isOpen,
  onClose,
  onSelectAsset,
  selectedAssetId,
  requireHistoricalData = false,
  currency,
}: AssetCatalogModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryTab>("ALL");
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyCode | "ALL">(currency || "ALL");
  const [prevCurrency, setPrevCurrency] = useState(currency);

  if (prevCurrency !== currency) {
    setPrevCurrency(currency);
    if (currency) {
      setCurrencyFilter(currency);
    }
  }

  const filteredAssets = useMemo(() => {
    const filter: AssetFilter = {};

    if (activeCategory === "ARGENTINA") {
      filter.country = "AR";
    } else if (activeCategory !== "ALL") {
      filter.assetClass = activeCategory as AssetClass;
    }

    if (currencyFilter !== "ALL") {
      filter.currency = currencyFilter;
    }

    if (requireHistoricalData) {
      filter.hasHistoricalData = true;
    }

    return searchCatalog(searchQuery, filter);
  }, [searchQuery, activeCategory, currencyFilter, requireHistoricalData]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-dark/60 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="bg-white border border-line-strong rounded-xs shadow-technical w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden text-dark font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-line-subtle flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs uppercase tracking-wider text-electric-blue flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Catálogo de Instrumentos
              </span>
              <span className="text-[11px] font-mono text-text-muted">
                ({INSTRUMENT_CATALOG.length} activos disponibles)
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-dark mt-0.5">
              Buscar y Explorar Inversiones
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xs text-text-muted hover:text-dark hover:bg-surface-subtle transition-colors cursor-pointer"
            aria-label="Cerrar catálogo"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="p-4 border-b border-line-subtle bg-surface-subtle/30 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por símbolo, nombre, mercado o palabra clave (ej. Apple, SPY, Oro, S&P)..."
              className="w-full pl-9 pr-8 py-2.5 bg-white border border-line-strong rounded-xs text-xs sm:text-sm font-sans focus:outline-none focus:border-electric-blue text-dark placeholder:text-text-muted shadow-xs"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-dark p-0.5"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills & Currency */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {/* Category tabs */}
            <div className="flex flex-wrap gap-1">
              {CATEGORY_TABS.map((tab) => {
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-xs border transition-colors cursor-pointer ${
                      active
                        ? "bg-dark text-white border-dark font-bold shadow-xs"
                        : "bg-white text-text-secondary border-line-subtle hover:border-line-strong"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Currency selector */}
            <div className="flex items-center gap-1 text-[11px] font-mono text-text-muted">
              <span>Moneda:</span>
              <div className="flex border border-line-subtle rounded-xs overflow-hidden bg-white">
                {(["ALL", "USD", "ARS"] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrencyFilter(curr)}
                    className={`px-2 py-0.5 transition-colors cursor-pointer ${
                      currencyFilter === curr
                        ? "bg-electric-blue text-white font-bold"
                        : "text-text-secondary hover:bg-surface-subtle"
                    }`}
                  >
                    {curr === "ALL" ? "Todas" : curr}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 divide-y divide-line-subtle/40">
          {filteredAssets.length > 0 ? (
            filteredAssets.map((asset) => {
              const isSelected = asset.id === selectedAssetId;

              return (
                <div
                  key={asset.id}
                  onClick={() => {
                    onSelectAsset(asset);
                    onClose();
                  }}
                  className={`pt-2 pb-2.5 px-3 rounded-xs border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-electric-blue/5 border-electric-blue shadow-xs"
                      : "bg-white border-transparent hover:border-line-subtle hover:bg-surface-subtle/50"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: asset.color || "#2638D9" }}
                      />
                      <span className="font-mono font-bold text-sm text-dark">
                        {asset.symbol}
                      </span>
                      <span className="font-semibold text-xs text-dark">
                        {asset.name}
                      </span>
                      <span className="px-1.5 py-0.2 bg-dark/5 text-dark font-mono text-[10px] rounded-xs">
                        {asset.assetClass}
                      </span>
                      <span className="px-1.5 py-0.2 bg-surface-subtle text-text-muted font-mono text-[10px] rounded-xs">
                        {asset.currency}
                      </span>
                    </div>

                    <p className="text-xs text-text-secondary line-clamp-1">
                      {asset.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-text-muted">
                      <span>Mercado: {asset.market}</span>
                      {asset.benchmark && <span>Ref: {asset.benchmark}</span>}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2.5 justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-line-subtle/50">
                    {asset.dataAvailability ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-xs border border-emerald-200">
                        <Database className="w-3 h-3 text-emerald-600" />
                        Histórico 2020-2025
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted bg-surface-subtle px-2 py-0.5 rounded-xs border border-line-subtle">
                        <AlertCircle className="w-3 h-3 text-amber-600" />
                        Sin datos históricos
                      </span>
                    )}

                    <div className="p-1 rounded-xs bg-surface-subtle text-text-muted hover:text-dark">
                      {isSelected ? (
                        <Check className="w-4 h-4 text-electric-blue" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center space-y-2">
              <Search className="w-8 h-8 text-text-muted mx-auto" />
              <h4 className="font-mono font-bold text-sm text-dark">
                No se encontraron activos para &quot;{searchQuery}&quot;
              </h4>
              <p className="text-xs text-text-secondary max-w-sm mx-auto">
                Probá buscando por otro término, cambiando la categoría seleccionada o quitando el filtro de moneda.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer with beginner educational helper */}
        <div className="p-3 bg-surface-subtle/60 border-t border-line-subtle flex items-center justify-between text-xs text-text-muted">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-electric-blue shrink-0" />
            <span className="text-[11px]">
              {activeCategory !== "ALL" && activeCategory !== "ARGENTINA"
                ? ASSET_CLASS_EXPLANATIONS[activeCategory as AssetClass]
                : "Elegí cualquier instrumento del catálogo para explorar sus características y datos disponibles."}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 font-mono text-xs bg-white border border-line-subtle hover:border-dark text-dark rounded-xs cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
