import { validateMonthlySeries, validateAlignedSeries } from "./series-validation";
/**
 * FINLIFE Investment Simulator Domain — Calculations
 *
 * Deterministic mathematical simulation for historical asset & portfolio performance:
 * - Dollar-Cost Averaging (DCA) historical share accumulation
 * - Cumulative return & Compound Annual Growth Rate (CAGR)
 * - Annualized volatility from monthly sample standard deviation
 * - Historical Maximum Drawdown (MDD) and recovery period in months
 * - Multi-asset normalized comparative analysis (neutral, no ranking)
 * - Weighted multi-asset portfolio simulation with 100% allocation validation
 *
 * Pure, tested, independent of React or network layers.
 */

import {
  InvestmentAsset,
  HistoricalPricePoint,
  PerformanceMetrics,
  RiskMetrics,
  SimulationEvolutionPoint,
  SingleAssetSimulationResult,
  AssetComparisonItem,
  MultiAssetComparisonResult,
  PortfolioPosition,
  PortfolioAllocation,
  PortfolioSimulationPoint,
  PortfolioSimulationResult,
} from "./types";
import { roundMoney, roundRate } from "../finance/core/precision";
import { validateAmount } from "../finance/validation";

const SPANISH_MONTH_SHORT = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export function formatDateLabel(isoDate: string): string {
  if (!isoDate || isoDate.length < 7) return isoDate;
  const parts = isoDate.split("-");
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const monthName = SPANISH_MONTH_SHORT[monthIdx] || parts[1];
  return `${monthName} ${year}`;
}

/**
 * Calculates cumulative percentage return between initial invested amount and final value.
 */
export function calculateCumulativeReturn(
  initialInvested: number,
  finalValue: number
): number {
  if (initialInvested <= 0) return 0;
  const ret = ((finalValue - initialInvested) / initialInvested) * 100;
  return roundRate(ret, 2);
}

/**
 * Calculates Compound Annual Growth Rate (CAGR).
 */
export function calculateCAGR(
  initialValue: number,
  finalValue: number,
  years: number
): number {
  if (initialValue <= 0 || finalValue <= 0 || years <= 0) return 0;
  const cagr = (Math.pow(finalValue / initialValue, 1 / years) - 1) * 100;
  return roundRate(cagr, 2);
}

/**
 * Calculates annualized volatility from a series of prices or values.
 * Uses monthly return standard deviation multiplied by sqrt(12).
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

  const mean = monthlyReturns.reduce((acc, r) => acc + r, 0) / monthlyReturns.length;
  const variance =
    monthlyReturns.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) /
    (monthlyReturns.length - 1);

  const stdDev = Math.sqrt(variance);
  const annualized = stdDev * Math.sqrt(12) * 100;
  return roundRate(annualized, 2);
}

/**
 * Calculates Maximum Drawdown (MDD), peak, trough, and recovery period in months.
 */
export function calculateMaxDrawdownAndRecovery(
  points: { date: string; value: number }[]
): RiskMetrics {
  if (points.length === 0) {
    return {
      annualizedVolatilityPercent: 0,
      maxDrawdownPercent: 0,
      isRecovered: true,
      recoveryPeriodMonths: 0,
    };
  }

  let runningPeak = points[0].value;
  let runningPeakDate = points[0].date;

  let maxDrawdown = 0; // Negative or 0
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

  // Check for recovery after trough
  let isRecovered = true;
  let recoveryDate: string | undefined = undefined;
  let recoveryMonths: number | null = 0;

  if (maxDrawdown < -0.01) {
    isRecovered = false;
    for (let j = troughIndex + 1; j < points.length; j++) {
      if (points[j].value >= maxDdPeak) {
        isRecovered = true;
        recoveryDate = points[j].date;
        recoveryMonths = j - troughIndex; // Months from trough to recovery
        break;
      }
    }
    if (!isRecovered) {
      recoveryMonths = null;
    }
  }

  const valuesOnly = points.map((p) => p.value);
  const annualizedVolatilityPercent = calculateAnnualizedVolatility(valuesOnly);

  return {
    annualizedVolatilityPercent,
    maxDrawdownPercent: roundRate(maxDrawdown, 2),
    maxDrawdownStartDate: maxDdPeakDate,
    maxDrawdownTroughDate: maxDdTroughDate,
    maxDrawdownRecoveryDate: recoveryDate,
    recoveryPeriodMonths: recoveryMonths,
    isRecovered,
  };
}

