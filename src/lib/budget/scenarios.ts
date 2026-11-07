/**
 * FINLIFE Personal Budget Domain — What-If Simulations
 *
 * Allows guests to test hypothetical adjustments to their budget:
 * - What if my income increases by 15%?
 * - What if I cut variable expenses by 20%?
 * - What if I reduce entertainment by 50%?
 *
 * Deterministic and pure; does not mutate original budget.
 */

import { Budget, WhatIfAdjustment, WhatIfComparison } from "./types";
import { calculateBudget } from "./calculations";
import { roundMoney } from "../finance/core/precision";

export function simulateWhatIf(
  budget: Budget,
  adjustments: WhatIfAdjustment,
): WhatIfComparison {
  const baseline = calculateBudget(budget);

  // Deep clone items to avoid mutating input
  const simulatedIncomes = budget.incomes.map((inc) => {
    let factor = 1;
    if (adjustments.incomeDeltaPercent !== undefined) {
      factor += adjustments.incomeDeltaPercent / 100;
    }
    let newAmount = inc.amount * factor;
    if (
      adjustments.incomeDeltaAmount !== undefined &&
      budget.incomes.length > 0
    ) {
      // distribute fixed delta proportionally to item size or equally
      const share = inc.amount / (baseline.totalIncome || 1);
      newAmount += adjustments.incomeDeltaAmount * share;
    }
    return {
      ...inc,
      amount: Math.max(0, newAmount),
    };
  });

  const simulatedExpenses = budget.expenses.map((exp) => {
    let factor = 1;

    // Type-level delta
    if (
      exp.type === "FIXED" &&
      adjustments.fixedExpenseDeltaPercent !== undefined
    ) {
      factor += adjustments.fixedExpenseDeltaPercent / 100;
    } else if (
      exp.type === "VARIABLE" &&
      adjustments.variableExpenseDeltaPercent !== undefined
    ) {
      factor += adjustments.variableExpenseDeltaPercent / 100;
    }

    // Specific category reduction
    if (
      adjustments.categoryReductions &&
      adjustments.categoryReductions[exp.category] !== undefined
    ) {
      const catDelta = adjustments.categoryReductions[exp.category];
      factor += catDelta / 100;
    }

    return {
      ...exp,
      amount: Math.max(0, exp.amount * Math.max(0, factor)),
    };
  });

  const simulatedBudget: Budget = {
    ...budget,
    incomes: simulatedIncomes,
    expenses: simulatedExpenses,
  };

  const simulated = calculateBudget(simulatedBudget, {
    annualInflationRate: adjustments.annualInflationRate,
  });

  const deltaIncome = roundMoney(simulated.totalIncome - baseline.totalIncome);
  const deltaExpenses = roundMoney(
    simulated.totalExpenses - baseline.totalExpenses,
  );
  const deltaAvailable = roundMoney(
    simulated.availableMoney - baseline.availableMoney,
  );
  const deltaSavingsAndGoals = roundMoney(
    simulated.totalSavings +
      simulated.totalGoalAllocations -
      (baseline.totalSavings + baseline.totalGoalAllocations),
  );

  let summary = "";
  if (deltaAvailable > 0) {
    summary = `Con estos ajustes, tu margen disponible mensual aumentaría en ${Math.abs(
      deltaAvailable,
    )}.`;
  } else if (deltaAvailable < 0) {
    summary = `Con estos ajustes, tu margen disponible mensual se reduciría en ${Math.abs(
      deltaAvailable,
    )}.`;
  } else {
    summary =
      "Con estos ajustes, tu balance disponible se mantiene sin variaciones.";
  }

  return {
    baseline,
    simulated,
    deltaIncome,
    deltaExpenses,
    deltaAvailable,
    deltaSavingsAndGoals,
    summary,
  };
}
