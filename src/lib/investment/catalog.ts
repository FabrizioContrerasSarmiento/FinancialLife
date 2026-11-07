/**
 * FINLIFE Investment Simulator & Market Data Domain — Central Asset Catalog
 *
 * Centralized repository of financial instruments available in FinLife.
 * Completely decoupled from React components, pages, or hardcoded buttons.
 * Supports multi-attribute searching, classification, and availability states.
 */

import { InvestmentAsset, AssetFilter, AssetClass } from "./types";

export const ASSET_CLASS_EXPLANATIONS: Record<AssetClass, string> = {
  ETF: "Un fondo cotizado que agrupa múltiples inversiones para diversificar en una sola operación.",
  BOND: "Un préstamo a un gobierno o empresa que paga intereses periódicos y devuelve el capital al vencimiento.",
  EQUITY: "Una fracción del capital de una empresa que te convierte en copropietario.",
  COMMODITY: "Materia prima o activo físico (como oro, plata o petróleo) usado habitualmente como reserva de valor.",
  INDEX: "Una medida matemática que refleja la evolución de un conjunto de activos del mercado.",
  CRYPTO: "Activo digital descentralizado respaldado por tecnología criptográfica.",
  FX: "Mercado global de intercambio de divisas internacionales.",
  MUTUAL_FUND: "Fondo común de inversión administrado por profesionales.",
};

