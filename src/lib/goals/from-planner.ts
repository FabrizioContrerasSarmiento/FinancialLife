import type { GoalRequest } from "@/lib/persistence/types";
import type { SavedToolId } from "@/lib/persistence/saved-items";
import { resolveInvestmentChoice } from "@/lib/finance/savings/investment-choice";

function number(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function monthsForSimpleGoal(target: number, saved: number, monthly: number, fallback: number): number {
  const remaining = Math.max(0, target - saved);
  return Math.max(1, Math.min(1200, monthly > 0 ? Math.ceil(remaining / monthly) : fallback));
}

export function goalFromPlanner(input: {
  toolId: SavedToolId;
  name: string;
  currency: string;
  parameters: Record<string, unknown>;
  result: Record<string, unknown>;
}): GoalRequest | null {
  const { toolId, parameters: p, result: r } = input;
  let selectedType: GoalRequest["selectedType"];
  let targetAmount = 0;
  let currentAmount = 0;
  let targetMonths = 12;
  let periodicContribution = 0;
  let assumedInflation = 0;
  let assumedReturnRate = 0;
  let isInvesting = false;

  if (toolId === "car") {
    selectedType = "CAR";
    targetAmount = number(r.totalAcquisitionCost, number(p.vehiclePrice) + number(p.transferExpenses));
    currentAmount = number(p.currentSavings);
    targetMonths = Math.max(1, Math.round(number(p.targetMonths, 12)));
    periodicContribution = number(r.requiredMonthlySavings);
  } else if (toolId === "trip") {
    selectedType = "TRAVEL";
    targetAmount = number(r.estimatedBudget);
    currentAmount = number(p.savedSoFar);
    targetMonths = Math.max(1, Math.round(number(p.monthsLeft, 12)));
    periodicContribution = number(r.requiredMonthlySavings);
  } else if (toolId === "emergency-fund") {
    selectedType = "EMERGENCY_FUND";
    targetAmount = number(r.recommendedFund);
    currentAmount = number(p.currentEmergencySavings);
    periodicContribution = number(p.monthlySavingsContribution);
    targetMonths = monthsForSimpleGoal(targetAmount, currentAmount, periodicContribution, 12);
  } else if (toolId === "retirement") {
    selectedType = "RETIREMENT";
    targetAmount = number(r.targetNestEgg);
    currentAmount = number(p.currentSavings);
    targetMonths = Math.max(1, Math.round((number(p.retirementAge, 65) - number(p.currentAge, 30)) * 12));
    periodicContribution = number(p.monthlyContribution);
    assumedInflation = number(p.annualInflationRate);
    assumedReturnRate = number(p.annualReturnRate);
    isInvesting = true;
  } else if (toolId === "goal-calculator") {
    selectedType = "GENERAL";
    targetAmount = number(p.targetCost);
    currentAmount = number(p.currentSavings);
    targetMonths = Math.max(1, Math.round(number(p.targetMonths, 12)));
    periodicContribution = number(p.monthlyContribution);
    assumedInflation = number(p.annualInflationRate);
    assumedReturnRate = number(p.expectedAnnualReturn);
    isInvesting = resolveInvestmentChoice(p.isInvesting, assumedReturnRate);
  } else {
    return null;
  }

  if (targetAmount <= 0) return null;
  return {
    name: input.name,
    selectedType,
    targetAmount,
    currentAmount,
    targetMonths,
    deadlineYears: targetMonths / 12,
    periodicContribution: Math.max(0, periodicContribution),
    assumedInflation,
    assumedReturnRate,
    isInvesting,
    currency: input.currency,
    status: currentAmount >= targetAmount ? "COMPLETADO" : "ACTIVO",
  };
}
