/**
 * FINLIFE Investment Simulator & Market Data Domain — Types
 *
 * Models investment instruments, asset catalog, historical price series,
 * market data providers, portfolio allocations, risk metrics and simulations.
 * Completely decoupled from React and external network layers.
 */

import { CurrencyCode } from "../finance/types";

export type AssetClass =
  | "EQUITY"
  | "ETF"
  | "BOND"
  | "COMMODITY"
  | "INDEX"
  | "CRYPTO"
  | "FX"
  | "MUTUAL_FUND";

export type RebalancingFrequency = "NONE" | "ANNUAL" | "MONTHLY";

export type ExplorationMode = "EXPLORE_ASSET" | "COMPARE_ASSETS" | "SIMULATE_PORTFOLIO";

export interface InvestmentAsset {
  id: string;
  ticker: string;
  symbol?: string; // Standard alias for ticker
  name: string;
  assetClass: AssetClass;
  assetType?: AssetClass; // Standard alias for assetClass
  market: string; // e.g. "EE.UU. (NYSE)", "Argentina (BYMA)", "Global"
  country?: string; // e.g. "US", "AR", "GLOBAL"
  currency: CurrencyCode;
  exchange?: string; // e.g. "NYSE", "NASDAQ", "BYMA", "OTC"
  description: string;
  providerSymbol?: string;
  sector?: string;
  active?: boolean;
  dataAvailability?: boolean;
  benchmark?: string;
  color?: string; // Hex color for consistent charts
  explanation?: string; // Short beginner-friendly explanation
  tradingViewSymbol?: string | null; // e.g. "NASDAQ:AAPL", "AMEX:SPY", or null if not confirmed
}

export interface HistoricalPricePoint {
  date: string; // ISO date string YYYY-MM-DD
  close: number;
  open?: number;
  high?: number;
  low?: number;
  adjustedClose?: number;
  volume?: number;
  currency?: CurrencyCode;
  symbol?: string;
}

// Conceptual alias for HistoricalPricePoint
export type HistoricalPrice = HistoricalPricePoint;

export interface HistoricalAssetData {
  asset: InvestmentAsset;
  prices: HistoricalPricePoint[];
  startDate: string;
  endDate: string;
  isDemonstrationData: boolean;
  sourceNotice: string;
}

export interface PerformanceMetrics {
  initialPrice: number;
  finalPrice: number;
  initialCapital: number;
  totalContributions: number;
  totalInvested: number;
  finalValue: number;
  netProfit: number;
  cumulativeReturnPercent: number;
  annualizedReturnPercent: number; // Compound Annual Growth Rate (CAGR)
  yearsAnalyzed: number;
}

export interface RiskMetrics {
  annualizedVolatilityPercent: number;
  maxDrawdownPercent: number; // Negative percentage (e.g. -24.5%)
  maxDrawdownStartDate?: string;
  maxDrawdownTroughDate?: string;
  maxDrawdownRecoveryDate?: string;
  recoveryPeriodMonths?: number | null; // null if unrecovered in period
  isRecovered: boolean;
  worstYearReturnPercent?: number;
  bestYearReturnPercent?: number;
}

export interface SimulationEvolutionPoint {
  date: string;
  label: string; // e.g. "Ene 2021"
  assetPrice: number;
  sharesOwned: number;
  investedCash: number;
  portfolioValue: number;
  drawdownPercent: number;
}

export interface SingleAssetSimulationResult {
  asset: InvestmentAsset;
  performance: PerformanceMetrics;
  risk: RiskMetrics;
  timeline: SimulationEvolutionPoint[];
  isDemonstrationData: boolean;
  sourceNotice: string;
}

export interface AssetComparisonItem {
  asset: InvestmentAsset;
  performance: PerformanceMetrics;
  risk: RiskMetrics;
  timeline: SimulationEvolutionPoint[];
}

export interface MultiAssetComparisonResult {
  startDate: string;
  endDate: string;
  initialCapital: number;
  items: AssetComparisonItem[];
  isDemonstrationData: boolean;
  sourceNotice: string;
}

export interface PortfolioPosition {
  assetId: string;
  weightPercent: number; // 0 to 100
}

export interface PortfolioAllocation {
  assetId: string;
  asset: InvestmentAsset;
  weightPercent: number;
}

export interface PortfolioSimulationPoint {
  date: string;
  label: string;
  investedCash: number;
  portfolioValue: number;
  drawdownPercent: number;
  assetValues: Record<string, number>;
}

export interface PortfolioSimulationResult {
  allocations: PortfolioAllocation[];
  initialCapital: number;
  totalContributions: number;
  totalInvested: number;
  finalValue: number;
  performance: PerformanceMetrics;
  risk: RiskMetrics;
  timeline: PortfolioSimulationPoint[];
  assetBreakdown: {
    asset: InvestmentAsset;
    weightPercent: number;
    finalValue: number;
    returnPercent: number;
  }[];
  isDemonstrationData: boolean;
  sourceNotice: string;
}

export interface AssetFilter {
  assetClass?: AssetClass | "ALL";
  market?: string | "ALL";
  country?: string | "ALL";
  currency?: CurrencyCode | "ALL";
  hasHistoricalData?: boolean;
  searchQuery?: string;
}

export interface LatestPriceResult {
  symbol: string;
  price: number;
  date: string;
  currency: CurrencyCode;
  change?: number;
  changePercent?: number;
  isDelay?: boolean;
  provider?: string;
}

export interface MarketDataProvider {
  readonly id?: string;
  readonly name?: string;
  readonly isDemonstration?: boolean;
  isAvailable?(): Promise<boolean>;
  getAsset(symbolOrId: string): Promise<InvestmentAsset | null>;
  listAssets(filter?: AssetFilter): Promise<InvestmentAsset[]>;
  searchAssets?(query: string, filter?: AssetFilter): Promise<InvestmentAsset[]>;
  getHistoricalPrices?(
    symbolOrId: string,
    startDate?: string,
    endDate?: string
  ): Promise<HistoricalPricePoint[] | null>;
  getHistoricalData?(
    symbolOrId: string,
    startDate?: string,
    endDate?: string
  ): Promise<HistoricalAssetData | null>;
  getLatestPrice?(symbolOrId: string): Promise<LatestPriceResult | null>;
}
