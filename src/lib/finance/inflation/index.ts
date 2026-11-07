/**
 * FINLIFE Financial Engine — Inflation & Purchasing Power
 *
 * Formulas:
 * 1. Future Real Value (Purchasing Power):
 *    Real = Nominal / (1 + i)^t
 *
 * 2. Future Cost Equivalent (Nominal amount needed to buy what 1 unit buys today):
 *    Nominal_future = Nominal_today * (1 + i)^t
 *
 * 3. Cumulative Purchasing Power Loss:
 *    Loss% = [ 1 - 1 / (1 + i)^t ] * 100
 */

import { validateAmount, validatePeriod, validateRate } from '../validation';
import { roundMoney, roundRate } from '../core/precision';

export interface InflationInput {
  currentAmount: number;
  annualInflationRate: number; // in percent (e.g. 10 for 10%)
  years: number;
}

export interface InflationYearData {
  year: number;
  nominalAmount: number;
  realPurchasingPower: number;
  futureCostEquivalent: number;
  cumulativeLossPercent: number;
}

export interface InflationResult {
  currentAmount: number;
  annualInflationRate: number;
  years: number;
  futurePurchasingPower: number;
  futureNominalCostEquivalent: number;
  purchasingPowerLoss: number;
  purchasingPowerLossPercent: number;
  purchasingPowerMultiplier: number;
  yearlyEvolution: InflationYearData[];
}

/**
 * Calculates inflation degradation and equivalent nominal purchasing needs over time.
 */
export function calculateInflation(input: InflationInput): InflationResult {
  const currentAmount = validateAmount(input.currentAmount, 'currentAmount', { allowZero: true });
  const rate = validateRate(input.annualInflationRate, 'annualInflationRate', { allowNegative: true });
  const years = validatePeriod(input.years, 'years', { min: 1, max: 100 });

  const decimalRate = rate / 100;
  const yearlyEvolution: InflationYearData[] = [
    {
      year: 0,
      nominalAmount: roundMoney(currentAmount),
      realPurchasingPower: roundMoney(currentAmount),
      futureCostEquivalent: roundMoney(currentAmount),
      cumulativeLossPercent: 0,
    },
  ];

  for (let y = 1; y <= years; y++) {
    const inflationFactor = Math.pow(1 + decimalRate, y);
    const realPower = inflationFactor !== 0 ? currentAmount / inflationFactor : 0;
    const futureCost = currentAmount * inflationFactor;
    const lossPercent = currentAmount > 0 ? ((currentAmount - realPower) / currentAmount) * 100 : 0;

    yearlyEvolution.push({
      year: y,
      nominalAmount: roundMoney(currentAmount),
      realPurchasingPower: roundMoney(realPower),
      futureCostEquivalent: roundMoney(futureCost),
      cumulativeLossPercent: roundRate(lossPercent),
    });
  }

  const finalYear = yearlyEvolution[yearlyEvolution.length - 1];
  const lossAmount = currentAmount - finalYear.realPurchasingPower;
  const multiplier = Math.pow(1 + decimalRate, years);

  return {
    currentAmount: roundMoney(currentAmount),
    annualInflationRate: roundRate(rate),
    years,
    futurePurchasingPower: finalYear.realPurchasingPower,
    futureNominalCostEquivalent: finalYear.futureCostEquivalent,
    purchasingPowerLoss: roundMoney(Math.max(0, lossAmount)),
    purchasingPowerLossPercent: finalYear.cumulativeLossPercent,
    purchasingPowerMultiplier: roundRate(multiplier, 2),
    yearlyEvolution,
  };
}

/**
 * Converts a future nominal amount to its present purchasing power value.
 */
export function nominalToRealValue(
  nominalAmount: number,
  annualInflationRate: number,
  years: number
): number {
  const i = annualInflationRate / 100;
  const factor = Math.pow(1 + i, years);
  return factor !== 0 ? nominalAmount / factor : 0;
}

/**
 * Converts a present real value to its future nominal cost under inflation.
 */
export function realToNominalValue(
  realAmount: number,
  annualInflationRate: number,
  years: number
): number {
  const i = annualInflationRate / 100;
  return realAmount * Math.pow(1 + i, years);
}