/**
 * Simulates a historical Dollar-Cost Averaging (DCA) investment in a single asset.
 * - Initial capital buys shares at price_0.
 * - Monthly contributions buy shares at price_t.
 * - Shares accumulate and are valued at each month's closing price.
 */
export function simulateSingleAssetHistory(
  asset: InvestmentAsset,
  prices: HistoricalPricePoint[],
  initialCapital: number,
  monthlyContribution: number
): SingleAssetSimulationResult {
  const initCap = validateAmount(initialCapital, "initialCapital", { allowZero: true });
  const monthlyContrib = validateAmount(monthlyContribution, "monthlyContribution", {
    allowZero: true,
  });

  if (prices.length === 0) {
    throw new Error(`No historical prices provided for asset ${asset.ticker}`);
  }

  validateMonthlySeries(prices);
  const timeline: SimulationEvolutionPoint[] = [];

  let sharesOwned = 0;
  let investedCash = 0;

  // Month 0
  const firstPrice = prices[0].close;
  if (initCap > 0 && firstPrice > 0) {
    sharesOwned = initCap / firstPrice;
  }
  investedCash = initCap;

  let currentPortfolioValue = sharesOwned * firstPrice;
  let runningPeak = currentPortfolioValue;

  timeline.push({
    date: prices[0].date,
    label: formatDateLabel(prices[0].date),
    assetPrice: firstPrice,
    sharesOwned: roundRate(sharesOwned, 4),
    investedCash: roundMoney(investedCash),
    portfolioValue: roundMoney(currentPortfolioValue),
    drawdownPercent: 0,
  });

  // Subsequent months
  for (let t = 1; t < prices.length; t++) {
    const pt = prices[t];
    const price = pt.close;

    if (monthlyContrib > 0 && price > 0) {
      const sharesBought = monthlyContrib / price;
      sharesOwned += sharesBought;
      investedCash += monthlyContrib;
    }

    currentPortfolioValue = sharesOwned * price;
    if (currentPortfolioValue > runningPeak) {
      runningPeak = currentPortfolioValue;
    }

    const dd = runningPeak > 0
      ? ((currentPortfolioValue - runningPeak) / runningPeak) * 100
      : 0;

    timeline.push({
      date: pt.date,
      label: formatDateLabel(pt.date),
      assetPrice: price,
      sharesOwned: roundRate(sharesOwned, 4),
      investedCash: roundMoney(investedCash),
      portfolioValue: roundMoney(currentPortfolioValue),
      drawdownPercent: roundRate(dd, 2),
    });
  }

  const finalPrice = prices[prices.length - 1].close;
  const finalValue = roundMoney(timeline[timeline.length - 1].portfolioValue);
  const totalInvested = roundMoney(investedCash);
  const totalContributions = roundMoney(totalInvested - initCap);
  const netProfit = roundMoney(finalValue - totalInvested);
  const cumulativeReturnPercent = calculateCumulativeReturn(totalInvested, finalValue);
  const yearsAnalyzed = roundRate((prices.length - 1) / 12, 2);
  const annualizedReturnPercent = calculateCAGR(totalInvested, finalValue, yearsAnalyzed);

  const performance: PerformanceMetrics = {
    initialPrice: firstPrice,
    finalPrice,
    initialCapital: roundMoney(initCap),
    totalContributions,
    totalInvested,
    finalValue,
    netProfit,
    cumulativeReturnPercent,
    annualizedReturnPercent,
    yearsAnalyzed,
  };

  // Risk metrics calculated from timeline portfolio values
  const risk = calculateMaxDrawdownAndRecovery(
    timeline.map((p) => ({ date: p.date, value: p.portfolioValue }))
  );

  return {
    asset,
    performance,
    risk,
    timeline,
    isDemonstrationData: true,
    sourceNotice:
      "Datos de demostración basados en cotizaciones mensuales históricas. Los rendimientos pasados no garantizan resultados futuros.",
  };
}

