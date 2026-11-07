/**
 * FINLIFE Financial Engine — Validation Guards
 * Mathematical and domain-level sanity validators.
 */

import { Frequency, FREQUENCY_PERIODS_PER_YEAR, PaymentTiming } from '../types';
import {
  InvalidAmountError,
  InvalidFrequencyError,
  InvalidPeriodError,
  InvalidRateError,
} from '../core/errors';

export interface RateValidationOptions {
  allowNegative?: boolean;
  min?: number;
  max?: number;
}

export interface AmountValidationOptions {
  allowZero?: boolean;
  allowNegative?: boolean;
  min?: number;
  max?: number;
}

export interface PeriodValidationOptions {
  min?: number;
  max?: number;
  requireInteger?: boolean;
}

/**
 * Validates that an interest or return rate is finite and within domain bounds.
 */
export function validateRate(
  rate: number,
  paramName = 'rate',
  options: RateValidationOptions = {}
): number {
  if (!Number.isFinite(rate)) {
    throw new InvalidRateError(`Rate '${paramName}' must be a finite number. Received: ${rate}`, {
      paramName,
      received: rate,
    });
  }

  const { allowNegative = false, min = allowNegative ? -100 : 0, max = 10_000 } = options;

  if (!allowNegative && rate < 0) {
    throw new InvalidRateError(`Rate '${paramName}' cannot be negative. Received: ${rate}`, {
      paramName,
      received: rate,
    });
  }

  if (rate < min || rate > max) {
    throw new InvalidRateError(
      `Rate '${paramName}' (${rate}%) must be between ${min}% and ${max}%.`,
      { paramName, received: rate, min, max }
    );
  }

  return rate;
}

/**
 * Validates that a monetary amount or cash flow is finite and valid.
 */
export function validateAmount(
  amount: number,
  paramName = 'amount',
  options: AmountValidationOptions = {}
): number {
  if (!Number.isFinite(amount)) {
    throw new InvalidAmountError(`Amount '${paramName}' must be a finite number. Received: ${amount}`, {
      paramName,
      received: amount,
    });
  }

  const { allowZero = true, allowNegative = false, min, max } = options;

  if (!allowNegative && amount < 0) {
    throw new InvalidAmountError(`Amount '${paramName}' cannot be negative. Received: ${amount}`, {
      paramName,
      received: amount,
    });
  }

  if (!allowZero && amount === 0) {
    throw new InvalidAmountError(`Amount '${paramName}' cannot be zero.`, {
      paramName,
      received: amount,
    });
  }

  if (min !== undefined && amount < min) {
    throw new InvalidAmountError(`Amount '${paramName}' must be at least ${min}. Received: ${amount}`, {
      paramName,
      received: amount,
      min,
    });
  }

  if (max !== undefined && amount > max) {
    throw new InvalidAmountError(`Amount '${paramName}' cannot exceed ${max}. Received: ${amount}`, {
      paramName,
      received: amount,
      max,
    });
  }

  return amount;
}

/**
 * Validates periods (e.g. number of months or years).
 */
export function validatePeriod(
  period: number,
  paramName = 'period',
  options: PeriodValidationOptions = {}
): number {
  if (!Number.isFinite(period)) {
    throw new InvalidPeriodError(`Period '${paramName}' must be a finite number. Received: ${period}`, {
      paramName,
      received: period,
    });
  }

  const { min = 1, max = 1200, requireInteger = true } = options;

  if (requireInteger && !Number.isInteger(period)) {
    throw new InvalidPeriodError(`Period '${paramName}' must be an integer. Received: ${period}`, {
      paramName,
      received: period,
    });
  }

  if (period < min || period > max) {
    throw new InvalidPeriodError(
      `Period '${paramName}' must be between ${min} and ${max}. Received: ${period}`,
      { paramName, received: period, min, max }
    );
  }

  return period;
}

/**
 * Validates compounding or contribution frequency.
 */
export function validateFrequency(freq: unknown, paramName = 'frequency'): Frequency {
  if (typeof freq !== 'string' || !(freq in FREQUENCY_PERIODS_PER_YEAR)) {
    throw new InvalidFrequencyError(
      `Frequency '${paramName}' is invalid. Supported: ${Object.keys(FREQUENCY_PERIODS_PER_YEAR).join(', ')}. Received: ${String(freq)}`,
      { paramName, received: freq }
    );
  }
  return freq as Frequency;
}

/**
 * Validates payment timing (END_OF_PERIOD vs START_OF_PERIOD).
 */
export function validatePaymentTiming(timing: unknown): PaymentTiming {
  if (timing !== 'END_OF_PERIOD' && timing !== 'START_OF_PERIOD') {
    return 'END_OF_PERIOD';
  }
  return timing as PaymentTiming;
}
