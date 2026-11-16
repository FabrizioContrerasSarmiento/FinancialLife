import {
  indicatorUrl,
  parseAnnualInflation,
  parseSavingsRate,
  type IndicatorKind,
  type RateBasis,
} from "@/lib/economic/indicators";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const kind = (url.searchParams.get("kind") ?? "inflation") as IndicatorKind;
  const basis = (url.searchParams.get("basis") ?? "nominal") as RateBasis;
  if (!['inflation', 'savings-rate'].includes(kind) || !['nominal', 'effective'].includes(basis)) {
    return Response.json({ error: "Indicador inválido." }, { status: 400 });
  }
  try {
    const response = await fetch(indicatorUrl(kind), {
      cache: "no-store",
      headers: { "Accept-Language": "es-AR" },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error("Proveedor no disponible");
    const payload: unknown = await response.json();
    const indicator =
      kind === "inflation"
        ? parseAnnualInflation(payload)
        : parseSavingsRate(payload, basis);
    return Response.json(indicator, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      {
        error:
          kind === "inflation"
            ? "IPC interanual no disponible. Conservá tu valor manual."
            : "Referencia de tasa no disponible. Conservá tu valor manual.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
