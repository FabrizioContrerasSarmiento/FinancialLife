/**
 * FINLIFE — Explorá las Inversiones
 *
 * Contenido educativo neutral, riguroso y accesible para las 7 categorías principales de inversión.
 * Diseñado para ayudar a personas que no saben de inversiones a entender cómo funcionan las herramientas,
 * sus ventajas, sus riesgos y para quién tienen o no tienen sentido.
 *
 * Reglas editoriales:
 * - Tono neutral, objetivo y educativo.
 * - CERO lenguaje promocional ("gran oportunidad", "el futuro", etc.).
 * - CERO promesas de ganancias o recomendaciones de compra.
 * - Cada categoría cuenta con UN ejemplo representativo para visualización con TradingView.
 */

export interface KeyConcept {
  term: string;
  definition: string;
}

export interface InvestmentCategoryExample {
  name: string;
  symbol: string;
  exchange: string;
  currency: string;
  tradingViewSymbol: string | null;
  note?: string;
}

export interface InvestmentCategoryData {
  id: string;
  title: string;
  shortDescription: string;
  tag: string;
  whatIs: string;
  example: InvestmentCategoryExample;
  essentialDifference?: string;
  regionalContext?: string;
  finlifeConnection?: string;
  whatYouAreSeeing: string;
  pros: string[];
  cons: string[];
  risks: string;
  suitableFor: string;
  notSuitableFor: string;
  keyConcepts: KeyConcept[];
}

