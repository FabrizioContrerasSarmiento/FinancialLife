/**
 * FINLIFE Financial Engine — Real Interest Rates & Fisher Equation
 *
 * FORMULA:
 * Exact Fisher Equation:
 * (1 + r_real) = (1 + r_nominal) / (1 + i_inflation)
 * => r_real = (r_nominal - i_inflation) / (1 + i_inflation)
 *
 * NOTE ON ASSUMPTIONS:
 * The simple linear approximation (r_nominal - i_inflation) works tolerably well
 * only for low single-digit inflation (< 3%). In Latin American markets where
 * inflation can reach 10%, 50%, or 100%+, the cross-product term is massive and
 * the linear shortcut produces severe financial miscalculations.
 * FINLIFE uses the exact Fisher equation by default.
 */

import { validateRate } from '../validation';
import { safeDivide } from '../core/precision';

/**
 * Computes the exact real rate of return using the Fisher equation.
 * All rates in percent (e.g. 15 for 15%).
 * @param nominalRate Annual nominal rate in percent
 * @param inflationRate Annual inflation rate in percent
 * @returns Exact real rate in percent
 */
export function calculateRealRate(
  nominalRate: number,
  inflationRate: number
): number {
  validateRate(nominalRate, 'nominalRate', { allowNegative: true });
  validateRate(inflationRate, 'inflationRate', { allowNegative: true });

  const nominalDecimal = nominalRate / 100;
  const inflationDecimal = inflationRate / 100;

  const denominator = 1 + inflationDecimal;
  if (Math.abs(denominator) < 1e-12) {
    return 0;
  }

  const realDecimal = safeDivide(nominalDecimal - inflationDecimal, denominator);
  return realDecimal * 100;
}

/**
 * Computes the nominal rate needed to achieve a specified real rate under inflation.
 * Formula: r_nominal = (1 + r_real) * (1 + i_inflation) - 1
 */
export function calculateRequiredNominalRate(
  targetRealRate: number,
  inflationRate: number
): number {
  validateRate(targetRealRate, 'targetRealRate', { allowNegative: true });
  validateRate(inflationRate, 'inflationRate', { allowNegative: true });

  const realDecimal = targetRealRate / 100;
  const inflationDecimal = inflationRate / 100;

  const nominalDecimal = (1 + realDecimal) * (1 + inflationDecimal) - 1;
  return nominalDecimal * 100;
}

/**
 * Computes the approximate real rate (nominal - inflation).
 * Useful for fast mental checks, clearly documented as an approximation.
 */
export function calculateApproximateRealRate(
  nominalRate: number,
  inflationRate: number
): number {
  return nominalRate - inflationRate;
}
