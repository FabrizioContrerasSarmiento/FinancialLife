/**
 * FINLIFE Goal Domain — Core Calculations & Projections
 * Pure mathematical solvers linking Goals with Financial Engine, TVM, and Inflation.
 */

import {
  Goal,
  GoalResult,
  GoalStatus,
  GoalMilestone,
  GoalPeriodData,
  GoalProjection,
} from "./types";
import { normalizeGoal } from "./validation";
import { roundMoney, roundRate } from "../finance/core/precision";
import { annualToMonthlyRate } from "../finance/rates/conversions";
import {
  calculateFutureValue,
  calculateRequiredPeriodicPayment,
  calculatePeriodsToReachTarget,
} from "../finance/annuities";
import {
  calculateFutureNominalValue,
  calculateRealValue,
} from "../inflation/calculations";

/**
 * Determines mathematical status of a goal based on capital and projected pace.
 */
export function evaluateGoalStatus(
  currentAmount: number,
  periodicContribution: number,
  projectedBalance: number,
  targetAmount: number,
): { status: GoalStatus; label: string; description: string } {
  if (currentAmount >= targetAmount) {
    return {
      status: "ACHIEVED",
      label: "Meta Cumplida",
      description:
        "El capital acumulado actual ya iguala o supera el objetivo fijado.",
    };
  }

  if (currentAmount === 0 && periodicContribution === 0) {
    return {
      status: "NOT_STARTED",
      label: "Sin Iniciar",
      description:
        "Aún no se han configurado fondos iniciales ni aportes periódicos para este plan.",
    };
  }

  const coverageRatio = targetAmount > 0 ? projectedBalance / targetAmount : 1;

  if (coverageRatio >= 0.98) {
    return {
      status: "ON_TRACK",
      label: "En Trayectoria",
      description:
        "Al ritmo de aportes y bajo los supuestos configurados, el objetivo se alcanzará dentro del plazo previsto.",
    };
  }

  if (coverageRatio >= 0.8) {
    return {
      status: "AT_RISK",
      label: "En Riesgo Moderado",
      description:
        "La proyección actual cubre entre el 80% y 98% del objetivo al vencimiento del plazo.",
    };
  }

  return {
    status: "BEHIND",
    label: "Por Debajo del Ritmo",
    description:
      "La proyección actual cubre menos del 80% del objetivo. Se requiere un mayor aporte o más tiempo.",
  };
}

/**
 * Solves a complete financial goal plan including required saving, projections, gap, and milestones.
 */
