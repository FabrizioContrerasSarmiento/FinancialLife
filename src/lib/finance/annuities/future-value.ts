/**
 * FINLIFE Financial Engine — Future Value (FV)
 *
 * Formulas:
 * 1. Single Lump Sum:
 *    FV = PV * (1 + r)^n
 *
 * 2. Ordinary Annuity (End of Period):
 *    FV_ord = PMT * [ ((1 + r)^n - 1) / r ]
 *    (If r == 0: FV_ord = PMT * n)
 *
 * 3. Annuity Due (Start of Period):
 *    FV_due = FV_ord * (1 + r)
 *
 * 4. Combined (Lump Sum + Annuity):
 *    FV_total = PV*(1 + r)^n + PMT * [ ((1 + r)^n - 1) / r ] * (timing == START ? (1 + r) : 1)
 */

import { PaymentTiming } from '../types';
import { validateAmount, validatePaymentTiming, validatePeriod, validateRate } from '../validation';

export interface FutureValueInput {
  presentValue?: number;
  periodicPayment?: number;
  periodicRate: number; // in percent per period (e.g. 1 for 1% per month)
  periods: number;
  timing?: PaymentTiming;
}

/**
 * Calculates future value of a single lump sum.
 * @param presentValue Initial principal
 * @param periodicRate Rate per period in percent
 * @param periods Number of compounding periods
 */
export function calculateLumpSumFutureValue(
  presentValue: number,
  periodicRate: number,
  periods: number
): number {
  validateAmount(presentValue, 'presentValue', { allowNegative: true });
  validateRate(periodicRate, 'periodicRate', { allowNegative: true });
  validatePeriod(periods, 'periods', { min: 0 });

  if (periods === 0 || presentValue === 0) return presentValue;

  const r = periodicRate / 100;
  return presentValue * Math.pow(1 + r, periods);
}

/**
 * Calculates future value of periodic annuity payments.
 * @param periodicPayment Amount contributed each period
 * @param periodicRate Rate per period in percent
 * @param periods Number of periods
 * @param timing Payment timing: END_OF_PERIOD (ordinary) or START_OF_PERIOD (due)
 */
export function calculateAnnuityFutureValue(
  periodicPayment: number,
  periodicRate: number,
  periods: number,
  timing: PaymentTiming = 'END_OF_PERIOD'
): number {
  validateAmount(periodicPayment, 'periodicPayment', { allowNegative: true });
  validateRate(periodicRate, 'periodicRate', { allowNegative: true });
  validatePeriod(periods, 'periods', { min: 0 });
  const paymentTiming = validatePaymentTiming(timing);

  if (periods === 0 || periodicPayment === 0) return 0;

  const r = periodicRate / 100;

  // Zero rate edge case: simply payment * periods
  if (Math.abs(r) < 1e-12) {
    return periodicPayment * periods;
  }

  const ordinaryFV = periodicPayment * ((Math.pow(1 + r, periods) - 1) / r);

  return paymentTiming === 'START_OF_PERIOD' ? ordinaryFV * (1 + r) : ordinaryFV;
}

/**
 * Calculates total future value for a combined initial capital plus periodic contributions.
 */
export function calculateFutureValue(input: FutureValueInput): number {
  const pv = input.presentValue ?? 0;
  const pmt = input.periodicPayment ?? 0;
  const periods = input.periods;
  const rate = input.periodicRate;
  const timing = input.timing ?? 'END_OF_PERIOD';

  const lumpSumFV = calculateLumpSumFutureValue(pv, rate, periods);
  const annuityFV = calculateAnnuityFutureValue(pmt, rate, periods, timing);

  return lumpSumFV + annuityFV;
}
