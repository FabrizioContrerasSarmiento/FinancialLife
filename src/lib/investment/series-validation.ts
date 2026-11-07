import type { HistoricalPricePoint } from "./types";
export function validateMonthlySeries(prices: HistoricalPricePoint[]): void {
 if (prices.length < 2) throw new Error("No hay al menos dos observaciones mensuales para este período.");
 let previous = -1;
 for (const point of prices) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(point.date) || !Number.isFinite(point.close) || point.close <= 0) throw new Error("La serie contiene fechas o precios inválidos.");
  const date = new Date(point.date + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== point.date) throw new Error("Fecha de mercado inválida.");
  const month = date.getUTCFullYear()*12 + date.getUTCMonth();
  if (previous !== -1 && month !== previous+1) throw new Error("La referencia no contiene una serie mensual completa para este activo. No se interpolan cotizaciones faltantes.");
  previous = month;
 }
}
export function validateAlignedSeries(series: HistoricalPricePoint[][]): void {
 if (!series.length) throw new Error("No hay activos para comparar.");
 series.forEach(validateMonthlySeries);
 const first = series[0];
 if (series.some(prices => prices.length !== first.length || prices.some((point,index) => point.date !== first[index].date))) throw new Error("Las fechas de los activos no coinciden. No se usan precios de otra fecha para completar la cartera.");
}
