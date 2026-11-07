/**
 * FINLIFE Personal Budget Domain — Calculations Engine
 *
 * Deterministic mathematical engine for computing personal budget metrics,
 * ratios, category breakdowns, 50/30/20 benchmark, zero-based status,
 * and multi-month projections.
 *
 * Zero-dependency, zero UI coupling, 100% testable.
 */

import {
  Budget,
  BudgetResult,
  BudgetRatios,
  ExpenseTypeBreakdown,
  CategoryBreakdown,
  Rule503020Benchmark,
  ZeroBasedStatus,
  BudgetMultiMonthProjection,
  BudgetMonthlyProjectionPoint,
  BudgetHorizonSummary,
} from "./types";
import { normalizeToMonthly } from "./normalization";
import { getCategoryLabel } from "./categories";
import { roundMoney, roundToDecimals } from "../finance/core/precision";

export interface BudgetCalculationOptions {
  annualInflationRate?: number;
  projectionMonths?: number;
}

/**
 * Calculates complete budget metrics from a given Budget object.
 */
export function calculateBudget(
  budget: Budget,
  options: BudgetCalculationOptions = {},
): BudgetResult {
  const { annualInflationRate = 0, projectionMonths = 12 } = options;

  // 1. Incomes
  let totalIncome = 0;
  for (const item of budget.incomes) {
    if (item.amount > 0) {
      totalIncome += normalizeToMonthly(item.amount, item.frequency);
    }
  }

  // 2. Expenses (Fixed vs Variable)
  let totalFixedExpenses = 0;
  let totalVariableExpenses = 0;
  const categoryMap = new Map<
    string,
    { amount: number; count: number; type: "FIXED" | "VARIABLE" }
  >();

  for (const item of budget.expenses) {
    if (item.amount > 0) {
      const monthly = normalizeToMonthly(item.amount, item.frequency);
      if (item.type === "FIXED") {
        totalFixedExpenses += monthly;
      } else {
        totalVariableExpenses += monthly;
      }

      const existing = categoryMap.get(item.category) ?? {
        amount: 0,
        count: 0,
        type: item.type,
      };
      existing.amount += monthly;
      existing.count += 1;
      categoryMap.set(item.category, existing);
    }
  }

  const totalExpenses = totalFixedExpenses + totalVariableExpenses;
  const netIncome = totalIncome - totalExpenses;

  // 3. Savings
  let totalSavings = 0;
  let totalEmergencySavingsBalance = 0;
  for (const item of budget.savings) {
    if (item.amount > 0) {
      totalSavings += normalizeToMonthly(item.amount, item.frequency);
    }
    if (
      item.type === "EMERGENCY_FUND" &&
      item.currentBalance &&
      item.currentBalance > 0
    ) {
      totalEmergencySavingsBalance += item.currentBalance;
    }
  }

  // 4. Goals
  let totalGoalAllocations = 0;
  for (const item of budget.goals) {
    if (item.amount > 0) {
      totalGoalAllocations += normalizeToMonthly(item.amount, item.frequency);
    }
  }

  // 5. Available Money (Zero-based difference)
  const availableMoney = netIncome - totalSavings - totalGoalAllocations;

  // 6. Ratios
  const ratios: BudgetRatios = {
    savingsRate:
      totalIncome > 0
        ? roundToDecimals((totalSavings / totalIncome) * 100, 2)
        : 0,
    goalsRate:
      totalIncome > 0
        ? roundToDecimals((totalGoalAllocations / totalIncome) * 100, 2)
        : 0,
    totalSavingsAndGoalsRate:
      totalIncome > 0
        ? roundToDecimals(
            ((totalSavings + totalGoalAllocations) / totalIncome) * 100,
            2,
          )
        : 0,
    fixedExpensesRatio:
      totalIncome > 0
        ? roundToDecimals((totalFixedExpenses / totalIncome) * 100, 2)
        : 0,
    variableExpensesRatio:
      totalIncome > 0
        ? roundToDecimals((totalVariableExpenses / totalIncome) * 100, 2)
        : 0,
    totalExpensesRatio:
      totalIncome > 0
        ? roundToDecimals((totalExpenses / totalIncome) * 100, 2)
        : 0,
    availableRatio:
      totalIncome > 0
        ? roundToDecimals((availableMoney / totalIncome) * 100, 2)
        : 0,
    runwayMonthsWithEmergencyFund:
      totalExpenses > 0
        ? roundToDecimals(totalEmergencySavingsBalance / totalExpenses, 1)
        : 0,
  };

  // 7. Expense Type Breakdown
  const expenseTypeBreakdown: ExpenseTypeBreakdown = {
    fixedAmount: roundMoney(totalFixedExpenses),
    fixedPercentOfIncome:
      totalIncome > 0
        ? roundToDecimals((totalFixedExpenses / totalIncome) * 100, 2)
        : 0,
    fixedPercentOfExpenses:
      totalExpenses > 0
        ? roundToDecimals((totalFixedExpenses / totalExpenses) * 100, 2)
        : 0,
    variableAmount: roundMoney(totalVariableExpenses),
    variablePercentOfIncome:
      totalIncome > 0
        ? roundToDecimals((totalVariableExpenses / totalIncome) * 100, 2)
        : 0,
    variablePercentOfExpenses:
      totalExpenses > 0
        ? roundToDecimals((totalVariableExpenses / totalExpenses) * 100, 2)
        : 0,
  };

  // 8. Category Breakdown (sorted by amount descending)
  const categoryBreakdown: CategoryBreakdown[] = Array.from(
    categoryMap.entries(),
  )
    .map(([cat, data]) => ({
      category: cat,
      label: getCategoryLabel(cat),
      type: data.type,
      monthlyAmount: roundMoney(data.amount),
      percentOfIncome:
        totalIncome > 0
          ? roundToDecimals((data.amount / totalIncome) * 100, 2)
          : 0,
      percentOfExpenses:
        totalExpenses > 0
          ? roundToDecimals((data.amount / totalExpenses) * 100, 2)
          : 0,
      itemCount: data.count,
    }))
    .sort((a, b) => b.monthlyAmount - a.monthlyAmount);

  // 9. 50/30/20 Benchmark
  const rule503020 = calculate503020Rule(
    totalIncome,
    totalFixedExpenses,
    totalVariableExpenses,
    totalSavings + totalGoalAllocations,
  );

  // 10. Zero-Based Status
  const zeroBased = calculateZeroBasedStatus(
    totalIncome,
    totalExpenses,
    totalSavings,
    totalGoalAllocations,
  );

  // 11. Multi-Month Projections
  const projection = calculateBudgetProjections({
    monthlyIncome: totalIncome,
    monthlyFixedExpenses: totalFixedExpenses,
    monthlyVariableExpenses: totalVariableExpenses,
    monthlySavings: totalSavings,
    monthlyGoals: totalGoalAllocations,
    months: projectionMonths,
    annualInflationRate,
  });

  return {
    currency: budget.currency,
    totalIncome: roundMoney(totalIncome),
    totalFixedExpenses: roundMoney(totalFixedExpenses),
    totalVariableExpenses: roundMoney(totalVariableExpenses),
    totalExpenses: roundMoney(totalExpenses),
    netIncome: roundMoney(netIncome),
    totalSavings: roundMoney(totalSavings),
    totalGoalAllocations: roundMoney(totalGoalAllocations),
    availableMoney: roundMoney(availableMoney),
    ratios,
    expenseTypeBreakdown,
    categoryBreakdown,
    rule503020,
    zeroBased,
    projection,
  };
}

