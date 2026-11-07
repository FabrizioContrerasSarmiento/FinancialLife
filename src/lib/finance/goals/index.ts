/**
 * FINLIFE Financial Engine — Goals & Milestone Solver
 *
 * Unified solver for multi-variable goal planning:
 * - Case A: Solve required contribution given target & deadline.
 * - Case B: Solve required time/periods given contribution.
 * - Case C: Solve projected total at deadline.
 */

import { validateAmount, validatePeriod, validateRate } from '../validation';
import { annualToMonthlyRate } from '../rates/conversions';
import {
  calculatePeriodsToReachTarget,
  calculateRequiredPeriodicPayment,
} from '../annuities/amortization';
import { roundMoney, roundRate } from '../core/precision';

export interface FinancialGoalInput {
  goalName?: string;
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
  targetMonths?: number;
  annualRate?: number;
}

export interface GoalMilestone {
  percentage: number;
  amount: number;
  monthsNeeded: number;
}

export interface FinancialGoalResult {
  goalName: string;
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
  remainingAmount: number;
  progressPercentage: number;
  monthsToReachGoal: number;
  requiredMonthlyForTargetPeriod?: number;
  onTrack: boolean;
  totalContributedProjected: number;
  estimatedInterestEarned: number;
  milestones: GoalMilestone[];
}

/**
 * Solves financial goal parameters and provides milestone tracking.
 */
export function calculateFinancialGoal(input: FinancialGoalInput): FinancialGoalResult {
  const goalName = input.goalName?.trim() || 'Mi Objetivo Financiero';
  const target = validateAmount(input.targetAmount, 'targetAmount', { allowZero: false });
  const current = validateAmount(input.currentAmount, 'currentAmount', { allowZero: true });
  const monthly = validateAmount(input.monthlyContribution, 'monthlyContribution', { allowZero: true });
  const annualRate = validateRate(input.annualRate ?? 0, 'annualRate', { allowNegative: true });
  const targetMonths = input.targetMonths ? validatePeriod(input.targetMonths, 'targetMonths', { min: 1 }) : undefined;

  const remaining = Math.max(0, target - current);
  const progress = target > 0 ? Math.min(100, (current / target) * 100) : 100;
  const monthlyRate = annualToMonthlyRate(annualRate, false);

  // Case B: Calculate months needed at current monthly contribution
  let projectedMonths = 0;
  if (remaining === 0) {
    projectedMonths = 0;
  } else if (monthly === 0 && monthlyRate <= 0) {
    projectedMonths = Infinity;
  } else {
    projectedMonths = calculatePeriodsToReachTarget(target, current, monthly, monthlyRate, 'END_OF_PERIOD');
  }

  // Case A: Calculate required monthly savings if target period is specified
  let requiredMonthly: number | undefined;
  if (targetMonths && targetMonths > 0) {
    requiredMonthly = calculateRequiredPeriodicPayment({
      targetFutureValue: target,
      presentValue: current,
      periodicRate: monthlyRate,
      periods: targetMonths,
      timing: 'END_OF_PERIOD',
    });
  }

  // Determine if on track
  const onTrack = targetMonths ? (projectedMonths <= targetMonths || monthly >= (requiredMonthly ?? 0)) : true;

  // Projection values
  const evalMonths = targetMonths ?? (Number.isFinite(projectedMonths) ? projectedMonths : 12);
  const totalContributed = current + (monthly * evalMonths);
  const estimatedInterest = Math.max(0, target - totalContributed);

  // Generate intermediate milestones (25%, 50%, 75%, 100%)
  const milestones: GoalMilestone[] = [25, 50, 75, 100].map((pct) => {
    const milestoneAmount = (target * pct) / 100;
    const monthsNeeded = calculatePeriodsToReachTarget(
      milestoneAmount,
      current,
      requiredMonthly && requiredMonthly > 0 ? requiredMonthly : monthly,
      monthlyRate,
      'END_OF_PERIOD'
    );
    return {
      percentage: pct,
      amount: roundMoney(milestoneAmount),
      monthsNeeded: Number.isFinite(monthsNeeded) ? monthsNeeded : 0,
    };
  });

  return {
    goalName,
    targetAmount: roundMoney(target),
    currentAmount: roundMoney(current),
    monthlyContribution: roundMoney(monthly),
    remainingAmount: roundMoney(remaining),
    progressPercentage: roundRate(progress, 1),
    monthsToReachGoal: Number.isFinite(projectedMonths) ? projectedMonths : 9999,
    requiredMonthlyForTargetPeriod: requiredMonthly !== undefined ? roundMoney(requiredMonthly) : undefined,
    onTrack,
    totalContributedProjected: roundMoney(totalContributed),
    estimatedInterestEarned: roundMoney(estimatedInterest),
    milestones,
  };
}

