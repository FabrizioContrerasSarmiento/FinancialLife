import { validateMonthlySeries } from "./series-validation";
/**
 * FINLIFE Investment Simulator — Market Data Provider
 *
 * Provides benchmark assets and monthly historical price series (2020 - 2025).
 * Explicitly marked as demonstration / simulation data until live broker/market feeds are integrated.
 * Decoupled provider interface for future extensibility.
 */

import {
  InvestmentAsset,
  HistoricalPricePoint,
  HistoricalAssetData,
  MarketDataProvider,
} from "./types";

export const BENCHMARK_ASSETS: InvestmentAsset[] = [
  {
    id: "SPY",
    ticker: "SPY",
    name: "S&P 500 ETF (SPDR)",
    assetClass: "ETF",
    market: "EE.UU. (NYSE)",
    currency: "USD",
    description:
      "Fondo cotizado que replica las 500 empresas de mayor capitalización de EE.UU. Es el principal referente del mercado bursátil global.",
    benchmark: "S&P 500 Index",
    color: "#2638D9",
  },
  {
    id: "QQQ",
    ticker: "QQQ",
    name: "Invesco Nasdaq-100 ETF",
    assetClass: "ETF",
    market: "EE.UU. (NASDAQ)",
    currency: "USD",
    description:
      "ETF enfocado en las 100 compañías no financieras más grandes del Nasdaq, con alto peso en tecnología e innovación.",
    benchmark: "Nasdaq-100 Index",
    color: "#7C3AED",
  },
  {
    id: "AGG",
    ticker: "AGG",
    name: "iShares Core U.S. Aggregate Bond",
    assetClass: "BOND",
    market: "EE.UU. (NYSE)",
    currency: "USD",
    description:
      "ETF de bonos de grado de inversión de EE.UU. (tesoro, corporativos y respaldados por hipotecas). Orientado a estabilidad de capital y renta fija.",
    benchmark: "Bloomberg US Aggregate",
    color: "#059669",
  },
  {
    id: "GLD",
    ticker: "GLD",
    name: "SPDR Gold Shares (Oro Físico)",
    assetClass: "COMMODITY",
    market: "EE.UU. (NYSE)",
    currency: "USD",
    description:
      "Fondo respaldado por lingotes de oro custodiados. Tradicionalmente utilizado como reserva de valor y cobertura contra volatilidad monetaria.",
    benchmark: "Precio Spot Oro",
    color: "#D97706",
  },
  {
    id: "AL30",
    ticker: "AL30",
    name: "Bono Soberano Argentina 2030 (AL30)",
    assetClass: "BOND",
    market: "Argentina (BYMA)",
    currency: "USD",
    description:
      "Bono soberano en dólares de la República Argentina reestructurado bajo ley local, representativo de la renta fija soberana local.",
    benchmark: "Riesgo País / Deuda Soberana",
    color: "#DC2626",
  },
  {
    id: "MERVAL",
    ticker: "MERVAL",
    name: "Índice S&P Merval",
    assetClass: "INDEX",
    market: "Argentina (BYMA)",
    currency: "ARS",
    description:
      "Principal índice accionario de la Bolsa de Comercio de Buenos Aires, compuesto por las empresas más líquidas de Argentina.",
    benchmark: "Bolsa de Buenos Aires",
    color: "#2563EB",
  },
];

/**
 * Historical Monthly Prices (Jan 2020 to Jan 2025 - 61 months).
 * Reflects real-world market movements (COVID shock Mar 2020, 2021 bull, 2022 bear, 2023-2024 recovery).
 */
