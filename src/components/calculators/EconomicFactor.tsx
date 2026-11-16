"use client";

import { useState } from "react";
import type {
  Indicator,
  IndicatorKind,
  RateBasis,
} from "@/lib/economic/indicators";

export function EconomicFactor({
  onApply,
  min = 0,
  max = 100,
  kind = "inflation",
  rateBasis = "nominal",
}: {
  onApply: (value: number) => void;
  min?: number;
  max?: number;
  kind?: IndicatorKind;
  rateBasis?: RateBasis;
}) {
  const [data, setData] = useState<Indicator | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    setData(null);
    setError("");
    try {
      const response = await fetch(
        `/api/indicadores?kind=${kind}&basis=${rateBasis}`,
        { cache: "no-store" },
      );
      if (!response.ok) throw new Error();
      setData((await response.json()) as Indicator);
    } catch {
      setError("Dato no disponible · conservá el valor manual.");
    } finally {
      setLoading(false);
    }
  }

  const actionLabel =
    kind === "inflation"
      ? "Consultar IPC de Argentina"
      : "Consultar referencia de tasa en ARS";

  return (
    <div className="space-y-2 border-l-2 border-electric-blue pl-3 text-xs">
      <button
        type="button"
        disabled={loading}
        onClick={refresh}
        className="font-semibold text-electric-blue"
      >
        {loading ? "Consultando…" : actionLabel}
      </button>
      <div role="status">
        {error}
        {data && (
          <>
            <p>
              {data.label}: {data.value} {data.unit}
            </p>
            <p>
              {data.kind} · fecha {data.date}
            </p>
            {data.detail && <p>{data.detail}</p>}
            <a
              href={data.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Fuente: {data.source}
            </a>
            <button
              type="button"
              disabled={data.value < min || data.value > max}
              className="block font-semibold text-electric-blue disabled:opacity-50"
              onClick={() => onApply(data.value)}
            >
              Usar esta referencia
            </button>
            {(data.value < min || data.value > max) && (
              <p>Fuera del rango admitido por esta herramienta.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
