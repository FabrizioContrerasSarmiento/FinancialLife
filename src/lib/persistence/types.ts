import type { Budget } from "@/lib/budget/types";
import type { LongTermProjectionInput } from "@/lib/projections/types";
export type GoalStatus = "ACTIVO" | "COMPLETADO" | "PAUSADO" | "ARCHIVADO";

export interface GoalRequest {
  selectedType?: string;
  currentAmount?: number;
  targetMonths?: number;
  name: string;
  targetAmount: number;
  currency: string;
  deadlineYears: number;
  periodicContribution: number;
  assumedInflation: number;
  assumedReturnRate: number;
  isInvesting?: boolean;
  status?: GoalStatus;
}

export interface GoalResponse extends GoalRequest {
  id: string;
  name: string;
  targetAmount: number;
  currency: string;
  deadlineYears: number;
  periodicContribution: number;
  assumedInflation: number;
  assumedReturnRate: number;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
  tracking?: GoalTrackingResponse;
}

export interface GoalContributionRequest {
  amount: number;
  currency: string;
  contributionDate: string;
  note?: string;
}

export interface GoalContributionResponse {
  id: string;
  goalId: string;
  amount: number;
  currency: string;
  contributionDate: string;
  note?: string | null;
  createdAt: string;
}

export interface GoalTrackingResponse {
  initialAmount: number;
  contributionsAmount: number;
  savedAmount: number;
  registeredAmount: number;
  remainingAmount: number;
  progressPercentage: number;
  periodicContribution: number;
  estimatedMonths: number | null;
  estimatedCompletionDate: string | null;
  currency: string;
  contributions: GoalContributionResponse[];
}

export type AlertCategory =
  | "OBJETIVOS"
  | "PRESUPUESTO"
  | "APORTES"
  | "VENCIMIENTOS"
  | "PLANIFICACION"
  | "SISTEMA";
export type AlertLevel = "INFO" | "ATENCION" | "IMPORTANTE";
export type AlertStatus = "UNREAD" | "READ" | "DISMISSED";

export interface AlertResponse {
  id: string;
  category: AlertCategory;
  level: AlertLevel;
  status: AlertStatus;
  message: string;
  actionUrl?: string | null;
  createdAt: string;
  readAt?: string | null;
}

export interface AlertPreferences {
  goalReminders: boolean;
  contributionReminders: boolean;
  budgetAlerts: boolean;
  reviewReminders: boolean;
}

export interface BudgetRequest {
  budget: Budget;
  month: string;
  name: string;
  currency: string;
  totalIncome: number;
  totalExpenses: number;
  categoriesJson?: string;
  distributionJson?: string;
}

export interface BudgetResponse extends BudgetRequest {
  id: string;
  name: string;
  currency: string;
  totalIncome: number;
  totalExpenses: number;
  categoriesJson?: string;
  distributionJson?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectionRequest {
  input: LongTermProjectionInput;
  name: string;
  initialCapital: number;
  periodicContribution: number;
  frequency: string;
  years: number;
  assumedRate: number;
  assumedInflation: number;
  compoundingFrequency?: string;
  currency: string;
}

export interface ProjectionResponse extends ProjectionRequest {
  id: string;
  name: string;
  initialCapital: number;
  periodicContribution: number;
  frequency: string;
  years: number;
  assumedRate: number;
  assumedInflation: number;
  compoundingFrequency?: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface BacktestRequest {
  name: string;
  strategy: string;
  assetsConfig: string;
  initialCapital: number;
  periodicContribution: number;
  frequency: string;
  startDate?: string;
  endDate?: string;
  currency: string;
}

export interface BacktestResponse {
  id: string;
  name: string;
  strategy: string;
  assetsConfig: string;
  initialCapital: number;
  periodicContribution: number;
  frequency: string;
  startDate?: string;
  endDate?: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface HistorySummaryResponse {
  totalItems: number;
  goals: GoalResponse[];
  budgets: BudgetResponse[];
  projections: ProjectionResponse[];
  backtests: BacktestResponse[];
}

export type HistoryItemType = "GOAL" | "BUDGET" | "PROJECTION" | "BACKTEST";

export interface UnifiedHistoryItem {
  id: string;
  type: HistoryItemType;
  name: string;
  currency: string;
  summary: string;
  updatedAt: string;
  createdAt: string;
  status?: GoalStatus;
  openUrl: string;
  raw: GoalResponse | BudgetResponse | ProjectionResponse | BacktestResponse;
}

export interface RecentActivityItem {
  id: string;
  type: HistoryItemType;
  action: "CREATED" | "UPDATED";
  title: string;
  description: string;
  targetUrl: string;
  timestamp: string;
}

export interface DashboardResponse {
  activeGoalsCount: number;
  budgetsCount: number;
  projectionsCount: number;
  backtestsCount: number;
  recentGoals: GoalResponse[];
  recentBudgets: BudgetResponse[];
  recentProjections: ProjectionResponse[];
  recentBacktests: BacktestResponse[];
  recentActivity: RecentActivityItem[];
}