/**
 * Computes the 50/30/20 benchmark distribution with neutral, descriptive feedback.
 */
export function calculate503020Rule(
  totalIncome: number,
  totalFixedExpenses: number,
  totalVariableExpenses: number,
  totalSavingsAndGoals: number,
): Rule503020Benchmark {
  const needsTargetPercent = 50;
  const wantsTargetPercent = 30;
  const savingsAndGoalsTargetPercent = 20;

  const needsTargetAmount = totalIncome * 0.5;
  const wantsTargetAmount = totalIncome * 0.3;
  const savingsTargetAmount = totalIncome * 0.2;

  const needsActualPercent =
    totalIncome > 0
      ? roundToDecimals((totalFixedExpenses / totalIncome) * 100, 1)
      : 0;
  const wantsActualPercent =
    totalIncome > 0
      ? roundToDecimals((totalVariableExpenses / totalIncome) * 100, 1)
      : 0;
  const savingsAndGoalsActualPercent =
    totalIncome > 0
      ? roundToDecimals((totalSavingsAndGoals / totalIncome) * 100, 1)
      : 0;

  const needsDiffAmount = roundMoney(totalFixedExpenses - needsTargetAmount);
  const wantsDiffAmount = roundMoney(totalVariableExpenses - wantsTargetAmount);
  const savingsAndGoalsDiffAmount = roundMoney(
    totalSavingsAndGoals - savingsTargetAmount,
  );

  let summary = `Distribución actual: ${needsActualPercent}% Gastos Fijos (ref. 50%), ${wantsActualPercent}% Gastos Variables (ref. 30%), ${savingsAndGoalsActualPercent}% Ahorro y Metas (ref. 20%).`;

  if (totalIncome <= 0) {
    summary =
      "Introducí tus ingresos para visualizar la distribución bajo el modelo 50/30/20.";
  }

  return {
    needsAmount: roundMoney(totalFixedExpenses),
    needsActualPercent,
    needsTargetPercent,
    wantsAmount: roundMoney(totalVariableExpenses),
    wantsActualPercent,
    wantsTargetPercent,
    savingsAndGoalsAmount: roundMoney(totalSavingsAndGoals),
    savingsAndGoalsActualPercent,
    savingsAndGoalsTargetPercent,
    needsDiffAmount,
    wantsDiffAmount,
    savingsAndGoalsDiffAmount,
    summary,
  };
}

