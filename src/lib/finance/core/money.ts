/**
 * FINLIFE Financial Engine — Safe Money Value Object
 *
 * Implements an immutable monetary representation to eliminate floating point
 * rounding errors (e.g., 0.1 + 0.2 === 0.30000000000000004).
 * Internally stores values as scaled integers (sub-cents: 4 decimal places, scale factor 10,000).
 */

import { CurrencyCode } from "../types";
import { InvalidAmountError, CurrencyMismatchError } from "./errors";
import { roundToDecimals } from "./precision";

const SCALE = 10_000; // 4 decimal places for sub-cent financial precision

export class Money {
  private readonly units: bigint;
  public readonly currency: CurrencyCode;

  /**
   * Numeric decimal amount representation (e.g. 1500.50).
   */
  public get amount(): number {
    return this.toDecimal();
  }

  private constructor(units: bigint, currency: CurrencyCode = "USD") {
    this.units = units;
    this.currency = currency;
  }

  /**
   * Creates a Money instance from a standard decimal number (e.g., 100.50).
   */
  public static fromDecimal(
    amount: number,
    currency: CurrencyCode = "USD",
  ): Money {
    if (!Number.isFinite(amount)) {
      throw new InvalidAmountError(
        `Cannot create Money from non-finite number: ${amount}`,
      );
    }
    const scaled = Math.round((amount + Number.EPSILON) * SCALE);
    return new Money(BigInt(scaled), currency);
  }

  /**
   * Creates a Money instance from standard integer cents (e.g., 10050 cents = $100.50).
   */
  public static fromCents(
    cents: number,
    currency: CurrencyCode = "USD",
  ): Money {
    if (!Number.isFinite(cents)) {
      throw new InvalidAmountError(
        `Cannot create Money from non-finite cents: ${cents}`,
      );
    }
    const scaled = Math.round(cents * 100);
    return new Money(BigInt(scaled), currency);
  }

  /**
   * Creates a zero-value Money instance.
   */
  public static zero(currency: CurrencyCode = "USD"): Money {
    return new Money(BigInt(0), currency);
  }

  /**
   * Returns standard 2-decimal rounded number.
   */
  public toDecimal(): number {
    const raw = Number(this.units) / SCALE;
    return roundToDecimals(raw, 2);
  }

  /**
   * Returns exact decimal number without premature rounding.
   */
  public toExactDecimal(): number {
    return Number(this.units) / SCALE;
  }

  /**
   * Returns integer cents (e.g. $10.50 -> 1050 cents).
   */
  public toCents(): number {
    return Math.round(Number(this.units) / 100);
  }

  /**
   * Immutably adds another Money value or decimal number.
   * Throws CurrencyMismatchError if adding another Money instance with a different currency.
   */
  public add(other: Money | number): Money {
    if (other instanceof Money) {
      if (this.currency !== other.currency) {
        throw new CurrencyMismatchError(
          `Cannot add Money with different currencies: ${this.currency} and ${other.currency}. Explicit conversion is required.`,
        );
      }
      return new Money(this.units + other.units, this.currency);
    }
    const otherUnits = BigInt(Math.round((other + Number.EPSILON) * SCALE));
    return new Money(this.units + otherUnits, this.currency);
  }

  /**
   * Immutably subtracts another Money value or decimal number.
   * Throws CurrencyMismatchError if subtracting another Money instance with a different currency.
   */
  public subtract(other: Money | number): Money {
    if (other instanceof Money) {
      if (this.currency !== other.currency) {
        throw new CurrencyMismatchError(
          `Cannot subtract Money with different currencies: ${this.currency} and ${other.currency}. Explicit conversion is required.`,
        );
      }
      return new Money(this.units - other.units, this.currency);
    }
    const otherUnits = BigInt(Math.round((other + Number.EPSILON) * SCALE));
    return new Money(this.units - otherUnits, this.currency);
  }

  /**
   * Immutably multiplies by a numeric factor.
   */
  public multiply(factor: number): Money {
    if (!Number.isFinite(factor)) {
      throw new InvalidAmountError(
        `Multiplication factor must be finite, received: ${factor}`,
      );
    }
    const raw = Number(this.units) * factor;
    return new Money(BigInt(Math.round(raw)), this.currency);
  }

  /**
   * Immutably divides by a numeric divisor.
   */
  public divide(divisor: number): Money {
    if (!Number.isFinite(divisor) || divisor === 0) {
      throw new InvalidAmountError(
        `Division requires a non-zero finite divisor, received: ${divisor}`,
      );
    }
    const raw = Number(this.units) / divisor;
    return new Money(BigInt(Math.round(raw)), this.currency);
  }

  public isZero(): boolean {
    return this.units === BigInt(0);
  }

  public isPositive(): boolean {
    return this.units > BigInt(0);
  }

  public isNegative(): boolean {
    return this.units < BigInt(0);
  }

  public equals(other: Money): boolean {
    return this.units === other.units && this.currency === other.currency;
  }

  public compareTo(other: Money): number {
    if (this.currency !== other.currency) {
      throw new CurrencyMismatchError(
        `Cannot compare Money with different currencies: ${this.currency} and ${other.currency}`,
      );
    }
    if (this.units < other.units) return -1;
    if (this.units > other.units) return 1;
    return 0;
  }

  /**
   * Converts this Money amount to another currency using a strictly positive conversion rate.
   */
  public convert(targetCurrency: CurrencyCode, rate: number): Money {
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new InvalidAmountError(
        `Conversion rate must be a strictly positive finite number: ${rate}`,
      );
    }
    const rawAmount = this.toExactDecimal() * rate;
    return Money.fromDecimal(rawAmount, targetCurrency);
  }

  /**
   * Splits money according to ratios, distributing any remainder cents cleanly (Fowler's Pattern).
   */
  public allocate(ratios: number[]): Money[] {
    const totalRatio = ratios.reduce((sum, r) => sum + r, 0);
    if (totalRatio <= 0) {
      throw new InvalidAmountError("Sum of allocation ratios must be positive");
    }

    const totalCents = this.toCents();
    let remainderCents = totalCents;
    const results: Money[] = [];

    for (const ratio of ratios) {
      const shareCents = Math.floor((totalCents * ratio) / totalRatio);
      results.push(Money.fromCents(shareCents, this.currency));
      remainderCents -= shareCents;
    }

    // Distribute remainder cents one by one
    for (let i = 0; remainderCents > 0 && i < results.length; i++) {
      results[i] = results[i].add(Money.fromCents(1, this.currency));
      remainderCents -= 1;
    }

    return results;
  }
}
