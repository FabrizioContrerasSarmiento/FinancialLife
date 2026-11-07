"use client";

import React, { useEffect, useRef, useState } from "react";
import { LineChart, AlertCircle } from "lucide-react";

export interface TradingViewChartProps {
  /**
   * Official TradingView symbol string, e.g. "NASDAQ:AAPL", "AMEX:SPY", "BCBA:AL30".
   * If null, undefined, or empty, a clean fallback state is displayed without inventing data.
   */
  symbol?: string | null;
  /**
   * Bar interval: "1", "5", "15", "60", "D", "W", "M". Default: "D".
   */
  interval?: string;
  /**
   * Visual theme: "light" | "dark". Default: "light" to match FinLife.
   */
  theme?: "light" | "dark";
  /**
   * Widget height in pixels or CSS units. Default: 480.
   */
  height?: number | string;
  /**
   * Widget width in pixels or CSS units. Default: "100%".
   */
  width?: number | string;
  /**
   * Enable responsive autosizing. Default: true.
   */
  autosize?: boolean;
  /**
   * Allow user to search and change symbol inside the widget. Default: false.
   */
  allowSymbolChange?: boolean;
  /**
   * Hide side drawing toolbar for a cleaner visualization experience. Default: true.
   */
  hideSideToolbar?: boolean;
  /**
   * Optional custom CSS class name for the container.
   */
  className?: string;
}

export interface TradingViewWidgetConfig {
  autosize: boolean;
  symbol: string;
  interval: string;
  timezone: string;
  theme: "light" | "dark";
  style: string;
  locale: string;
  enable_publishing: boolean;
  allow_symbol_change: boolean;
  calendar: boolean;
  hide_side_toolbar: boolean;
  hide_top_toolbar: boolean;
  support_host: string;
}

export function isTradingViewSymbolAvailable(symbol?: string | null): boolean {
  return Boolean(symbol && symbol.trim().length > 0);
}

export function getTradingViewWidgetConfig(
  symbol: string,
  options?: Partial<TradingViewChartProps>
): TradingViewWidgetConfig {
  return {
    autosize: options?.autosize ?? true,
    symbol: symbol.trim(),
    interval: options?.interval || "D",
    timezone: "America/Argentina/Buenos_Aires",
    theme: options?.theme || "light",
    style: "1",
    locale: "es",
    enable_publishing: false,
    allow_symbol_change: options?.allowSymbolChange ?? false,
    calendar: false,
    hide_side_toolbar: options?.hideSideToolbar ?? true,
    hide_top_toolbar: false,
    support_host: "https://www.tradingview.com",
  };
}

/**
 * FINLIFE Reusable TradingView Chart Component
 *
 * Implements the official TradingView Advanced Real-Time Chart widget.
 * Follows strict rules:
 * - Purely a visualization layer (no DOM scraping, no data extraction).
 * - Lifecycle-managed: dynamically injects official script on client mount, cleanly disposes on unmount.
 * - Handles missing or unconfirmed symbols with a clear fallback message.
 * - Responsive across mobile (320px) to desktop (1920px).
 */
export function TradingViewChart({
  symbol,
  interval = "D",
  theme = "light",
  height = 480,
  width = "100%",
  autosize = true,
  allowSymbolChange = false,
  hideSideToolbar = true,
  className = "",
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const requestKey = JSON.stringify([symbol, interval, theme, autosize, allowSymbolChange, hideSideToolbar, retry]);
  const hasScriptError = failedKey === requestKey;

  const cleanSymbol = symbol ? symbol.trim() : null;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !cleanSymbol) return;

    // Reset container and error state
    container.innerHTML = "";
    let active = true;

    // Create inner widget wrapper element expected by TradingView script
    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";
    container.appendChild(widgetDiv);

    // Create official embed script
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;

    const widgetConfig = getTradingViewWidgetConfig(cleanSymbol, {
      autosize,
      interval,
      theme,
      allowSymbolChange,
      hideSideToolbar,
    });

    script.innerHTML = JSON.stringify(widgetConfig);

    script.onerror = () => {
      if (active) setFailedKey(requestKey);
    };

    container.appendChild(script);

    return () => {
      active = false;
      script.onerror = null;
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [cleanSymbol, interval, theme, autosize, allowSymbolChange, hideSideToolbar, requestKey]);

  // Case 1: Symbol is missing, empty, or null (unconfirmed instrument)
  if (!cleanSymbol) {
    return (
      <div
        data-testid="tradingview-fallback"
        className={`w-full bg-white border border-line-subtle rounded-xs p-8 text-center flex flex-col items-center justify-center gap-3 ${className}`}
        style={{
          minHeight: typeof height === "number" ? `${height}px` : height,
          width,
        }}
      >
        <div className="w-10 h-10 rounded-full bg-surface-subtle text-text-muted flex items-center justify-center border border-line-subtle">
          <LineChart className="w-5 h-5 text-text-secondary" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h4 className="font-mono text-sm font-bold text-dark">
            No hay gráfico disponible para este instrumento
          </h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            Este activo no cuenta con un símbolo compatible configurado para el widget de TradingView.
          </p>
        </div>
      </div>
    );
  }

  // Case 3: Official Active TradingView Widget Container
  return (
    <div
      data-testid="tradingview-chart-container"
      className={`relative w-full max-w-full overflow-hidden bg-white border border-line-subtle rounded-xs shadow-xs ${className}`}
      style={{
        height: typeof height === "number" ? `${height}px` : height,
        width,
      }}
    >
      {hasScriptError && <div role="alert" className="absolute inset-0 z-10 bg-white p-8 flex flex-col items-center justify-center gap-4"><AlertCircle aria-hidden="true" /><p>No se pudo cargar TradingView. Revisá la conexión o los bloqueadores del navegador.</p><button className="action secondary" onClick={() => setRetry(retry + 1)}>Reintentar</button></div>}
      <div
        ref={containerRef}
        className="tradingview-widget-container w-full h-full"
        style={{ height: "100%", width: "100%" }}
      />
      <div className="absolute bottom-0 left-0 right-0 bg-white px-2 py-1 text-[10px] font-mono text-text-muted">
        <a href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(cleanSymbol)}`} target="_blank" rel="noopener noreferrer" className="underline">Gráficos de TradingView · {cleanSymbol}</a> · La disponibilidad y demora dependen del mercado.
      </div>
    </div>
  );
}