/**
 * Evaluates whether the budget is balanced to zero, has surplus, or is in deficit.
 */
export function calculateZeroBasedStatus(
  totalIncome: number,
  totalExpenses: number,
  totalSavings: number,
  totalGoals: number,
): ZeroBasedStatus {
  const difference = roundMoney(
    totalIncome - (totalExpenses + totalSavings + totalGoals),
  );

  if (Math.abs(difference) <= 0.01) {
    return {
      difference: 0,
      status: "BALANCED",
      label: "Presupuesto Balanceado a Cero",
      description:
        "Todos los ingresos están 100% asignados a gastos, ahorros o metas sin fondos ociosos ni faltantes.",
      isBalanced: true,
    };
  }

  if (difference > 0) {
    return {
      difference,
      status: "SURPLUS",
      label: "Margen Disponible",
      description:
        "Tenés un excedente mensual no asignado disponible para ahorro extra, inversión o contingencias.",
      isBalanced: false,
    };
  }

  return {
    difference,
    status: "DEFICIT",
    label: "Déficit Mensual",
    description:
      "Tus gastos y asignaciones superan tus ingresos mensuales actuales en el monto indicado.",
    isBalanced: false,
  };
}

interface ProjectionParams {
  monthlyIncome: number;
  monthlyFixedExpenses: number;
  monthlyVariableExpenses: number;
  monthlySavings: number;
  monthlyGoals: number;
  months?: number;
  annualInflationRate?: number;
}

/**
 * Projects cumulative flows over 3, 6, and 12 months with optional inflation adjustment on expenses.
 */
export function calculateBudgetProjections({
  monthlyIncome,
  monthlyFixedExpenses,
  monthlyVariableExpenses,
  monthlySavings,
  monthlyGoals,
  months = 12,
  annualInflationRate = 0,
}: ProjectionParams): BudgetMultiMonthProjection {
  const points: BudgetMonthlyProjectionPoint[] = [];

  const monthlyInflation =
    annualInflationRate > 0
      ? Math.pow(1 + annualInflationRate / 100, 1 / 12) - 1
      : 0;

  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeSavings = 0;
  let cumulativeGoals = 0;

  const baseExpenses = monthlyFixedExpenses + monthlyVariableExpenses;

  for (let m = 1; m <= months; m++) {
    // Inflation applies exponentially per month
    const inflationFactor = Math.pow(1 + monthlyInflation, m - 1);
    const adjustedExpenses = baseExpenses * inflationFactor;

    cumulativeIncome += monthlyIncome;
    cumulativeExpenses += adjustedExpenses;
    cumulativeSavings += monthlySavings;
    cumulativeGoals += monthlyGoals;
    const cumulativeAvailable =
      cumulativeIncome -
      (cumulativeExpenses + cumulativeSavings + cumulativeGoals);

    points.push({
      month: m,
      label: `Mes ${m}`,
      cumulativeIncome: roundMoney(cumulativeIncome),
      cumulativeExpenses: roundMoney(cumulativeExpenses),
      cumulativeSavings: roundMoney(cumulativeSavings),
      cumulativeGoals: roundMoney(cumulativeGoals),
      cumulativeAvailable: roundMoney(cumulativeAvailable),
      monthlyExpensesAdjusted: roundMoney(adjustedExpenses),
    });
  }

  function getSummary(m: number): BudgetHorizonSummary {
    const targetIdx = Math.min(m, points.length) - 1;
    const pt = points[targetIdx] ?? {
      cumulativeSavings: 0,
      cumulativeGoals: 0,
      cumulativeAvailable: 0,
    };
    const totalSavedAndAccumulated = roundMoney(
      pt.cumulativeSavings +
        pt.cumulativeGoals +
        Math.max(0, pt.cumulativeAvailable),
    );
    return {
      months: m,
      cumulativeSavings: pt.cumulativeSavings,
      cumulativeGoals: pt.cumulativeGoals,
      cumulativeAvailable: pt.cumulativeAvailable,
      totalSavedAndAccumulated,
    };
  }

  return {
    horizonMonths: months,
    points,
    threeMonths: getSummary(3),
    sixMonths: getSummary(6),
    twelveMonths: getSummary(12),
  };
}
