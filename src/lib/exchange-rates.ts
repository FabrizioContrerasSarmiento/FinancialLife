import { CurrencyRegistry } from "./currency/registry";
export const EXCHANGE_ENDPOINT = "https://open.er-api.com/v6/latest/USD";
export type ExchangeQuote = { from: string; to: string; rate: number; updatedAt: string | null; source: string; sourceUrl: string; kind: string };
export function validCurrency(code: string) { return CurrencyRegistry.getSupportedCurrencies(true).some(c=>c.code === code); }
export function parseExchangeQuote(payload: unknown, from: string, to: string, now = Date.now()): ExchangeQuote {
  if (!validCurrency(from) || !validCurrency(to)) throw new Error("Moneda no admitida.");
  if (!payload || typeof payload !== "object") throw new Error("Respuesta de cotizaciones inválida.");
  const p=payload as Record<string,unknown>;
  if(p.result!=="success" || p.base_code!=="USD" || !p.rates || typeof p.rates!=="object") throw new Error("Cotizaciones no disponibles.");
  const rates=p.rates as Record<string,unknown>;const a=rates[from],b=rates[to];
  if(rates.USD!==1 || typeof a!=="number" || typeof b!=="number" || !Number.isFinite(a) || !Number.isFinite(b) || a<=0 || b<=0) throw new Error("El proveedor no informa este par de monedas.");
  const timestamp=p.time_last_update_unix;
  if(typeof timestamp!=="number" || !Number.isInteger(timestamp) || timestamp*1000>now+600000 || now-timestamp*1000>72*3600000) throw new Error("La fecha de cotización está vencida o es inválida.");
  const rate=b/a;
  if(!Number.isFinite(rate)||rate<=0) throw new Error("Tipo de cambio inválido.");
  return {from,to,rate,updatedAt:new Date(timestamp*1000).toISOString(),source:"ExchangeRate-API Open Access",sourceUrl:"https://www.exchangerate-api.com/docs/free",kind:"Referencia indicativa diaria; no es cotización oficial, blue ni precio de operación"};
}
