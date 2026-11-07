import { validateMonthlySeries, validateAlignedSeries } from "../investment/series-validation";
/**
 * FINLIFE FASE 11 — Backtesting Financial Engine
 *
 * Pure, deterministic mathematical calculations for historical strategy backtesting:
 * - Periodic Contribution (DCA) with unit accumulation at historical closing prices
 * - Initial Capital (Lump Sum) comparison
 * - Diversified Multi-Asset Portfolio simulation with strict 100% weight validation
 * - Maximum Drawdown, Peak, Trough and Recovery period analysis
 * - CAGR, cumulative return, volatility and period duration metrics
 *
 * Completely separated from React UI and DOM.
 */

import {
  BacktestingConfig,
  BacktestingResult,
  BacktestingMetrics,
  BacktestingTimelinePoint,
  BacktestingFrequency,
  PortfolioAllocationItem,
} from "./types";
import { HistoricalPricePoint, InvestmentAsset } from "../investment/types";
import { defaultMarketDataProvider } from "../investment/market-data";
import { roundMoney, roundRate } from "../finance/core/precision";

const SPANISH_MONTH_SHORT = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export function formatMonthYearLabel(isoDate: string): string {
  if (!isoDate || isoDate.length < 7) return isoDate;
  const parts = isoDate.split("-");
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const monthName = SPANISH_MONTH_SHORT[monthIdx] || parts[1];
  return `${monthName} ${year}`;
}

/**
 * Validates backtesting configuration parameters.
 * Throws clean, descriptive errors for invalid or nonsensical inputs.
 */
export function validateBacktestingConfig(config: BacktestingConfig): void {
  if (!["PERIODIC_CONTRIBUTION","INITIAL_CAPITAL","DIVERSIFIED_PORTFOLIO","COMPARE_STRATEGIES"].includes(config.strategy) || !["MONTHLY","QUARTERLY","ANNUAL"].includes(config.frequency) || !["USD","ARS"].includes(config.currency) || !["3Y","5Y","ALL","CUSTOM"].includes(config.periodPreset)) throw new Error("Configuración de estrategia inválida.");
  if (![config.initialCapital,config.periodicContribution].every(n => Number.isFinite(n) && n >= 0 && n <= 1e9)) throw new Error("Los montos deben ser finitos, positivos o cero y no superar 1.000.000.000.");
  if (config.allocations.length > 6 || new Set(config.allocations.map(a => a.assetId)).size !== config.allocations.length || config.allocations.some(a => !Number.isFinite(a.weightPercent))) throw new Error("La cartera debe contener hasta seis activos distintos con ponderaciones válidas.");
  if (config.periodPreset === "CUSTOM" && (!config.startDate || !config.endDate || !/^\d{4}-\d{2}-\d{2}$/.test(config.startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(config.endDate))) throw new Error("Indicá las dos fechas del período personalizado.");
  if (config.strategy === "INITIAL_CAPITAL" && config.initialCapital === 0) throw new Error("La estrategia de capital inicial requiere un monto inicial mayor a cero.");
  if (config.initialCapital < 0) {
    throw new Error("El capital inicial no puede ser negativo.");
  }
  if (config.periodicContribution < 0) {
    throw new Error("El aporte periódico no puede ser negativo.");
  }
  if (config.initialCapital === 0 && config.periodicContribution === 0) {
    throw new Error(
      "Debe ingresar un capital inicial o un aporte periódico mayor a cero.",
    );
  }

  if (config.strategy === "DIVERSIFIED_PORTFOLIO") {
    if (!config.allocations || config.allocations.length === 0) {
      throw new Error(
        "La cartera diversificada debe contener al menos un activo.",
      );
    }
    const sum = config.allocations.reduce((acc, a) => acc + a.weightPercent, 0);
    if (Math.abs(sum - 100) > 0.5) {
      throw new Error(
        `La suma de las ponderaciones de la cartera debe ser exactamente 100%. Actual: ${sum.toFixed(1)}%`,
      );
    }
    for (const alloc of config.allocations) {
      if (alloc.weightPercent < 0 || alloc.weightPercent > 100) {
        throw new Error(
          `La ponderación de ${alloc.assetId} debe estar entre 0% y 100%.`,
        );
      }
    }
  }

  if (config.startDate && config.endDate && config.startDate > config.endDate) {
    throw new Error(
      "La fecha inicial no puede ser posterior a la fecha final.",
    );
  }
}

/**
 * Determines whether a periodic contribution should occur at index t based on frequency.
 */
export function isContributionPeriod(
  periodIndex: number,
  frequency: BacktestingFrequency,
): boolean {
  if (periodIndex === 0) return false;
  switch (frequency) {
    case "MONTHLY":
      return true;
    case "QUARTERLY":
      return periodIndex % 3 === 0;
    case "ANNUAL":
      return periodIndex % 12 === 0;
    default:
      return true;
  }
}

/**
 * Calculates Maximum Drawdown, peak, trough, and recovery period.
 */
export function calculateDrawdownAndRecovery(
  points: { date: string; value: number }[],
): {
  maxDrawdownPercent: number;
  maxDrawdownPeakDate?: string;
  maxDrawdownTroughDate?: string;
  maxDrawdownRecoveryDate?: string;
  recoveryPeriodMonths: number | null;
  isRecovered: boolean;
} {
  if (points.length === 0) {
    return {
      maxDrawdownPercent: 0,
      recoveryPeriodMonths: 0,
      isRecovered: true,
    };
  }

  let runningPeak = points[0].value;
  let runningPeakDate = points[0].date;

  let maxDrawdown = 0; // Negative or zero
  let maxDdPeak = points[0].value;
  let maxDdPeakDate = points[0].date;
  let maxDdTroughDate = points[0].date;
  let troughIndex = 0;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (pt.value > runningPeak) {
      runningPeak = pt.value;
      runningPeakDate = pt.date;
    } else if (runningPeak > 0) {
      const dd = ((pt.value - runningPeak) / runningPeak) * 100;
      if (dd < maxDrawdown) {
        maxDrawdown = dd;
        maxDdPeak = runningPeak;
        maxDdPeakDate = runningPeakDate;
        maxDdTroughDate = pt.date;
        troughIndex = i;
      }
    }
  }

  let isRecovered = true;
  let recoveryDate: string | undefined = undefined;
  let recoveryMonths: number | null = 0;

  if (maxDrawdown < -0.01) {
    isRecovered = false;
    for (let j = troughIndex + 1; j < points.length; j++) {
      if (points[j].value >= maxDdPeak) {
        isRecovered = true;
        recoveryDate = points[j].date;
        recoveryMonths = j - troughIndex;
        break;
      }
    }
    if (!isRecovered) {
      recoveryMonths = null;
    }
  }

  return {
    maxDrawdownPercent: roundRate(maxDrawdown, 2),
    maxDrawdownPeakDate: maxDdPeakDate,
    maxDrawdownTroughDate: maxDdTroughDate,
    maxDrawdownRecoveryDate: recoveryDate,
    recoveryPeriodMonths: recoveryMonths,
    isRecovered,
  };
}

