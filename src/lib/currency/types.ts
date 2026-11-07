/**
 * FINLIFE Currency Domain — Core Currency Types
 * Supports major Latin American currencies and USD, extensible to any ISO 4217 code.
 */

import { CurrencyCode } from '../finance/types';

export type { CurrencyCode };

/**
 * Definition of a currency within FINLIFE.
 * Decouples currency from country. A currency may be associated with one or more countries,
 * but exists as an independent financial concept.
 */
export interface CurrencyDefinition {
  /** ISO 4217 code (e.g. "ARS", "USD") */
  code: CurrencyCode;
  /** Human-readable currency name (e.g. "Peso argentino") */
  name: string;
  /** Currency symbol (e.g. "$", "US$", "R$", "₲") */
  symbol: string;
  /** Number of decimal places in standard presentation (e.g. 2 for ARS/USD, 0 for CLP/PYG) */
  decimals: number;
  /** Decimal separator (e.g. "," or ".") */
  decimalSeparator: string;
  /** Thousands separator (e.g. "." or ",") */
  thousandsSeparator: string;
  /** Recommended BCP 47 locale for formatting (e.g. "es-AR", "en-US") */
  locale: string;
  /** Optional country ISO codes where this currency is primary or legal tender */
  associatedCountries?: string[];
}

/**
 * Options for formatting monetary values.
 */
export interface FormatCurrencyOptions {
  /** If false, omits decimal places completely. If true, uses currency's standard decimals. Defaults to true. */
  showDecimals?: boolean;
  /** Override the number of decimal places explicitly */
  decimals?: number;
  /** Whether to prefix with the currency symbol. Defaults to true. */
  showSymbol?: boolean;
  /** Whether to append or include the currency code (e.g. "US$ 1,000 USD"). Defaults to false. */
  showCode?: boolean;
  /** Whether to use thousands grouping separators. Defaults to true. */
  useGrouping?: boolean;
  /** Override formatting locale */
  locale?: string;
}
