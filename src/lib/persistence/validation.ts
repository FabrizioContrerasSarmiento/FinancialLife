import { CurrencyRegistry } from "@/lib/currency/registry";
import type { GoalRequest, BudgetRequest, ProjectionRequest } from "./types";
export const FREQUENCIES = ["DAILY", "WEEKLY", "BIWEEKLY", "MONTHLY", "QUARTERLY", "SEMI_ANNUALLY", "YEARLY"];
export function bounded(value: unknown, min = 0, max = 1e9): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw new Error(`Ingresá un número entre ${min} y ${max}.`);
}
export function text(value: unknown, max = 100, min = 1): asserts value is string {
  if (typeof value !== "string" || value.trim().length < min || value.length > max) throw new Error(`El texto debe tener entre ${min} y ${max} caracteres.`);
}
export function currency(value: string) { if (!CurrencyRegistry.isSupportedCurrency(value)) throw new Error("Moneda no admitida."); }
export function frequency(value: string) { if (!FREQUENCIES.includes(value)) throw new Error("Frecuencia inválida."); }
export function date(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "1900-01-01" || value > "2099-12-31" || !Number.isFinite(new Date(value).getTime()) || new Date(value).toISOString().slice(0,10) !== value) throw new Error("Fecha inválida.");
}
export function validateGoal(v: GoalRequest) {
  text(v.name); currency(v.currency); bounded(v.targetAmount, 0.01); bounded(v.periodicContribution); bounded(v.deadlineYears, 1/12, 100);
  bounded(v.assumedInflation, 0, 1000); bounded(v.assumedReturnRate, 0, 100); bounded(v.currentAmount ?? 0);
  if (v.isInvesting !== undefined && typeof v.isInvesting !== "boolean") throw new Error("La opción de inversión es inválida.");
  if (v.isInvesting === false && v.assumedReturnRate !== 0) throw new Error("Un plan sin inversión debe usar rendimiento 0%.");
  bounded(v.targetMonths ?? Math.round(v.deadlineYears*12), 1, 1200);
  if (!Number.isInteger(v.targetMonths ?? Math.round(v.deadlineYears*12))) throw new Error("El plazo debe expresarse en meses enteros.");
  if (!["TRAVEL","CAR","HOME","EMERGENCY_FUND","EDUCATION","RETIREMENT","GENERAL","BUSINESS","WEDDING","TECHNOLOGY","DEBT_PAYOFF","OTHER"].includes(v.selectedType ?? "GENERAL")) throw new Error("Tipo de meta inválido.");
  if (!["ACTIVO","COMPLETADO","PAUSADO","ARCHIVADO"].includes(v.status ?? "ACTIVO")) throw new Error("Estado inválido.");
}
export function validateBudget(v: BudgetRequest) {
  text(v.name); currency(v.currency); bounded(v.totalIncome,0,1e12); bounded(v.totalExpenses,0,1e12);
  if (!/^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(v.month)) throw new Error("Período inválido.");
  const b = v.budget;
  if (b.currency !== v.currency || b.period !== "MONTHLY") throw new Error("Moneda o unidad incompatible.");
  if (new Set(b.goals.map(g=>g.goalId).filter(Boolean)).size>10) throw new Error("Máximo 10 objetivos vinculados por presupuesto.");
  const entries = [...b.incomes,...b.expenses,...b.savings,...b.goals];
  if (entries.length > 200 || new Set(entries.map(e => e.id)).size !== entries.length) throw new Error("Máximo 200 partidas, sin identificadores repetidos.");
  for (const row of entries) { text(row.id,100); if (row.id.includes('/')) throw new Error("ID inválido."); text(row.name); bounded(row.amount); frequency(row.frequency); }
}
export function validateProjection(v: ProjectionRequest) {
  text(v.name); currency(v.currency); const i=v.input;
  if (v.currency !== i.currency) throw new Error("Moneda incompatible.");
  bounded(i.initialCapital); bounded(i.periodicContribution); bounded(i.durationYears,1,100); bounded(i.expectedAnnualRate,-99,100); bounded(i.annualInflationRate,0,1000); frequency(i.contributionFrequency);
  if (i.isInvesting !== undefined && typeof i.isInvesting !== "boolean") throw new Error("La opción de inversión es inválida.");
  if (i.isInvesting === false && i.expectedAnnualRate !== 0) throw new Error("Una proyección sin inversión debe usar rendimiento 0%.");
  bounded(i.annualContributionGrowthRate ?? 0,0,100); bounded(i.targetGoalAmount ?? 0);
  if (!["CONSTANT","GROWING"].includes(i.contributionGrowthStrategy ?? "CONSTANT")) throw new Error("Estrategia inválida.");
  if ((i.pauses?.length ?? 0)>10 || (i.withdrawals?.length ?? 0)>10) throw new Error("Máximo 10 pausas y 10 retiros.");
  if(i.retirement){ bounded(i.retirement.currentAge,18,95); bounded(i.retirement.targetAge,i.retirement.currentAge+1,100); bounded(i.retirement.safeWithdrawalRate,0.1,20); }
  i.pauses?.forEach(p => { bounded(p.startYear,1,100); bounded(p.endYear,p.startYear,100); });
  i.withdrawals?.forEach(w => { bounded(w.startYear,1,100); bounded(w.annualAmount); });
}