/**
 * Calculates annualized volatility from a series of portfolio values.
 */
export function calculateAnnualizedVolatility(values: number[]): number {
  if (values.length < 3) return 0;

  const monthlyReturns: number[] = [];
  for (let i = 1; i < values.length; i++) {
    const prev = values[i - 1];
    const curr = values[i];
    if (prev > 0) {
      monthlyReturns.push((curr - prev) / prev);
    }
  }

  if (monthlyReturns.length < 2) return 0;

  const mean =
    monthlyReturns.reduce((acc, r) => acc + r, 0) / monthlyReturns.length;
  const variance =
    monthlyReturns.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) /
    (monthlyReturns.length - 1);

  const stdDev = Math.sqrt(variance);
  const annualized = stdDev * Math.sqrt(12) * 100;
  return roundRate(annualized, 2);
}

/**
 * Calculates Compound Annual Growth Rate (CAGR).
 */
export function calculateCAGR(
  initialInvested: number,
  finalValue: number,
  durationYears: number,
): number {
  if (initialInvested <= 0 || finalValue <= 0 || durationYears <= 0) {
    if (initialInvested > 0 && finalValue === 0) return -100;
    return 0;
  }
  const ratio = finalValue / initialInvested;
  const cagr = (Math.pow(ratio, 1 / durationYears) - 1) * 100;
  return roundRate(cagr, 2);
}

/**
 * Simulates a Single Asset strategy (Periodic Contribution or Lump Sum).
 */
