"use client";

import React from "react";
import { EducationalInsight } from "@/lib/backtesting/types";
import { BookOpen, Lightbulb, Compass } from "lucide-react";

export interface BacktestingEducationalInsightsProps {
  insights: EducationalInsight[];
}

export function BacktestingEducationalInsights({
  insights,
}: BacktestingEducationalInsightsProps) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="bg-white border border-line-subtle rounded-xs p-6 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-line-subtle">
        <div className="w-6 h-6 rounded-xs bg-electric-blue/10 flex items-center justify-center text-electric-blue">
          <BookOpen className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-bold text-dark">
            ¿Qué aprendemos de este escenario?
          </h3>
          <p className="text-xs text-text-muted">
            Conclusiones pedagógicas calculadas directamente a partir de las
            cifras históricas observadas.
          </p>
        </div>
      </div>

      {/* Grid of dynamic insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className="p-4 bg-surface-subtle/50 border border-line-subtle rounded-xs space-y-2 hover:border-line-strong transition-colors"
          >
            <div className="flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-hot-orange shrink-0 mt-0.5" />
              <h4 className="font-heading text-sm font-bold text-dark leading-snug">
                {insight.title}
              </h4>
            </div>

            <div className="pl-6 space-y-1">
              <p className="text-xs font-semibold text-electric-blue font-mono">
                {insight.keyTakeaway}
              </p>
              <p className="text-xs text-text-muted leading-relaxed font-sans">
                {insight.detailedExplanation}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-line-subtle/60 flex items-center gap-2 text-xs text-text-muted">
        <Compass className="w-3.5 h-3.5 text-electric-blue shrink-0" />
        <span>
          <strong>Recordatorio FinLife:</strong> La historia financiera ofrece
          lecciones valiosas sobre el comportamiento del riesgo y el tiempo,
          pero ningún ciclo futuro se repite de manera idéntica.
        </span>
      </div>
    </div>
  );
}
