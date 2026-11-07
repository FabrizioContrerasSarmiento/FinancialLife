"use client";

import React from "react";
import { ProjectionResult } from "@/lib/projections/types";
import { formatCurrency } from "@/lib/currency/formatter";
import { ConceptHelp } from "@/components/ui/concept-help";
import { Table } from "lucide-react";

export interface ProjectionTableTabProps {
  result: ProjectionResult;
}

export function ProjectionTableTab({ result }: ProjectionTableTabProps) {
  const { currency, yearlyEvolution } = result;

  return (
    <div className="bg-white border border-line-subtle rounded-xs shadow-xs p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-soft-blue text-electric-blue rounded-xs">
            <Table className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-base text-dark tracking-tight">
                Tabla Detallada de Proyección Año a Año
              </h3>
              <ConceptHelp
                term="Tabla de proyección"
                description="Detalle año a año de tus aportes, los rendimientos generados y el valor ajustado por inflación."
              />
            </div>
            <p className="text-xs text-text-muted">
              Evolución matemática período a período de saldo, aportes,
              crecimiento y poder adquisitivo.
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono text-left divide-y divide-line-subtle">
          <thead>
            <tr className="bg-surface-subtle text-text-muted text-[11px] uppercase font-bold tracking-wider">
              <th className="py-2.5 px-3">Período</th>
              <th className="py-2.5 px-3 text-right">Saldo Inicial</th>
              <th className="py-2.5 px-3 text-right">Aportes del Año</th>
              <th className="py-2.5 px-3 text-right">Crecimiento Anual</th>
              <th className="py-2.5 px-3 text-right">
                <span className="inline-flex items-center justify-end gap-1">
                  <span>Saldo Final (Nominal)</span>
                  <ConceptHelp
                    term="Saldo nominal"
                    description="Monto acumulado en tu cuenta al final del año, sin descontar inflación."
                  />
                </span>
              </th>
              <th className="py-2.5 px-3 text-right text-hot-orange">
                <span className="inline-flex items-center justify-end gap-1">
                  <span>Valor Real (Hoy)</span>
                  <ConceptHelp
                    term="Valor real"
                    description="Poder de compra equivalente a precios de hoy, descontando la inflación acumulada."
                  />
                </span>
              </th>
              <th className="py-2.5 px-3 text-right text-text-muted">
                Aportes Acum.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {yearlyEvolution.map((row) => (
              <tr
                key={row.year}
                className="hover:bg-surface-subtle/50 transition-colors"
              >
                <td className="py-2 px-3 font-bold text-dark">{row.label}</td>
                <td className="py-2 px-3 text-right text-text-secondary">
                  {formatCurrency(row.startingBalance, currency)}
                </td>
                <td className="py-2 px-3 text-right text-dark">
                  {formatCurrency(row.contributions, currency)}
                </td>
                <td className="py-2 px-3 text-right text-purple-700 font-semibold">
                  {formatCurrency(row.growth, currency)}
                </td>
                <td className="py-2 px-3 text-right font-extrabold text-electric-blue">
                  {formatCurrency(row.endingBalance, currency)}
                </td>
                <td className="py-2 px-3 text-right font-bold text-dark">
                  {formatCurrency(row.inflationAdjustedValue, currency)}
                </td>
                <td className="py-2 px-3 text-right text-text-muted">
                  {formatCurrency(row.cumulativeContributions, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