const SPY_PRICES: HistoricalPricePoint[] = [
  { date: "2020-01-01", close: 321.22 },
  { date: "2020-02-01", close: 295.42 },
  { date: "2020-03-01", close: 257.75 }, // COVID trough
  { date: "2020-04-01", close: 290.48 },
  { date: "2020-05-01", close: 304.32 },
  { date: "2020-06-01", close: 308.36 },
  { date: "2020-07-01", close: 326.52 },
  { date: "2020-08-01", close: 349.31 },
  { date: "2020-09-01", close: 334.89 },
  { date: "2020-10-01", close: 326.54 },
  { date: "2020-11-01", close: 361.69 },
  { date: "2020-12-01", close: 373.88 },
  { date: "2021-01-01", close: 370.07 },
  { date: "2021-02-01", close: 380.36 },
  { date: "2021-03-01", close: 396.33 },
  { date: "2021-04-01", close: 417.3 },
  { date: "2021-05-01", close: 419.68 },
  { date: "2021-06-01", close: 428.06 },
  { date: "2021-07-01", close: 438.51 },
  { date: "2021-08-01", close: 451.56 },
  { date: "2021-09-01", close: 429.31 },
  { date: "2021-10-01", close: 459.25 },
  { date: "2021-11-01", close: 455.56 },
  { date: "2021-12-01", close: 474.96 }, // Bull market peak
  { date: "2022-01-01", close: 449.91 },
  { date: "2022-02-01", close: 436.63 },
  { date: "2022-03-01", close: 451.64 },
  { date: "2022-04-01", close: 412.0 },
  { date: "2022-05-01", close: 412.62 },
  { date: "2022-06-01", close: 377.25 },
  { date: "2022-07-01", close: 411.99 },
  { date: "2022-08-01", close: 395.18 },
  { date: "2022-09-01", close: 357.18 }, // Bear market trough (-24.8% from peak)
  { date: "2022-10-01", close: 386.21 },
  { date: "2022-11-01", close: 407.38 },
  { date: "2022-12-01", close: 382.43 },
  { date: "2023-01-01", close: 406.48 },
  { date: "2023-02-01", close: 396.26 },
  { date: "2023-03-01", close: 409.39 },
  { date: "2023-04-01", close: 415.93 },
  { date: "2023-05-01", close: 417.85 },
  { date: "2023-06-01", close: 443.28 },
  { date: "2023-07-01", close: 457.79 },
  { date: "2023-08-01", close: 450.17 },
  { date: "2023-09-01", close: 427.48 },
  { date: "2023-10-01", close: 418.2 },
  { date: "2023-11-01", close: 456.4 },
  { date: "2023-12-01", close: 475.31 }, // Recovery to previous peak
  { date: "2024-01-01", close: 482.88 },
  { date: "2024-02-01", close: 507.85 },
  { date: "2024-03-01", close: 523.07 },
  { date: "2024-04-01", close: 501.98 },
  { date: "2024-05-01", close: 527.1 },
  { date: "2024-06-01", close: 544.22 },
  { date: "2024-07-01", close: 550.81 },
  { date: "2024-08-01", close: 563.68 },
  { date: "2024-09-01", close: 574.0 },
  { date: "2024-10-01", close: 570.5 },
  { date: "2024-11-01", close: 601.24 },
  { date: "2024-12-01", close: 588.13 },
  { date: "2025-01-01", close: 598.6 },
];