export function simulateSingleAsset(
  prices: HistoricalPricePoint[],
  initialCapital: number,
  periodicContribution: number,
  frequency: BacktestingFrequency,
): { timeline: BacktestingTimelinePoint[]; metrics: BacktestingMetrics } {
  if (prices.length === 0) {
    throw new Error("No hay precios históricos disponibles para simular.");
  }

  validateMonthlySeries(prices);
  const timeline: BacktestingTimelinePoint[] = [];
  let unitsOwned = 0;
  let totalContributed = 0;

  // Period 0
  const p0 = prices[0].close;
  if (p0 <= 0) {
    throw new Error("El precio inicial del activo debe ser mayor a cero.");
  }

  let firstContribution = initialCapital;
  // If initial capital is 0, start immediately with first periodic contribution
  if (initialCapital === 0 && periodicContribution > 0) {
    firstContribution = periodicContribution;
  }

  if (firstContribution > 0) {
    unitsOwned = firstContribution / p0;
    totalContributed = firstContribution;
  }

  let runningPeak = unitsOwned * p0;

  timeline.push({
    date: prices[0].date,
    label: formatMonthYearLabel(prices[0].date),
    periodIndex: 0,
    assetPrice: p0,
    contributionThisPeriod: roundMoney(firstContribution),
    totalContributed: roundMoney(totalContributed),
    unitsOwned: roundRate(unitsOwned, 4),
    portfolioValue: roundMoney(unitsOwned * p0),
    netProfit: roundMoney(unitsOwned * p0 - totalContributed),
    runningPeak: roundMoney(runningPeak),
    drawdownPercent: 0,
  });

  // Subsequent periods
  for (let t = 1; t < prices.length; t++) {
    const pt = prices[t].close;
    let contributionThisPeriod = 0;

    if (
      isContributionPeriod(t, frequency) &&
      periodicContribution > 0 &&
      pt > 0
    ) {
      contributionThisPeriod = periodicContribution;
      const boughtUnits = contributionThisPeriod / pt;
      unitsOwned += boughtUnits;
      totalContributed += contributionThisPeriod;
    }

    const portfolioValue = unitsOwned * pt;
    if (portfolioValue > runningPeak) {
      runningPeak = portfolioValue;
    }
    const dd =
      runningPeak > 0
        ? ((portfolioValue - runningPeak) / runningPeak) * 100
        : 0;

    timeline.push({
      date: prices[t].date,
      label: formatMonthYearLabel(prices[t].date),
      periodIndex: t,
      assetPrice: pt,
      contributionThisPeriod: roundMoney(contributionThisPeriod),
      totalContributed: roundMoney(totalContributed),
      unitsOwned: roundRate(unitsOwned, 4),
      portfolioValue: roundMoney(portfolioValue),
      netProfit: roundMoney(portfolioValue - totalContributed),
      runningPeak: roundMoney(runningPeak),
      drawdownPercent: roundRate(dd, 2),
    });
  }

  const finalValue = timeline[timeline.length - 1].portfolioValue;
  const netProfit = roundMoney(finalValue - totalContributed);
  const cumulativeReturnPercent =
    totalContributed > 0
      ? roundRate(((finalValue - totalContributed) / totalContributed) * 100, 2)
      : 0;

  const durationYears = roundRate((prices.length - 1) / 12, 2);
  const annualizedReturnPercent = calculateCAGR(
    totalContributed,
    finalValue,
    durationYears,
  );

  const ddStats = calculateDrawdownAndRecovery(
    timeline.map((p) => ({ date: p.date, value: p.portfolioValue })),
  );
  const annualizedVolatilityPercent = calculateAnnualizedVolatility(
    timeline.map((p) => p.portfolioValue),
  );

  const metrics: BacktestingMetrics = {
    totalContributed: roundMoney(totalContributed),
    finalValue: roundMoney(finalValue),
    netProfit,
    cumulativeReturnPercent,
    annualizedReturnPercent,
    maxDrawdownPercent: ddStats.maxDrawdownPercent,
    maxDrawdownPeakDate: ddStats.maxDrawdownPeakDate,
    maxDrawdownTroughDate: ddStats.maxDrawdownTroughDate,
    maxDrawdownRecoveryDate: ddStats.maxDrawdownRecoveryDate,
    recoveryPeriodMonths: ddStats.recoveryPeriodMonths,
    isRecovered: ddStats.isRecovered,
    annualizedVolatilityPercent,
    totalPeriods: prices.length,
    startDate: prices[0].date,
    endDate: prices[prices.length - 1].date,
    durationYears,
  };

  return { timeline, metrics };
}

/**
 * Simulates a Diversified Multi-Asset Portfolio.
 * Validates that weights sum to exactly 100%.
 */
