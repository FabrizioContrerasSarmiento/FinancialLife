/**
 * FINLIFE Currency Domain — Exchange Rates & Conversions
 * Pure, deterministic exchange rate modeling and currency conversion.
 * Strictly avoids silent conversions and prevents direction inversion errors.
 */

import { CurrencyCode } from './types';
import { Money } from '../finance/core/money';
import { InvalidExchangeRateError } from '../finance/core/errors';

export type ExchangeRateType = 'official' | 'market' | 'reference' | 'manual';

export interface ExchangeRateOptions {
  timestamp?: number | string;
  source?: string;
  type?: ExchangeRateType;
}

export class ExchangeRate {
  public readonly baseCurrency: CurrencyCode;
  public readonly quoteCurrency: CurrencyCode;
  public readonly rate: number;
  public readonly timestamp?: number | string;
  public readonly source?: string;
  public readonly type: ExchangeRateType;

  constructor(
    baseCurrency: CurrencyCode,
    quoteCurrency: CurrencyCode,
    rate: number,
    options: ExchangeRateOptions = {}
  ) {
    if (!baseCurrency || !quoteCurrency) {
      throw new InvalidExchangeRateError('Base and quote currencies must be specified');
    }
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new InvalidExchangeRateError(
        `Exchange rate must be a strictly positive finite number, received: ${rate}`
      );
    }

    this.baseCurrency = baseCurrency.toUpperCase() as CurrencyCode;
    this.quoteCurrency = quoteCurrency.toUpperCase() as CurrencyCode;
    this.rate = rate;
    this.timestamp = options.timestamp;
    this.source = options.source;
    this.type = options.type || 'manual';
  }

  /**
   * Returns the inverted exchange rate (1 quote = 1/rate base).
   * E.g. If 1 USD = 1000 ARS (base: USD, quote: ARS, rate: 1000),
   * invert() returns 1 ARS = 0.001 USD (base: ARS, quote: USD, rate: 0.001).
   */
  public invert(): ExchangeRate {
    return new ExchangeRate(this.quoteCurrency, this.baseCurrency, 1 / this.rate, {
      timestamp: this.timestamp,
      source: this.source ? `${this.source} (inverted)` : undefined,
      type: this.type,
    });
  }

  /**
   * Checks whether this exchange rate applies to the given currency pair in either direction.
   */
  public matchesPair(from: CurrencyCode, to: CurrencyCode): boolean {
    const f = from.toUpperCase();
    const t = to.toUpperCase();
    return (
      (this.baseCurrency === f && this.quoteCurrency === t) ||
      (this.baseCurrency === t && this.quoteCurrency === f)
    );
  }

  public toString(): string {
    return `1 ${this.baseCurrency} = ${this.rate} ${this.quoteCurrency} (${this.type})`;
  }
}

/**
 * Historical exchange rate data point for future time-series and backtesting.
 */
export interface HistoricalExchangeRate {
  date: string;
  baseCurrency: CurrencyCode;
  quoteCurrency: CurrencyCode;
  rate: number;
  source?: string;
}

/**
 * Safely converts an amount in one currency to another using an explicit ExchangeRate or rate number.
 * Throws InvalidExchangeRateError if the rate is invalid or if the currencies do not match the rate pair.
 */
export function convertMoney(
  money: Money,
  targetCurrency: CurrencyCode,
  rateInput: ExchangeRate | number
): Money {
  if (!money) {
    throw new InvalidExchangeRateError('Money argument is required for conversion');
  }

  const normalizedTarget = targetCurrency.toUpperCase() as CurrencyCode;

  // If source and target are the same, return as is
  if (money.currency === normalizedTarget) {
    return money;
  }

  // Case 1: Simple numeric rate provided
  if (typeof rateInput === 'number') {
    if (!Number.isFinite(rateInput) || rateInput <= 0) {
      throw new InvalidExchangeRateError(
        `Conversion rate must be a strictly positive finite number, received: ${rateInput}`
      );
    }
    const convertedAmount = money.toExactDecimal() * rateInput;
    return Money.fromDecimal(convertedAmount, normalizedTarget);
  }

  // Case 2: Explicit ExchangeRate object provided
  if (rateInput instanceof ExchangeRate) {
    const from = money.currency;
    const to = normalizedTarget;

    // Direct direction: base -> quote (e.g. converting USD to ARS with USD/ARS rate)
    if (rateInput.baseCurrency === from && rateInput.quoteCurrency === to) {
      const convertedAmount = money.toExactDecimal() * rateInput.rate;
      return Money.fromDecimal(convertedAmount, normalizedTarget);
    }

    // Inverted direction: quote -> base (e.g. converting ARS to USD with USD/ARS rate)
    if (rateInput.baseCurrency === to && rateInput.quoteCurrency === from) {
      const convertedAmount = money.toExactDecimal() / rateInput.rate;
      return Money.fromDecimal(convertedAmount, normalizedTarget);
    }

    // Mismatched currency pair
    throw new InvalidExchangeRateError(
      `Cannot convert from ${from} to ${to} using rate for pair ${rateInput.baseCurrency}/${rateInput.quoteCurrency}. Explicit matching exchange rate is required.`
    );
  }

  throw new InvalidExchangeRateError('Invalid exchange rate input provided to convertMoney');
}