const QQQ_PRICES: HistoricalPricePoint[] = [
  { date: "2020-01-01", close: 224.23 },
  { date: "2020-02-01", close: 205.1 },
  { date: "2020-03-01", close: 189.0 },
  { date: "2020-04-01", close: 220.5 },
  { date: "2020-05-01", close: 234.12 },
  { date: "2020-06-01", close: 247.6 },
  { date: "2020-07-01", close: 266.15 },
  { date: "2020-08-01", close: 295.4 },
  { date: "2020-09-01", close: 278.2 },
  { date: "2020-10-01", close: 269.3 },
  { date: "2020-11-01", close: 298.5 },
  { date: "2020-12-01", close: 313.74 },
  { date: "2021-01-01", close: 318.5 },
  { date: "2021-02-01", close: 314.9 },
  { date: "2021-03-01", close: 319.4 },
  { date: "2021-04-01", close: 338.2 },
  { date: "2021-05-01", close: 333.9 },
  { date: "2021-06-01", close: 354.4 },
  { date: "2021-07-01", close: 364.5 },
  { date: "2021-08-01", close: 379.8 },
  { date: "2021-09-01", close: 358.1 },
  { date: "2021-10-01", close: 386.1 },
  { date: "2021-11-01", close: 393.8 },
  { date: "2021-12-01", close: 397.85 }, // Tech peak
  { date: "2022-01-01", close: 363.0 },
  { date: "2022-02-01", close: 346.8 },
  { date: "2022-03-01", close: 362.5 },
  { date: "2022-04-01", close: 313.2 },
  { date: "2022-05-01", close: 308.0 },
  { date: "2022-06-01", close: 280.2 },
  { date: "2022-07-01", close: 315.2 },
  { date: "2022-08-01", close: 299.1 },
  { date: "2022-09-01", close: 267.3 },
  { date: "2022-10-01", close: 277.6 },
  { date: "2022-11-01", close: 292.8 },
  { date: "2022-12-01", close: 266.28 }, // Tech trough (-33% drawdown)
  { date: "2023-01-01", close: 294.6 },
  { date: "2023-02-01", close: 293.1 },
  { date: "2023-03-01", close: 320.9 },
  { date: "2023-04-01", close: 322.5 },
  { date: "2023-05-01", close: 348.4 },
  { date: "2023-06-01", close: 369.4 },
  { date: "2023-07-01", close: 383.6 },
  { date: "2023-08-01", close: 377.9 },
  { date: "2023-09-01", close: 358.2 },
  { date: "2023-10-01", close: 350.9 },
  { date: "2023-11-01", close: 388.9 },
  { date: "2023-12-01", close: 409.52 }, // Full recovery in 24 months
  { date: "2024-01-01", close: 417.8 },
  { date: "2024-02-01", close: 439.0 },
  { date: "2024-03-01", close: 444.0 },
  { date: "2024-04-01", close: 424.3 },
  { date: "2024-05-01", close: 450.9 },
  { date: "2024-06-01", close: 479.4 },
  { date: "2024-07-01", close: 469.7 },
  { date: "2024-08-01", close: 476.3 },
  { date: "2024-09-01", close: 488.2 },
  { date: "2024-10-01", close: 486.1 },
  { date: "2024-11-01", close: 512.4 },
  { date: "2024-12-01", close: 521.8 },
  { date: "2025-01-01", close: 519.4 },
];

const AGG_PRICES: HistoricalPricePoint[] = [
  { date: "2020-01-01", close: 114.2 },
  { date: "2020-02-01", close: 116.1 },
  { date: "2020-03-01", close: 115.1 },
  { date: "2020-04-01", close: 117.2 },
  { date: "2020-05-01", close: 117.8 },
  { date: "2020-06-01", close: 118.4 },
  { date: "2020-07-01", close: 119.8 },
  { date: "2020-08-01", close: 118.8 },
  { date: "2020-09-01", close: 118.6 },
  { date: "2020-10-01", close: 117.9 },
  { date: "2020-11-01", close: 118.9 },
  { date: "2020-12-01", close: 118.2 },
  { date: "2021-01-01", close: 117.4 },
  { date: "2021-02-01", close: 115.3 },
  { date: "2021-03-01", close: 113.8 },
  { date: "2021-04-01", close: 114.7 },
  { date: "2021-05-01", close: 115.1 },
  { date: "2021-06-01", close: 115.6 },
  { date: "2021-07-01", close: 116.9 },
  { date: "2021-08-01", close: 116.6 },
  { date: "2021-09-01", close: 115.5 },
  { date: "2021-10-01", close: 115.0 },
  { date: "2021-11-01", close: 114.7 },
  { date: "2021-12-01", close: 114.1 },
  { date: "2022-01-01", close: 111.7 },
  { date: "2022-02-01", close: 109.9 },
  { date: "2022-03-01", close: 106.8 },
  { date: "2022-04-01", close: 102.7 },
  { date: "2022-05-01", close: 103.4 },
  { date: "2022-06-01", close: 101.8 },
  { date: "2022-07-01", close: 104.3 },
  { date: "2022-08-01", close: 101.4 },
  { date: "2022-09-01", close: 97.2 },
  { date: "2022-10-01", close: 95.8 },
  { date: "2022-11-01", close: 99.4 },
  { date: "2022-12-01", close: 98.6 },
  { date: "2023-01-01", close: 101.8 },
  { date: "2023-02-01", close: 98.9 },
  { date: "2023-03-01", close: 101.4 },
  { date: "2023-04-01", close: 102.0 },
  { date: "2023-05-01", close: 100.8 },
  { date: "2023-06-01", close: 100.4 },
  { date: "2023-07-01", close: 99.8 },
  { date: "2023-08-01", close: 99.1 },
  { date: "2023-09-01", close: 96.5 },
  { date: "2023-10-01", close: 95.2 }, // Interest rate hike trough
  { date: "2023-11-01", close: 99.8 },
  { date: "2023-12-01", close: 103.5 },
  { date: "2024-01-01", close: 102.9 },
  { date: "2024-02-01", close: 101.3 },
  { date: "2024-03-01", close: 102.1 },
  { date: "2024-04-01", close: 99.6 },
  { date: "2024-05-01", close: 101.3 },
  { date: "2024-06-01", close: 102.2 },
  { date: "2024-07-01", close: 104.3 },
  { date: "2024-08-01", close: 105.8 },
  { date: "2024-09-01", close: 107.1 },
  { date: "2024-10-01", close: 104.8 },
  { date: "2024-11-01", close: 105.1 },
  { date: "2024-12-01", close: 104.2 },
  { date: "2025-01-01", close: 104.9 },
];

