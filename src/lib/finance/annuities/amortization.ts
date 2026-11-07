/**
 * FINLIFE Financial Engine — Amortization, Payments (PMT) & Period Solvers
 *
 * Formulas:
 * 1. Required Periodic Payment for Future Target (Sinking Fund):
 *    PMT = [ FV - PV*(1 + r)^n ] / [ ((1 + r)^n - 1) / r * (timing == START ? (1 + r) : 1) ]
 *
 * 2. Loan Amortization Payment (PMT):
 *    PMT = PV * [ (r * (1 + r)^n) / ((1 + r)^n - 1) ]
 *
 * 3. Periods to Target (Logarithmic Solver):
 *    n = ln( (FV*r + PMT) / (PV*r + PMT) ) / ln(1 + r)
 */

import { PaymentTiming } from '../types';
import { validateAmount, validatePaymentTiming, validatePeriod, validateRate } from '../validation';
import { safeDivide } from '../core/precision';

export interface SinkingFundInput {
  targetFutureValue: number;
  presentValue?: number;
  periodicRate: number; // in percent per period
  periods: number;
  timing?: PaymentTiming;
}

export interface AmortizationPeriod {
  period: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
  cumulativePrincipal: number;
  cumulativeInterest: number;
}

/**
 * Calculates the periodic payment needed to reach a future financial target.
 */
export function calculateRequiredPeriodicPayment(input: SinkingFundInput): number {
  const fv = validateAmount(input.targetFutureValue, 'targetFutureValue');
  const pv = validateAmount(input.presentValue ?? 0, 'presentValue');
  const rate = validateRate(input.periodicRate, 'periodicRate', { allowNegative: true });
  const periods = validatePeriod(input.periods, 'periods');
  const timing = validatePaymentTiming(input.timing);

  const remaining = fv - pv;
  if (remaining <= 0) return 0;

  const r = rate / 100;

  // Zero rate edge case: simply linear division
  if (Math.abs(r) < 1e-12) {
    return safeDivide(remaining, periods);
  }

  const timingFactor = timing === 'START_OF_PERIOD' ? (1 + r) : 1;
  const compoundedLumpSum = pv * Math.pow(1 + r, periods);
  const netNeededFromAnnuity = fv - compoundedLumpSum;

  if (netNeededFromAnnuity <= 0) return 0;

  const annuityFactor = ((Math.pow(1 + r, periods) - 1) / r) * timingFactor;
  return safeDivide(netNeededFromAnnuity, annuityFactor);
}

/**
 * Calculates the periodic payment for an amortized loan.
 */
export function calculateLoanPayment(
  principal: number,
  periodicRate: number,
  periods: number
): number {
  validateAmount(principal, 'principal');
  validateRate(periodicRate, 'periodicRate', { allowNegative: true });
  validatePeriod(periods, 'periods');

  if (principal === 0 || periods === 0) return 0;

  const r = periodicRate / 100;
  if (Math.abs(r) < 1e-12) {
    return principal / periods;
  }

  const factor = Math.pow(1 + r, periods);
  return principal * ((r * factor) / (factor - 1));
}

/**
 * Solves for the number of periods needed to reach a target accumulation given payment and rate.
 */
export function calculatePeriodsToReachTarget(
  targetAmount: number,
  currentAmount: number,
  periodicPayment: number,
  periodicRate: number,
  timing: PaymentTiming = 'END_OF_PERIOD'
): number {
  validateAmount(targetAmount, 'targetAmount');
  validateAmount(currentAmount, 'currentAmount');
  validateAmount(periodicPayment, 'periodicPayment');
  validateRate(periodicRate, 'periodicRate', { allowNegative: true });

  const remaining = targetAmount - currentAmount;
  if (remaining <= 0) return 0;
  if (periodicPayment <= 0 && periodicRate <= 0) return Infinity;

  const r = periodicRate / 100;

  // Zero rate edge case: linear division
  if (Math.abs(r) < 1e-12) {
    return Math.ceil(remaining / periodicPayment);
  }

  const timingFactor = timing === 'START_OF_PERIOD' ? (1 + r) : 1;
  const effectivePmt = periodicPayment * timingFactor;

  const numerator = (targetAmount * r) + effectivePmt;
  const denominator = (currentAmount * r) + effectivePmt;

  if (denominator <= 0 || numerator <= 0) return Infinity;

  const periods = Math.log(numerator / denominator) / Math.log(1 + r);
  return Math.max(0, Math.ceil(periods));
}

/**
 * Generates full amortization schedule for an installment loan.
 */
export function generateAmortizationSchedule(
  principal: number,
  periodicRate: number,
  periods: number
): AmortizationPeriod[] {
  const pmt = calculateLoanPayment(principal, periodicRate, periods);
  const r = periodicRate / 100;

  let balance = principal;
  let cumulativePrincipal = 0;
  let cumulativeInterest = 0;

  const schedule: AmortizationPeriod[] = [];

  for (let p = 1; p <= periods; p++) {
    const interest = balance * r;
    const principalPaid = Math.min(balance, pmt - interest);
    balance = Math.max(0, balance - principalPaid);
    cumulativePrincipal += principalPaid;
    cumulativeInterest += interest;

    schedule.push({
      period: p,
      payment: pmt,
      principal: principalPaid,
      interest,
      balance,
      cumulativePrincipal,
      cumulativeInterest,
    });

    if (balance === 0) break;
  }

  return schedule;
}
