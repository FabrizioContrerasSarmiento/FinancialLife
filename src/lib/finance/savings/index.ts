/**
 * FINLIFE Financial Engine — Savings Engine
 *
 * Supports both forward projections (fixed monthly savings -> future total)
 * and backward calculations (target goal -> required monthly savings).
 */

import { validateAmount, validatePeriod, validateRate } from '../validation';
import { annualToMonthlyRate } from '../rates/conversions';
import { calculateRequiredPeriodicPayment } from '../annuities/amortization';
import { roundMoney, roundRate } from '../core/precision';

export interface SavingsTargetModeInput {
  mode: 'by_target';
  targetAmount: number;
  currentSavings: number;
  months: number;
  annualRate?: number; // optional expected yield
}

export interface SavingsContributionModeInput {
  mode: 'by_contribution';
  currentSavings: number;
  monthlyContribution: number;
  months: number;
  annualRate?: number;
}

export type SavingsInput = SavingsTargetModeInput | SavingsContributionModeInput;

export interface SavingsMonthData {
  month: number;
  accumulated: number;
  contributed: number;
  interest: number;
}

export interface SavingsResult {
  mode: 'by_target' | 'by_contribution';
  targetAmount: number;
  currentSavings: number;
  monthlySavings: number;
  months: number;
  futureTotal: number;
  remainingAmount: number;
  progressPercentage: number;
  totalContributed: number;
  totalInterestEarned: number;
  timeline: SavingsMonthData[];
}

/**
 * Calculates savings projections or required savings pace with monthly progression.
 */
export function calculateSavings(input: SavingsInput): SavingsResult {
  const currentSavings = validateAmount(input.currentSavings, 'currentSavings', { allowZero: true });
  const months = validatePeriod(input.months, 'months', { min: 1, max: 600 });
  const annualRate = validateRate(input.annualRate ?? 0, 'annualRate', { allowNegative: true });
  const monthlyRate = annualToMonthlyRate(annualRate, false);
  const r = monthlyRate / 100;

  let targetAmount = 0;
  let monthlySavings = 0;

  if (input.mode === 'by_target') {
    targetAmount = validateAmount(input.targetAmount, 'targetAmount', { allowZero: false });
    monthlySavings = calculateRequiredPeriodicPayment({
      targetFutureValue: targetAmount,
      presentValue: currentSavings,
      periodicRate: monthlyRate,
      periods: months,
      timing: 'END_OF_PERIOD',
    });
  } else {
    monthlySavings = validateAmount(input.monthlyContribution, 'monthlyContribution', { allowZero: true });
  }

  let accumulated = currentSavings;
  let totalContributed = currentSavings;
  let totalInterest = 0;

  const timeline: SavingsMonthData[] = [
    {
      month: 0,
      accumulated: roundMoney(accumulated),
      contributed: roundMoney(totalContributed),
      interest: 0,
    },
  ];

  for (let m = 1; m <= months; m++) {
    const interest = accumulated * r;
    accumulated += interest;
    totalInterest += interest;

    accumulated += monthlySavings;
    totalContributed += monthlySavings;

    timeline.push({
      month: m,
      accumulated: roundMoney(accumulated),
      contributed: roundMoney(totalContributed),
      interest: roundMoney(totalInterest),
    });
  }

  const futureTotal = accumulated;
  if (input.mode === 'by_contribution') {
    targetAmount = futureTotal;
  }

  const remaining = Math.max(0, targetAmount - currentSavings);
  const progress = targetAmount > 0 ? Math.min(100, (currentSavings / targetAmount) * 100) : 100;

  return {
    mode: input.mode,
    targetAmount: roundMoney(targetAmount),
    currentSavings: roundMoney(currentSavings),
    monthlySavings: roundMoney(monthlySavings),
    months,
    futureTotal: roundMoney(futureTotal),
    remainingAmount: roundMoney(remaining),
    progressPercentage: roundRate(progress, 1),
    totalContributed: roundMoney(totalContributed),
    totalInterestEarned: roundMoney(totalInterest),
    timeline,
  };
}
