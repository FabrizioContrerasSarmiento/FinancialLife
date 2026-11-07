/**
 * FINLIFE Personal Budget Domain — Categories Metadata
 *
 * Provides localized labels, classification, and helper definitions
 * for income, expense, and savings categories.
 */

import { ExpenseType } from "./types";

export const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  // Income
  SALARY: "Sueldo / Salario Principal",
  FREELANCE: "Honorarios / Freelance",
  BUSINESS: "Negocio Propio / Facturación",
  INVESTMENTS: "Rendimientos e Inversiones",
  RENTAL: "Alquileres Cobrados",
  PENSION: "Jubilación / Pensión",
  OTHER_INCOME: "Otros Ingresos",

  // Fixed Expenses
  HOUSING: "Vivienda (Alquiler / Hipoteca)",
  SERVICES: "Servicios (Luz, Gas, Agua, Expensas)",
  DEBT: "Deudas y Cuotas de Préstamos",
  INSURANCE: "Seguros (Salud, Auto, Hogar)",
  EDUCATION: "Educación y Capacitación",
  SUBSCRIPTIONS: "Suscripciones y Membresías",
  TAXES: "Impuestos y Tasas Fijas",
  OTHER_FIXED: "Otros Gastos Fijos",

  // Variable Expenses
  FOOD: "Alimentación y Supermercado",
  TRANSPORT: "Transporte y Combustible",
  HEALTH: "Salud y Farmacia",
  ENTERTAINMENT: "Salidas, Gastronomía y Ocio",
  SHOPPING: "Compras personales y Ropa",
  PERSONAL_CARE: "Cuidado Personal y Bienestar",
  TRAVEL: "Viajes y Escapadas",
  HOME_MAINTENANCE: "Mantenimiento del Hogar",
  OTHER_VARIABLE: "Otros Gastos Variables",

  // Savings
  EMERGENCY_FUND: "Fondo de Emergencia",
  OPPORTUNITY: "Fondo de Oportunidad",
  RETIREMENT: "Ahorro para Retiro",
  GENERAL: "Ahorro General",
  OTHER_SAVINGS: "Otro Ahorro",

  // Goals
  GOALS: "Metas Financieras",
};

export const FIXED_EXPENSE_CATEGORIES = [
  "HOUSING",
  "SERVICES",
  "DEBT",
  "INSURANCE",
  "EDUCATION",
  "SUBSCRIPTIONS",
  "TAXES",
  "OTHER_FIXED",
] as const;

export const VARIABLE_EXPENSE_CATEGORIES = [
  "FOOD",
  "TRANSPORT",
  "HEALTH",
  "ENTERTAINMENT",
  "SHOPPING",
  "PERSONAL_CARE",
  "TRAVEL",
  "HOME_MAINTENANCE",
  "OTHER_VARIABLE",
] as const;

export const INCOME_CATEGORIES = [
  "SALARY",
  "FREELANCE",
  "BUSINESS",
  "INVESTMENTS",
  "RENTAL",
  "PENSION",
  "OTHER_INCOME",
] as const;

export const SAVINGS_TYPES = [
  "EMERGENCY_FUND",
  "OPPORTUNITY",
  "RETIREMENT",
  "INVESTMENTS",
  "GENERAL",
  "OTHER",
] as const;

export function getCategoryLabel(categoryKey: string): string {
  return CATEGORY_LABELS[categoryKey] ?? categoryKey;
}

export function isFixedExpenseCategory(categoryKey: string): boolean {
  return (FIXED_EXPENSE_CATEGORIES as readonly string[]).includes(categoryKey);
}

export function getDefaultExpenseType(categoryKey: string): ExpenseType {
  return isFixedExpenseCategory(categoryKey) ? "FIXED" : "VARIABLE";
}
