/**
 * FINLIFE Financial Engine — Present Value (PV)
 *
 * Formulas:
 * 1. Single Lump Sum:
 *    PV = FV / (1 + r)^n
 *
 * 2. Ordinary Annuity (End of Period):
 *    PV_ord = PMT * [ (1 - (1 + r)^(-n)) / r ]
 *    (If r == 0: PV_ord = PMT * n)
 *
 * 3. Annuity Due (Start of Period):
 *    PV_due = PV_ord * (1 + r)
 */

import { PaymentTiming } from '../types';
import { validateAmount, validatePaymentTiming, validatePeriod, validateRate } from '../validation';

export interface PresentValueInput {
  futureValue?: number;
  periodicPayment?: number;
  periodicRate: number; // in percent per period
  periods: number;
  timing?: PaymentTiming;
}

/**
 * Calculates present value of a single future cash flow.
 */
export function calculateLumpSumPresentValue(
  futureValue: number,
  periodicRate: number,
  periods: number
): number {
  validateAmount(futureValue, 'futureValue', { allowNegative: true });
  validateRate(periodicRate, 'periodicRate', { allowNegative: true });
  validatePeriod(periods, 'periods', { min: 0 });

  if (periods === 0 || futureValue === 0) return futureValue;

  const r = periodicRate / 100;
  return futureValue / Math.pow(1 + r, periods);
}

/**
 * Calculates present value of an annuity cash flow stream.
 */
export function calculateAnnuityPresentValue(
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

  if (Math.abs(r) < 1e-12) {
    return periodicPayment * periods;
  }

  const ordinaryPV = periodicPayment * ((1 - Math.pow(1 + r, -periods)) / r);

  return paymentTiming === 'START_OF_PERIOD' ? ordinaryPV * (1 + r) : ordinaryPV;
}

/**
 * Calculates total present value for a combined future value and stream of payments.
 */
export function calculatePresentValue(input: PresentValueInput): number {
  const fv = input.futureValue ?? 0;
  const pmt = input.periodicPayment ?? 0;
  const periods = input.periods;
  const rate = input.periodicRate;
  const timing = input.timing ?? 'END_OF_PERIOD';

  const lumpSumPV = calculateLumpSumPresentValue(fv, rate, periods);
  const annuityPV = calculateAnnuityPresentValue(pmt, rate, periods, timing);

  return lumpSumPV + annuityPV;
}