export function calculateGoalPlan(rawGoal: Partial<Goal>): GoalResult {
  const goal = normalizeGoal(rawGoal);

  const years = goal.targetMonths / 12;
  const targetAmountToday = roundMoney(goal.targetAmount);

  // 1. Inflation-adjusted future nominal target
  const targetAmountFuture =
    goal.annualInflationRate > 0
      ? calculateFutureNominalValue(
          targetAmountToday,
          goal.annualInflationRate,
          years,
        )
      : targetAmountToday;

  // 2. Periodic rate conversion (default monthly)
  const monthlyRate = annualToMonthlyRate(goal.expectedAnnualRate, false);
  const n = goal.targetMonths;

  // 3. Required contribution solver for target deadline
  let requiredMonthly = 0;
  if (targetAmountFuture > goal.currentAmount) {
    requiredMonthly = calculateRequiredPeriodicPayment({
      targetFutureValue: targetAmountFuture,
      presentValue: goal.currentAmount,
      periodicRate: monthlyRate,
      periods: n,
      timing: "END_OF_PERIOD",
    });
  }
  const requiredContribution = roundMoney(Math.max(0, requiredMonthly));

  // 4. Projected final balance at current pace
  let projectedNominalFinal = 0;
  if (
    goal.currentAmount >= targetAmountFuture &&
    goal.periodicContribution === 0
  ) {
    projectedNominalFinal = goal.currentAmount;
  } else {
    projectedNominalFinal = calculateFutureValue({
      presentValue: goal.currentAmount,
      periodicPayment: goal.periodicContribution,
      periodicRate: monthlyRate,
      periods: n,
      timing: "END_OF_PERIOD",
    });
  }
  projectedNominalFinal = roundMoney(projectedNominalFinal);

  // 5. Real purchasing power of projected balance
  const projectedRealFinal =
    goal.annualInflationRate > 0
      ? calculateRealValue(
          projectedNominalFinal,
          goal.annualInflationRate,
          years,
        )
      : projectedNominalFinal;

  // 6. Time needed to reach target at current pace
  let projectedMonthsToTarget = 0;
  if (goal.currentAmount >= targetAmountFuture) {
    projectedMonthsToTarget = 0;
  } else if (goal.periodicContribution === 0 && monthlyRate <= 0) {
    projectedMonthsToTarget = 9999;
  } else {
    const rawMonths = calculatePeriodsToReachTarget(
      targetAmountFuture,
      goal.currentAmount,
      goal.periodicContribution,
      monthlyRate,
      "END_OF_PERIOD",
    );
    projectedMonthsToTarget = Number.isFinite(rawMonths)
      ? Math.ceil(rawMonths)
      : 9999;
  }

  // 7. Goal Gap (positive = deficit, negative = surplus)
  const rawGap = targetAmountFuture - projectedNominalFinal;
  const gap = roundMoney(rawGap);

  const additionalContributionNeeded =
    gap > 0
      ? roundMoney(
          Math.max(0, requiredContribution - goal.periodicContribution),
        )
      : 0;

  const additionalMonthsNeeded =
    gap > 0 && projectedMonthsToTarget > n && projectedMonthsToTarget < 9999
      ? projectedMonthsToTarget - n
      : 0;

  // 8. Goal status
  const statusInfo = evaluateGoalStatus(
    goal.currentAmount,
    goal.periodicContribution,
    projectedNominalFinal,
    targetAmountFuture,
  );

  // 9. Current progress percentage (contextually against present target)
  const progressPercentage =
    targetAmountToday > 0
      ? roundRate(
          Math.min(100, (goal.currentAmount / targetAmountToday) * 100),
          1,
        )
      : 100;

  // 10. Generate Milestones (25%, 50%, 75%, 100%)
  const pacingContribution =
    goal.periodicContribution > 0
      ? goal.periodicContribution
      : requiredContribution;
  const milestones: GoalMilestone[] = [25, 50, 75, 100].map((pct) => {
    const milestoneAmount = roundMoney((targetAmountFuture * pct) / 100);
    const achieved = goal.currentAmount >= milestoneAmount;

    let monthsNeeded = 0;
    if (achieved) {
      monthsNeeded = 0;
    } else if (pacingContribution > 0 || monthlyRate > 0) {
      const rawM = calculatePeriodsToReachTarget(
        milestoneAmount,
        goal.currentAmount,
        pacingContribution,
        monthlyRate,
        "END_OF_PERIOD",
      );
      monthsNeeded = Number.isFinite(rawM) ? Math.ceil(rawM) : 9999;
    } else {
      monthsNeeded = 9999;
    }

    return {
      percentage: pct,
      amount: milestoneAmount,
      monthsNeeded,
      achieved,
    };
  });

  // 11. Structured Timeline Projection
  const timeline: GoalPeriodData[] = [];
  let runningBalance = goal.currentAmount;
  let totalContributed = goal.currentAmount;
  let totalGrowth = 0;

  timeline.push({
    period: 0,
    label: "Inicio",
    contribution: 0,
    growth: 0,
    balance: roundMoney(runningBalance),
    target: targetAmountToday,
    realValue: roundMoney(runningBalance),
    gap: roundMoney(targetAmountToday - runningBalance),
  });

  const stepCount = Math.min(n, 120); // Cap chart resolution to 120 intervals for performance
  const stepSize = n / stepCount;

  for (let step = 1; step <= stepCount; step++) {
    const currentMonth = Math.round(step * stepSize);
    const monthsElapsed = currentMonth;
    const currentYears = monthsElapsed / 12;

    // Direct TVM evaluation at currentMonth
    const currentBal = calculateFutureValue({
      presentValue: goal.currentAmount,
      periodicPayment: goal.periodicContribution,
      periodicRate: monthlyRate,
      periods: currentMonth,
      timing: "END_OF_PERIOD",
    });

    const contribAtMonth =
      goal.currentAmount + goal.periodicContribution * currentMonth;
    const growthAtMonth = Math.max(0, currentBal - contribAtMonth);

    // Target step trajectory linearly expanding with inflation
    const currentTarget =
      goal.annualInflationRate > 0
        ? calculateFutureNominalValue(
            targetAmountToday,
            goal.annualInflationRate,
            currentYears,
          )
        : targetAmountToday;

    const currentReal =
      goal.annualInflationRate > 0
        ? calculateRealValue(currentBal, goal.annualInflationRate, currentYears)
        : currentBal;

    timeline.push({
      period: currentMonth,
      label: `Mes ${currentMonth}`,
      contribution: roundMoney(contribAtMonth),
      growth: roundMoney(growthAtMonth),
      balance: roundMoney(currentBal),
      target: roundMoney(currentTarget),
      realValue: roundMoney(currentReal),
      gap: roundMoney(currentTarget - currentBal),
    });

    if (step === stepCount) {
      runningBalance = currentBal;
      totalContributed = contribAtMonth;
      totalGrowth = growthAtMonth;
    }
  }

  const projection: GoalProjection = {
    nominalFinalBalance: projectedNominalFinal,
    realFinalBalance: roundMoney(projectedRealFinal),
    totalContributed: roundMoney(totalContributed),
    totalGrowth: roundMoney(totalGrowth),
    futureNominalTarget: targetAmountFuture,
    timeline,
  };

  // 12. Non-judgmental feasibility summary statement
  let feasibilitySummary = "";
  if (statusInfo.status === "ACHIEVED") {
    feasibilitySummary = `Objetivo cubierto: tu capital actual de ${goal.currency} ${goal.currentAmount.toLocaleString()} ya alcanza la meta.`;
  } else if (statusInfo.status === "ON_TRACK") {
    feasibilitySummary = goal.expectedAnnualRate === 0
      ? `Con un aporte periódico de ${goal.currency} ${goal.periodicContribution.toLocaleString()} y sin rendimiento, la proyección alcanza ${goal.currency} ${projectedNominalFinal.toLocaleString()} en ${goal.targetMonths} meses, cubriendo el objetivo estimado.`
      : `Bajo un aporte periódico de ${goal.currency} ${goal.periodicContribution.toLocaleString()} y una tasa anual estimada del ${goal.expectedAnnualRate}%, la proyección alcanza ${goal.currency} ${projectedNominalFinal.toLocaleString()} en ${goal.targetMonths} meses, cubriendo el objetivo estimado.`;
  } else {
    const returnLabel = goal.expectedAnnualRate === 0 ? "sin rendimiento" : `tasa ${goal.expectedAnnualRate}%`;
    feasibilitySummary = `Bajo los supuestos ingresados (aporte ${goal.currency} ${goal.periodicContribution.toLocaleString()}/mes, ${returnLabel}), la proyección alcanza ${goal.currency} ${projectedNominalFinal.toLocaleString()} en ${goal.targetMonths} meses, dejando un déficit de ${goal.currency} ${gap.toLocaleString()}. Para llegar en fecha se requeriría un aporte mensual de aproximadamente ${goal.currency} ${requiredContribution.toLocaleString()}.`;
  }

  return {
    goal,
    status: statusInfo.status,
    statusLabel: statusInfo.label,
    statusDescription: statusInfo.description,
    progressPercentage,
    targetAmountToday,
    targetAmountFuture,
    requiredContribution,
    projectedFinalBalance: projectedNominalFinal,
    projectedMonthsToTarget,
    gap,
    additionalContributionNeeded,
    additionalMonthsNeeded,
    feasibilitySummary,
    milestones,
    projection,
  };
}