export function simulatePortfolio(
  allocations: PortfolioAllocationItem[],
  assetsMap: Record<
    string,
    { asset: InvestmentAsset; prices: HistoricalPricePoint[] }
  >,
  initialCapital: number,
  periodicContribution: number,
  frequency: BacktestingFrequency,
): { timeline: BacktestingTimelinePoint[]; metrics: BacktestingMetrics } {
  if (allocations.length === 0) {
    throw new Error("La cartera debe contener al menos un activo.");
  }

  // Validate weights sum to 100%
  const totalWeight = allocations.reduce((acc, a) => acc + a.weightPercent, 0);
  if (Math.abs(totalWeight - 100) > 0.5) {
    throw new Error(
      `Las ponderaciones deben sumar 100%. Actual: ${totalWeight.toFixed(1)}%`,
    );
  }

  // Gather series and find common date range
  const activeSeries = allocations.map((alloc) => {
    const data = assetsMap[alloc.assetId];
    if (!data || !data.prices || data.prices.length === 0) {
      throw new Error(
        `Datos históricos no disponibles para el activo: ${alloc.assetId}`,
      );
    }
    return {
      assetId: alloc.assetId,
      weight: alloc.weightPercent / 100,
      prices: data.prices,
    };
  });

  const latestStart = activeSeries.reduce((max, s) => {
    const d = s.prices[0].date;
    return d > max ? d : max;
  }, "1900-01-01");

  const earliestEnd = activeSeries.reduce((min, s) => {
    const d = s.prices[s.prices.length - 1].date;
    return d < min ? d : min;
  }, "2100-01-01");

  const harmonized = activeSeries.map((s) => ({
    ...s,
    prices: s.prices.filter(
      (p) => p.date >= latestStart && p.date <= earliestEnd,
    ),
  }));

  validateAlignedSeries(harmonized.map(s => s.prices));
  const numMonths = harmonized[0]?.prices.length || 0;
  if (numMonths === 0) {
    throw new Error("No hay fechas en común entre los activos seleccionados.");
  }

  // Initialize positions
  let totalContributed = 0;
  let firstContribution = initialCapital;
  if (initialCapital === 0 && periodicContribution > 0) {
    firstContribution = periodicContribution;
  }
  totalContributed = firstContribution;

  const positions = harmonized.map((h) => {
    const p0 = h.prices[0].close;
    const allocatedCash = firstContribution * h.weight;
    const units = p0 > 0 ? allocatedCash / p0 : 0;
    return {
      assetId: h.assetId,
      weight: h.weight,
      prices: h.prices,
      unitsOwned: units,
    };
  });

  const timeline: BacktestingTimelinePoint[] = [];
  let runningPeak = 0;

  for (let t = 0; t < numMonths; t++) {
    const date = harmonized[0].prices[t].date;
    let contributionThisPeriod = 0;

    if (
      t > 0 &&
      isContributionPeriod(t, frequency) &&
      periodicContribution > 0
    ) {
      contributionThisPeriod = periodicContribution;
      totalContributed += contributionThisPeriod;

      // Allocate contribution according to target weights
      for (const pos of positions) {
        const pt = pos.prices[t].close;
        const contribToAsset = contributionThisPeriod * pos.weight;
        if (pt > 0) {
          pos.unitsOwned += contribToAsset / pt;
        }
      }
    }

    // Calculate total portfolio value at month t
    let totalValue = 0;
    for (const pos of positions) {
      const pt = pos.prices[t].close;
      totalValue += pos.unitsOwned * pt;
    }

    if (totalValue > runningPeak) {
      runningPeak = totalValue;
    }
    const dd =
      runningPeak > 0 ? ((totalValue - runningPeak) / runningPeak) * 100 : 0;

    timeline.push({
      date,
      label: formatMonthYearLabel(date),
      periodIndex: t,
      contributionThisPeriod: roundMoney(contributionThisPeriod),
      totalContributed: roundMoney(totalContributed),
      unitsOwned: 0, // multi-asset composite
      portfolioValue: roundMoney(totalValue),
      netProfit: roundMoney(totalValue - totalContributed),
      runningPeak: roundMoney(runningPeak),
      drawdownPercent: roundRate(dd, 2),
    });
  }

  const finalValue = timeline[timeline.length - 1].portfolioValue;
  const netProfit = roundMoney(finalValue - totalContributed);
  const cumulativeReturnPercent =
    totalContributed > 0
      ? roundRate(((finalValue - totalContributed) / totalContributed) * 100, 2)
      : 0;

  const durationYears = roundRate((numMonths - 1) / 12, 2);
  const annualizedReturnPercent = calculateCAGR(
    totalContributed,
    finalValue,
    durationYears,
  );

  const ddStats = calculateDrawdownAndRecovery(
    timeline.map((p) => ({ date: p.date, value: p.portfolioValue })),
  );
  const annualizedVolatilityPercent = calculateAnnualizedVolatility(
    timeline.map((p) => p.portfolioValue),
  );

  const metrics: BacktestingMetrics = {
    totalContributed: roundMoney(totalContributed),
    finalValue: roundMoney(finalValue),
    netProfit,
    cumulativeReturnPercent,
    annualizedReturnPercent,
    maxDrawdownPercent: ddStats.maxDrawdownPercent,
    maxDrawdownPeakDate: ddStats.maxDrawdownPeakDate,
    maxDrawdownTroughDate: ddStats.maxDrawdownTroughDate,
    maxDrawdownRecoveryDate: ddStats.maxDrawdownRecoveryDate,
    recoveryPeriodMonths: ddStats.recoveryPeriodMonths,
    isRecovered: ddStats.isRecovered,
    annualizedVolatilityPercent,
    totalPeriods: numMonths,
    startDate: harmonized[0].prices[0].date,
    endDate: harmonized[0].prices[numMonths - 1].date,
    durationYears,
  };

  return { timeline, metrics };
}

