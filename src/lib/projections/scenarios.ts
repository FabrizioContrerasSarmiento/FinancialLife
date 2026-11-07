/**
 * FINLIFE Long-Term Projection Domain — Scenarios & Sensitivity Engine
 *
 * Evaluates multi-scenario sensitivity across returns, contributions,
 * time horizons, and inflation rates.
 * Neutral, objective comparison without moralizing or predictive bias.
 */

import {
  LongTermProjectionInput,
  ScenarioComparison,
  SensitivityMatrix,
  RateSensitivityPoint,
  ContributionSensitivityPoint,
  TimeSensitivityPoint,
  InflationSensitivityPoint,
} from "./types";
import { calculateLongTermProjection } from "./calculations";
import { roundMoney } from "../finance/core/precision";

export interface CustomScenarioRates {
  conservative?: number;
  base?: number;
  optimistic?: number;
}

/**
 * Calculates Conservative, Base, and Optimistic scenarios under explicit assumed rates.
 */
export function calculateScenarios(
  baseInput: LongTermProjectionInput,
  customRates?: CustomScenarioRates,
): ScenarioComparison {
  const baseRate = customRates?.base ?? baseInput.expectedAnnualRate;
  const conservativeRate =
    customRates?.conservative ?? Math.max(0, baseRate - 3.0);
  const optimisticRate = customRates?.optimistic ?? baseRate + 3.0;

  const conservative = calculateLongTermProjection({
    ...baseInput,
    expectedAnnualRate: conservativeRate,
  });

  const base = calculateLongTermProjection({
    ...baseInput,
    expectedAnnualRate: baseRate,
  });

  const optimistic = calculateLongTermProjection({
    ...baseInput,
    expectedAnnualRate: optimisticRate,
  });

  const deltaNominal = roundMoney(
    optimistic.nominalFinalValue - conservative.nominalFinalValue,
  );
  const deltaReal = roundMoney(
    optimistic.realFinalValue - conservative.realFinalValue,
  );

  const summary = `Bajo una tasa conservadora del ${conservativeRate}% anual, el capital proyectado alcanzaría ${conservative.nominalFinalValue.toLocaleString()} (valor real ${conservative.realFinalValue.toLocaleString()}). En un escenario base del ${baseRate}%, alcanzaría ${base.nominalFinalValue.toLocaleString()} (${base.realFinalValue.toLocaleString()} en términos reales), y en un escenario optimista del ${optimisticRate}% llegaría a ${optimistic.nominalFinalValue.toLocaleString()}.`;

  return {
    conservative,
    base,
    optimistic,
    deltaNominal,
    deltaReal,
    summary,
  };
}

/**
 * Generates a multi-dimensional sensitivity matrix across rate, contribution, time, and inflation.
 */
export function calculateSensitivity(
  baseInput: LongTermProjectionInput,
): SensitivityMatrix {
  // 1. Rate sensitivity
  const baseRate = baseInput.expectedAnnualRate;
  const testRates = Array.from(
    new Set([
      Math.max(0, baseRate - 4),
      Math.max(0, baseRate - 2),
      baseRate,
      baseRate + 2,
      baseRate + 4,
    ]),
  ).sort((a, b) => a - b);

  const rateSensitivity: RateSensitivityPoint[] = testRates.map((rate) => {
    const res = calculateLongTermProjection({
      ...baseInput,
      expectedAnnualRate: rate,
    });
    return {
      rate,
      nominalFinal: res.nominalFinalValue,
      realFinal: res.realFinalValue,
      totalGrowth: res.totalGrowth,
    };
  });

  // 2. Contribution sensitivity
  const baseContrib = baseInput.periodicContribution;
  const multipliers = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
  const contributionSensitivity: ContributionSensitivityPoint[] =
    multipliers.map((m) => {
      const contrib = roundMoney(baseContrib * m);
      const res = calculateLongTermProjection({
        ...baseInput,
        periodicContribution: contrib,
      });
      return {
        contribution: contrib,
        nominalFinal: res.nominalFinalValue,
        realFinal: res.realFinalValue,
        totalContributions: res.totalContributions,
        totalGrowth: res.totalGrowth,
      };
    });

  // 3. Time sensitivity (5, 10, 15, 20, 30, 40 years)
  const horizons = [5, 10, 15, 20, 30, 40];
  const timeSensitivity: TimeSensitivityPoint[] = horizons.map((years) => {
    const res = calculateLongTermProjection({
      ...baseInput,
      durationYears: years,
    });
    return {
      years,
      nominalFinal: res.nominalFinalValue,
      realFinal: res.realFinalValue,
      totalContributions: res.totalContributions,
      totalGrowth: res.totalGrowth,
    };
  });

  // 4. Inflation sensitivity (0%, 2%, 4%, 6%, 8%, 12%)
  const testInflations = [0, 2, 4, 6, 8, 12];
  const inflationSensitivity: InflationSensitivityPoint[] = testInflations.map(
    (inf) => {
      const res = calculateLongTermProjection({
        ...baseInput,
        annualInflationRate: inf,
      });
      const lossPct =
        res.nominalFinalValue > 0
          ? ((res.nominalFinalValue - res.realFinalValue) /
              res.nominalFinalValue) *
            100
          : 0;
      return {
        inflationRate: inf,
        nominalFinal: res.nominalFinalValue,
        realFinal: res.realFinalValue,
        purchasingPowerLossPercent: Math.round(lossPct * 10) / 10,
      };
    },
  );

  return {
    rateSensitivity,
    contributionSensitivity,
    timeSensitivity,
    inflationSensitivity,
  };
}
