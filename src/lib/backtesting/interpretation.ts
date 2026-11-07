/**
 * FINLIFE FASE 11 — Backtesting Educational Interpretation Engine
 *
 * Dynamically synthesizes qualitative, neutral, data-grounded educational takeaways
 * based on the actual historical simulation results.
 * Strictly avoids promotional hype, predictions, or declaring "winners".
 */

import { BacktestingResult, EducationalInsight } from "./types";

export function generateEducationalInsights(
  result: BacktestingResult,
): EducationalInsight[] {
  const insights: EducationalInsight[] = [];
  const { metrics, strategy, secondaryMetrics } = result;

  // 1. Drawdown and Volatility Observation
  if (metrics.maxDrawdownPercent < -12) {
    const absDd = Math.abs(metrics.maxDrawdownPercent).toFixed(1);
    const peakStr = metrics.maxDrawdownPeakDate || "el máximo previo";
    const troughStr = metrics.maxDrawdownTroughDate || "el piso de mercado";

    if (strategy === "PERIODIC_CONTRIBUTION") {
      insights.push({
        title: "¿Qué pasó durante la caída histórica?",
        keyTakeaway: `Hubo una caída del ${absDd}%, pero los aportes continuos amortiguaron el impacto.`,
        detailedExplanation: `Entre ${peakStr} y ${troughStr}, el valor del activo descendió un ${absDd}%. Al mantener una estrategia de aportes periódicos fijos, continuaste comprando cuotapartes o acciones a precios reducidos, acumulando más unidades con el mismo dinero y mejorando tu precio promedio de compra.`,
        observationType: "DCA_ADVANTAGE",
      });
    } else if (strategy === "INITIAL_CAPITAL") {
      insights.push({
        title: "Impacto de la caída en una inversión de suma única",
        keyTakeaway: `La posición absorbió la caída completa del ${absDd}%.`,
        detailedExplanation: `Al ingresar todo el capital al inicio, el saldo experimentó una caída máxima del ${absDd}%. ${
          metrics.isRecovered
            ? `Posteriormente, el mercado logró recuperar el valor tras ${metrics.recoveryPeriodMonths ?? "varios"} meses.`
            : "Hacia el final del período analizado, la posición todavía no había superado su pico anterior."
        }`,
        observationType: "DOWNTURN_LESSON",
      });
    } else if (strategy === "DIVERSIFIED_PORTFOLIO") {
      insights.push({
        title: "Comportamiento de la cartera ante turbulencias",
        keyTakeaway: `La caída máxima combinada fue de ${absDd}%.`,
        detailedExplanation: `Al combinar diferentes clases de activos, las caídas de los componentes más volátiles se vieron parcialmente compensadas por los activos más estables o defensivos, moderando la volatilidad general frente a un activo individual concentrado.`,
        observationType: "DIVERSIFICATION_EFFECT",
      });
    }
  }

  // 2. Recovery Analysis
  if (
    metrics.isRecovered &&
    metrics.recoveryPeriodMonths &&
    metrics.recoveryPeriodMonths > 0
  ) {
    insights.push({
      title: "El valor del tiempo y la paciencia",
      keyTakeaway: `La recuperación tomó aproximadamente ${metrics.recoveryPeriodMonths} meses.`,
      detailedExplanation: `Luego de tocar el mínimo de la serie, el portafolio tardó ${metrics.recoveryPeriodMonths} meses en recuperar el valor máximo anterior. Esto demuestra por qué el horizonte temporal es crucial: vender en pánico durante una baja habría consolidado una pérdida permanente.`,
      observationType: "RECOVERY_OBSERVATION",
    });
  } else if (!metrics.isRecovered && metrics.maxDrawdownPercent < -15) {
    insights.push({
      title: "Períodos sin recuperación completa",
      keyTakeaway: "No todos los plazos permiten recuperar caídas severas.",
      detailedExplanation: `Al término de los ${metrics.totalPeriods} meses simulados, la inversión no alcanzó a recuperar su pico previo. Esto resalta que las inversiones con riesgo requieren plazos lo suficientemente holgados para tolerar ciclos bajistas sin forzar un rescate anticipado.`,
      observationType: "DOWNTURN_LESSON",
    });
  }

  // 3. Strategy Comparison Insights (when comparing Periodic vs Lump Sum)
  if (strategy === "COMPARE_STRATEGIES" && secondaryMetrics) {
    const periodicVal = metrics.finalValue;
    const lumpSumVal = secondaryMetrics.finalValue;
    const diff = Math.abs(periodicVal - lumpSumVal);

    if (lumpSumVal > periodicVal) {
      insights.push({
        title: "Comparación de estrategias en este período",
        keyTakeaway:
          "Invertir todo al inicio logró un valor final superior en este escenario.",
        detailedExplanation: `En este período de tendencia predominantemente alcista, la estrategia de Capital Inicial aprovechó el crecimiento del mercado desde el primer día con todo el dinero trabajando. La estrategia de aportes periódicos fue comprando a precios progresivamente más altos, acumulando menos unidades totales, aunque con menor estrés psicológico ante caídas.`,
        observationType: "LUMP_SUM_ADVANTAGE",
      });
    } else if (periodicVal > lumpSumVal) {
      insights.push({
        title: "Comparación de estrategias en este período",
        keyTakeaway:
          "El aporte periódico logró un valor final superior en este escenario.",
        detailedExplanation: `Al producirse caídas o movimientos laterales en el camino, la estrategia de aportes periódicos aprovechó los momentos de precios bajos para comprar más cuotapartes con cada aporte, logrando un mejor precio promedio de entrada y finalizando con un valor superior por diferencia de $${diff.toLocaleString("es-AR")}.`,
        observationType: "DCA_ADVANTAGE",
      });
    } else {
      insights.push({
        title: "Comparación de estrategias en este período",
        keyTakeaway:
          "Ambas estrategias arrojaron un resultado final muy similar.",
        detailedExplanation: `Las fluctuaciones intermedias del período compensaron los efectos del momento de entrada, terminando ambas alternativas con cifras prácticamente equivalentes.`,
        observationType: "BALANCED_OUTCOME",
      });
    }
  }

  // 4. Return and Capital Growth Takeaway
  if (metrics.netProfit > 0) {
    insights.push({
      title: "Rendimiento del capital aportado",
      keyTakeaway: `Ganancia neta acumulada de $${metrics.netProfit.toLocaleString("es-AR")} (+${metrics.cumulativeReturnPercent}%).`,
      detailedExplanation: `A lo largo de los ${metrics.durationYears} años del período, el capital total aportado de $${metrics.totalContributed.toLocaleString("es-AR")} se transformó en un valor final de $${metrics.finalValue.toLocaleString("es-AR")}, reflejando una tasa de crecimiento anual compuesta (CAGR) del ${metrics.annualizedReturnPercent}%.`,
      observationType: "BALANCED_OUTCOME",
    });
  } else if (metrics.netProfit < 0) {
    insights.push({
      title: "Rendimiento en una ventana histórica desfavorable",
      keyTakeaway: `Pérdida acumulada del ${Math.abs(metrics.cumulativeReturnPercent)}%.`,
      detailedExplanation: `En el intervalo analizado, el valor final quedó por debajo del capital aportado. Esto evidencia que los rendimientos históricos dependen estrictamente del momento de entrada y salida, reforzando la regla básica de que rentabilidades pasadas no garantizan retornos futuros.`,
      observationType: "DOWNTURN_LESSON",
    });
  }

  return insights;
}