/**
 * Executes a full backtest simulation given a configuration object.
 */
export async function runBacktest(
  config: BacktestingConfig,
  customPrices?: HistoricalPricePoint[],
): Promise<BacktestingResult> {
  validateBacktestingConfig(config);

  const provider = defaultMarketDataProvider;
  let warningNotice: string | undefined = undefined;

  // 1. Single Asset / Comparison
  if (config.strategy !== "DIVERSIFIED_PORTFOLIO") {
    let prices: HistoricalPricePoint[] = [];

    if (customPrices && customPrices.length > 0) {
      prices = [...customPrices];
    } else {
      const historicalData = await provider.getHistoricalData(config.assetId);
      if (
        !historicalData ||
        !historicalData.prices ||
        historicalData.prices.length === 0
      ) {
        throw new Error(
          `No hay datos históricos disponibles para el activo ${config.assetId}.`,
        );
      }
      prices = [...historicalData.prices];
    }

    // Filter by period preset or custom dates
    const totalAvailable = prices.length;
    let filteredPrices = [...prices];

    if (config.periodPreset === "3Y") {
      const count = Math.min(37, prices.length);
      filteredPrices = prices.slice(prices.length - count);
      if (filteredPrices.length < 37 && totalAvailable < 37) {
        warningNotice =
          "Los datos disponibles no cubren los 3 años completos solicitados.";
      }
    } else if (config.periodPreset === "5Y") {
      const count = Math.min(61, prices.length);
      filteredPrices = prices.slice(prices.length - count);
      if (filteredPrices.length < 61 && totalAvailable < 61) {
        warningNotice =
          "Los datos disponibles no cubren los 5 años completos solicitados.";
      }
    } else if (config.periodPreset === "CUSTOM") {
      if (config.startDate) {
        filteredPrices = filteredPrices.filter(
          (p) => p.date >= config.startDate!,
        );
      }
      if (config.endDate) {
        filteredPrices = filteredPrices.filter(
          (p) => p.date <= config.endDate!,
        );
      }
      if (filteredPrices.length === 0) {
        throw new Error(
          "No hay cotizaciones para el rango de fechas personalizado seleccionado.",
        );
      }
    }

    validateMonthlySeries(filteredPrices);
    const asset = await provider.getAsset(config.assetId);
    if (asset && asset.currency !== config.currency) throw new Error("La moneda seleccionada no coincide con la del activo. No se realiza conversión cambiaria.");
    const assetName = asset ? asset.name : config.assetId;

    // Strategy 1: Periodic Contribution
    if (config.strategy === "PERIODIC_CONTRIBUTION") {
      const { timeline, metrics } = simulateSingleAsset(
        filteredPrices,
        config.initialCapital,
        config.periodicContribution,
        config.frequency,
      );

      return {
        strategy: "PERIODIC_CONTRIBUTION",
        assetName,
        currency: config.currency,
        metrics,
        timeline,
        dataSourceNotice:
          "Series de ejemplo del FinLife original (2020–2025), sin verificación de mercado.",
        isDemonstrationData: true,
        warningNotice,
      };
    }

    // Strategy 2: Initial Capital (Lump sum)
    if (config.strategy === "INITIAL_CAPITAL") {
      const { timeline, metrics } = simulateSingleAsset(
        filteredPrices,
        config.initialCapital > 0
          ? config.initialCapital
          : config.periodicContribution * 12,
        0,
        config.frequency,
      );

      return {
        strategy: "INITIAL_CAPITAL",
        assetName,
        currency: config.currency,
        metrics,
        timeline,
        dataSourceNotice:
          "Series de ejemplo del FinLife original (2020–2025), sin verificación de mercado.",
        isDemonstrationData: true,
        warningNotice,
      };
    }

    // Strategy 4: Neutral Comparison (Periodic vs Lump Sum)
    if (config.strategy === "COMPARE_STRATEGIES") {
      // Primary: Periodic Contribution
      const periodicSim = simulateSingleAsset(
        filteredPrices,
        config.initialCapital,
        config.periodicContribution,
        config.frequency,
      );

      // Secondary: Lump sum of equivalent total capital or initial
      const compareLumpSumCapital =
        config.compareMode === "LUMP_SUM_SAME_INITIAL"
          ? config.initialCapital > 0
            ? config.initialCapital
            : config.periodicContribution
          : periodicSim.metrics.totalContributed;

      const lumpSumSim = simulateSingleAsset(
        filteredPrices,
        compareLumpSumCapital,
        0,
        config.frequency,
      );

      // Merge secondary series into timeline
      const mergedTimeline: BacktestingTimelinePoint[] =
        periodicSim.timeline.map((pt, idx) => ({
          ...pt,
          secondaryPortfolioValue: lumpSumSim.timeline[idx]?.portfolioValue,
          secondaryTotalContributed: lumpSumSim.timeline[idx]?.totalContributed,
          secondaryDrawdownPercent: lumpSumSim.timeline[idx]?.drawdownPercent,
        }));

      return {
        strategy: "COMPARE_STRATEGIES",
        assetName,
        currency: config.currency,
        metrics: periodicSim.metrics,
        timeline: mergedTimeline,
        secondaryMetrics: lumpSumSim.metrics,
        secondaryStrategyName:
          config.compareMode === "LUMP_SUM_SAME_INITIAL"
            ? "Capital Inicial (mismo monto de partida)"
            : "Capital Inicial equivalente (todo al inicio)",
        dataSourceNotice:
          "Series de ejemplo del FinLife original (2020–2025), sin verificación de mercado.",
        isDemonstrationData: true,
        warningNotice,
      };
    }
  }

  // 2. Strategy 3: Diversified Multi-Asset Portfolio
  const assetsMap: Record<
    string,
    { asset: InvestmentAsset; prices: HistoricalPricePoint[] }
  > = {};

  for (const alloc of config.allocations) {
    const historical = await provider.getHistoricalData(alloc.assetId);
    if (!historical || !historical.prices || historical.prices.length === 0) {
      throw new Error(
        `Datos históricos no disponibles para el activo: ${alloc.assetId}`,
      );
    }
    if (historical.asset.currency !== config.currency) throw new Error("No se mezclan activos de distintas monedas sin una serie de tipo de cambio.");
    let selectedPrices = historical.prices;
    if (config.periodPreset === "CUSTOM") selectedPrices = selectedPrices.filter(p => p.date >= config.startDate! && p.date <= config.endDate!);
    else if (config.periodPreset === "3Y" || config.periodPreset === "5Y") selectedPrices = selectedPrices.slice(-(config.periodPreset === "3Y" ? 37 : 61));
    validateMonthlySeries(selectedPrices);
    assetsMap[alloc.assetId] = {
      asset: historical.asset,
      prices: selectedPrices,
    };
  }

  const { timeline, metrics } = simulatePortfolio(
    config.allocations,
    assetsMap,
    config.initialCapital,
    config.periodicContribution,
    config.frequency,
  );

  const portfolioName = config.allocations
    .map((a) => `${a.weightPercent}% ${a.assetId}`)
    .join(" + ");

  return {
    strategy: "DIVERSIFIED_PORTFOLIO",
    assetName: `Cartera (${portfolioName})`,
    currency: config.currency,
    metrics,
    timeline,
    dataSourceNotice:
      "Series de ejemplo del FinLife original (2020–2025), sin verificación de mercado.",
    isDemonstrationData: true,
    warningNotice,
  };
}
