/**
 * FINLIFE Financial Engine — Periodic Withdrawals & Depletion Simulation
 *
 * Simulates capital drawdowns during retirement or decumulation phases,
 * tracking growth, withdrawal impacts, and whether capital sustains or depletes.
 */

import { FinancialPeriod, Frequency, FREQUENCY_PERIODS_PER_YEAR } from '../types';
import { validateAmount, validateFrequency, validatePeriod, validateRate } from '../validation';
import { nominalToPeriodicRate } from '../rates/conversions';
import { roundMoney } from '../core/precision';

export interface WithdrawalSimulationInput {
  initialCapital: number;
  periodicWithdrawal: number;
  annualReturnRate: number; // in percent
  annualInflationRate?: number; // in percent
  periods: number;
  frequency?: Frequency;
  adjustWithdrawalForInflation?: boolean;
}

export interface WithdrawalSimulationResult {
  initialCapital: number;
  totalWithdrawn: number;
  totalGrowth: number;
  finalBalance: number;
  isCapitalDepleted: boolean;
  depletionPeriod: number | null;
  sustainablePerpetualWithdrawal: number;
  safeAnnualWithdrawal4Percent: number;
  safeMonthlyWithdrawal4Percent: number;
  periods: FinancialPeriod[];
}

/**
 * Simulates portfolio withdrawals over time with periodic returns and inflation adjustments.
 */
export function simulateWithdrawals(input: WithdrawalSimulationInput): WithdrawalSimulationResult {
  const initial = validateAmount(input.initialCapital, 'initialCapital');
  const baseWithdrawal = validateAmount(input.periodicWithdrawal, 'periodicWithdrawal');
  const returnRate = validateRate(input.annualReturnRate, 'annualReturnRate', { allowNegative: true });
  const inflationRate = validateRate(input.annualInflationRate ?? 0, 'annualInflationRate', { allowNegative: true });
  const freq = validateFrequency(input.frequency ?? 'MONTHLY');
  const totalPeriods = validatePeriod(input.periods, 'periods');

  const m = FREQUENCY_PERIODS_PER_YEAR[freq];
  const periodicReturn = nominalToPeriodicRate(returnRate, freq) / 100;
  const periodicInflation = nominalToPeriodicRate(inflationRate, freq) / 100;

  let balance = initial;
  let cumulativeWithdrawals = 0;
  let cumulativeGrowth = 0;
  let currentWithdrawal = baseWithdrawal;
  let isDepleted = false;
  let depletionPeriod: number | null = null;

  const periods: FinancialPeriod[] = [];

  for (let p = 1; p <= totalPeriods; p++) {
    const startBalance = balance;

    // Adjust withdrawal for inflation if enabled
    if (input.adjustWithdrawalForInflation && p > 1) {
      currentWithdrawal *= (1 + periodicInflation);
    }

    // Apply return on start balance
    const growth = balance > 0 ? balance * periodicReturn : 0;
    balance += growth;
    cumulativeGrowth += growth;

    // Apply withdrawal
    const actualWithdrawal = Math.min(balance, currentWithdrawal);
    balance = Math.max(0, balance - actualWithdrawal);
    cumulativeWithdrawals += actualWithdrawal;

    if (balance === 0 && !isDepleted) {
      isDepleted = true;
      depletionPeriod = p;
    }

    periods.push({
      period: p,
      startBalance,
      contributions: 0,
      withdrawals: actualWithdrawal,
      growth,
      endBalance: balance,
      cumulativeContributions: initial,
      cumulativeGrowth,
      cumulativeWithdrawals,
    });
  }

  // Safe withdrawal benchmarks
  const safeAnnualWithdrawal4Percent = initial * 0.04;
  const safeMonthlyWithdrawal4Percent = safeAnnualWithdrawal4Percent / 12;

  // Sustainable perpetual withdrawal (where growth matches withdrawal)
  const sustainablePerpetualWithdrawal = (initial * (returnRate / 100)) / m;

  return {
    initialCapital: roundMoney(initial),
    totalWithdrawn: roundMoney(cumulativeWithdrawals),
    totalGrowth: roundMoney(cumulativeGrowth),
    finalBalance: roundMoney(balance),
    isCapitalDepleted: isDepleted,
    depletionPeriod,
    sustainablePerpetualWithdrawal: roundMoney(Math.max(0, sustainablePerpetualWithdrawal)),
    safeAnnualWithdrawal4Percent: roundMoney(safeAnnualWithdrawal4Percent),
    safeMonthlyWithdrawal4Percent: roundMoney(safeMonthlyWithdrawal4Percent),
    periods,
  };
}