export const INSTRUMENT_CATALOG: InvestmentAsset[] = [
  // ==========================================
  // ETFs — Renta Variable & Global
  // ==========================================
  {
    id: "SPY",
    ticker: "SPY",
    symbol: "SPY",
    name: "S&P 500 ETF (SPDR)",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NYSE)",
    country: "US",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo cotizado que replica las 500 mayores empresas de EE.UU. Es el referente principal del mercado bursátil global.",
    benchmark: "S&P 500 Index",
    sector: "Broad Market / Large Cap",
    active: true,
    dataAvailability: true,
    color: "#2638D9",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "AMEX:SPY",
  },
  {
    id: "QQQ",
    ticker: "QQQ",
    symbol: "QQQ",
    name: "Invesco Nasdaq-100 ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "ETF enfocado en las 100 compañías no financieras más grandes del Nasdaq, con alto peso en tecnología e innovación.",
    benchmark: "Nasdaq-100 Index",
    sector: "Technology & Innovation",
    active: true,
    dataAvailability: true,
    color: "#7C3AED",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "NASDAQ:QQQ",
  },
  {
    id: "DIA",
    ticker: "DIA",
    symbol: "DIA",
    name: "SPDR Dow Jones Industrial Average ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NYSE)",
    country: "US",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo que replica las 30 corporaciones industriales y líderes de mayor historia de Estados Unidos.",
    benchmark: "Dow Jones Industrial Average",
    sector: "Industrial & Blue Chips",
    active: true,
    dataAvailability: false,
    color: "#0284C7",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "AMEX:DIA",
  },
  {
    id: "IWM",
    ticker: "IWM",
    symbol: "IWM",
    name: "iShares Russell 2000 ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NYSE)",
    country: "US",
    currency: "USD",
    exchange: "NYSE",
    description: "ETF de pequeñas y medianas empresas estadounidenses (Small-Cap) con potencial de alto crecimiento dinámico.",
    benchmark: "Russell 2000 Index",
    sector: "Small Cap Equities",
    active: true,
    dataAvailability: false,
    color: "#F59E0B",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "AMEX:IWM",
  },
  {
    id: "VTI",
    ticker: "VTI",
    symbol: "VTI",
    name: "Vanguard Total Stock Market ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NYSE)",
    country: "US",
    currency: "USD",
    exchange: "NYSE",
    description: "ETF que abarca la totalidad del mercado accionario de EE.UU. (más de 3.500 empresas grandes, medianas y pequeñas).",
    benchmark: "CRSP US Total Market Index",
    sector: "Total US Market",
    active: true,
    dataAvailability: false,
    color: "#1E40AF",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "AMEX:VTI",
  },
  {
    id: "VXUS",
    ticker: "VXUS",
    symbol: "VXUS",
    name: "Vanguard Total International Stock ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NASDAQ)",
    country: "GLOBAL",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Inversión diversificada en mercados bursátiles internacionales fuera de Estados Unidos (Europa, Asia y emergentes).",
    benchmark: "FTSE Global All Cap ex US",
    sector: "Global ex-US Equities",
    active: true,
    dataAvailability: false,
    color: "#0D9488",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "NASDAQ:VXUS",
  },
  {
    id: "EFA",
    ticker: "EFA",
    symbol: "EFA",
    name: "iShares MSCI EAFE ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NYSE)",
    country: "GLOBAL",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo cotizado enfocado en mercados desarrollados de Europa, Australasia y el Lejano Oriente.",
    benchmark: "MSCI EAFE Index",
    sector: "Developed Markets ex-US",
    active: true,
    dataAvailability: false,
    color: "#6366F1",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "AMEX:EFA",
  },
  {
    id: "EEM",
    ticker: "EEM",
    symbol: "EEM",
    name: "iShares MSCI Emerging Markets ETF",
    assetClass: "ETF",
    assetType: "ETF",
    market: "EE.UU. (NYSE)",
    country: "GLOBAL",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo que replica empresas líderes de economías emergentes (Brasil, India, China, Taiwán, etc.).",
    benchmark: "MSCI Emerging Markets Index",
    sector: "Emerging Markets",
    active: true,
    dataAvailability: false,
    color: "#E11D48",
    explanation: ASSET_CLASS_EXPLANATIONS.ETF,
    tradingViewSymbol: "AMEX:EEM",
  },

  // ==========================================
  // BONOS (Renta Fija)
  // ==========================================
  {
    id: "AGG",
    ticker: "AGG",
    symbol: "AGG",
    name: "iShares Core U.S. Aggregate Bond",
    assetClass: "BOND",
    assetType: "BOND",
    market: "EE.UU. (NYSE)",
    country: "US",
    currency: "USD",
    exchange: "NYSE",
    description: "ETF de bonos de grado de inversión de EE.UU. (bonos del tesoro, corporativos y respaldados por hipotecas).",
    benchmark: "Bloomberg US Aggregate Bond",
    sector: "Total US Bond Market",
    active: true,
    dataAvailability: true,
    color: "#059669",
    explanation: ASSET_CLASS_EXPLANATIONS.BOND,
    tradingViewSymbol: "AMEX:AGG",
  },
  {
    id: "BND",
    ticker: "BND",
    symbol: "BND",
    name: "Vanguard Total Bond Market ETF",
    assetClass: "BOND",
    assetType: "BOND",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Fondo de renta fija amplia en dólares de grado de inversión del mercado estadounidense.",
    benchmark: "Bloomberg U.S. Aggregate Float Adjusted",
    sector: "Broad Fixed Income",
    active: true,
    dataAvailability: false,
    color: "#15803D",
    explanation: ASSET_CLASS_EXPLANATIONS.BOND,
    tradingViewSymbol: "NASDAQ:BND",
  },
  {
    id: "TLT",
    ticker: "TLT",
    symbol: "TLT",
    name: "iShares 20+ Year Treasury Bond ETF",
    assetClass: "BOND",
    assetType: "BOND",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Bonos soberanos del Tesoro de EE.UU. a largo plazo (20 años o más), altamente sensibles a las tasas de interés.",
    benchmark: "ICE U.S. Treasury 20+ Year Bond",
    sector: "Long-Term Sovereign Debt",
    active: true,
    dataAvailability: false,
    color: "#047857",
    explanation: ASSET_CLASS_EXPLANATIONS.BOND,
    tradingViewSymbol: "NASDAQ:TLT",
  },
  {
    id: "SHY",
    ticker: "SHY",
    symbol: "SHY",
    name: "iShares 1-3 Year Treasury Bond ETF",
    assetClass: "BOND",
    assetType: "BOND",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Letras y bonos del Tesoro de EE.UU. de muy corto plazo (1 a 3 años), con mínima volatilidad de capital.",
    benchmark: "ICE U.S. Treasury 1-3 Year Bond",
    sector: "Short-Term Cash Equivalent",
    active: true,
    dataAvailability: false,
    color: "#10B981",
    explanation: ASSET_CLASS_EXPLANATIONS.BOND,
    tradingViewSymbol: "NASDAQ:SHY",
  },

  // ==========================================
  // COMMODITIES (Materias Primas)
  // ==========================================
  {
    id: "GLD",
    ticker: "GLD",
    symbol: "GLD",
    name: "SPDR Gold Shares (Oro Físico)",
    assetClass: "COMMODITY",
    assetType: "COMMODITY",
    market: "EE.UU. (NYSE)",
    country: "GLOBAL",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo respaldado por lingotes de oro custodiados. Tradicional reserva de valor y cobertura contra inflación.",
    benchmark: "Precio Spot Oro (LBMA)",
    sector: "Precious Metals",
    active: true,
    dataAvailability: true,
    color: "#D97706",
    explanation: ASSET_CLASS_EXPLANATIONS.COMMODITY,
    tradingViewSymbol: "AMEX:GLD",
  },
  {
    id: "SLV",
    ticker: "SLV",
    symbol: "SLV",
    name: "iShares Silver Trust (Plata)",
    assetClass: "COMMODITY",
    assetType: "COMMODITY",
    market: "EE.UU. (NYSE)",
    country: "GLOBAL",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo respaldado por reservas de plata física, con usos monetarios y alta demanda industrial.",
    benchmark: "Precio Spot Plata",
    sector: "Precious & Industrial Metals",
    active: true,
    dataAvailability: false,
    color: "#94A3B8",
    explanation: ASSET_CLASS_EXPLANATIONS.COMMODITY,
    tradingViewSymbol: "AMEX:SLV",
  },
  {
    id: "USO",
    ticker: "USO",
    symbol: "USO",
    name: "United States Oil Fund (Petróleo)",
    assetClass: "COMMODITY",
    assetType: "COMMODITY",
    market: "EE.UU. (NYSE)",
    country: "GLOBAL",
    currency: "USD",
    exchange: "NYSE",
    description: "Fondo cotizado que sigue los precios de los contratos de futuros del petróleo crudo dulce ligero (WTI).",
    benchmark: "WTI Crude Oil Futures",
    sector: "Energy",
    active: true,
    dataAvailability: false,
    color: "#475569",
    explanation: ASSET_CLASS_EXPLANATIONS.COMMODITY,
    tradingViewSymbol: "AMEX:USO",
  },

  // ==========================================
  // ARGENTINA (Soberanos & Merval)
  // ==========================================
  {
    id: "AL30",
    ticker: "AL30",
    symbol: "AL30",
    name: "Bono Soberano Argentina 2030 (AL30)",
    assetClass: "BOND",
    assetType: "BOND",
    market: "Argentina (BYMA)",
    country: "AR",
    currency: "USD",
    exchange: "BYMA",
    description: "Bono soberano en dólares de la República Argentina reestructurado bajo legislación local.",
    benchmark: "Riesgo País / Deuda Soberana AR",
    sector: "Argentine Sovereign Debt",
    active: true,
    dataAvailability: true,
    color: "#DC2626",
    explanation: ASSET_CLASS_EXPLANATIONS.BOND,
    tradingViewSymbol: "BCBA:AL30",
  },
  {
    id: "GD30",
    ticker: "GD30",
    symbol: "GD30",
    name: "Bono Global Argentina 2030 (GD30)",
    assetClass: "BOND",
    assetType: "BOND",
    market: "Argentina / Extranjero",
    country: "AR",
    currency: "USD",
    exchange: "BYMA / OTC",
    description: "Bono soberano en dólares de la República Argentina emitido bajo legislación de Nueva York.",
    benchmark: "Deuda Soberana Argentina Ley Extranjera",
    sector: "Argentine Sovereign Debt (NY Law)",
    active: true,
    dataAvailability: false,
    color: "#B91C1C",
    explanation: ASSET_CLASS_EXPLANATIONS.BOND,
    tradingViewSymbol: "BCBA:GD30",
  },
  {
    id: "MERVAL",
    ticker: "MERVAL",
    symbol: "MERVAL",
    name: "Índice S&P Merval",
    assetClass: "INDEX",
    assetType: "INDEX",
    market: "Argentina (BYMA)",
    country: "AR",
    currency: "ARS",
    exchange: "BYMA",
    description: "Principal índice accionario de la Bolsa de Comercio de Buenos Aires, compuesto por las empresas más líquidas de Argentina.",
    benchmark: "Bolsa de Buenos Aires",
    sector: "Argentine Equities Index",
    active: true,
    dataAvailability: true,
    color: "#2563EB",
    explanation: ASSET_CLASS_EXPLANATIONS.INDEX,
    tradingViewSymbol: "BCBA:MERVAL",
  },

  // ==========================================
  // ÍNDICES (Benchmarks)
  // ==========================================
  {
    id: "SP500",
    ticker: "SP500",
    symbol: "SP500",
    name: "Índice S&P 500",
    assetClass: "INDEX",
    assetType: "INDEX",
    market: "EE.UU.",
    country: "US",
    currency: "USD",
    exchange: "CBOE",
    description: "Índice ponderado por capitalización bursátil de las 500 principales empresas públicas de Estados Unidos.",
    benchmark: "S&P 500 Market Index",
    sector: "Macro Index",
    active: true,
    dataAvailability: false,
    color: "#1D4ED8",
    explanation: ASSET_CLASS_EXPLANATIONS.INDEX,
    tradingViewSymbol: null,
  },
  {
    id: "NASDAQ100",
    ticker: "NASDAQ100",
    symbol: "NASDAQ100",
    name: "Índice Nasdaq 100",
    assetClass: "INDEX",
    assetType: "INDEX",
    market: "EE.UU.",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Índice de referencia global compuesto por las 100 mayores empresas no financieras cotizadas en el Nasdaq.",
    benchmark: "Nasdaq-100 Benchmark",
    sector: "Technology Index",
    active: true,
    dataAvailability: false,
    color: "#6D28D9",
    explanation: ASSET_CLASS_EXPLANATIONS.INDEX,
    tradingViewSymbol: null,
  },
  {
    id: "DOWJONES",
    ticker: "DOWJONES",
    symbol: "DOWJONES",
    name: "Dow Jones Industrial Average",
    assetClass: "INDEX",
    assetType: "INDEX",
    market: "EE.UU.",
    country: "US",
    currency: "USD",
    exchange: "NYSE",
    description: "Uno de los índices bursátiles más antiguos, compuesto por 30 acciones de compañías industriales líderes de EE.UU.",
    benchmark: "DJIA Benchmark",
    sector: "Blue Chips Index",
    active: true,
    dataAvailability: false,
    color: "#0369A1",
    explanation: ASSET_CLASS_EXPLANATIONS.INDEX,
    tradingViewSymbol: null,
  },
  {
    id: "RUSSELL2000",
    ticker: "RUSSELL2000",
    symbol: "RUSSELL2000",
    name: "Índice Russell 2000",
    assetClass: "INDEX",
    assetType: "INDEX",
    market: "EE.UU.",
    country: "US",
    currency: "USD",
    exchange: "FTSE Russell",
    description: "Índice referente de pequeñas y medianas empresas cotizantes en Estados Unidos.",
    benchmark: "Russell 2000 Small Cap",
    sector: "Small Cap Index",
    active: true,
    dataAvailability: false,
    color: "#D97706",
    explanation: ASSET_CLASS_EXPLANATIONS.INDEX,
    tradingViewSymbol: null,
  },

  // ==========================================
  // ACCIONES INDIVIDUALES (EQUITIES)
  // ==========================================
  {
    id: "AAPL",
    ticker: "AAPL",
    symbol: "AAPL",
    name: "Apple Inc.",
    assetClass: "EQUITY",
    assetType: "EQUITY",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Compañía global de tecnología de consumo, diseño de hardware (iPhone, Mac), software y servicios digitales.",
    benchmark: "Nasdaq-100 / S&P 500",
    sector: "Consumer Electronics & Services",
    active: true,
    dataAvailability: false,
    color: "#475569",
    explanation: ASSET_CLASS_EXPLANATIONS.EQUITY,
    tradingViewSymbol: "NASDAQ:AAPL",
  },
  {
    id: "MSFT",
    ticker: "MSFT",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    assetClass: "EQUITY",
    assetType: "EQUITY",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Líder mundial en software de productividad, servicios de computación en la nube (Azure) e inteligencia artificial.",
    benchmark: "Nasdaq-100 / S&P 500",
    sector: "Cloud & Software",
    active: true,
    dataAvailability: false,
    color: "#0078D4",
    explanation: ASSET_CLASS_EXPLANATIONS.EQUITY,
    tradingViewSymbol: "NASDAQ:MSFT",
  },
  {
    id: "GOOGL",
    ticker: "GOOGL",
    symbol: "GOOGL",
    name: "Alphabet Inc. (Google)",
    assetClass: "EQUITY",
    assetType: "EQUITY",
    market: "EE.UU. (NASDAQ)",
    country: "US",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Empresa matriz de Google, YouTube, Android y líder global en servicios de búsqueda y publicidad digital.",
    benchmark: "Nasdaq-100 / S&P 500",
    sector: "Internet & Digital Advertising",
    active: true,
    dataAvailability: false,
    color: "#EA4335",
    explanation: ASSET_CLASS_EXPLANATIONS.EQUITY,
    tradingViewSymbol: "NASDAQ:GOOGL",
  },
  {
    id: "MELI",
    ticker: "MELI",
    symbol: "MELI",
    name: "MercadoLibre Inc.",
    assetClass: "EQUITY",
    assetType: "EQUITY",
    market: "EE.UU. / LATAM (NASDAQ)",
    country: "AR",
    currency: "USD",
    exchange: "NASDAQ",
    description: "Ecosistema líder de comercio electrónico y servicios fintech (Mercado Pago) en América Latina.",
    benchmark: "Nasdaq-100 / MSCI LatAm",
    sector: "E-Commerce & Fintech",
    active: true,
    dataAvailability: false,
    color: "#FFE600",
    explanation: ASSET_CLASS_EXPLANATIONS.EQUITY,
    tradingViewSymbol: "NASDAQ:MELI",
  },
];

