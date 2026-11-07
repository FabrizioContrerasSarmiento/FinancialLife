/**
 * FINLIFE Financial Engine — Core Domain Types
 * Strict, deterministic, zero-dependency financial types.
 */

export type CurrencyCode =
  | "ARS"
  | "USD"
  | "BRL"
  | "CLP"
  | "UYU"
  | "PYG"
  | "BOB"
  | "PEN"
  | "COP"
  | "MXN"
  | "CRC"
  | "DOP"
  | "GTQ"
  | "HNL"
  | "NIO"
  | "VES";

/**
 * Standard compounding and payment frequencies.
 */
export type Frequency =
  | "DAILY"
  | "WEEKLY"
  | "BIWEEKLY"
  | "MONTHLY"
  | "QUARTERLY"
  | "SEMI_ANNUALLY"
  | "YEARLY";

/**
 * Number of periods per year for each frequency.
 */
export const FREQUENCY_PERIODS_PER_YEAR: Readonly<Record<Frequency, number>> = {
  DAILY: 365,
  WEEKLY: 52,
  BIWEEKLY: 26,
  MONTHLY: 12,
  QUARTERLY: 4,
  SEMI_ANNUALLY: 2,
  YEARLY: 1,
};

/**
 * Payment or contribution timing.
 * - END_OF_PERIOD: Ordinary Annuity (pago al final del período)
 * - START_OF_PERIOD: Annuity Due (pago al comienzo del período)
 */
export type PaymentTiming = "END_OF_PERIOD" | "START_OF_PERIOD";

/**
 * Time unit for financial durations.
 */
export type TimeUnit = "DAYS" | "WEEKS" | "MONTHS" | "YEARS";

export interface Duration {
  value: number;
  unit: TimeUnit;
}

export interface DateRange {
  startDate?: string;
  endDate?: string;
  totalPeriods: number;
}

/**
 * Rate specification:
 * - Nominal: annual rate before compounding (TNA)
 * - Effective: compounded annual rate (TEA)
 * - Periodic: rate applied in a single compounding interval (i = r / n)
 */
export type RateType = "NOMINAL" | "EFFECTIVE" | "PERIODIC";

export interface Rate {
  value: number; // In decimal (e.g. 0.08 for 8%) or percentage as specified
  type: RateType;
  frequency: Frequency;
}

/**
 * Single period entry in a financial projection timeline.
 */
export interface FinancialPeriod {
  period: number;
  label?: string;
  date?: string;
  startBalance: number;
  contributions: number;
  withdrawals: number;
  growth: number;
  endBalance: number;
  cumulativeContributions: number;
  cumulativeGrowth: number;
  cumulativeWithdrawals: number;
  realBalance?: number;
}

/**
 * Standard structured financial projection result.
 */
export interface FinancialProjection {
  initialCapital: number;
  totalContributions: number;
  totalWithdrawals: number;
  totalGrowth: number;
  finalBalance: number;
  realFinalBalance?: number;
  periods: FinancialPeriod[];
}

/**
 * Financial scenario parameters.
 */
export type ScenarioName = "CONSERVATIVE" | "BASE" | "OPTIMISTIC";

export interface ScenarioDefinition {
  name: ScenarioName;
  label: string;
  annualRate: number; // in percent
  inflationRate?: number; // in percent
}

export interface ScenarioResult<T> {
  scenario: ScenarioDefinition;
  result: T;
}
