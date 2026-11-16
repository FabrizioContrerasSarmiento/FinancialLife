export const BCRA_ENDPOINT =
  "https://api.bcra.gob.ar/estadisticas/v4.0/monetarias";

export type IndicatorKind = "inflation" | "savings-rate";
export type RateBasis = "nominal" | "effective";

export type Indicator = {
  value: number;
  date: string;
  label: string;
  source: string;
  sourceUrl: string;
  unit: string;
  kind: string;
  detail?: string;
};

type BcraVariable = {
  idVariable?: unknown;
  descripcion?: unknown;
  periodicidad?: unknown;
  unidadExpresion?: unknown;
  moneda?: unknown;
  ultFechaInformada?: unknown;
  ultValorInformado?: unknown;
};

function rowFrom(payload: unknown, expectedId: number): BcraVariable {
  const body = payload as { results?: unknown[] };
  if (!Array.isArray(body?.results)) {
    throw new Error("Respuesta inválida del BCRA.");
  }
  const row = body.results.find(
    (item) => (item as BcraVariable)?.idVariable === expectedId,
  ) as BcraVariable | undefined;
  if (!row) throw new Error("Indicador no disponible.");
  return row;
}

function currentValue(
  row: BcraVariable,
  now: number,
  maxAgeDays: number,
): { value: number; date: string } {
  const value = row.ultValorInformado;
  const date = row.ultFechaInformada;
  const time = Date.parse(typeof date === "string" ? date : "");
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value <= -100 ||
    typeof date !== "string" ||
    !Number.isFinite(time) ||
    time > now ||
    now - time > maxAgeDays * 86_400_000
  ) {
    throw new Error("Indicador actualizado no disponible.");
  }
  return { value, date };
}

export function parseAnnualInflation(
  payload: unknown,
  now = Date.now(),
): Indicator {
  const row = rowFrom(payload, 28);
  const { value, date } = currentValue(row, now, 75);
  if (
    row.descripcion !== "Inflación interanual." ||
    row.periodicidad !== "M" ||
    row.unidadExpresion !== "En porcentaje" ||
    row.moneda !== "ML"
  ) {
    throw new Error("La serie recibida no es IPC interanual argentino.");
  }
  return {
    value,
    date,
    label: "Inflación interanual",
    source: "BCRA · IPC de INDEC",
    sourceUrl: `${BCRA_ENDPOINT}?idVariable=28`,
    unit: "% interanual",
    kind: "Histórico observado · último período publicado",
  };
}

export function parseSavingsRate(
  payload: unknown,
  basis: RateBasis = "nominal",
  now = Date.now(),
): Indicator {
  const row = rowFrom(payload, 12);
  const { value: nominalRate, date } = currentValue(row, now, 10);
  if (
    typeof row.descripcion !== "string" ||
    !/depósitos a 30 días/i.test(row.descripcion) ||
    row.periodicidad !== "D" ||
    row.unidadExpresion !== "En porcentaje nominal anual" ||
    row.moneda !== "ML"
  ) {
    throw new Error("La serie recibida no es una tasa de depósitos en ARS.");
  }
  const value =
    basis === "effective"
      ? (Math.pow(1 + nominalRate / 1_200, 12) - 1) * 100
      : nominalRate;
  return {
    value: Math.round(value * 10_000) / 10_000,
    date,
    label:
      basis === "effective"
        ? "Referencia anual equivalente de depósitos a 30 días"
        : "Tasa de depósitos a 30 días",
    source: "BCRA · entidades financieras",
    sourceUrl: `${BCRA_ENDPOINT}?idVariable=12`,
    unit: basis === "effective" ? "% efectivo anual equivalente" : "% TNA",
    kind: "Referencia de mercado en ARS · no es una tasa garantizada futura",
    detail:
      basis === "effective"
        ? `Dato publicado: ${nominalRate}% TNA; equivalente con renovación mensual.`
        : "Tasa nominal anual publicada para depósitos a 30 días.",
  };
}

export function indicatorUrl(kind: IndicatorKind): string {
  return `${BCRA_ENDPOINT}?idVariable=${kind === "inflation" ? 28 : 12}`;
}
