/**
 * FINLIFE Currency Formatter
 * Formats monetary amounts and Money instances according to currency standards,
 * locales, and decimal rules (e.g. CLP/PYG with 0 decimals, ARS/USD with 2 decimals).
 */

import { CurrencyCode, FormatCurrencyOptions } from "./types";
import { CurrencyRegistry } from "./registry";
import { Money } from "../finance/core/money";

/**
 * Formats a raw numeric amount according to a currency's specific definition and locale.
 */
export function formatCurrency(
  amount: number,
  currencyCode?: CurrencyCode,
  options: FormatCurrencyOptions = {},
): string {
  const code = currencyCode || "ARS";
  const currency = CurrencyRegistry.isSupportedCurrency(code)
    ? CurrencyRegistry.getCurrency(code)
    : CurrencyRegistry.getDefaultCurrency();

  if (isNaN(amount) || !isFinite(amount)) {
    return `${currency.symbol} 0`;
  }

  // Determine decimal precision:
  // If showDecimals is explicitly false -> 0 decimals.
  // If options.decimals is specified -> use that.
  // Otherwise -> use currency definition's standard decimals.
  let decimals = currency.decimals;
  if (options.showDecimals === false) {
    decimals = 0;
  } else if (typeof options.decimals === "number") {
    decimals = Math.max(0, Math.floor(options.decimals));
  }

  const locale = options.locale || currency.locale;
  const useGrouping = options.useGrouping ?? true;

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  let formattedNumber: string;
  try {
    formattedNumber = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping,
    }).format(absAmount);
  } catch {
    formattedNumber = absAmount.toFixed(decimals);
  }

  const symbol = options.showSymbol !== false ? `${currency.symbol} ` : "";
  const codeSuffix = options.showCode ? ` ${currency.code}` : "";
  const sign = isNegative ? "-" : "";

  return `${sign}${symbol}${formattedNumber}${codeSuffix}`.trim();
}

/**
 * Formats an immutable Money value object.
 */
export function formatMoney(
  money: Money,
  options: FormatCurrencyOptions = {},
): string {
  if (!money) return "$ 0";
  return formatCurrency(money.toDecimal(), money.currency, options);
}

/**
 * Formats a generic number with thousands separators.
 */
export function formatNumber(
  value: number,
  decimals = 0,
  locale = "es-AR",
): string {
  if (isNaN(value) || !isFinite(value)) return "0";

  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  } catch {
    return value.toFixed(decimals);
  }
}

/**
 * Formats a percentage value (e.g. 8.5 -> "8.5%").
 */
export function formatPercent(value: number, decimals = 1): string {
  if (isNaN(value) || !isFinite(value)) return "0.0%";
  return `${value.toFixed(decimals)}%`;
}
