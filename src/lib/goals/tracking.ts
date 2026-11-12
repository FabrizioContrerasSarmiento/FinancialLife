export interface GoalTrackingSummary {
  initialAmount: number;
  contributionsAmount: number;
  savedAmount: number;
  remainingAmount: number;
  progressPercentage: number;
  estimatedMonths: number | null;
  estimatedCompletionDate: string | null;
}

function money(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function addMonthsIso(baseDate: Date, months: number): string {
  const date = new Date(Date.UTC(
    baseDate.getUTCFullYear(),
    baseDate.getUTCMonth(),
    baseDate.getUTCDate(),
  ));
  const originalDay = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    0,
  )).getUTCDate();
  date.setUTCDate(Math.min(originalDay, lastDay));
  return date.toISOString().slice(0, 10);
}

/**
 * Real tracking deliberately excludes assumed returns and inflation. The
 * persisted initial amount is counted once; every contribution is counted
 * once from its own history document.
 */
export function calculateGoalTracking(
  targetAmount: number,
  initialAmount: number,
  contributionAmounts: number[],
  periodicContribution: number,
  baseDate: Date = new Date(),
): GoalTrackingSummary {
  const safeTarget = Math.max(0, Number.isFinite(targetAmount) ? targetAmount : 0);
  const safeInitial = Math.max(0, Number.isFinite(initialAmount) ? initialAmount : 0);
  const contributionsAmount = money(contributionAmounts.reduce(
    (sum, amount) => sum + (Number.isFinite(amount) && amount > 0 ? amount : 0),
    0,
  ));
  const savedAmount = money(safeInitial + contributionsAmount);
  const remainingAmount = money(Math.max(0, safeTarget - savedAmount));
  const progressPercentage = safeTarget > 0
    ? Math.min(100, Math.round((savedAmount / safeTarget) * 1000) / 10)
    : 100;
  const safeContribution = Number.isFinite(periodicContribution)
    ? Math.max(0, periodicContribution)
    : 0;
  const estimatedMonths = remainingAmount === 0
    ? 0
    : safeContribution > 0
      ? Math.ceil(remainingAmount / safeContribution)
      : null;

  return {
    initialAmount: money(safeInitial),
    contributionsAmount,
    savedAmount,
    remainingAmount,
    progressPercentage,
    estimatedMonths,
    estimatedCompletionDate: estimatedMonths === null
      ? null
      : addMonthsIso(baseDate, estimatedMonths),
  };
}