/**
 * Searches the asset catalog across symbol, name, market, country, description, and sector.
 */
export function searchCatalog(
  query: string,
  filter?: AssetFilter
): InvestmentAsset[] {
  let results = INSTRUMENT_CATALOG.filter((asset) => asset.active);

  // Apply filters first
  if (filter) {
    results = filterCatalogList(results, filter);
  }

  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    return results;
  }

  return results.filter((asset) => {
    return (
      (asset.symbol || asset.ticker).toLowerCase().includes(cleanQuery) ||
      asset.ticker.toLowerCase().includes(cleanQuery) ||
      asset.name.toLowerCase().includes(cleanQuery) ||
      asset.market.toLowerCase().includes(cleanQuery) ||
      (asset.country || "").toLowerCase().includes(cleanQuery) ||
      asset.assetClass.toLowerCase().includes(cleanQuery) ||
      (asset.sector && asset.sector.toLowerCase().includes(cleanQuery)) ||
      asset.description.toLowerCase().includes(cleanQuery)
    );
  });
}

/**
 * Filters the catalog by asset class, country, currency, or historical data availability.
 */
export function filterCatalog(filter: AssetFilter): InvestmentAsset[] {
  const activeAssets = INSTRUMENT_CATALOG.filter((a) => a.active);
  return filterCatalogList(activeAssets, filter);
}

