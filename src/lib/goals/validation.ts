/**
 * FINLIFE Goal Domain — Validation & Normalization
 * Pure functions to validate and normalize goal inputs and dates.
 */

import { Goal, GoalType } from "./types";
import { CurrencyCode } from "../currency/types";
import { CurrencyRegistry } from "../currency/registry";
import { Frequency } from "../finance/types";
import { InvalidAmountError, InvalidPeriodError } from "../finance/core/errors";

/**
 * Calculates whole months between a base date (defaults to today) and a target date string.
 */
export function calculateMonthsFromDate(
  targetDateStr: string,
  baseDate: Date = new Date(),
): number {
  if (!targetDateStr) {
    return 12;
  }
  const target = new Date(targetDateStr);
  if (isNaN(target.getTime())) {
    return 12;
  }

  const yearDiff = target.getFullYear() - baseDate.getFullYear();
  const monthDiff = target.getMonth() - baseDate.getMonth();
  const totalMonths = yearDiff * 12 + monthDiff;

  return Math.max(1, totalMonths);
}

/**
 * Returns an ISO date string (YYYY-MM-DD) corresponding to N months from base date.
 */
export function calculateDateFromMonths(
  months: number,
  baseDate: Date = new Date(),
): string {
  const d = new Date(baseDate);
  d.setMonth(d.getMonth() + Math.max(1, Math.round(months)));
  return d.toISOString().split("T")[0];
}

/**
 * Validates and normalizes goal parameters.
 */
export function normalizeGoal(input: Partial<Goal>): Goal {
  const id =
    input.id || `goal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const type: GoalType = input.type || "GENERAL";
  const name = input.name?.trim() || "Nuevo Objetivo";

  const targetAmount = input.targetAmount ?? 0;
  if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
    throw new InvalidAmountError(
      `Goal target amount must be a positive number, received: ${targetAmount}`,
    );
  }

  const currentAmount = input.currentAmount ?? 0;
  if (!Number.isFinite(currentAmount) || currentAmount < 0) {
    throw new InvalidAmountError(
      `Current saved amount cannot be negative, received: ${currentAmount}`,
    );
  }

  // Determine normalized targetMonths
  let targetMonths: number;
  if (input.targetMonths !== undefined) {
    if (!Number.isFinite(input.targetMonths) || input.targetMonths < 1) {
      throw new InvalidPeriodError(
        `Goal period must be at least 1 month, received: ${input.targetMonths}`,
      );
    }
    targetMonths = input.targetMonths;
  } else if (input.targetDate) {
    targetMonths = calculateMonthsFromDate(input.targetDate);
  } else {
    targetMonths = 12; // 1 year default
  }

  const periodicContribution = Math.max(0, input.periodicContribution ?? 0);
  const contributionFrequency: Frequency =
    input.contributionFrequency || "MONTHLY";
  const annualInflationRate = Number.isFinite(input.annualInflationRate)
    ? (input.annualInflationRate as number)
    : 0;
  const expectedAnnualRate = Number.isFinite(input.expectedAnnualRate)
    ? (input.expectedAnnualRate as number)
    : 0;

  const currencyCode = (input.currency || "ARS").toUpperCase() as CurrencyCode;
  const currency: CurrencyCode = CurrencyRegistry.isSupportedCurrency(
    currencyCode,
  )
    ? currencyCode
    : CurrencyRegistry.getDefaultCurrency().code;

  return {
    id,
    name,
    type,
    targetAmount,
    currency,
    targetDate: input.targetDate || calculateDateFromMonths(targetMonths),
    targetMonths: Math.round(targetMonths),
    currentAmount,
    periodicContribution,
    contributionFrequency,
    annualInflationRate,
    expectedAnnualRate,
    createdAt: input.createdAt || new Date().toISOString(),
  };
}
