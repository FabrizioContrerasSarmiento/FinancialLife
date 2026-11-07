/**
 * FINLIFE Financial Engine — Compound Interest Engine
 *
 * Models exponential growth, periodic contributions, compounding schedules,
 * and period-by-period progression.
 */

import {
  FinancialPeriod,
  FinancialProjection,
  Frequency,
  FREQUENCY_PERIODS_PER_YEAR,
  PaymentTiming,
} from '../types';
import { validateAmount, validateFrequency, validatePaymentTiming, validatePeriod, validateRate } from '../validation';
import { nominalToEffectiveRate, nominalToPeriodicRate } from '../rates/conversions';
import { roundMoney, roundRate } from '../core/precision';

export interface CompoundInterestInput {
  initialCapital: number;
  periodicContribution?: number;
  annualRate: number; // in percent (e.g. 8 for 8%)
  periods?: number;
  years?: number;
  compoundingFrequency?: Frequency;
  timing?: PaymentTiming;
}

export interface CompoundYearSummary {
  year: number;
  totalContributed: number;
  totalInterest: number;
  futureValue: number;
}

export interface CompoundInterestResult extends FinancialProjection {
  effectiveAnnualRate: number;
  periodicRate: number;
  growthMultiplier: number;
  yearlyEvolution: CompoundYearSummary[];
}

/**
 * Calculates compound interest with exact period timeline and yearly summaries.
 */
export function calculateCompoundInterest(input: CompoundInterestInput): CompoundInterestResult {
  const initial = validateAmount(input.initialCapital, 'initialCapital', { allowZero: true });
  const contribution = validateAmount(input.periodicContribution ?? 0, 'periodicContribution', { allowZero: true });
  const rate = validateRate(input.annualRate, 'annualRate', { allowNegative: true });
  const freq = validateFrequency(input.compoundingFrequency ?? 'MONTHLY');
  const timing = validatePaymentTiming(input.timing ?? 'END_OF_PERIOD');

  const m = FREQUENCY_PERIODS_PER_YEAR[freq];
  const totalPeriods = input.periods ?? (input.years !== undefined ? Math.round(input.years * m) : m);
  validatePeriod(totalPeriods, 'periods', { min: 1, max: 1200 });

  const periodicRate = nominalToPeriodicRate(rate, freq);
  const effectiveAnnualRate = nominalToEffectiveRate(rate, freq);
  const r = periodicRate / 100;

  let balance = initial;
  let cumulativeContributions = initial;
  let cumulativeGrowth = 0;

  const periods: FinancialPeriod[] = [];
  const yearlyEvolution: CompoundYearSummary[] = [
    {
      year: 0,
      totalContributed: roundMoney(initial),
      totalInterest: 0,
      futureValue: roundMoney(initial),
    },
  ];

  for (let p = 1; p <= totalPeriods; p++) {
    const startBalance = balance;
    let growth = 0;
    const currentContribution = contribution;

    if (timing === 'START_OF_PERIOD') {
      balance += currentContribution;
      cumulativeContributions += currentContribution;
      growth = balance * r;
      balance += growth;
    } else {
      // END_OF_PERIOD (ordinary)
      growth = balance * r;
      balance += growth;
      balance += currentContribution;
      cumulativeContributions += currentContribution;
    }

    cumulativeGrowth += growth;

    periods.push({
      period: p,
      startBalance,
      contributions: currentContribution,
      withdrawals: 0,
      growth,
      endBalance: balance,
      cumulativeContributions,
      cumulativeGrowth,
      cumulativeWithdrawals: 0,
    });

    // Check if period ends a year
    if (p % m === 0 || p === totalPeriods) {
      const yearIndex = Math.ceil(p / m);
      yearlyEvolution.push({
        year: yearIndex,
        totalContributed: roundMoney(cumulativeContributions),
        totalInterest: roundMoney(cumulativeGrowth),
        futureValue: roundMoney(balance),
      });
    }
  }

  const finalValue = balance;
  const totalGrowth = cumulativeGrowth;
  const growthMultiplier = initial > 0 ? finalValue / initial : (totalGrowth > 0 ? (totalGrowth / cumulativeContributions) + 1 : 1);

  return {
    initialCapital: roundMoney(initial),
    totalContributions: roundMoney(cumulativeContributions),
    totalWithdrawals: 0,
    totalGrowth: roundMoney(totalGrowth),
    finalBalance: roundMoney(finalValue),
    effectiveAnnualRate: roundRate(effectiveAnnualRate),
    periodicRate: roundRate(periodicRate),
    growthMultiplier: roundRate(growthMultiplier, 2),
    periods,
    yearlyEvolution,
  };
}
