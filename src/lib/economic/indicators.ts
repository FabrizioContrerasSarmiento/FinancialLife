export const BCRA_ENDPOINT = 'https://api.bcra.gob.ar/estadisticas/v3.0/Monetarias';
export type Indicator = { value: number; date: string; label: string; source: string; sourceUrl: string; unit: string; kind: string };
// Match the published series description as well as its identifier: never substitute
// monthly inflation, expected inflation or a bank lending rate for annual IPC.
export function parseAnnualInflation(payload: unknown, now = Date.now()): Indicator {
  const body = payload as { results?: Array<{ descripcion?: string; valor?: unknown; fecha?: string }> };
  if (!Array.isArray(body?.results)) throw new Error('Respuesta inválida del BCRA.');
  const row = body.results.find(r => /inflaci[oó]n.*interanual/i.test(r.descripcion ?? '') && !/esperada|rem/i.test(r.descripcion ?? ''));
  const time = Date.parse(row?.fecha ?? '');
  if (!row || typeof row.valor !== 'number' || !Number.isFinite(row.valor) || row.valor <= -100 || !Number.isFinite(time) || time > now || now - time > 75 * 86400000) throw new Error('IPC interanual actualizado no disponible.');
  return { value: row.valor, date: row.fecha!, label: row.descripcion!, source: 'BCRA · IPC de INDEC', sourceUrl: BCRA_ENDPOINT, unit: '% interanual', kind: 'Histórico observado · último período publicado' };
}
