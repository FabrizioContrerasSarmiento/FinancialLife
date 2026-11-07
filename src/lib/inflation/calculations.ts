/**
 * FINLIFE Inflation Domain — Calculations
 * Decoupled from React and data providers.
 * Pure mathematical functions implementing TVM and Fisher principles for inflation analysis.
 */

import {
  InflationRate,
  PurchasingPowerResult,
  YearlyPurchasingPowerPoint,
  InflationScenariosResult,
} from './types';
import { roundMoney, roundRate } from '../finance/core/precision';
import { validateAmount, validatePeriod, validateRate } from '../finance/validation';

/**
 * Normalizes an inflation rate input (number or InflationRate object) into an annual percentage.
 */
function normalizeAnnualRate(inflation: number | InflationRate): number {
  if (typeof inflation === 'number') {
    return inflation;
  }
  if (!inflation || typeof inflation.rate !== 'number') {
    return 0;
  }
  if (inflation.period === 'MONTHLY') {
    // Annualize compound monthly rate: (1 + i_m)^12 - 1
    const monthlyDecimal = inflation.rate / 100;
    return (Math.pow(1 + monthlyDecimal, 12) - 1) * 100;
  }
  return inflation.rate;
}

/**
 * Calculates the future nominal value equivalent required to preserve purchasing power.
 * FV = PV * (1 + i)^years
 */
export function calculateFutureNominalValue(
  currentValue: number,
  inflation: number | InflationRate,
  years: number
): number {
  const pv = validateAmount(currentValue, 'currentValue', { allowZero: true });
  const rawRate = normalizeAnnualRate(inflation);
  const rate = validateRate(rawRate, 'inflationRate', { allowNegative: true });
  const t = validatePeriod(years, 'years', { min: 0, max: 100, requireInteger: false });

  if (t === 0 || rate === 0) {
    return roundMoney(pv);
  }

  const i = rate / 100;
  const fv = pv * Math.pow(1 + i, t);
  return roundMoney(fv);
}

/**
 * Calculates the real purchasing power (in present terms) of a future nominal amount.
 * Real = Nominal / (1 + i)^years
 */
export function calculateRealValue(
  futureNominalValue: number,
  inflation: number | InflationRate,
  years: number
): number {
  const nominal = validateAmount(futureNominalValue, 'futureNominalValue', { allowZero: true });
  const rawRate = normalizeAnnualRate(inflation);
  const rate = validateRate(rawRate, 'inflationRate', { allowNegative: true });
  const t = validatePeriod(years, 'years', { min: 0, max: 100, requireInteger: false });

  if (t === 0 || rate === 0) {
    return roundMoney(nominal);
  }

  const i = rate / 100;
  const factor = Math.pow(1 + i, t);
  if (factor === 0) return 0;

  return roundMoney(nominal / factor);
}

/**
 * Performs a comprehensive purchasing power simulation over a given duration.
 * Models how much a fixed sum of money degrades in real purchasing capability,
 * and how much nominal currency would be needed to maintain identical basket goods.
 */
export function calculatePurchasingPower(
  initialAmount: number,
  inflation: number | InflationRate,
  years: number
): PurchasingPowerResult {
  const amount = validateAmount(initialAmount, 'initialAmount', { allowZero: true });
  const rawRate = normalizeAnnualRate(inflation);
  const rate = validateRate(rawRate, 'inflationRate', { allowNegative: true });
  const t = validatePeriod(years, 'years', { min: 1, max: 100 });

  const decimalRate = rate / 100;
  const timeline: YearlyPurchasingPowerPoint[] = [
    {
      year: 0,
      nominalAmount: roundMoney(amount),
      realPurchasingPower: roundMoney(amount),
      futureCostEquivalent: roundMoney(amount),
      cumulativeLossPercent: 0,
    },
  ];

  for (let y = 1; y <= t; y++) {
    const factor = Math.pow(1 + decimalRate, y);
    const realPower = factor !== 0 ? amount / factor : 0;
    const futureCost = amount * factor;
    const lossPercent = amount > 0 ? ((amount - realPower) / amount) * 100 : 0;

    timeline.push({
      year: y,
      nominalAmount: roundMoney(amount),
      realPurchasingPower: roundMoney(realPower),
      futureCostEquivalent: roundMoney(futureCost),
      cumulativeLossPercent: roundRate(lossPercent),
    });
  }

  const finalYear = timeline[timeline.length - 1];
  const lossAmount = Math.max(0, amount - finalYear.realPurchasingPower);
  const multiplier = Math.pow(1 + decimalRate, t);

  return {
    initialAmount: roundMoney(amount),
    annualInflationRate: roundRate(rate),
    years: t,
    futureRealValue: finalYear.realPurchasingPower,
    futureNominalEquivalent: finalYear.futureCostEquivalent,
    lossPercentage: finalYear.cumulativeLossPercent,
    lossAmount: roundMoney(lossAmount),
    multiplier: roundRate(multiplier, 2),
    timeline,
  };
}

/**
 * Evaluates multiple non-biased user-supplied inflation scenarios (Low, Base, High).
 * Does not make predictions or declare which scenario is correct.
 */
export function evaluateInflationScenarios(
  amount: number,
  years: number,
  scenarios: { low: number; base: number; high: number }
): InflationScenariosResult {
  return {
    low: calculatePurchasingPower(amount, scenarios.low, years),
    base: calculatePurchasingPower(amount, scenarios.base, years),
    high: calculatePurchasingPower(amount, scenarios.high, years),
  };
}

/**
 * Calculates inflation adjustment for financial goals (e.g. car, travel, house).
 * Given a goal cost in today's money, determines the nominal amount needed at goal date.
 */
export function calculateGoalWithInflation(
  targetAmountToday: number,
  annualInflationRate: number,
  years: number
): {
  futureNominalTarget: number;
  additionalCapitalNeeded: number;
  expansionRatio: number;
} {
  const futureNominal = calculateFutureNominalValue(targetAmountToday, annualInflationRate, years);
  const additionalNeeded = Math.max(0, futureNominal - targetAmountToday);
  const ratio = targetAmountToday > 0 ? futureNominal / targetAmountToday : 1;

  return {
    futureNominalTarget: futureNominal,
    additionalCapitalNeeded: roundMoney(additionalNeeded),
    expansionRatio: roundRate(ratio, 2),
  };
}