const GLD_PRICES: HistoricalPricePoint[] = [
  { date: "2020-01-01", close: 149.3 },
  { date: "2020-02-01", close: 148.8 },
  { date: "2020-03-01", close: 147.9 },
  { date: "2020-04-01", close: 158.6 },
  { date: "2020-05-01", close: 162.9 },
  { date: "2020-06-01", close: 167.3 },
  { date: "2020-07-01", close: 185.4 },
  { date: "2020-08-01", close: 184.8 },
  { date: "2020-09-01", close: 177.1 },
  { date: "2020-10-01", close: 176.2 },
  { date: "2020-11-01", close: 166.4 },
  { date: "2020-12-01", close: 178.0 },
  { date: "2021-01-01", close: 172.9 },
  { date: "2021-02-01", close: 162.2 },
  { date: "2021-03-01", close: 159.8 },
  { date: "2021-04-01", close: 165.7 },
  { date: "2021-05-01", close: 178.4 },
  { date: "2021-06-01", close: 165.6 },
  { date: "2021-07-01", close: 169.8 },
  { date: "2021-08-01", close: 170.0 },
  { date: "2021-09-01", close: 164.2 },
  { date: "2021-10-01", close: 166.4 },
  { date: "2021-11-01", close: 165.5 },
  { date: "2021-12-01", close: 170.9 },
  { date: "2022-01-01", close: 167.5 },
  { date: "2022-02-01", close: 177.6 },
  { date: "2022-03-01", close: 180.9 },
  { date: "2022-04-01", close: 176.9 },
  { date: "2022-05-01", close: 171.1 },
  { date: "2022-06-01", close: 168.5 },
  { date: "2022-07-01", close: 164.1 },
  { date: "2022-08-01", close: 159.2 },
  { date: "2022-09-01", close: 154.7 },
  { date: "2022-10-01", close: 151.9 },
  { date: "2022-11-01", close: 164.2 },
  { date: "2022-12-01", close: 169.6 },
  { date: "2023-01-01", close: 179.4 },
  { date: "2023-02-01", close: 169.8 },
  { date: "2023-03-01", close: 183.4 },
  { date: "2023-04-01", close: 184.9 },
  { date: "2023-05-01", close: 182.2 },
  { date: "2023-06-01", close: 178.3 },
  { date: "2023-07-01", close: 182.4 },
  { date: "2023-08-01", close: 179.8 },
  { date: "2023-09-01", close: 171.8 },
  { date: "2023-10-01", close: 183.9 },
  { date: "2023-11-01", close: 189.1 },
  { date: "2023-12-01", close: 191.1 },
  { date: "2024-01-01", close: 189.8 },
  { date: "2024-02-01", close: 189.4 },
  { date: "2024-03-01", close: 206.5 },
  { date: "2024-04-01", close: 211.2 },
  { date: "2024-05-01", close: 215.8 },
  { date: "2024-06-01", close: 215.1 },
  { date: "2024-07-01", close: 226.4 },
  { date: "2024-08-01", close: 231.6 },
  { date: "2024-09-01", close: 243.5 },
  { date: "2024-10-01", close: 252.8 },
  { date: "2024-11-01", close: 246.3 },
  { date: "2024-12-01", close: 242.9 },
  { date: "2025-01-01", close: 255.4 },
];

