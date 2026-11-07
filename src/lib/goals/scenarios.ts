/**
 * FINLIFE Goal Domain — Multi-Scenario Sensitivity
 * Simulates goals across Conservative, Base, and Optimistic rate assumptions.
 * Non-biased: rates are explicit user inputs, not automated predictions.
 */

import { Goal, GoalScenarioRates, GoalScenariosComparison } from './types';
import { calculateGoalPlan } from './calculations';

export const DEFAULT_GOAL_SCENARIOS: GoalScenarioRates = {
  conservativeRate: 3.0,
  baseRate: 6.0,
  optimisticRate: 9.0,
};

/**
 * Runs sensitivity evaluation of a goal under 3 rate scenarios.
 */
export function evaluateGoalScenarios(
  goal: Partial<Goal>,
  rates: Partial<GoalScenarioRates> = {}
): GoalScenariosComparison {
  const conservativeRate = rates.conservativeRate ?? DEFAULT_GOAL_SCENARIOS.conservativeRate;
  const baseRate = rates.baseRate ?? (goal.expectedAnnualRate ?? DEFAULT_GOAL_SCENARIOS.baseRate);
  const optimisticRate = rates.optimisticRate ?? DEFAULT_GOAL_SCENARIOS.optimisticRate;

  const conservative = calculateGoalPlan({
    ...goal,
    expectedAnnualRate: conservativeRate,
  });

  const base = calculateGoalPlan({
    ...goal,
    expectedAnnualRate: baseRate,
  });

  const optimistic = calculateGoalPlan({
    ...goal,
    expectedAnnualRate: optimisticRate,
  });

  return {
    conservative,
    base,
    optimistic,
  };
}
