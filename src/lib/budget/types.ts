/**
 * FINLIFE Personal Budget Domain — Types
 *
 * Deterministic, strictly typed domain model for personal budgeting.
 * Completely decoupled from React, UI components, backend APIs, and databases.
 */

import { CurrencyCode, Frequency } from "../finance/types";

export type ExpenseType = "FIXED" | "VARIABLE";

export type IncomeCategory =
  | "SALARY"
  | "FREELANCE"
  | "BUSINESS"
  | "INVESTMENTS"
  | "RENTAL"
  | "PENSION"
  | "OTHER";

export type FixedExpenseCategory =
  | "HOUSING"
  | "SERVICES"
  | "DEBT"
  | "INSURANCE"
  | "EDUCATION"
  | "SUBSCRIPTIONS"
  | "TAXES"
  | "OTHER_FIXED";

export type VariableExpenseCategory =
  | "FOOD"
  | "TRANSPORT"
  | "HEALTH"
  | "ENTERTAINMENT"
  | "SHOPPING"
  | "PERSONAL_CARE"
  | "TRAVEL"
  | "HOME_MAINTENANCE"
  | "OTHER_VARIABLE";

export type ExpenseCategory =
  | FixedExpenseCategory
  | VariableExpenseCategory
  | string;

export type SavingsType =
  | "EMERGENCY_FUND"
  | "OPPORTUNITY"
  | "RETIREMENT"
  | "INVESTMENTS"
  | "GENERAL"
  | "OTHER";

export interface BudgetItemBase {
  id: string;
  name: string;
  amount: number;
  frequency: Frequency;
}

export interface IncomeItem extends BudgetItemBase {
  category: IncomeCategory | string;
  isVariable?: boolean;
}

export interface ExpenseItem extends BudgetItemBase {
  type: ExpenseType;
  category: ExpenseCategory;
  isEssential?: boolean;
  notes?: string;
}

export interface SavingsAllocation extends BudgetItemBase {
  type: SavingsType;
  targetFund?: number;
  currentBalance?: number;
}

export interface GoalAllocation extends BudgetItemBase {
  goalId?: string;
  category?: string;
  targetAmount?: number;
  targetDate?: string;
}

export interface Budget {
  id: string;
  name: string;
  currency: CurrencyCode;
  period: "MONTHLY";
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  savings: SavingsAllocation[];
  goals: GoalAllocation[];
  updatedAt?: string;
}

export interface NormalizedItem<T extends BudgetItemBase> {
  item: T;
  monthlyAmount: number;
  percentOfIncome: number;
}

export interface CategoryBreakdown {
  category: string;
  label: string;
  type: ExpenseType | "INCOME" | "SAVINGS" | "GOALS";
  monthlyAmount: number;
  percentOfIncome: number;
  percentOfExpenses: number;
  itemCount: number;
}

export interface ExpenseTypeBreakdown {
  fixedAmount: number;
  fixedPercentOfIncome: number;
  fixedPercentOfExpenses: number;
  variableAmount: number;
  variablePercentOfIncome: number;
  variablePercentOfExpenses: number;
}

export interface Rule503020Benchmark {
  needsAmount: number;
  needsActualPercent: number;
  needsTargetPercent: number;
  wantsAmount: number;
  wantsActualPercent: number;
  wantsTargetPercent: number;
  savingsAndGoalsAmount: number;
  savingsAndGoalsActualPercent: number;
  savingsAndGoalsTargetPercent: number;
  needsDiffAmount: number;
  wantsDiffAmount: number;
  savingsAndGoalsDiffAmount: number;
  summary: string;
}

export interface ZeroBasedStatus {
  difference: number;
  status: "BALANCED" | "SURPLUS" | "DEFICIT";
  label: string;
  description: string;
  isBalanced: boolean;
}

export interface BudgetRatios {
  savingsRate: number; // pure savings / income * 100
  goalsRate: number; // goals / income * 100
  totalSavingsAndGoalsRate: number; // (savings + goals) / income * 100
  fixedExpensesRatio: number; // fixed / income * 100
  variableExpensesRatio: number; // variable / income * 100
  totalExpensesRatio: number; // total expenses / income * 100
  availableRatio: number; // available / income * 100
  runwayMonthsWithEmergencyFund: number;
}

export interface BudgetMonthlyProjectionPoint {
  month: number;
  label: string;
  cumulativeIncome: number;
  cumulativeExpenses: number;
  cumulativeSavings: number;
  cumulativeGoals: number;
  cumulativeAvailable: number;
  monthlyExpensesAdjusted: number;
}

export interface BudgetHorizonSummary {
  months: number;
  cumulativeSavings: number;
  cumulativeGoals: number;
  cumulativeAvailable: number;
  totalSavedAndAccumulated: number;
}

export interface BudgetMultiMonthProjection {
  horizonMonths: number;
  points: BudgetMonthlyProjectionPoint[];
  threeMonths: BudgetHorizonSummary;
  sixMonths: BudgetHorizonSummary;
  twelveMonths: BudgetHorizonSummary;
}

export interface BudgetResult {
  currency: CurrencyCode;
  totalIncome: number;
  totalFixedExpenses: number;
  totalVariableExpenses: number;
  totalExpenses: number;
  netIncome: number; // totalIncome - totalExpenses
  totalSavings: number;
  totalGoalAllocations: number;
  availableMoney: number; // netIncome - totalSavings - totalGoalAllocations
  ratios: BudgetRatios;
  expenseTypeBreakdown: ExpenseTypeBreakdown;
  categoryBreakdown: CategoryBreakdown[];
  rule503020: Rule503020Benchmark;
  zeroBased: ZeroBasedStatus;
  projection: BudgetMultiMonthProjection;
}

export interface WhatIfAdjustment {
  incomeDeltaPercent?: number; // e.g. +10 or -5
  incomeDeltaAmount?: number; // e.g. +50000 or -20000
  fixedExpenseDeltaPercent?: number; // e.g. -5
  variableExpenseDeltaPercent?: number; // e.g. -15
  categoryReductions?: Record<string, number>; // e.g. { FOOD: -10, ENTERTAINMENT: -25 }
  annualInflationRate?: number; // e.g. 5.0
}

export interface WhatIfComparison {
  baseline: BudgetResult;
  simulated: BudgetResult;
  deltaIncome: number;
  deltaExpenses: number;
  deltaAvailable: number;
  deltaSavingsAndGoals: number;
  summary: string;
}
