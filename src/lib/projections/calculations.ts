/**
 * FINLIFE Long-Term Projection Domain — Calculation Engine
 *
 * Reuses the Financial Engine (Fase 3) and Inflation Domain (Fase 4).
 * Pure mathematical functions for multi-year wealth accumulation,
 * real vs nominal purchasing power, milestone tracking, and goal feasibility.
 *
 * 100% testable, zero UI coupling.
 */

import {
  LongTermProjectionInput,
  ProjectionResult,
  ProjectionPeriodPoint,
  MonthlyProjectionPoint,
  ProjectionMilestone,
  ProjectionGoalFeasibility,
} from "./types";
import { FREQUENCY_PERIODS_PER_YEAR } from "../finance/types";
import {
  validateAmount,
  validatePeriod,
  validateRate,
  validateFrequency,
} from "../finance/validation";
import { roundMoney, roundRate } from "../finance/core/precision";
import {
  calculateRealValue,
  calculateFutureNominalValue,
} from "../inflation/calculations";

/**
 * Calculates long-term wealth projection with year-by-year evolution,
 * nominal vs real values, milestone tracking, and breakdown.
 */
export function calculateLongTermProjection(
  input: LongTermProjectionInput,
  options: { includeMonthly?: boolean } = {},
): ProjectionResult {
  const initial = validateAmount(input.initialCapital, "initialCapital", {
    allowZero: true,
  });
  const baseContribution = validateAmount(
    input.periodicContribution,
    "periodicContribution",
    {
      allowZero: true,
    },
  );
  const years = validatePeriod(input.durationYears, "durationYears", {
    min: 0,
    max: 100,
    requireInteger: false,
  });
  const isInvesting = input.isInvesting ?? input.expectedAnnualRate !== 0;
  const annualRate = validateRate(
    isInvesting ? input.expectedAnnualRate : 0,
    "expectedAnnualRate",
    {
      allowNegative: true,
    },
  );
  const annualInflation = validateRate(
    input.annualInflationRate,
    "annualInflationRate",
    {
      allowNegative: true,
    },
  );
  const contributionFreq = validateFrequency(
    input.contributionFrequency ?? "MONTHLY",
  );
  const compoundingFreq = validateFrequency(
    input.compoundingFrequency ?? contributionFreq,
  );

  const strategy = input.contributionGrowthStrategy ?? "CONSTANT";
  const contributionGrowthRate = input.annualContributionGrowthRate ?? 0;

  const periodsPerYear = FREQUENCY_PERIODS_PER_YEAR[compoundingFreq] ?? 12;
  const contribPeriodsPerYear =
    FREQUENCY_PERIODS_PER_YEAR[contributionFreq] ?? 12;

  // Exact periodic compounding rate derived from nominal annual return
  // (1 + r)^periodsPerYear = 1 + annualRate/100
  const rateDecimal = annualRate / 100;
  const periodicRate =
    rateDecimal > -1
      ? Math.pow(1 + rateDecimal, 1 / periodsPerYear) - 1
      : rateDecimal / periodsPerYear;

  let currentBalance = initial;
  let cumulativeContributions = initial;
  let cumulativeGrowth = 0;
  let cumulativeWithdrawals = 0;

  const yearlyEvolution: ProjectionPeriodPoint[] = [
    {
      period: 0,
      year: 0,
      label: "Año 0",
      startingBalance: roundMoney(initial),
      contributions: roundMoney(initial),
      withdrawals: 0,
      growth: 0,
      endingBalance: roundMoney(initial),
      cumulativeContributions: roundMoney(initial),
      cumulativeGrowth: 0,
      cumulativeWithdrawals: 0,
      inflationAdjustedValue: roundMoney(initial),
      purchasingPowerLossPercent: 0,
    },
  ];

  const monthlyEvolution: MonthlyProjectionPoint[] = [];

  // Track milestones
  const milestones: ProjectionMilestone[] = buildMilestonesTemplate(input);

  const fullYears = Math.floor(years);
  const fractionalYear = years - fullYears;
  const totalSimulatedYears = fractionalYear > 0 ? fullYears + 1 : fullYears;

  let totalMonthsCounter = 0;

  for (let y = 1; y <= totalSimulatedYears; y++) {
    const startingBalanceOfYear = currentBalance;
    let yearContributions = 0;
    let yearGrowth = 0;
    let yearWithdrawals = 0;

    // Check contribution pause
    const isPaused = (input.pauses ?? []).some(
      (p) => y >= p.startYear && y <= p.endYear,
    );

    // Compute contribution for this year under growth strategy
    let currentPeriodicContribution = baseContribution;
    if (strategy === "GROWING" && contributionGrowthRate !== 0) {
      currentPeriodicContribution =
        baseContribution * Math.pow(1 + contributionGrowthRate / 100, y - 1);
    }
    if (isPaused) {
      currentPeriodicContribution = 0;
    }

    // Check annual withdrawal
    const matchingWithdrawal = (input.withdrawals ?? []).find(
      (w) => y >= w.startYear,
    );
    const annualWithdrawalAmount = matchingWithdrawal
      ? matchingWithdrawal.annualAmount
      : 0;
    const periodWithdrawal = annualWithdrawalAmount / periodsPerYear;

    const periodsInThisYear =
      y === totalSimulatedYears && fractionalYear > 0
        ? Math.max(1, Math.round(fractionalYear * periodsPerYear))
        : periodsPerYear;

    // Conversion factor between contribution frequency and compounding frequency
    const contribRatio = contribPeriodsPerYear / periodsPerYear;

    for (let p = 1; p <= periodsInThisYear; p++) {
      totalMonthsCounter++;
      // Compound growth on current capital
      const growthThisPeriod = currentBalance * periodicRate;
      currentBalance += growthThisPeriod;
      yearGrowth += growthThisPeriod;

      // Contribution this period
      const contribThisPeriod = currentPeriodicContribution * contribRatio;
      currentBalance += contribThisPeriod;
      yearContributions += contribThisPeriod;

      // Withdrawal this period
      if (periodWithdrawal > 0 && currentBalance > 0) {
        const actualWithdrawal = Math.min(currentBalance, periodWithdrawal);
        currentBalance -= actualWithdrawal;
        yearWithdrawals += actualWithdrawal;
      }

      // Check milestones attainment
      checkMilestones(milestones, currentBalance, y, totalMonthsCounter);

      if (options.includeMonthly && totalMonthsCounter <= 1200) {
        const monthsTotal = y * 12 + Math.round((p / periodsPerYear) * 12);
        const inflationFactor = Math.pow(
          1 + annualInflation / 100,
          monthsTotal / 12,
        );
        monthlyEvolution.push({
          month: totalMonthsCounter,
          year: y,
          label: `Mes ${totalMonthsCounter}`,
          nominalBalance: roundMoney(currentBalance),
          realBalance: roundMoney(
            inflationFactor > 0
              ? currentBalance / inflationFactor
              : currentBalance,
          ),
          contributions: roundMoney(yearContributions),
          growth: roundMoney(yearGrowth),
        });
      }
    }

    cumulativeContributions += yearContributions;
    cumulativeGrowth += yearGrowth;
    cumulativeWithdrawals += yearWithdrawals;

    // Real purchasing power at year end
    const realValue = calculateRealValue(currentBalance, annualInflation, y);
    const lossPercent =
      currentBalance > 0
        ? Math.max(
            0,
            roundRate(((currentBalance - realValue) / currentBalance) * 100, 2),
          )
        : 0;

    yearlyEvolution.push({
      period: y,
      year: y,
      label: `Año ${y}`,
      startingBalance: roundMoney(startingBalanceOfYear),
      contributions: roundMoney(yearContributions),
      withdrawals: roundMoney(yearWithdrawals),
      growth: roundMoney(yearGrowth),
      endingBalance: roundMoney(currentBalance),
      cumulativeContributions: roundMoney(cumulativeContributions),
      cumulativeGrowth: roundMoney(cumulativeGrowth),
      cumulativeWithdrawals: roundMoney(cumulativeWithdrawals),
      inflationAdjustedValue: roundMoney(realValue),
      purchasingPowerLossPercent: lossPercent,
    });
  }

  const nominalFinalValue = currentBalance;
  const realFinalValue = calculateRealValue(
    nominalFinalValue,
    annualInflation,
    years,
  );
  const totalContributionsFinal = cumulativeContributions - initial;

  const totalInvestedCapital = initial + totalContributionsFinal;
  const growthMultiplier =
    totalInvestedCapital > 0
      ? roundRate(nominalFinalValue / totalInvestedCapital, 2)
      : 1;

  const contributionsSharePercent =
    nominalFinalValue > 0
      ? roundRate((totalContributionsFinal / nominalFinalValue) * 100, 1)
      : 0;
  const growthSharePercent =
    nominalFinalValue > 0
      ? roundRate((cumulativeGrowth / nominalFinalValue) * 100, 1)
      : 0;
  const initialSharePercent =
    nominalFinalValue > 0
      ? roundRate((initial / nominalFinalValue) * 100, 1)
      : 0;

  const purchasingPowerRatio =
    nominalFinalValue > 0
      ? roundRate(realFinalValue / nominalFinalValue, 4)
      : 1;
  const purchasingPowerLossAmount = roundMoney(
    Math.max(0, nominalFinalValue - realFinalValue),
  );

  // Goal feasibility
  let goalFeasibility: ProjectionGoalFeasibility | undefined;
  if (input.targetGoalAmount && input.targetGoalAmount > 0) {
    const targetAmountToday = input.targetGoalAmount;
    const futureTargetNominal = calculateFutureNominalValue(
      targetAmountToday,
      annualInflation,
      years,
    );
    const gapNominal = roundMoney(futureTargetNominal - nominalFinalValue);
    const gapReal = roundMoney(targetAmountToday - realFinalValue);
    const isReachedNominal = nominalFinalValue >= futureTargetNominal;
    const isReachedReal = realFinalValue >= targetAmountToday;

    let feasibilitySummary = "";
    if (isReachedNominal) {
      feasibilitySummary = `Bajo los supuestos de rendimiento (${annualRate}%) e inflación (${annualInflation}%), el capital proyectado (${roundMoney(
        nominalFinalValue,
      )}) supera el objetivo futuro estimado (${roundMoney(futureTargetNominal)}).`;
    } else {
      feasibilitySummary = `Bajo los supuestos ingresados, existiría una brecha proyectada de ${roundMoney(
        gapNominal,
      )} para alcanzar el objetivo ajustado por inflación en ${years} años.`;
    }

    goalFeasibility = {
      targetAmountToday: roundMoney(targetAmountToday),
      futureTargetNominal: roundMoney(futureTargetNominal),
      gapNominal,
      gapReal,
      isReachedNominal,
      isReachedReal,
      feasibilitySummary,
    };
  }

  return {
    initialCapital: roundMoney(initial),
    totalContributions: roundMoney(totalContributionsFinal),
    totalWithdrawals: roundMoney(cumulativeWithdrawals),
    totalGrowth: roundMoney(cumulativeGrowth),
    nominalFinalValue: roundMoney(nominalFinalValue),
    realFinalValue: roundMoney(realFinalValue),
    durationYears: years,
    annualRate,
    inflationRate: annualInflation,
    currency: input.currency,
    contributionFrequency: contributionFreq,
    growthMultiplier,
    contributionsSharePercent,
    growthSharePercent,
    initialSharePercent,
    purchasingPowerRatio,
    purchasingPowerLossAmount,
    yearlyEvolution,
    monthlyEvolution: options.includeMonthly ? monthlyEvolution : undefined,
    milestones,
    goalFeasibility,
  };
}

