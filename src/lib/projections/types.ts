/**
 * FINLIFE Long-Term Projection Domain — Types
 *
 * Deterministic domain model for mathematical multi-year wealth accumulation,
 * real vs nominal purchasing power, scenario exploration, and sensitivity.
 * Completely decoupled from React, UI components, backend APIs, and databases.
 */

import { CurrencyCode, Frequency } from "../finance/types";

export type ContributionGrowthStrategy = "CONSTANT" | "GROWING";

export interface ContributionPause {
  startYear: number;
  endYear: number;
}

export interface WithdrawalPlan {
  startYear: number;
  annualAmount: number;
}

export interface LongTermProjectionInput {
  isInvesting?: boolean;
  retirement?: {currentAge:number;targetAge:number;safeWithdrawalRate:number};
  initialCapital: number;
  periodicContribution: number;
  contributionFrequency: Frequency;
  durationYears: number;
  expectedAnnualRate: number; // in percent (e.g. 7 for 7%)
  annualInflationRate: number; // in percent (e.g. 3 for 3%)
  currency: CurrencyCode;
  contributionGrowthStrategy?: ContributionGrowthStrategy;
  annualContributionGrowthRate?: number; // in percent (e.g. 3 for 3% annual raise)
  compoundingFrequency?: Frequency;
  pauses?: ContributionPause[];
  withdrawals?: WithdrawalPlan[];
  targetGoalAmount?: number; // optional target to compute goal milestones & gap
}

export interface ProjectionPeriodPoint {
  period: number;
  year: number;
  label: string;
  startingBalance: number;
  contributions: number;
  withdrawals: number;
  growth: number;
  endingBalance: number;
  cumulativeContributions: number;
  cumulativeGrowth: number;
  cumulativeWithdrawals: number;
  inflationAdjustedValue: number; // Real purchasing power in today's money
  purchasingPowerLossPercent: number; // Percentage lost to inflation
}

export interface MonthlyProjectionPoint {
  month: number;
  year: number;
  label: string;
  nominalBalance: number;
  realBalance: number;
  contributions: number;
  growth: number;
}

export interface ProjectionMilestone {
  id: string;
  label: string;
  targetAmount: number;
  yearAchieved: number | null;
  monthAchieved: number | null;
  isAchieved: boolean;
  type: "PERCENTAGE_OF_GOAL" | "CAPITAL_THRESHOLD";
}

export interface ProjectionGoalFeasibility {
  targetAmountToday: number;
  futureTargetNominal: number;
  gapNominal: number; // Target - Final (positive = deficit, negative = surplus)
  gapReal: number;
  isReachedNominal: boolean;
  isReachedReal: boolean;
  feasibilitySummary: string;
}

export interface ProjectionResult {
  initialCapital: number;
  totalContributions: number;
  totalWithdrawals: number;
  totalGrowth: number;
  nominalFinalValue: number;
  realFinalValue: number;
  durationYears: number;
  annualRate: number;
  inflationRate: number;
  currency: CurrencyCode;
  contributionFrequency: Frequency;
  growthMultiplier: number; // nominalFinalValue / (initialCapital + totalContributions)
  contributionsSharePercent: number; // (totalContributions / nominalFinalValue) * 100
  growthSharePercent: number; // (totalGrowth / nominalFinalValue) * 100
  initialSharePercent: number; // (initialCapital / nominalFinalValue) * 100
  purchasingPowerRatio: number; // realFinalValue / nominalFinalValue
  purchasingPowerLossAmount: number; // nominalFinalValue - realFinalValue
  yearlyEvolution: ProjectionPeriodPoint[];
  monthlyEvolution?: MonthlyProjectionPoint[];
  milestones: ProjectionMilestone[];
  goalFeasibility?: ProjectionGoalFeasibility;
}

export interface ScenarioDefinition {
  name: "CONSERVATIVE" | "BASE" | "OPTIMISTIC" | string;
  label: string;
  annualRate: number;
  annualInflationRate: number;
}

export interface ScenarioComparison {
  conservative: ProjectionResult;
  base: ProjectionResult;
  optimistic: ProjectionResult;
  deltaNominal: number; // optimistic.nominalFinalValue - conservative.nominalFinalValue
  deltaReal: number; // optimistic.realFinalValue - conservative.realFinalValue
  summary: string;
}

export interface RateSensitivityPoint {
  rate: number;
  nominalFinal: number;
  realFinal: number;
  totalGrowth: number;
}

export interface ContributionSensitivityPoint {
  contribution: number;
  nominalFinal: number;
  realFinal: number;
  totalContributions: number;
  totalGrowth: number;
}

export interface TimeSensitivityPoint {
  years: number;
  nominalFinal: number;
  realFinal: number;
  totalContributions: number;
  totalGrowth: number;
}

export interface InflationSensitivityPoint {
  inflationRate: number;
  nominalFinal: number;
  realFinal: number;
  purchasingPowerLossPercent: number;
}

export interface SensitivityMatrix {
  rateSensitivity: RateSensitivityPoint[];
  contributionSensitivity: ContributionSensitivityPoint[];
  timeSensitivity: TimeSensitivityPoint[];
  inflationSensitivity: InflationSensitivityPoint[];
}

export interface RetirementProjectionInput {
  currentAge: number;
  targetRetirementAge: number;
  currentCapital: number;
  monthlyContribution: number;
  expectedAnnualRate: number;
  annualInflationRate: number;
  currency: CurrencyCode;
  safeWithdrawalRate?: number; // default 4.0%
}

export interface RetirementProjectionResult {
  projection: ProjectionResult;
  currentAge: number;
  targetRetirementAge: number;
  yearsToRetirement: number;
  monthlySafeWithdrawalNominal: number;
  monthlySafeWithdrawalReal: number;
  annualSafeWithdrawalNominal: number;
  annualSafeWithdrawalReal: number;
  safeWithdrawalRate: number;
}
