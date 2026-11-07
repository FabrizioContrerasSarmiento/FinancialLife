/**
 * FINLIFE Financial Engine — Precision & Rounding Policy
 *
 * POLICY:
 * 1. Intermediate calculations maintain full IEEE-754 64-bit floating-point precision.
 * 2. NEVER round prematurely inside intermediate compounding or iterative loops.
 * 3. Rounding is applied STRICTLY at the boundary when returning user-facing results.
 * 4. Micro-discrepancies from IEEE-754 (e.g. 0.1 + 0.2 === 0.30000000000000004) are
 *    mitigated using Number.EPSILON compensation during final rounding.
 */

import { DivisionByZeroError } from './errors';

/**
 * Rounds a floating point number to a given number of decimal places
 * using Number.EPSILON to avoid floating-point representation artifacts.
 */
export function roundToDecimals(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  const sign = value < 0 ? -1 : 1;
  const absValue = Math.abs(value);
  return (sign * Math.round((absValue + Number.EPSILON) * factor)) / factor;
}

/**
 * Rounds monetary amounts to standard two decimal places.
 */
export function roundMoney(amount: number): number {
  return roundToDecimals(amount, 2);
}

/**
 * Rounds percentage / rates to four decimal places.
 */
export function roundRate(rate: number, decimals = 4): number {
  return roundToDecimals(rate, decimals);
}

/**
 * Safe division with explicit zero handling.
 * Throws DivisionByZeroError if throwOnZero is true, otherwise returns fallback.
 */
export function safeDivide(
  numerator: number,
  denominator: number,
  fallback = 0,
  throwOnZero = false
): number {
  if (Math.abs(denominator) < 1e-15) {
    if (throwOnZero) {
      throw new DivisionByZeroError('Division by zero encountered in financial calculation', {
        numerator,
        denominator,
      });
    }
    return fallback;
  }
  return numerator / denominator;
}

/**
 * Tests whether two floating-point numbers are equal within a small tolerance.
 */
export function areClose(a: number, b: number, epsilon = 1e-7): boolean {
  return Math.abs(a - b) <= epsilon;
}