export const INVESTMENT_CATEGORIES: InvestmentCategoryData[] = [
  {
    id: "acciones",
    title: "Acciones",
    shortDescription: "Participás de una empresa.",
    tag: "Renta Variable",
    whatIs:
      "Cuando comprás una acción, estás comprando una pequeña participación en el capital de una empresa. Te convertís en accionista (copropietario), lo que te da derecho a participar de su crecimiento y, si la empresa lo decide, a recibir parte de sus ganancias en forma de dividendos.",
    example: {
      name: "Apple Inc.",
      symbol: "AAPL",
      exchange: "NASDAQ",
      currency: "USD",
      tradingViewSymbol: "NASDAQ:AAPL",
      note: "Una de las mayores empresas tecnológicas del mundo, fabricante del iPhone y servicios digitales.",
    },
    whatYouAreSeeing:
      "El gráfico muestra el precio al que compradores y vendedores negocian las acciones de Apple en el mercado bursátil estadounidense (NASDAQ). Cada variación de cotización refleja expectativas sobre sus ingresos, lanzamientos, competencia y el contexto económico general.",
    pros: [
      "Potencial de crecimiento patrimonial a largo plazo si la compañía se expande y genera mayores beneficios.",
      "Participación real como copropietario de una empresa establecida con presencia global.",
      "Posibilidad de recibir dividendos periódicos cuando la empresa distribuye utilidades a sus accionistas.",
    ],
    cons: [
      "Riesgo concentrado: si esa empresa específica tiene dificultades o pierde mercado, tu inversión puede sufrir pérdidas severas.",
      "El precio fluctúa todos los días y puede caer considerablemente durante períodos prolongados.",
      "Los resultados operativos, errores de gestión o cambios en la industria afectan directamente a la inversión.",
    ],
    risks:
      "Riesgo de negocio, riesgo de competencia y volatilidad de mercado. No existe ninguna garantía de rentabilidad ni de recuperar el capital invertido.",
    suitableFor:
      "Personas con un horizonte de mediano o largo plazo (varios años), que comprenden que el valor fluctuará en el camino y buscan hacer crecer su capital asumiendo variaciones diarias de precio.",
    notSuitableFor:
      "Quienes necesitan disponer del dinero en el corto plazo, buscan ingresos fijos predecibles o no toleran ver caer temporalmente el saldo de su cuenta.",
    keyConcepts: [
      {
        term: "Acción",
        definition: "Fracción mínima en la que se divide el capital de una empresa cotizante.",
      },
      {
        term: "Dividendo",
        definition: "Parte de las ganancias de una empresa que se reparte entre sus accionistas.",
      },
      {
        term: "Volatilidad",
        definition: "Qué tanto y con qué frecuencia varía el precio de una inversión en el mercado.",
      },
    ],
  },
  {
    id: "indices",
    title: "Índices",
    shortDescription: "Seguís a un mercado completo.",
    tag: "Referencia de Mercado",
    whatIs:
      "Un índice no es un producto que se compre directamente en una tienda, sino una medida matemática o termómetro que refleja cómo evoluciona un conjunto seleccionado de activos del mercado financiero.",
    example: {
      name: "S&P 500",
      symbol: "S&P 500",
      exchange: "EE.UU. (Wall Street)",
      currency: "USD",
      tradingViewSymbol: "AMEX:SPY",
      note: "Un índice que representa el comportamiento de las 500 empresas públicas más grandes de Estados Unidos. (Para el gráfico interactivo se visualiza a través de SPY, su ETF de referencia directa).",
    },
    whatYouAreSeeing:
      "El índice S&P 500 reúne a 500 de las compañías más representativas de Estados Unidos (como Apple, Microsoft, Amazon, Berkshire Hathaway, JPMorgan). El gráfico muestra el promedio ponderado de su valor conjunto, funcionando como el principal termómetro de la economía estadounidense.",
    pros: [
      "Diversificación amplia: tu resultado no depende del destino de una sola compañía.",
      "Exposición a las principales industrias y líderes de la mayor economía del mundo.",
      "Permite observar el comportamiento general y la tendencia histórica de fondo del mercado.",
    ],
    cons: [
      "Puede sufrir caídas importantes durante recesiones o crisis financieras globales.",
      "La diversificación reduce el riesgo de una empresa individual, pero no elimina el riesgo general del mercado.",
      "No garantiza ganancias ni protege contra caídas generalizadas.",
    ],
    risks:
      "Riesgo sistémico de mercado: si la economía en su conjunto entra en recesión o aumentan las tasas de interés, la gran mayoría de las 500 empresas tiende a caer al mismo tiempo.",
    suitableFor:
      "Personas que buscan exposición amplia y pasiva al crecimiento corporativo con un horizonte de varios años, sin necesidad de elegir acciones individuales.",
    notSuitableFor:
      "Personas que necesitan disponer de su dinero en el corto plazo o no toleran caídas temporales del 20% al 40% en ciclos bajistas.",
    keyConcepts: [
      {
        term: "Índice",
        definition: "Medida matemática que sintetiza el rendimiento de una canasta de activos.",
      },
      {
        term: "Diversificación",
        definition: "Distribuir el dinero entre muchas empresas para no depender de una sola.",
      },
      {
        term: "Riesgo sistémico",
        definition: "Riesgo que afecta a todo el mercado en su conjunto y que no se elimina diversificando.",
      },
    ],
  },
  {
    id: "etfs",
    title: "ETFs",
    shortDescription: "Invertís en un paquete diversificado.",
    tag: "Fondos Cotizados",
    whatIs:
      "Un ETF (Exchange Traded Fund o Fondo Cotizado) es un vehículo de inversión colectiva que reúne muchos activos y se compra y vende en la bolsa en cualquier momento del día, exactamente igual que una acción ordinaria.",
    essentialDifference:
      "El S&P 500 es un índice (un indicador estadístico). SPY es un ETF (un fondo cotizado real) que compra las acciones necesarias para replicar ese índice.",
    example: {
      name: "SPDR S&P 500 ETF Trust",
      symbol: "SPY",
      exchange: "NYSE Arca / AMEX",
      currency: "USD",
      tradingViewSymbol: "AMEX:SPY",
      note: "El ETF más negociado del mundo. Mantiene en cartera las acciones del S&P 500 para replicar su rendimiento centavo a centavo.",
    },
    whatYouAreSeeing:
      "Un fondo cotizado en bolsa que compra las acciones de las 500 empresas del S&P 500 en las mismas proporciones para replicar su rendimiento en tiempo real. Al comprar una cuotaparte de SPY, participás de las 500 empresas en una sola transacción.",
    pros: [
      "Diversificación instantánea: con una sola operación adquirís exposición a cientos o miles de activos.",
      "Facilidad de negociación y liquidez: se compra y vende durante todo el horario bursátil al precio del momento.",
      "Costos de administración típicamente muy bajos en comparación con fondos tradicionales administrados activamente.",
    ],
    cons: [
      "Riesgo de mercado subyacente: si las empresas del fondo caen, el ETF cae exactamente igual.",
      "Tiene un pequeño costo anual de gestión (expense ratio) descontado automáticamente del valor de la cuotaparte.",
      "No protege contra caídas generalizadas ni garantiza rentabilidad positiva.",
    ],
    risks:
      "El riesgo de los activos que contiene: un ETF de acciones tiene riesgo accionario bursátil; un ETF de bonos tiene riesgo de tasa y de crédito.",
    suitableFor:
      "Inversores que buscan construir una cartera sólida, diversificada y de bajo costo a largo plazo sin complicarse analizando balances individuales.",
    notSuitableFor:
      "Quienes buscan superar al mercado con apuestas muy concentradas o quienes requieren capital 100% garantizado en el corto plazo.",
    keyConcepts: [
      {
        term: "ETF",
        definition: "Fondo que cotiza en el mercado secundario como si fuera una acción.",
      },
      {
        term: "Expense ratio",
        definition: "Porcentaje anual de comisión que retiene el administrador por operar el fondo.",
      },
      {
        term: "Replicación",
        definition: "Comprar los mismos activos que componen un índice para imitar su resultado exacto.",
      },
    ],
  },
  {
    id: "bonos",
    title: "Bonos",
    shortDescription: "Le prestás dinero a un gobierno o empresa.",
    tag: "Renta Fija",
    whatIs:
      "Un bono representa una deuda. Al comprarlo, le estás prestando dinero a un emisor (un gobierno o una empresa privada), y el emisor se compromete por contrato a pagarte intereses periódicos (cupones) y devolverte el capital prestado al cumplirse la fecha de vencimiento.",
    example: {
      name: "Bono Soberano Argentina 2030",
      symbol: "AL30",
      exchange: "BYMA / BCBA",
      currency: "USD",
      tradingViewSymbol: "BCBA:AL30",
      note: "Bono soberano emitido por el Estado argentino bajo legislación local.",
    },
    whatYouAreSeeing:
      "La cotización del bono soberano AL30 en el mercado secundario. Aunque el cronograma de pago de intereses y amortización en dólares está fijado en las condiciones de emisión, el precio de mercado fluctúa diariamente según la percepción de solvencia del emisor y el nivel de las tasas de interés.",
    pros: [
      "Flujo de intereses (cupones) y devolución de capital pactados contractualmente de antemano.",
      "Fecha fija de vencimiento que define claramente el horizonte de la inversión.",
      "En caso de quiebra o liquidación, los acreedores de bonos tienen prioridad de cobro frente a los accionistas.",
    ],
    cons: [
      "Riesgo de crédito: posibilidad de que el gobierno o empresa no pague en tiempo y forma o plantee una reestructuración de deuda.",
      "El precio cotizado fluctúa a diario: si necesitás vender antes del vencimiento en el mercado secundario, podés hacerlo con pérdidas si las tasas o el riesgo subieron.",
      "La inflación puede superar la tasa del cupón si el bono no cuenta con una cláusula de ajuste inflacionario.",
    ],
    risks:
      "Riesgo de crédito (posibilidad de default), riesgo de tasa de interés (cuando las tasas del mercado suben, los precios de los bonos viejos bajan) y riesgo país.",
    suitableFor:
      "Personas que buscan previsibilidad de ingresos futuros en una moneda determinada y tienen la capacidad de evaluar la solvencia del emisor hasta el vencimiento.",
    notSuitableFor:
      "Quienes asumen que 'bono' significa rentabilidad libre de riesgo, o quienes necesitan liquidez inmediata y no toleran fluctuaciones de cotización antes del vencimiento.",
    keyConcepts: [
      {
        term: "Cupón",
        definition: "Interés periódico que el emisor abona al tenedor del bono según lo pactado.",
      },
      {
        term: "Vencimiento",
        definition: "Fecha en la que el emisor devuelve el capital principal prestado.",
      },
      {
        term: "Riesgo de crédito",
        definition: "Posibilidad de que el emisor no cumpla con sus pagos prometidos.",
      },
    ],
  },
  {
    id: "fondos",
    title: "Fondos",
    shortDescription: "Dejás que profesionales administren una cartera.",
    tag: "Gestión Profesional",
    whatIs:
      "Un fondo reúne el dinero de muchos inversores particulares e institucionales para invertirlo conjuntamente en una canasta de activos (acciones, bonos, instrumentos de liquidez), bajo la gestión de un equipo profesional que sigue un reglamento y objetivo prefijado.",
    example: {
      name: "Fondo Común de Inversión Diversificado",
      symbol: "FCI / Mutual Fund",
      exchange: "Mercado Administrado",
      currency: "USD / Moneda Local",
      tradingViewSymbol: "AMEX:AGG",
      note: "Ejemplo representativo de cartera administrada de renta fija diversificada global para visualización.",
    },
    whatYouAreSeeing:
      "El comportamiento de una cartera administrada profesionalmente con múltiples instrumentos. Los inversores poseen 'cuotapartes', cuyo valor unitario sube o baja todos los días de acuerdo con el rendimiento total de los activos que componen el fondo.",
    pros: [
      "Gestión profesional delegada: un equipo especializado se encarga de analizar, comprar, vender y rebalancear activos.",
      "Acceso con montos iniciales muy accesibles a carteras diversificadas que individualmente requerirían mucho capital.",
      "Comodidad operativa: no requiere seguir el mercado minuto a minuto ni cursar órdenes individuales.",
    ],
    cons: [
      "Honorarios de administración y custodia que se cobran anualmente, independientemente de si el fondo gana o pierde dinero.",
      "Falta de control individual: el inversor no puede decidir qué activo específico entra, permanece o sale de la cartera.",
      "No existe garantía de rentabilidad ni de preservar el capital invertido.",
    ],
    risks:
      "Riesgo de estrategia y gestión (el administrador puede equivocarse), comisiones que erosionan el rendimiento y riesgo inherente de los activos subyacentes.",
    suitableFor:
      "Personas que no disponen de tiempo, interés o conocimientos para analizar instrumentos a diario y prefieren delegar la administración en especialistas.",
    notSuitableFor:
      "Inversores que buscan minimizar costos al máximo gestionando sus propias compras, o quienes exigen control total sobre cada activo de su portafolio.",
    keyConcepts: [
      {
        term: "Cuotaparte",
        definition: "Unidad en la que se divide el patrimonio total de un fondo común de inversión.",
      },
      {
        term: "Comisión de gestión",
        definition: "Honorario anual que retiene la sociedad gerente por administrar los activos.",
      },
      {
        term: "Plazo de rescate",
        definition: "Tiempo que demora el fondo en liquidar y acreditar tu dinero tras solicitar el retiro.",
      },
    ],
  },
  {
    id: "commodities",
    title: "Commodities",
    shortDescription: "Materias primas y metales.",
    tag: "Materias Primas",
    whatIs:
      "Los commodities son bienes básicos o materias primas homogéneas utilizadas en el comercio internacional e industrias globales, tales como metales (oro, plata, cobre), energía (petróleo, gas natural) o productos agrícolas (soja, maíz, trigo).",
    example: {
      name: "Oro Físico (Representado por GLD)",
      symbol: "Oro / GLD",
      exchange: "Mercado Spot / NYSE",
      currency: "USD",
      tradingViewSymbol: "AMEX:GLD",
      note: "Aclaración importante: GLD es un ETF respaldado por reservas de oro custodiado; cotiza en bolsa y no equivale exactamente a poseer lingotes de oro físico en custodia personal directa.",
    },
    whatYouAreSeeing:
      "La evolución del precio del oro en los mercados internacionales. El oro ha sido históricamente considerado una reserva de valor tradicional ante desvalorizaciones de monedas fiduciarias, tensiones geopolíticas y períodos de inflación prolongada.",
    pros: [
      "Diversificación frente a los ciclos tradicionales de acciones y bonos corporativos.",
      "Protección histórica de largo plazo ante la pérdida de poder adquisitivo de las monedas de papel.",
      "Activo físico tangible reconocido universalmente sin riesgo de insolvencia corporativa.",
    ],
    cons: [
      "No genera beneficios empresariales, intereses ni dividendos: su único retorno depende de que alguien pague más por él en el futuro.",
      "Su precio puede permanecer estancado durante décadas en términos reales descontando inflación.",
      "Suele experimentar caídas pronunciadas cuando las tasas de interés reales suben en el mundo, ya que los inversores prefieren activos que pagan renta.",
    ],
    risks:
      "Costo de oportunidad (dinero inmovilizado sin producir flujo de ingresos) y volatilidad en los precios de las materias primas dependientes de ciclos de oferta y demanda global.",
    suitableFor:
      "Inversores que buscan un refugio defensivo y diversificación para una porción pequeña y estratégica de su patrimonio (ej. 5% a 10%) frente a incertidumbre monetaria.",
    notSuitableFor:
      "Quienes buscan que su dinero genere rentas periódicas crecientes o quienes buscan hacer crecer su capital a través de la productividad de las empresas.",
    keyConcepts: [
      {
        term: "Commodity",
        definition: "Materia prima estandarizada y comercializada globalmente.",
      },
      {
        term: "Reserva de valor",
        definition: "Activo capaz de mantener su poder de compra a lo largo del tiempo.",
      },
      {
        term: "Costo de oportunidad",
        definition: "Rendimiento que se deja de percibir en otras alternativas por tener el capital en un activo sin renta.",
      },
    ],
  },
  {
    id: "criptomonedas",
    title: "Criptomonedas",
    shortDescription: "Activos digitales descentralizados.",
    tag: "Activos Digitales",
    whatIs:
      "Las criptomonedas son activos digitales que utilizan criptografía y tecnología de registro descentralizado (blockchain) para funcionar como medio de intercambio digital o reserva de valor sin depender de bancos centrales ni emisores gubernamentales.",
    example: {
      name: "Bitcoin",
      symbol: "BTC",
      exchange: "Mercado Cripto Global",
      currency: "USD",
      tradingViewSymbol: "BINANCE:BTCUSDT",
      note: "La primera y principal criptomoneda por adopción y capitalización de mercado, creada en 2009.",
    },
    whatYouAreSeeing:
      "La cotización de Bitcoin en el mercado digital internacional, determinada de forma continua por la oferta y la demanda global en plataformas de intercambio las 24 horas del día, los 365 días del año.",
    pros: [
      "Red digital descentralizada y global accesible sin intermediarios financieros tradicionales.",
      "Emisión máxima fija y programada: por protocolo informático, nunca existirán más de 21 millones de unidades.",
      "Disponibilidad operativa continua sin horarios bancarios ni fronteras geográficas.",
    ],
    cons: [
      "Extrema volatilidad: su precio experimenta fluctuaciones severas y puede corregir más de un 50% o 75% en cuestión de meses.",
      "Riesgo total de custodia: la pérdida de claves de acceso o el colapso de plataformas no reguladas implica la pérdida total e irrecuperable de los fondos sin respaldo estatal.",
      "Falta de respaldo de flujos económicos productivos o garantías estatales de restitución.",
    ],
    risks:
      "Volatilidad extrema, riesgo tecnológico, de ciberseguridad, regulatorio y de pérdida irrecuperable de claves. Se clasifica como un activo especulativo de muy alto riesgo.",
    suitableFor:
      "Personas que comprenden la tecnología descentralizada, tienen una tolerancia al riesgo muy alta y únicamente comprometen sumas que pueden permitirse perder en su totalidad sin afectar su estabilidad personal.",
    notSuitableFor:
      "Perfiles conservadores, personas que necesitan el dinero en los próximos años o quienes se angustian ante caídas de dos dígitos en pocos días.",
    keyConcepts: [
      {
        term: "Blockchain",
        definition: "Base de datos digital descentralizada que registra transacciones mediante criptografía.",
      },
      {
        term: "Custodia propia",
        definition: "Control exclusivo de las claves privadas que dan acceso a los fondos sin intermediarios.",
      },
      {
        term: "Volatilidad extrema",
        definition: "Variaciones muy pronunciadas de precio en períodos cortos de tiempo.",
      },
    ],
  },
  {
    id: "cedears",
    title: "CEDEARs",
    shortDescription: "Accedés a empresas globales desde el mercado local.",
    tag: "Certificados de Depósito",
    whatIs:
      "Los CEDEARs (Certificados de Depósito Argentinos) permiten acceder desde Argentina a determinados activos del exterior mediante instrumentos negociados localmente en pesos o dólares.",
    example: {
      name: "CEDEAR Apple Inc.",
      symbol: "AAPL (CEDEAR)",
      exchange: "BYMA (Bolsa de Buenos Aires)",
      currency: "ARS / USD",
      tradingViewSymbol: "BCBA:AAPL",
      note: "Certificado emitido en Argentina por un banco custodio que representa acciones de Apple cotizadas en Wall Street. Se negocia en pesos en el mercado local a través de un ratio de conversión fijo.",
    },
    regionalContext:
      "Instrumento característico del mercado argentino. Permite a los inversores locales dolarizar su exposición y acceder a empresas líderes del mundo sin necesidad de abrir cuentas bancarias o comitentes en el exterior.",
    finlifeConnection:
      "En FinLife, los CEDEARs suelen vincularse a objetivos de mediano y largo plazo en el Planificador de Objetivos, protegiendo el poder de compra internacional frente a la desvalorización de la moneda local.",
    essentialDifference:
      "Un CEDEAR no elimina el riesgo del activo subyacente. Si Apple cae en Wall Street, el CEDEAR cae. Además, su cotización en pesos se ve influenciada de forma directa por el tipo de cambio implícito (Contado con Liquidación).",
    whatYouAreSeeing:
      "La cotización del CEDEAR de Apple en la bolsa argentina (BYMA). El precio en pesos refleja dos fuerzas simultáneas: el valor de la acción en dólares en Wall Street y la evolución del tipo de cambio financiero implícito (CCL).",
    pros: [
      "Acceso a las mayores empresas e índices del mundo directamente desde una cuenta local y en moneda local.",
      "Cobertura cambiaria implícita: al estar atado al dólar financiero (CCL), protege contra la depreciación del peso.",
      "Derecho a cobro proporcional de dividendos que distribuyan las compañías en el exterior.",
    ],
    cons: [
      "No elimina el riesgo del activo subyacente: si la empresa sufre caídas en Wall Street, el CEDEAR cae.",
      "Doble factor de volatilidad: su precio en pesos fluctúa tanto por el desempeño de la compañía como por el tipo de cambio.",
      "Liquidez dispar: mientras las empresas más populares operan millones por día, los CEDEARs menos conocidos pueden tener escaso volumen.",
    ],
    risks:
      "Riesgo del negocio subyacente de la empresa, volatilidad del tipo de cambio libre y eventuales modificaciones en regulaciones cambiarias locales.",
    suitableFor:
      "Inversores en Argentina que buscan diversificación internacional a mediano y largo plazo sin transferir fondos al exterior y aceptan fluctuaciones de precios.",
    notSuitableFor:
      "Quienes necesitan su dinero en el corto plazo, buscan rentas fijas garantizadas o no comprenden la volatilidad combinada de la empresa y del dólar financiero.",
    keyConcepts: [
      {
        term: "CEDEAR",
        definition: "Certificado negociado localmente que representa acciones de empresas extranjeras.",
      },
      {
        term: "Activo subyacente",
        definition: "El activo real del exterior (ej. la acción de Apple) en el que se basa el certificado.",
      },
      {
        term: "Ratio de conversión",
        definition: "Cantidad fija de CEDEARs que equivalen a una acción original completa en el mercado de origen.",
      },
      {
        term: "Contado con Liquidación (CCL)",
        definition: "Tipo de cambio implícito que surge de la cotización libre entre pesos y dólares para activos internacionales.",
      },
    ],
  },
  {
    id: "plazo-fijo",
    title: "Plazo Fijo / Depósitos",
    shortDescription: "Inmovilizás dinero a cambio de una tasa pactada.",
    tag: "Depósitos Bancarios",
    whatIs:
      "Un plazo fijo consiste en colocar dinero durante un período determinado bajo las condiciones establecidas por una entidad financiera.",
    example: {
      name: "Plazo Fijo Tradicional Bancario",
      symbol: "Plazo Fijo",
      exchange: "Sistema Bancario",
      currency: "Moneda Local (ARS / USD / etc.)",
      tradingViewSymbol: null,
      note: "Contrato bancario bilateral a término. No cotiza en bolsa ni tiene cotización diaria de mercado: el capital y los intereses pactados se liquidan al vencimiento fijado.",
    },
    regionalContext:
      "En América Latina y particularmente en economías con alta inflación como Argentina, la tasa nominal ofrecida puede parecer atractiva, pero con frecuencia resulta inferior a la inflación efectiva del período, provocando rendimientos reales negativos.",
    finlifeConnection:
      "En FinLife, un depósito a plazo solo tiene sentido para objetivos con fecha cierta de corto plazo (30 a 90 días) cuando se prioriza conocer el monto nominal exacto por sobre el rendimiento real.",
    whatYouAreSeeing:
      "A diferencia de los activos bursátiles, un depósito a plazo fijo no cuenta con una cotización continua en tiempo real. Se trata de un acuerdo contractual con una entidad financiera donde el dinero queda inmovilizado por un plazo pactado (ej. 30 días) a cambio de una tasa nominal acordada.",
    pros: [
      "Certeza nominal: desde el momento inicial se conoce con precisión matemática cuánto dinero se cobrará al vencimiento.",
      "Operativa simple y accesible desde cualquier banco sin necesidad de cuenta comitente ni conocimientos de mercado.",
      "Suele contar con esquemas de garantía estatal de depósitos bancarios hasta los límites legales vigentes.",
    ],
    cons: [
      "Riesgo de inflación: si los precios suben más rápido que la tasa de interés, el dinero pierde poder adquisitivo real.",
      "Cero liquidez durante la vigencia: el dinero queda bloqueado contractualmente y no puede retirarse antes de la fecha convenida.",
      "Costo de oportunidad frente a variaciones cambiarias o aumentos posteriores en las tasas de mercado.",
    ],
    risks:
      "Riesgo inflacionario (pérdida de poder de compra), riesgo de inmovilización temporal (iliquidez absoluta durante el plazo) y riesgo de solvencia de la entidad financiera.",
    suitableFor:
      "Personas con compromisos de pago en moneda local en una fecha exacta de muy corto plazo que buscan previsibilidad nominal y no pueden tolerar variaciones de saldo.",
    notSuitableFor:
      "Quienes buscan construir patrimonio a largo plazo, protegerse de la inflación sostenida o necesitan tener su dinero disponible para imprevistos.",
    keyConcepts: [
      {
        term: "Plazo de inmovilización",
        definition: "Período durante el cual los fondos no pueden ser retirados ni utilizados.",
      },
      {
        term: "Tasa Nominal Anual (TNA)",
        definition: "Porcentaje de interés pactado de referencia sin considerar la reinversión de intereses.",
      },
      {
        term: "Rendimiento real",
        definition: "Ganancia efectiva resultante tras restar el porcentaje de inflación acumulado en el mismo período.",
      },
      {
        term: "Garantía de depósitos",
        definition: "Cobertura legal de los bancos centrales que respalda los fondos de los depositantes hasta cierto tope.",
      },
    ],
  },
  {
    id: "money-market",
    title: "Liquidez / Money Market",
    shortDescription: "Rendimiento de corto plazo con disponibilidad casi inmediata.",
    tag: "Gestión de Liquidez",
    whatIs:
      "Son instrumentos pensados para mantener el dinero relativamente disponible mientras genera un rendimiento bajo determinadas condiciones.",
    example: {
      name: "Fondo de Liquidez Inmediata (Money Market)",
      symbol: "Fondo Money Market",
      exchange: "Billeteras Digitales / Fondos Comunes",
      currency: "Moneda Local / USD",
      tradingViewSymbol: "AMEX:BIL",
      note: "Fondo común que invierte en cuentas remuneradas y depósitos de muy corto plazo. Permite rescate inmediato (T+0). Se ilustra con BIL (letras de tesorería ultra cortas de 1 a 3 meses) como referencia global de rendimiento y estabilidad monetaria.",
    },
    regionalContext:
      "Muy extendido en América Latina a través de billeteras virtuales (Mercado Pago, Ualá, etc.) y fondos bancarios T+0. Permite a las personas poner a rendir el dinero transaccional del día a día para mitigar el impacto de la inflación cotidiana.",
    finlifeConnection:
      "En FinLife, los fondos de liquidez inmediata son la herramienta recomendada para mantener el Fondo de Emergencia calculado en tu Presupuesto, garantizando que el dinero esté disponible en minutos ante imprevistos.",
    whatYouAreSeeing:
      "Un instrumento de liquidez inmediata enfocado en preservar el capital nominal devengando intereses de forma diaria. En el gráfico de referencia (BIL), se observa una trayectoria casi horizontal y escalonada que refleja el cobro constante de intereses de letras de muy corto plazo sin la volatilidad de activos de riesgo.",
    pros: [
      "Disponibilidad inmediata (rescate en el acto o T+0) los 7 días de la semana en la mayoría de billeteras y plataformas.",
      "Devengamiento diario de rendimientos sobre el saldo sin necesidad de congelar el dinero por 30 días.",
      "Excelente para mitigar la pérdida de valor del dinero que se usará para pagar gastos durante el mes en curso.",
    ],
    cons: [
      "No es completamente seguro: depende de la solvencia de las entidades donde coloca el fondo y del riesgo regulatorio.",
      "Rendimiento habitualmente inferior a la inflación en economías de alta volatilidad.",
      "Tasa variable que desciende automáticamente cuando los bancos centrales bajan sus tasas de referencia.",
    ],
    risks:
      "Riesgo de rendimiento real negativo frente a aceleraciones de precios, riesgo de crédito de las entidades depositarias y eventuales demoras operativas en fines de semana o feriados.",
    suitableFor:
      "Personas que buscan rentabilizar el dinero necesario para gastos corrientes del mes o resguardar su fondo de emergencia con liquidez total.",
    notSuitableFor:
      "Ahorros destinados al mediano o largo plazo, ya que el rendimiento suele quedar rezagado frente a la inflación y el crecimiento de la economía.",
    keyConcepts: [
      {
        term: "Rescate inmediato (T+0)",
        definition: "Disponibilidad del dinero en la cuenta en el mismo momento en que se solicita el retiro.",
      },
      {
        term: "Devengamiento diario",
        definition: "Los intereses se calculan y se suman cada día sobre el saldo depositado.",
      },
      {
        term: "Ahorrar vs. Invertir",
        definition: "Ahorrar es reservar dinero disponible para el corto plazo; invertir es asumir riesgos para buscar crecimiento a largo plazo.",
      },
    ],
  },
];

export function getInvestmentCategory(id: string): InvestmentCategoryData | undefined {
  return INVESTMENT_CATEGORIES.find((c) => c.id.toLowerCase() === id.toLowerCase());
}
