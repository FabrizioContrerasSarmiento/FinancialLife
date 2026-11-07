/**
 * FINLIFE Financial Engine — Emergency Fund & Liquidity Runway
 *
 * Formula:
 * Target Buffer = monthlyExpenses * targetMonths
 * Runway = currentSavings / monthlyExpenses
 */

import { validateAmount, validatePeriod } from '../validation';
import { roundMoney, roundRate, safeDivide } from '../core/precision';

export interface EmergencyFundInput {
  monthlyExpenses: number;
  targetMonths: number;
  currentSavings: number;
  monthlyContribution?: number;
}

export interface EmergencyFundTier {
  months: number;
  label: string;
  targetAmount: number;
  isCurrentTarget: boolean;
  isReached: boolean;
}

export interface EmergencyFundResult {
  monthlyExpenses: number;
  targetMonths: number;
  currentSavings: number;
  monthlyContribution: number;
  recommendedFund: number;
  remainingAmount: number;
  progressPercentage: number;
  currentRunwayMonths: number;
  monthsToComplete: number;
  isFundComplete: boolean;
  tiers: EmergencyFundTier[];
}

/**
 * Calculates emergency liquidity needs, runway coverage, and completion pace.
 */
export function calculateEmergencyFund(input: EmergencyFundInput): EmergencyFundResult {
  const expenses = validateAmount(input.monthlyExpenses, 'monthlyExpenses', { allowZero: true });
  const targetMonths = validatePeriod(input.targetMonths, 'targetMonths', { min: 1, max: 36 });
  const current = validateAmount(input.currentSavings, 'currentSavings', { allowZero: true });
  const contribution = validateAmount(input.monthlyContribution ?? 0, 'monthlyContribution', { allowZero: true });

  const recommendedFund = expenses * targetMonths;
  const remaining = Math.max(0, recommendedFund - current);
  const progress = recommendedFund > 0 ? Math.min(100, (current / recommendedFund) * 100) : 100;
  const runway = safeDivide(current, expenses, 0);

  let monthsToComplete = 0;
  if (remaining === 0) {
    monthsToComplete = 0;
  } else if (contribution > 0) {
    monthsToComplete = Math.ceil(remaining / contribution);
  } else {
    monthsToComplete = 9999;
  }

  const standardTiers = [3, 6, 12];
  const tiers: EmergencyFundTier[] = standardTiers.map((m) => {
    const tierTarget = expenses * m;
    return {
      months: m,
      label: `${m} Meses`,
      targetAmount: roundMoney(tierTarget),
      isCurrentTarget: m === targetMonths,
      isReached: current >= tierTarget,
    };
  });

  return {
    monthlyExpenses: roundMoney(expenses),
    targetMonths,
    currentSavings: roundMoney(current),
    monthlyContribution: roundMoney(contribution),
    recommendedFund: roundMoney(recommendedFund),
    remainingAmount: roundMoney(remaining),
    progressPercentage: roundRate(progress, 1),
    currentRunwayMonths: roundRate(runway, 1),
    monthsToComplete,
    isFundComplete: remaining === 0,
    tiers,
  };
}