/**
 * Compares multiple assets over their common date range.
 * Strictly neutral: no ranking, no "ganador".
 */
export function compareAssetsHistory(
  assetsData: { asset: InvestmentAsset; prices: HistoricalPricePoint[] }[],
  initialCapital = 10000,
  monthlyContribution = 0
): MultiAssetComparisonResult {
  if (assetsData.length === 0) {
    throw new Error("At least one asset is required for comparison");
  }

  // Find common start and end date intersection
  const latestStartDate = assetsData.reduce((max, a) => {
    const s = a.prices[0]?.date || "1900-01-01";
    return s > max ? s : max;
  }, "1900-01-01");

  const earliestEndDate = assetsData.reduce((min, a) => {
    const e = a.prices[a.prices.length - 1]?.date || "2100-01-01";
    return e < min ? e : min;
  }, "2100-01-01");

  validateAlignedSeries(assetsData.map(item => item.prices.filter(p => p.date >= latestStartDate && p.date <= earliestEndDate)));
  const items: AssetComparisonItem[] = [];

  for (const item of assetsData) {
    const filteredPrices = item.prices.filter(
      (p) => p.date >= latestStartDate && p.date <= earliestEndDate
    );

    if (filteredPrices.length > 0) {
      const sim = simulateSingleAssetHistory(
        item.asset,
        filteredPrices,
        initialCapital,
        monthlyContribution
      );

      items.push({
        asset: item.asset,
        performance: sim.performance,
        risk: sim.risk,
        timeline: sim.timeline,
      });
    }
  }

  return {
    startDate: latestStartDate,
    endDate: earliestEndDate,
    initialCapital,
    items,
    isDemonstrationData: true,
    sourceNotice:
      "Comparación neutral de activos con fines educativos. Cada activo presenta diferentes perfiles de retorno, volatilidad y profundidad de caídas.",
  };
}

/**
 * Simulates a multi-asset portfolio with custom weights.
 * Validates that weights sum to exactly 100%.
 */