function filterCatalogList(
  assets: InvestmentAsset[],
  filter: AssetFilter
): InvestmentAsset[] {
  return assets.filter((asset) => {
    if (filter.assetClass && filter.assetClass !== "ALL") {
      if (asset.assetClass !== filter.assetClass) return false;
    }

    if (filter.country && filter.country !== "ALL") {
      if ((asset.country || "").toUpperCase() !== filter.country.toUpperCase()) {
        return false;
      }
    }

    if (filter.market && filter.market !== "ALL") {
      if (!asset.market.toLowerCase().includes(filter.market.toLowerCase())) {
        return false;
      }
    }

    if (filter.currency && filter.currency !== "ALL") {
      if (asset.currency !== filter.currency) return false;
    }

    if (filter.hasHistoricalData !== undefined) {
      if (asset.dataAvailability !== filter.hasHistoricalData) return false;
    }

    return true;
  });
}

/**
 * Finds an asset by its ticker, symbol, or id (case-insensitive).
 */
export function getCatalogAsset(symbolOrId: string): InvestmentAsset | null {
  if (!symbolOrId) return null;
  const upper = symbolOrId.trim().toUpperCase();
  const found = INSTRUMENT_CATALOG.find(
    (a) =>
      a.id.toUpperCase() === upper ||
      a.ticker.toUpperCase() === upper ||
      (a.symbol && a.symbol.toUpperCase() === upper)
  );
  return found || null;
}
