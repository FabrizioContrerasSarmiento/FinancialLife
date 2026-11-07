/**
 * FINLIFE Country Domain — Core Country Types
 * Decoupled from currency. A country defines regional defaults (locale, primary currency),
 * but users may use any supported currency regardless of country.
 */

import { CurrencyCode } from "../currency/types";

export type CountryCode =
  | "AR"
  | "BR"
  | "CL"
  | "UY"
  | "PY"
  | "BO"
  | "PE"
  | "CO"
  | "MX"
  | "US"
  | (string & {});

export interface CountryConfig {
  /** ISO 3166-1 alpha-2 code (e.g. "AR", "BR", "US") */
  code: CountryCode;
  /** Human-readable country name (e.g. "Argentina", "Brasil") */
  name: string;
  /** Primary / default legal tender currency in this country */
  defaultCurrency: CurrencyCode;
  /** Standard BCP 47 locale (e.g. "es-AR", "pt-BR", "en-US") */
  locale: string;
  /** Geographic or economic region */
  region?: string;
}
