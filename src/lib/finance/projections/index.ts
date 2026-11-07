/**
 * FINLIFE Financial Engine — Projections & Multi-Scenario Simulations
 *
 * Provides extensible models for timeline projections and multi-scenario evaluation
 * (Conservative, Base, Optimistic).
 * The engine receives scenario parameters from outside and evaluates deterministically.
 */

import {
  FinancialPeriod,
  FinancialProjection,
  ScenarioDefinition,
  ScenarioResult,
} from '../types';
import { roundMoney } from '../core/precision';

/**
 * Creates an empty or structured financial projection container.
 */
export function createFinancialProjection(
  initialCapital: number,
  periods: FinancialPeriod[] = []
): FinancialProjection {
  const totalContributions = periods.reduce((sum, p) => sum + p.contributions, initialCapital);
  const totalWithdrawals = periods.reduce((sum, p) => sum + p.withdrawals, 0);
  const totalGrowth = periods.reduce((sum, p) => sum + p.growth, 0);
  const finalBalance = periods.length > 0 ? periods[periods.length - 1].endBalance : initialCapital;

  return {
    initialCapital: roundMoney(initialCapital),
    totalContributions: roundMoney(totalContributions),
    totalWithdrawals: roundMoney(totalWithdrawals),
    totalGrowth: roundMoney(totalGrowth),
    finalBalance: roundMoney(finalBalance),
    periods,
  };
}

/**
 * Executes a deterministic calculation across multiple financial scenarios.
 * @param scenarios Array of scenario definitions (e.g. Conservative, Base, Optimistic)
 * @param calculationFn Pure calculation function executed for each scenario
 */
export function runScenarios<T>(
  scenarios: ScenarioDefinition[],
  calculationFn: (scenario: ScenarioDefinition) => T
): ScenarioResult<T>[] {
  return scenarios.map((scenario) => ({
    scenario,
    result: calculationFn(scenario),
  }));
}
