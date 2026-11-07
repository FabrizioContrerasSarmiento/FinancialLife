/**
 * FINLIFE Inflation Domain — Types
 * Rigorously models inflation rates, purchasing power, real vs nominal values,
 * and future data provider contracts.
 */

import { CurrencyCode } from "../currency/types";
import { CountryCode } from "../country/types";

export type InflationPeriodType = "ANNUAL" | "MONTHLY";

export interface InflationRate {
  /** Rate in percent (e.g. 5.5 for 5.5%) */
  rate: number;
  /** Periodicity of the rate. Defaults to 'ANNUAL'. */
  period?: InflationPeriodType;
  /** Context or metadata (e.g. "IPC Indec 2024", "Expectativa personal", "Meta banco central") */
  context?: string;
}

export interface InflationScenario {
  name: string;
  annualRate: number;
  description?: string;
}

export interface YearlyPurchasingPowerPoint {
  year: number;
  nominalAmount: number;
  realPurchasingPower: number;
  futureCostEquivalent: number;
  cumulativeLossPercent: number;
}

export interface PurchasingPowerResult {
  initialAmount: number;
  annualInflationRate: number;
  years: number;
  /** Purchasing power retained in the future (real value of the original nominal amount) */
  futureRealValue: number;
  /** Nominal amount required in the future to match today's purchasing power */
  futureNominalEquivalent: number;
  /** Percentage of purchasing power lost over the period (0% to 100%) */
  lossPercentage: number;
  /** Absolute loss in purchasing power */
  lossAmount: number;
  /** Expansion factor: (1 + i)^years */
  multiplier: number;
  /** Yearly evolution data for charts and analysis */
  timeline: YearlyPurchasingPowerPoint[];
}

export interface InflationScenariosResult {
  low: PurchasingPowerResult;
  base: PurchasingPowerResult;
  high: PurchasingPowerResult;
}

/**
 * Data point specification for future inflation data feeds.
 */
export interface InflationDataPoint {
  country: CountryCode;
  currency: CurrencyCode;
  period: string; // e.g. "2024-12"
  annualRate: number; // e.g. 4.2
  monthlyRate?: number;
  source: string;
  timestamp: string;
}

/**
 * Interface abstraction for future inflation providers.
 * Pure contract: no scraping or external network requests in this phase.
 */
export interface InflationDataProvider {
  getLatestRate(country: CountryCode): Promise<InflationDataPoint>;
  getHistoricalRates(
    country: CountryCode,
    fromDate: string,
    toDate: string,
  ): Promise<InflationDataPoint[]>;
}
