/**
 * FINLIFE Financial Engine — Retirement Planning
 *
 * Models capital accumulation up to retirement, real yield adjustments,
 * and safe withdrawal rate benchmarks (e.g. 4% Trinity Rule).
 */

import { validateAmount, validatePeriod, validateRate } from '../validation';
import { roundMoney } from '../core/precision';

export interface RetirementInput {
  currentAge: number;
  targetRetirementAge: number;
  currentCapital: number;
  monthlyContribution: number;
  expectedAnnualReturn: number; // in percent (e.g. 7 for 7%)
  annualInflationRate?: number; // optional (e.g. 3 for 3%)
  safeWithdrawalRate?: number; // default 4%
}

export interface RetirementYearData {
  age: number;
  year: number;
  totalContributed: number;
  totalGrowth: number;
  nominalCapital: number;
  realCapital: number;
}

export interface RetirementResult {
  currentAge: number;
  targetRetirementAge: number;
  yearsRemaining: number;
  monthsRemaining: number;
  totalContributed: number;
  projectedGrowth: number;
  finalNominalCapital: number;
  finalRealCapital: number;
  estimatedMonthlySafeIncome: number; // e.g. 4% rule: (capital * 0.04) / 12
  yearlyEvolution: RetirementYearData[];
}

/**
 * Calculates retirement capital accumulation and safe monthly income.
 */
export function calculateRetirement(input: RetirementInput): RetirementResult {
  const currentAge = validatePeriod(input.currentAge, 'currentAge', { min: 18, max: 99 });
  const targetAge = validatePeriod(input.targetRetirementAge, 'targetRetirementAge', { min: currentAge + 1, max: 100 });
  const initial = validateAmount(input.currentCapital, 'currentCapital', { allowZero: true });
  const monthly = validateAmount(input.monthlyContribution, 'monthlyContribution', { allowZero: true });
  const nominalRate = validateRate(input.expectedAnnualReturn, 'expectedAnnualReturn', { allowNegative: true });
  const inflationRate = validateRate(input.annualInflationRate ?? 0, 'annualInflationRate', { allowNegative: true });
  const swr = validateRate(input.safeWithdrawalRate ?? 4.0, 'safeWithdrawalRate', { min: 0.5, max: 20 });

  const yearsRemaining = targetAge - currentAge;
  const monthsRemaining = yearsRemaining * 12;

  const monthlyNominalRate = Math.pow(1 + nominalRate / 100, 1 / 12) - 1;
  const monthlyInflationRate = Math.pow(1 + inflationRate / 100, 1 / 12) - 1;

  let balance = initial;
  let totalContributed = initial;

  const yearlyEvolution: RetirementYearData[] = [
    {
      age: currentAge,
      year: 0,
      totalContributed: roundMoney(initial),
      totalGrowth: 0,
      nominalCapital: roundMoney(initial),
      realCapital: roundMoney(initial),
    },
  ];

  for (let y = 1; y <= yearsRemaining; y++) {
    for (let m = 1; m <= 12; m++) {
      balance += balance * monthlyNominalRate;
      balance += monthly;
      totalContributed += monthly;
    }

    const cumulativeInflationFactor = Math.pow(1 + monthlyInflationRate, y * 12);
    const realCapital = cumulativeInflationFactor !== 0 ? balance / cumulativeInflationFactor : balance;
    const growth = balance - totalContributed;

    yearlyEvolution.push({
      age: currentAge + y,
      year: y,
      totalContributed: roundMoney(totalContributed),
      totalGrowth: roundMoney(Math.max(0, growth)),
      nominalCapital: roundMoney(balance),
      realCapital: roundMoney(realCapital),
    });
  }

  const finalNominal = balance;
  const finalYearData = yearlyEvolution[yearlyEvolution.length - 1];
  const finalReal = finalYearData ? finalYearData.realCapital : balance;
  const totalGrowth = Math.max(0, finalNominal - totalContributed);

  // Safe withdrawal monthly income
  const safeWithdrawalDecimal = swr / 100;
  const estimatedMonthlySafeIncome = (finalNominal * safeWithdrawalDecimal) / 12;

  return {
    currentAge,
    targetRetirementAge: targetAge,
    yearsRemaining,
    monthsRemaining,
    totalContributed: roundMoney(totalContributed),
    projectedGrowth: roundMoney(totalGrowth),
    finalNominalCapital: roundMoney(finalNominal),
    finalRealCapital: roundMoney(finalReal),
    estimatedMonthlySafeIncome: roundMoney(estimatedMonthlySafeIncome),
    yearlyEvolution,
  };
}

/**
 * Calculates capital required to generate a target monthly retirement income under the 4% rule (or custom SWR).
 */
export function calculateRetirementTargetCapital(
  desiredMonthlyIncome: number,
  safeWithdrawalRate = 4.0
): number {
  validateAmount(desiredMonthlyIncome, 'desiredMonthlyIncome');
  validateRate(safeWithdrawalRate, 'safeWithdrawalRate', { min: 0.1 });

  const annualIncome = desiredMonthlyIncome * 12;
  return annualIncome / (safeWithdrawalRate / 100);
}
