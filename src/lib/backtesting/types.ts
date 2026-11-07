/**
 * FINLIFE FASE 11 — Backtesting Domain Types
 *
 * Defines the core types for historical strategy simulation:
 * - Strategy modes (Periodic Contribution / DCA, Initial Capital / Lump Sum, Diversified Portfolio, Strategy Comparison)
 * - Time horizons, frequencies, and multi-asset allocations
 * - Simulation points, financial risk & return metrics
 * - Educational interpretation data structures
 *
 * Decoupled from React UI, purely domain-driven.
 */

export type BacktestingStrategy =
  | "PERIODIC_CONTRIBUTION" // DCA: Aporte regular sin intentar predecir el mercado
  | "INITIAL_CAPITAL" // Lump sum: Todo el capital al inicio del período
  | "DIVERSIFIED_PORTFOLIO" // Cartera multiactivo con ponderaciones que suman 100%
  | "COMPARE_STRATEGIES"; // Comparación neutral: Aporte Periódico vs Capital Inicial

export type BacktestingFrequency = "MONTHLY" | "QUARTERLY" | "ANNUAL";

export type BacktestingPeriodPreset = "3Y" | "5Y" | "ALL" | "CUSTOM";

export type BacktestingCurrency = "USD" | "ARS";

export interface PortfolioAllocationItem {
  assetId: string;
  weightPercent: number; // 0 to 100
}

export interface BacktestingConfig {
  strategy: BacktestingStrategy;
  initialCapital: number;
  periodicContribution: number;
  frequency: BacktestingFrequency;
  currency: BacktestingCurrency;
  assetId: string;
  allocations: PortfolioAllocationItem[];
  periodPreset: BacktestingPeriodPreset;
  startDate?: string;
  endDate?: string;
  compareMode?: "LUMP_SUM_SAME_TOTAL" | "LUMP_SUM_SAME_INITIAL";
}

export interface BacktestingTimelinePoint {
  date: string;
  label: string;
  periodIndex: number;
  assetPrice?: number;
  contributionThisPeriod: number;
  totalContributed: number;
  unitsOwned: number;
  portfolioValue: number;
  netProfit: number;
  runningPeak: number;
  drawdownPercent: number;
  // Secondary strategy series for side-by-side comparison
  secondaryPortfolioValue?: number;
  secondaryTotalContributed?: number;
  secondaryDrawdownPercent?: number;
}

export interface BacktestingMetrics {
  totalContributed: number;
  finalValue: number;
  netProfit: number;
  cumulativeReturnPercent: number;
  annualizedReturnPercent: number; // CAGR
  maxDrawdownPercent: number;
  maxDrawdownPeakDate?: string;
  maxDrawdownTroughDate?: string;
  maxDrawdownRecoveryDate?: string;
  recoveryPeriodMonths: number | null;
  isRecovered: boolean;
  annualizedVolatilityPercent: number;
  totalPeriods: number;
  startDate: string;
  endDate: string;
  durationYears: number;
}

export interface BacktestingResult {
  strategy: BacktestingStrategy;
  assetName: string;
  currency: BacktestingCurrency;
  metrics: BacktestingMetrics;
  timeline: BacktestingTimelinePoint[];
  secondaryMetrics?: BacktestingMetrics;
  secondaryStrategyName?: string;
  dataSourceNotice: string;
  isDemonstrationData: boolean;
  warningNotice?: string;
}

export interface EducationalInsight {
  title: string;
  keyTakeaway: string;
  detailedExplanation: string;
  observationType:
    | "DCA_ADVANTAGE"
    | "LUMP_SUM_ADVANTAGE"
    | "DIVERSIFICATION_EFFECT"
    | "RECOVERY_OBSERVATION"
    | "HIGH_VOLATILITY"
    | "DOWNTURN_LESSON"
    | "BALANCED_OUTCOME";
}