export function simulatePortfolioHistory(
  positions: PortfolioPosition[],
  assetsMap: Record<string, { asset: InvestmentAsset; prices: HistoricalPricePoint[] }>,
  initialCapital: number,
  monthlyContribution: number
): PortfolioSimulationResult {
  const initCap = validateAmount(initialCapital, "initialCapital", { allowZero: true });
  const monthlyContrib = validateAmount(monthlyContribution, "monthlyContribution", {
    allowZero: true,
  });

  if (positions.length === 0) {
    throw new Error("La cartera debe contener al menos un activo");
  }

  // Validate weights sum to 100%
  const totalWeight = positions.reduce((acc, p) => acc + p.weightPercent, 0);
  if (Math.abs(totalWeight - 100) > 0.5) {
    throw new Error(
      `La suma de las ponderaciones de la cartera debe ser 100%. Actual: ${totalWeight.toFixed(1)}%`
    );
  }

  // Collect active allocations
  const allocations: PortfolioAllocation[] = [];
  const selectedSeries: {
    asset: InvestmentAsset;
    prices: HistoricalPricePoint[];
    weight: number;
  }[] = [];

  for (const pos of positions) {
    const data = assetsMap[pos.assetId];
    if (!data) {
      throw new Error(`Datos históricos no disponibles para el activo: ${pos.assetId}`);
    }
    allocations.push({
      assetId: pos.assetId,
      asset: data.asset,
      weightPercent: pos.weightPercent,
    });
    selectedSeries.push({
      asset: data.asset,
      prices: data.prices,
      weight: pos.weightPercent / 100,
    });
  }

  // Find common dates
  const latestStart = selectedSeries.reduce((max, s) => {
    const d = s.prices[0]?.date || "1900-01-01";
    return d > max ? d : max;
  }, "1900-01-01");

  const earliestEnd = selectedSeries.reduce((min, s) => {
    const d = s.prices[s.prices.length - 1]?.date || "2100-01-01";
    return d < min ? d : min;
  }, "2100-01-01");

  // Filter series to common date points
  const harmonizedSeries = selectedSeries.map((s) => ({
    ...s,
    prices: s.prices.filter((p) => p.date >= latestStart && p.date <= earliestEnd),
  }));

  validateAlignedSeries(harmonizedSeries.map(s => s.prices));
  const numMonths = harmonizedSeries[0]?.prices.length || 0;
  if (numMonths === 0) {
    throw new Error("No hay fechas en común entre los activos seleccionados");
  }

  // Simulate each asset's position
  const assetPositions = harmonizedSeries.map((s) => {
    const p0 = s.prices[0].close;
    const assetInitCap = initCap * s.weight;
    const initialShares = p0 > 0 ? assetInitCap / p0 : 0;
    return {
      asset: s.asset,
      weight: s.weight,
      prices: s.prices,
      sharesOwned: initialShares,
      investedCash: assetInitCap,
    };
  });

  const timeline: PortfolioSimulationPoint[] = [];
  let runningPeak = 0;

  for (let t = 0; t < numMonths; t++) {
    const date = harmonizedSeries[0].prices[t].date;
    const label = formatDateLabel(date);

    let portfolioTotalValue = 0;
    let portfolioInvestedCash = 0;
    const assetValues: Record<string, number> = {};

    for (const pos of assetPositions) {
      const price = pos.prices[t].close;

      if (t > 0 && monthlyContrib > 0 && price > 0) {
        const monthlyAssetCash = monthlyContrib * pos.weight;
        const sharesBought = monthlyAssetCash / price;
        pos.sharesOwned += sharesBought;
        pos.investedCash += monthlyAssetCash;
      }

      const val = pos.sharesOwned * price;
      assetValues[pos.asset.id] = roundMoney(val);
      portfolioTotalValue += val;
      portfolioInvestedCash += pos.investedCash;
    }

    if (portfolioTotalValue > runningPeak) {
      runningPeak = portfolioTotalValue;
    }

    const dd = runningPeak > 0
      ? ((portfolioTotalValue - runningPeak) / runningPeak) * 100
      : 0;

    timeline.push({
      date,
      label,
      investedCash: roundMoney(portfolioInvestedCash),
      portfolioValue: roundMoney(portfolioTotalValue),
      drawdownPercent: roundRate(dd, 2),
      assetValues,
    });
  }

  const finalValue = roundMoney(timeline[timeline.length - 1].portfolioValue);
  const totalInvested = roundMoney(timeline[timeline.length - 1].investedCash);
  const totalContributions = roundMoney(totalInvested - initCap);
  const netProfit = roundMoney(finalValue - totalInvested);
  const cumulativeReturnPercent = calculateCumulativeReturn(totalInvested, finalValue);
  const yearsAnalyzed = roundRate((numMonths - 1) / 12, 2);
  const annualizedReturnPercent = calculateCAGR(totalInvested, finalValue, yearsAnalyzed);

  const performance: PerformanceMetrics = {
    initialPrice: 100,
    finalPrice: (finalValue / (initCap || 1)) * 100,
    initialCapital: roundMoney(initCap),
    totalContributions,
    totalInvested,
    finalValue,
    netProfit,
    cumulativeReturnPercent,
    annualizedReturnPercent,
    yearsAnalyzed,
  };

  const risk = calculateMaxDrawdownAndRecovery(
    timeline.map((p) => ({ date: p.date, value: p.portfolioValue }))
  );

  const assetBreakdown = assetPositions.map((pos) => {
    const finalVal = roundMoney(pos.sharesOwned * pos.prices[numMonths - 1].close);
    const ret = calculateCumulativeReturn(pos.investedCash, finalVal);
    return {
      asset: pos.asset,
      weightPercent: roundRate(pos.weight * 100, 1),
      finalValue: finalVal,
      returnPercent: ret,
    };
  });

  return {
    allocations,
    initialCapital: roundMoney(initCap),
    totalContributions,
    totalInvested,
    finalValue,
    performance,
    risk,
    timeline,
    assetBreakdown,
    isDemonstrationData: true,
    sourceNotice:
      "Simulación de cartera con rebalanceo pasivo mediante aportes ponderados. Datos de demostración históricos (2020 - 2025).",
  };
}
