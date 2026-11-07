/**
 * FINLIFE Currency Registry
 * Centralized, extensible registry for currencies.
 * Decoupled from React and country definitions.
 */

import { CurrencyCode, CurrencyDefinition } from "./types";
import { UnsupportedCurrencyError } from "../finance/core/errors";

export const INITIAL_CURRENCIES: Record<string, CurrencyDefinition> = {
  ARS: {
    code: "ARS",
    name: "Peso argentino",
    symbol: "$",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-AR",
    associatedCountries: ["AR"],
  },
  USD: {
    code: "USD",
    name: "Dólar estadounidense",
    symbol: "US$",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "en-US",
    associatedCountries: ["US"],
  },
  BRL: {
    code: "BRL",
    name: "Real brasileño",
    symbol: "R$",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "pt-BR",
    associatedCountries: ["BR"],
  },
  CLP: {
    code: "CLP",
    name: "Peso chileno",
    symbol: "$",
    decimals: 0,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-CL",
    associatedCountries: ["CL"],
  },
  UYU: {
    code: "UYU",
    name: "Peso uruguayo",
    symbol: "$U",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-UY",
    associatedCountries: ["UY"],
  },
  PYG: {
    code: "PYG",
    name: "Guaraní paraguayo",
    symbol: "₲",
    decimals: 0,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-PY",
    associatedCountries: ["PY"],
  },
  BOB: {
    code: "BOB",
    name: "Boliviano",
    symbol: "Bs",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-BO",
    associatedCountries: ["BO"],
  },
  PEN: {
    code: "PEN",
    name: "Sol peruano",
    symbol: "S/",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "es-PE",
    associatedCountries: ["PE"],
  },
  COP: {
    code: "COP",
    name: "Peso colombiano",
    symbol: "$",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-CO",
    associatedCountries: ["CO"],
  },
  MXN: {
    code: "MXN",
    name: "Peso mexicano",
    symbol: "$",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "es-MX",
    associatedCountries: ["MX"],
  },
  // Extensible LATAM currencies
  CRC: {
    code: "CRC",
    name: "Colón costarricense",
    symbol: "₡",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-CR",
    associatedCountries: ["CR"],
  },
  DOP: {
    code: "DOP",
    name: "Peso dominicano",
    symbol: "RD$",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "es-DO",
    associatedCountries: ["DO"],
  },
  GTQ: {
    code: "GTQ",
    name: "Quetzal guatemalteco",
    symbol: "Q",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "es-GT",
    associatedCountries: ["GT"],
  },
  HNL: {
    code: "HNL",
    name: "Lempira hondureño",
    symbol: "L",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "es-HN",
    associatedCountries: ["HN"],
  },
  NIO: {
    code: "NIO",
    name: "Córdoba nicaragüense",
    symbol: "C$",
    decimals: 2,
    decimalSeparator: ".",
    thousandsSeparator: ",",
    locale: "es-NI",
    associatedCountries: ["NI"],
  },
  VES: {
    code: "VES",
    name: "Bolívar venezolano",
    symbol: "Bs.",
    decimals: 2,
    decimalSeparator: ",",
    thousandsSeparator: ".",
    locale: "es-VE",
    associatedCountries: ["VE"],
  },
};

export class CurrencyRegistry {
  private static currencies: Map<string, CurrencyDefinition> = new Map(
    Object.entries(INITIAL_CURRENCIES).map(([k, v]) => [
      k.toUpperCase(),
      { ...v },
    ]),
  );

  private static defaultCurrencyCode: CurrencyCode = "ARS";

  /**
   * Retrieves a currency definition by its ISO code.
   * Throws UnsupportedCurrencyError if not found.
   */
  public static getCurrency(code: string): CurrencyDefinition {
    if (!code || typeof code !== "string") {
      throw new UnsupportedCurrencyError(
        `Invalid currency code provided: ${code}`,
      );
    }
    const normalized = code.trim().toUpperCase();
    const currency = this.currencies.get(normalized);
    if (!currency) {
      throw new UnsupportedCurrencyError(
        `Currency code "${code}" is not supported. Supported currencies: ${Array.from(this.currencies.keys()).join(", ")}`,
      );
    }
    return { ...currency };
  }

  /**
   * Checks whether a currency code is currently supported in the registry.
   */
  public static isSupportedCurrency(code: string): boolean {
    if (!code || typeof code !== "string") return false;
    return this.currencies.has(code.trim().toUpperCase());
  }

  /**
   * Returns all supported currencies.
   * By default, returns the 10 core currencies unless includeAll is true.
   */
  public static getSupportedCurrencies(
    includeAll = false,
  ): CurrencyDefinition[] {
    const coreCodes = [
      "ARS",
      "USD",
      "BRL",
      "CLP",
      "UYU",
      "PYG",
      "BOB",
      "PEN",
      "COP",
      "MXN",
    ];
    if (!includeAll) {
      return coreCodes.map((code) => this.getCurrency(code));
    }
    return Array.from(this.currencies.values()).map((c) => ({ ...c }));
  }

  /**
   * Dynamically registers or updates a currency in the registry.
   */
  public static registerCurrency(definition: CurrencyDefinition): void {
    if (!definition || !definition.code) {
      throw new UnsupportedCurrencyError(
        "Currency definition must include a valid code",
      );
    }
    this.currencies.set(definition.code.trim().toUpperCase(), {
      ...definition,
    });
  }

  /**
   * Returns the fallback/default currency definition (ARS).
   */
  public static getDefaultCurrency(): CurrencyDefinition {
    return this.getCurrency(this.defaultCurrencyCode);
  }

  /**
   * Sets the global default currency code.
   */
  public static setDefaultCurrencyCode(code: CurrencyCode): void {
    if (!this.isSupportedCurrency(code)) {
      throw new UnsupportedCurrencyError(
        `Cannot set default currency to unsupported code: ${code}`,
      );
    }
    this.defaultCurrencyCode = code;
  }
}