/**
 * Trip Planner specialization.
 */
export interface TripPlannerInput {
  destination: string;
  estimatedBudget: number;
  currentSavings: number;
  monthlySavings: number;
  monthsUntilTrip: number;
}

export interface TripPlannerResult {
  destination: string;
  estimatedBudget: number;
  currentSavings: number;
  monthlySavings: number;
  monthsUntilTrip: number;
  remainingAmount: number;
  requiredMonthlySavings: number;
  projectedTotalAtTrip: number;
  gapOrSurplus: number;
  progressPercentage: number;
  isOnTrack: boolean;
}

export function calculateTrip(input: TripPlannerInput): TripPlannerResult {
  const destination = input.destination?.trim() || 'Mi Próximo Destino';
  const budget = validateAmount(input.estimatedBudget, 'estimatedBudget');
  const current = validateAmount(input.currentSavings, 'currentSavings', { allowZero: true });
  const monthly = validateAmount(input.monthlySavings, 'monthlySavings', { allowZero: true });
  const months = validatePeriod(input.monthsUntilTrip, 'monthsUntilTrip', { min: 1, max: 120 });

  const remaining = Math.max(0, budget - current);
  const requiredMonthly = Math.ceil(remaining / months);
  const projectedTotal = current + (monthly * months);
  const gapOrSurplus = projectedTotal - budget;
  const progress = budget > 0 ? Math.min(100, (current / budget) * 100) : 100;
  const isOnTrack = projectedTotal >= budget;

  return {
    destination,
    estimatedBudget: roundMoney(budget),
    currentSavings: roundMoney(current),
    monthlySavings: roundMoney(monthly),
    monthsUntilTrip: months,
    remainingAmount: roundMoney(remaining),
    requiredMonthlySavings: roundMoney(requiredMonthly),
    projectedTotalAtTrip: roundMoney(projectedTotal),
    gapOrSurplus: roundMoney(gapOrSurplus),
    progressPercentage: roundRate(progress, 1),
    isOnTrack,
  };
}

/**
 * Car Purchase specialization.
 */
export interface CarPurchaseInput {
  vehiclePrice: number;
  currentSavings: number;
  monthlySavings: number;
  targetMonths: number;
  initialExpenses?: number;
  extraCosts?: number;
}

export interface CarPurchaseResult {
  vehiclePrice: number;
  initialExpenses: number;
  extraCosts: number;
  totalAcquisitionCost: number;
  currentSavings: number;
  monthlySavings: number;
  targetMonths: number;
  remainingAmount: number;
  requiredMonthlySavings: number;
  estimatedMonthsAtCurrentPace: number;
  progressPercentage: number;
  isOnTrack: boolean;
}

export function calculateCar(input: CarPurchaseInput): CarPurchaseResult {
  const price = validateAmount(input.vehiclePrice, 'vehiclePrice');
  const initialExpenses = validateAmount(input.initialExpenses ?? 0, 'initialExpenses', { allowZero: true });
  const extraCosts = validateAmount(input.extraCosts ?? 0, 'extraCosts', { allowZero: true });
  const current = validateAmount(input.currentSavings, 'currentSavings', { allowZero: true });
  const monthly = validateAmount(input.monthlySavings, 'monthlySavings', { allowZero: true });
  const targetMonths = validatePeriod(input.targetMonths, 'targetMonths', { min: 1, max: 240 });

  const totalCost = price + initialExpenses + extraCosts;
  const remaining = Math.max(0, totalCost - current);
  const requiredMonthly = Math.ceil(remaining / targetMonths);

  let estimatedMonths = 0;
  if (remaining === 0) {
    estimatedMonths = 0;
  } else if (monthly === 0) {
    estimatedMonths = Infinity;
  } else {
    estimatedMonths = Math.ceil(remaining / monthly);
  }

  const progress = totalCost > 0 ? Math.min(100, (current / totalCost) * 100) : 100;
  const isOnTrack = Number.isFinite(estimatedMonths) && estimatedMonths <= targetMonths;

  return {
    vehiclePrice: roundMoney(price),
    initialExpenses: roundMoney(initialExpenses),
    extraCosts: roundMoney(extraCosts),
    totalAcquisitionCost: roundMoney(totalCost),
    currentSavings: roundMoney(current),
    monthlySavings: roundMoney(monthly),
    targetMonths,
    remainingAmount: roundMoney(remaining),
    requiredMonthlySavings: roundMoney(requiredMonthly),
    estimatedMonthsAtCurrentPace: Number.isFinite(estimatedMonths) ? estimatedMonths : 9999,
    progressPercentage: roundRate(progress, 1),
    isOnTrack,
  };
}