/**
 * Builds milestone targets based on goal percentage or standard capital thresholds.
 */
function buildMilestonesTemplate(
  input: LongTermProjectionInput,
): ProjectionMilestone[] {
  const milestones: ProjectionMilestone[] = [];

  if (input.targetGoalAmount && input.targetGoalAmount > 0) {
    const target = input.targetGoalAmount;
    const percentages = [25, 50, 75, 100];
    for (const pct of percentages) {
      milestones.push({
        id: `goal-${pct}`,
        label: `${pct}% del Objetivo`,
        targetAmount: roundMoney((target * pct) / 100),
        yearAchieved: null,
        monthAchieved: null,
        isAchieved: false,
        type: "PERCENTAGE_OF_GOAL",
      });
    }
    return milestones;
  }

  // Capital threshold milestones tailored to currency magnitude
  const isARS = input.currency === "ARS";
  const thresholds = isARS
    ? [5000000, 10000000, 25000000, 50000000, 100000000]
    : [25000, 50000, 100000, 250000, 500000, 1000000];

  for (const t of thresholds) {
    milestones.push({
      id: `threshold-${t}`,
      label: formatMilestoneLabel(t, input.currency),
      targetAmount: t,
      yearAchieved: null,
      monthAchieved: null,
      isAchieved: false,
      type: "CAPITAL_THRESHOLD",
    });
  }

  return milestones;
}

function formatMilestoneLabel(amount: number, currency: string): string {
  if (amount >= 1000000) {
    return `${currency} ${(amount / 1000000).toFixed(0)}M`;
  }
  return `${currency} ${(amount / 1000).toFixed(0)}k`;
}

function checkMilestones(
  milestones: ProjectionMilestone[],
  currentBalance: number,
  currentYear: number,
  currentMonth: number,
): void {
  for (const m of milestones) {
    if (!m.isAchieved && currentBalance >= m.targetAmount) {
      m.isAchieved = true;
      m.yearAchieved = currentYear;
      m.monthAchieved = currentMonth;
    }
  }
}
