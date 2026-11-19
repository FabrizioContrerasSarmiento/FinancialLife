export function resolveInvestmentChoice(
  storedChoice: unknown,
  storedAnnualRate: unknown,
): boolean {
  if (typeof storedChoice === "boolean") return storedChoice;
  return (
    typeof storedAnnualRate === "number" &&
    Number.isFinite(storedAnnualRate) &&
    storedAnnualRate !== 0
  );
}

export function annualRateForSavings(
  isInvesting: boolean,
  annualRate: number,
): number {
  return isInvesting ? annualRate : 0;
}

export function withoutInvestmentChoice<T extends { isInvesting?: boolean }>(
  value: T,
): Omit<T, "isInvesting"> {
  const { isInvesting, ...compatibleValue } = value;
  void isInvesting;
  return compatibleValue;
}