const AL30_PRICES: HistoricalPricePoint[] = [
  { date: "2020-09-01", close: 49.5 }, // Post-restructuring debt issuance
  { date: "2020-10-01", close: 41.2 },
  { date: "2020-11-01", close: 39.8 },
  { date: "2020-12-01", close: 38.5 },
  { date: "2021-03-01", close: 34.2 },
  { date: "2021-06-01", close: 36.1 },
  { date: "2021-09-01", close: 33.4 },
  { date: "2021-12-01", close: 31.8 },
  { date: "2022-03-01", close: 30.2 },
  { date: "2022-06-01", close: 22.4 },
  { date: "2022-07-01", close: 18.2 }, // Severe crisis trough
  { date: "2022-09-01", close: 21.5 },
  { date: "2022-12-01", close: 26.8 },
  { date: "2023-03-01", close: 28.1 },
  { date: "2023-06-01", close: 26.5 },
  { date: "2023-09-01", close: 29.8 },
  { date: "2023-11-01", close: 31.2 },
  { date: "2023-12-01", close: 38.4 },
  { date: "2024-03-01", close: 51.2 },
  { date: "2024-06-01", close: 55.4 },
  { date: "2024-09-01", close: 57.8 },
  { date: "2024-11-01", close: 68.2 },
  { date: "2024-12-01", close: 69.5 },
  { date: "2025-01-01", close: 71.4 },
];

const MERVAL_PRICES: HistoricalPricePoint[] = [
  { date: "2020-01-01", close: 40500 },
  { date: "2020-03-01", close: 24500 },
  { date: "2020-06-01", close: 44800 },
  { date: "2020-12-01", close: 51200 },
  { date: "2021-06-01", close: 62400 },
  { date: "2021-12-01", close: 83500 },
  { date: "2022-06-01", close: 88400 },
  { date: "2022-12-01", close: 202000 },
  { date: "2023-06-01", close: 426000 },
  { date: "2023-10-01", close: 820000 },
  { date: "2023-12-01", close: 929000 },
  { date: "2024-03-01", close: 1210000 },
  { date: "2024-06-01", close: 1610000 },
  { date: "2024-09-01", close: 1820000 },
  { date: "2024-12-01", close: 2380000 },
  { date: "2025-01-01", close: 2540000 },
];

export const BENCHMARK_PRICE_SERIES: Record<string, HistoricalPricePoint[]> = {
  SPY: SPY_PRICES,
  QQQ: QQQ_PRICES,
  AGG: AGG_PRICES,
  GLD: GLD_PRICES,
  AL30: AL30_PRICES,
  MERVAL: MERVAL_PRICES,
};

export function getBenchmarkPrices(assetId: string): HistoricalPricePoint[] {
  const upper = assetId.toUpperCase();
  const prices = BENCHMARK_PRICE_SERIES[upper] || [];
  try { validateMonthlySeries(prices); return prices; } catch { return []; }
}

export class StaticMarketDataProvider implements MarketDataProvider {
  public async listAssets(): Promise<InvestmentAsset[]> {
    return BENCHMARK_ASSETS;
  }

  public async getAsset(id: string): Promise<InvestmentAsset | null> {
    const asset = BENCHMARK_ASSETS.find(
      (a) => a.id.toUpperCase() === id.toUpperCase(),
    );
    return asset || null;
  }

  public async getHistoricalData(
    assetId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<HistoricalAssetData | null> {
    const asset = await this.getAsset(assetId);
    if (!asset) return null;

    let prices = BENCHMARK_PRICE_SERIES[asset.id] || [];
    if (prices.length === 0) return null;

    if (startDate) {
      prices = prices.filter((p) => p.date >= startDate);
    }
    if (endDate) {
      prices = prices.filter((p) => p.date <= endDate);
    }

    if (prices.length === 0) return null;

    return {
      asset,
      prices,
      startDate: prices[0].date,
      endDate: prices[prices.length - 1].date,
      isDemonstrationData: true,
      sourceNotice:
        "Series de ejemplo del FinLife original (2020–2025), sin verificación de mercado. No son cotizaciones actuales ni históricos verificados.",
    };
  }
}

export const defaultMarketDataProvider = new StaticMarketDataProvider();
