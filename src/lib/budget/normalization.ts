/**
 * FINLIFE Personal Budget Domain — Frequency Normalization
 *
 * Normalizes income, expense, savings, and goal entries of varying frequencies
 * into a uniform monthly period, preserving floating-point precision.
 */

import { Frequency, FREQUENCY_PERIODS_PER_YEAR } from "../finance/types";
import { roundMoney } from "../finance/core/precision";

export const FREQUENCY_LABELS: Readonly<Record<Frequency, string>> = {
  DAILY: "Diario",
  WEEKLY: "Semanal",
  BIWEEKLY: "Quincenal",
  MONTHLY: "Mensual",
  QUARTERLY: "Trimestral",
  SEMI_ANNUALLY: "Semestral",
  YEARLY: "Anual",
};

/**
 * Returns the multiplier to convert an amount of the given frequency into a monthly amount.
 * Multiplier = periodsPerYear / 12
 */
export function getMonthlyMultiplier(frequency: Frequency): number {
  const periods = FREQUENCY_PERIODS_PER_YEAR[frequency] ?? 12;
  return periods / 12;
}

/**
 * Normalizes any periodic amount to its monthly equivalent.
 * Full precision is maintained.
 */
export function normalizeToMonthly(
  amount: number,
  frequency: Frequency,
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (frequency === "MONTHLY") return amount;
  return amount * getMonthlyMultiplier(frequency);
}

/**
 * Converts a monthly amount into an equivalent amount for a target frequency.
 */
export function convertMonthlyToFrequency(
  monthlyAmount: number,
  targetFrequency: Frequency,
): number {
  if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) return 0;
  if (targetFrequency === "MONTHLY") return monthlyAmount;
  const periods = FREQUENCY_PERIODS_PER_YEAR[targetFrequency] ?? 12;
  return (monthlyAmount * 12) / periods;
}

/**
 * Convenience helper to normalize and round to 2 decimal places at UI boundary.
 */
export function normalizeToMonthlyRounded(
  amount: number,
  frequency: Frequency,
): number {
  return roundMoney(normalizeToMonthly(amount, frequency));
}
