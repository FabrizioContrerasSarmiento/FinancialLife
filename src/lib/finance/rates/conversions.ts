/**
 * FINLIFE Financial Engine — Rate Conversions
 *
 * Formulas:
 * 1. Nominal to Periodic Rate:
 *    i = r_nom / m
 * 2. Nominal to Effective Annual Rate (EAR / TEA):
 *    TEA = (1 + r_nom / m)^m - 1
 * 3. Effective Annual Rate (EAR / TEA) to Periodic Rate:
 *    i = (1 + TEA)^(1 / m) - 1
 * 4. Periodic to Nominal Annual Rate:
 *    r_nom = i * m
 * 5. Periodic to Effective Annual Rate:
 *    TEA = (1 + i)^m - 1
 */

import { Frequency, FREQUENCY_PERIODS_PER_YEAR } from '../types';
import { validateFrequency, validateRate } from '../validation';

/**
 * Converts a nominal annual rate (TNA) to a periodic rate for a given compounding frequency.
 * Rates are expressed as percentages (e.g. 12 for 12%).
 * @param nominalAnnualRate In percent (e.g. 12 = 12%)
 * @param frequency Compounding frequency
 * @returns Periodic rate in percent
 */
export function nominalToPeriodicRate(
  nominalAnnualRate: number,
  frequency: Frequency
): number {
  validateRate(nominalAnnualRate, 'nominalAnnualRate', { allowNegative: true });
  const freq = validateFrequency(frequency);
  const m = FREQUENCY_PERIODS_PER_YEAR[freq];
  return nominalAnnualRate / m;
}

/**
 * Converts a nominal annual rate (TNA) to an effective annual rate (TEA/EAR).
 * Formula: TEA = (1 + r / m)^m - 1
 * @param nominalAnnualRate In percent (e.g. 12 = 12%)
 * @param compoundingFrequency Frequency of compounding
 * @returns Effective annual rate in percent
 */
export function nominalToEffectiveRate(
  nominalAnnualRate: number,
  compoundingFrequency: Frequency
): number {
  validateRate(nominalAnnualRate, 'nominalAnnualRate', { allowNegative: true });
  const freq = validateFrequency(compoundingFrequency);
  const m = FREQUENCY_PERIODS_PER_YEAR[freq];

  const decimalNominal = nominalAnnualRate / 100;
  const periodicDecimal = decimalNominal / m;
  const effectiveDecimal = Math.pow(1 + periodicDecimal, m) - 1;

  return effectiveDecimal * 100;
}

/**
 * Converts an effective annual rate (TEA) to an equivalent periodic rate.
 * Formula: i = (1 + TEA)^(1/m) - 1
 * @param effectiveAnnualRate In percent (e.g. 12.68 = 12.68%)
 * @param targetFrequency Target compounding period
 * @returns Periodic rate in percent
 */
export function effectiveToPeriodicRate(
  effectiveAnnualRate: number,
  targetFrequency: Frequency
): number {
  validateRate(effectiveAnnualRate, 'effectiveAnnualRate', { allowNegative: true });
  const freq = validateFrequency(targetFrequency);
  const m = FREQUENCY_PERIODS_PER_YEAR[freq];

  const decimalEffective = effectiveAnnualRate / 100;
  if (decimalEffective <= -1) return -100;

  const periodicDecimal = Math.pow(1 + decimalEffective, 1 / m) - 1;
  return periodicDecimal * 100;
}

/**
 * Converts a periodic rate to a nominal annual rate (TNA).
 * Formula: TNA = i * m
 */
export function periodicToNominalRate(
  periodicRate: number,
  frequency: Frequency
): number {
  validateRate(periodicRate, 'periodicRate', { allowNegative: true });
  const freq = validateFrequency(frequency);
  const m = FREQUENCY_PERIODS_PER_YEAR[freq];
  return periodicRate * m;
}

/**
 * Converts an annual rate directly to a monthly periodic rate.
 * Supports both nominal (r / 12) and effective ((1 + r)^(1/12) - 1).
 */
export function annualToMonthlyRate(
  annualRate: number,
  isEffective = false
): number {
  return isEffective
    ? effectiveToPeriodicRate(annualRate, 'MONTHLY')
    : nominalToPeriodicRate(annualRate, 'MONTHLY');
}

/**
 * Converts a monthly rate to an annual rate.
 */
export function monthlyToAnnualRate(
  monthlyRate: number,
  asEffective = false
): number {
  validateRate(monthlyRate, 'monthlyRate', { allowNegative: true });
  const mDecimal = monthlyRate / 100;
  if (asEffective) {
    return (Math.pow(1 + mDecimal, 12) - 1) * 100;
  }
  return monthlyRate * 12;
}
