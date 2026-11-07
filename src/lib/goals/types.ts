/**
 * FINLIFE Goal Domain — Types
 * Core domain types for multi-variable financial goal planning.
 * Strictly typed, decoupled from UI and persistence.
 */

import { CurrencyCode } from "../currency/types";
import { Frequency } from "../finance/types";

export type GoalType =
  | "TRAVEL"
  | "CAR"
  | "HOME"
  | "EMERGENCY_FUND"
  | "RETIREMENT"
  | "EDUCATION"
  | "GENERAL"
  | "BUSINESS"
  | "WEDDING"
  | "TECHNOLOGY"
  | "DEBT_PAYOFF"
  | "OTHER";

export type GoalStatus =
  | "ON_TRACK"
  | "BEHIND"
  | "ACHIEVED"
  | "AT_RISK"
  | "NOT_STARTED";

/**
 * Definition of a financial goal.
 */
export interface Goal {
  id: string;
  name: string;
  type: GoalType;
  /** Present-day target cost of the goal (today's price) */
  targetAmount: number;
  currency: CurrencyCode;
  /** Exact target date in ISO YYYY-MM-DD or undefined if specified in months */
  targetDate?: string;
  /** Time horizon in months (normalized) */
  targetMonths: number;
  /** Capital already saved toward this goal */
  currentAmount: number;
  /** Periodic planned contribution */
  periodicContribution: number;
  /** Frequency of contribution (defaults to MONTHLY) */
  contributionFrequency: Frequency;
  /** Expected annual inflation rate in percent (e.g. 5.0 for 5%) */
  annualInflationRate: number;
  /** Expected annual investment or savings yield rate in percent (e.g. 7.0 for 7%) */
  expectedAnnualRate: number;
  /** Creation timestamp */
  createdAt?: string;
}

export interface GoalMilestone {
  percentage: number;
  amount: number;
  monthsNeeded: number;
  achieved: boolean;
  estimatedDate?: string;
}

export interface GoalPeriodData {
  period: number;
  label?: string;
  contribution: number;
  growth: number;
  balance: number;
  target: number;
  realValue: number;
  gap: number;
}

export interface GoalProjection {
  nominalFinalBalance: number;
  realFinalBalance: number;
  totalContributed: number;
  totalGrowth: number;
  futureNominalTarget: number;
  timeline: GoalPeriodData[];
}

export interface GoalResult {
  goal: Goal;
  status: GoalStatus;
  statusLabel: string;
  statusDescription: string;
  /** Current progress percentage relative to present target (0% - 100%) */
  progressPercentage: number;
  /** Target cost in today's money */
  targetAmountToday: number;
  /** Target cost adjusted by cumulative inflation at goal date */
  targetAmountFuture: number;
  /** Periodic contribution required to reach the target at the deadline */
  requiredContribution: number;
  /** Projected final balance at the deadline under expected rate */
  projectedFinalBalance: number;
  /** Months needed to reach the target at current contribution pace */
  projectedMonthsToTarget: number;
  /**
   * Goal Gap:
   * Target Amount (future) minus Projected Final Balance.
   * Positive = Deficit (faltante). Zero or Negative = Surplus (meta cubierta o superada).
   */
  gap: number;
  /** Additional periodic contribution needed to bridge any deficit */
  additionalContributionNeeded: number;
  /** Additional months needed at current pace to bridge any deficit */
  additionalMonthsNeeded: number;
  /** Feasibility statement under stated assumptions */
  feasibilitySummary: string;
  milestones: GoalMilestone[];
  projection: GoalProjection;
}

export interface GoalScenarioRates {
  conservativeRate: number;
  baseRate: number;
  optimisticRate: number;
}

export interface GoalScenariosComparison {
  conservative: GoalResult;
  base: GoalResult;
  optimistic: GoalResult;
}

export interface GoalTemplate {
  type: GoalType;
  title: string;
  defaultName: string;
  description: string;
  defaultMonths: number;
  defaultInflationRate: number;
  defaultExpectedRate: number;
  iconName: string;
}
