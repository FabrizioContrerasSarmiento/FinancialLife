/**
 * FINLIFE Formatting Adapter
 * Delegates to the centralized Currency Domain (frontend/lib/currency)
 * while preserving backwards compatibility for all Phase 1-3 components.
 */

import { CurrencyCode, CurrencyDefinition } from "../currency/types";
import { CurrencyRegistry } from "../currency/registry";
import {
  formatCurrency,
  formatMoney,
  formatNumber,
  formatPercent,
} from "../currency/formatter";

export type { CurrencyCode };
export type CurrencyConfig = CurrencyDefinition & { flag?: string };

// Construct backwards-compatible record mapping for existing components
export const SUPPORTED_CURRENCIES: Record<string, CurrencyConfig> =
  Object.fromEntries(
    CurrencyRegistry.getSupportedCurrencies(true).map((curr) => [
      curr.code,
      {
        ...curr,
        flag: curr.associatedCountries?.[0] || curr.code.slice(0, 2),
      },
    ]),
  );

export const DEFAULT_CURRENCY: CurrencyCode = "ARS";

export { formatCurrency, formatMoney, formatNumber, formatPercent };
