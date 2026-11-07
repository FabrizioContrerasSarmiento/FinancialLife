/**
 * FINLIFE Financial Engine — Domain Errors
 * Explicit, typed error hierarchy for financial calculation failures.
 */

export class FinancialCalculationError extends Error {
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    code = "FINANCIAL_CALCULATION_ERROR",
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "FinancialCalculationError";
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class InvalidRateError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "INVALID_RATE", details);
    this.name = "InvalidRateError";
  }
}

export class InvalidPeriodError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "INVALID_PERIOD", details);
    this.name = "InvalidPeriodError";
  }
}

export class InvalidAmountError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "INVALID_AMOUNT", details);
    this.name = "InvalidAmountError";
  }
}

export class InvalidFrequencyError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "INVALID_FREQUENCY", details);
    this.name = "InvalidFrequencyError";
  }
}

export class InvalidDateRangeError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "INVALID_DATE_RANGE", details);
    this.name = "InvalidDateRangeError";
  }
}

export class DivisionByZeroError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "DIVISION_BY_ZERO", details);
    this.name = "DivisionByZeroError";
  }
}

export class CurrencyMismatchError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "CURRENCY_MISMATCH", details);
    this.name = "CurrencyMismatchError";
  }
}

export class InvalidExchangeRateError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "INVALID_EXCHANGE_RATE", details);
    this.name = "InvalidExchangeRateError";
  }
}

export class UnsupportedCurrencyError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "UNSUPPORTED_CURRENCY", details);
    this.name = "UnsupportedCurrencyError";
  }
}

export class UnsupportedCountryError extends FinancialCalculationError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "UNSUPPORTED_COUNTRY", details);
    this.name = "UnsupportedCountryError";
  }
}
