/**
 * FINLIFE Long-Term Projection Domain — Integration Bridges
 *
 * Connects Long-Term Projections seamlessly with:
 * - Goals Domain (Fase 5): Evaluates whether a goal's contributions will reach the target.
 * - Budget Domain (Fase 6): Uses available surplus/savings from a budget to project future accumulation.
 * - Retirement Planning: Models capital accumulation up to retirement and 4% safe withdrawal income.
 */

import { Goal } from "../goals/types";
import { Budget } from "../budget/types";
import { calculateBudget } from "../budget/calculations";
import {
  LongTermProjectionInput,
  ProjectionResult,
  RetirementProjectionInput,
  RetirementProjectionResult,
} from "./types";
import { calculateLongTermProjection } from "./calculations";
import { roundMoney, roundRate } from "../finance/core/precision";

/**
 * Bridges a Fase 5 Financial Goal into a Long-Term Projection.
 */
export function integrateGoalWithProjection(
  goal: Goal,
  customHorizonYears?: number,
): ProjectionResult {
  const durationYears =
    customHorizonYears ??
    (goal.targetMonths ? Math.max(1, goal.targetMonths / 12) : 5);

  const input: LongTermProjectionInput = {
    initialCapital: goal.currentAmount ?? 0,
    periodicContribution: goal.periodicContribution ?? 0,
    contributionFrequency: goal.contributionFrequency ?? "MONTHLY",
    durationYears,
    expectedAnnualRate: goal.expectedAnnualRate ?? 6.0,
    annualInflationRate: goal.annualInflationRate ?? 3.0,
    currency: goal.currency,
    targetGoalAmount: goal.targetAmount,
  };

  return calculateLongTermProjection(input);
}

/**
 * Bridges a Fase 6 Budget into a Long-Term Projection by utilizing
 * the monthly surplus (Margen Disponible) and/or savings allocations.
 */
export function integrateBudgetWithProjection(
  budget: Budget,
  options: {
    durationYears: number;
    expectedAnnualRate: number;
    annualInflationRate: number;
    includeAvailableSurplus?: boolean;
  },
): LongTermProjectionInput {
  const budgetResult = calculateBudget(budget);
  const includeSurplus = options.includeAvailableSurplus ?? true;

  // Periodic contribution capacity derived from budget
  let monthlyCapacity = budgetResult.totalSavings;
  if (includeSurplus && budgetResult.availableMoney > 0) {
    monthlyCapacity += budgetResult.availableMoney;
  }

  // Initial capital from emergency fund or savings balance if available
  let initialBalance = 0;
  for (const s of budget.savings) {
    if (s.currentBalance && s.currentBalance > 0) {
      initialBalance += s.currentBalance;
    }
  }

  return {
    initialCapital: initialBalance,
    periodicContribution: roundMoney(monthlyCapacity),
    contributionFrequency: "MONTHLY",
    durationYears: options.durationYears,
    expectedAnnualRate: options.expectedAnnualRate,
    annualInflationRate: options.annualInflationRate,
    currency: budget.currency,
  };
}

/**
 * Foundation for Retirement Planning based on long-term accumulation
 * and Safe Withdrawal Rate (e.g. 4% rule).
 */
export function calculateRetirementProjection(
  input: RetirementProjectionInput,
): RetirementProjectionResult {
  const currentAge = Math.max(18, Math.min(95, input.currentAge));
  const targetAge = Math.max(
    currentAge + 1,
    Math.min(100, input.targetRetirementAge),
  );
  const yearsToRetirement = targetAge - currentAge;
  const swr = input.safeWithdrawalRate ?? 4.0;

  const projectionInput: LongTermProjectionInput = {
    initialCapital: input.currentCapital,
    periodicContribution: input.monthlyContribution,
    contributionFrequency: "MONTHLY",
    durationYears: yearsToRetirement,
    expectedAnnualRate: input.expectedAnnualRate,
    annualInflationRate: input.annualInflationRate,
    currency: input.currency,
  };

  const projection = calculateLongTermProjection(projectionInput);

  // Safe withdrawal rate income
  const swrDecimal = swr / 100;
  const annualSafeNominal = projection.nominalFinalValue * swrDecimal;
  const monthlySafeNominal = annualSafeNominal / 12;

  const annualSafeReal = projection.realFinalValue * swrDecimal;
  const monthlySafeReal = annualSafeReal / 12;

  return {
    projection,
    currentAge,
    targetRetirementAge: targetAge,
    yearsToRetirement,
    monthlySafeWithdrawalNominal: roundMoney(monthlySafeNominal),
    monthlySafeWithdrawalReal: roundMoney(monthlySafeReal),
    annualSafeWithdrawalNominal: roundMoney(annualSafeNominal),
    annualSafeWithdrawalReal: roundMoney(annualSafeReal),
    safeWithdrawalRate: roundRate(swr, 2),
  };
}
