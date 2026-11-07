/**
 * FINLIFE Currency Domain — Provider Abstractions
 * Prepares interfaces for future exchange rate data providers (e.g. central banks, APIs)
 * without making external network calls or scraping in this phase.
 */

import { CurrencyCode } from "./types";
import { ExchangeRate, HistoricalExchangeRate } from "./exchange-rate";
import { InvalidExchangeRateError } from "../finance/core/errors";

export interface ExchangeRateProvider {
  /**
   * Fetches the current or reference exchange rate for a given currency pair.
   */
  getExchangeRate(
    base: CurrencyCode,
    quote: CurrencyCode,
  ): Promise<ExchangeRate>;

  /**
   * Optional historical series lookup for backtesting and charts.
   */
  getHistoricalRates?(
    base: CurrencyCode,
    quote: CurrencyCode,
    fromDate: string,
    toDate: string,
  ): Promise<HistoricalExchangeRate[]>;
}

/**
 * In-memory / manual exchange rate provider for deterministic testing and local user rates.
 */
export class StaticExchangeRateProvider implements ExchangeRateProvider {
  private rates: Map<string, ExchangeRate> = new Map();

  constructor(initialRates: ExchangeRate[] = []) {
    for (const rate of initialRates) {
      this.setRate(rate);
    }
  }

  private getPairKey(base: CurrencyCode, quote: CurrencyCode): string {
    return `${base.toUpperCase()}_${quote.toUpperCase()}`;
  }

  public setRate(rate: ExchangeRate): void {
    const key = this.getPairKey(rate.baseCurrency, rate.quoteCurrency);
    this.rates.set(key, rate);
  }

  public async getExchangeRate(
    base: CurrencyCode,
    quote: CurrencyCode,
  ): Promise<ExchangeRate> {
    const directKey = this.getPairKey(base, quote);
    if (this.rates.has(directKey)) {
      return this.rates.get(directKey)!;
    }

    // Try inverted
    const invertedKey = this.getPairKey(quote, base);
    if (this.rates.has(invertedKey)) {
      return this.rates.get(invertedKey)!.invert();
    }

    throw new InvalidExchangeRateError(
      `No exchange rate found in provider for pair ${base}/${quote}`,
    );
  }
}
