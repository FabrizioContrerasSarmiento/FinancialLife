/**
 * FINLIFE Personal Budget Domain — Guest Client Storage
 *
 * Original educational templates. Drafts remain in memory; saved plans use Firestore.
 * Fully isolated client-side; zero database or backend API calls.
 */

import { Budget } from "./types";
import { CurrencyCode } from "../finance/types";


/**
 * Returns a realistic, sensible starter budget tailored by currency.
 */
export function getStarterBudget(currency: CurrencyCode = "ARS"): Budget {
  const isARS = currency === "ARS";
  const isUSD = currency === "USD";
  const isHighDenom =
    currency === "CLP" || currency === "COP" || currency === "PYG";

  const inc1 = isARS ? 1200000 : isUSD ? 2600 : isHighDenom ? 2500000 : 4500;
  const inc2 = isARS ? 300000 : isUSD ? 600 : isHighDenom ? 600000 : 1200;

  const fix1 = isARS ? 450000 : isUSD ? 950 : isHighDenom ? 900000 : 1800; // Housing
  const fix2 = isARS ? 120000 : isUSD ? 220 : isHighDenom ? 240000 : 450; // Services
  const fix3 = isARS ? 40000 : isUSD ? 80 : isHighDenom ? 80000 : 150; // Subscriptions
  const fix4 = isARS ? 60000 : isUSD ? 150 : isHighDenom ? 120000 : 250; // Insurance

  const var1 = isARS ? 280000 : isUSD ? 550 : isHighDenom ? 550000 : 1100; // Food
  const var2 = isARS ? 80000 : isUSD ? 160 : isHighDenom ? 160000 : 320; // Transport
  const var3 = isARS ? 90000 : isUSD ? 200 : isHighDenom ? 180000 : 380; // Entertainment
  const var4 = isARS ? 50000 : isUSD ? 110 : isHighDenom ? 100000 : 200; // Health

  const sav1 = isARS ? 120000 : isUSD ? 250 : isHighDenom ? 240000 : 450; // Emergency fund
  const sav2 = isARS ? 50000 : isUSD ? 100 : isHighDenom ? 100000 : 200; // Opportunity

  const goal1 = isARS ? 80000 : isUSD ? 150 : isHighDenom ? 160000 : 300; // Travel
  const goal2 = isARS ? 40000 : isUSD ? 100 : isHighDenom ? 80000 : 150; // Tech

  return {
    id: "starter-budget",
    name: "Presupuesto Personal",
    currency,
    period: "MONTHLY",
    incomes: [
      {
        id: "inc-1",
        name: "Sueldo Principal",
        amount: inc1,
        frequency: "MONTHLY",
        category: "SALARY",
      },
      {
        id: "inc-2",
        name: "Ingresos Secundarios / Freelance",
        amount: inc2,
        frequency: "MONTHLY",
        category: "FREELANCE",
      },
    ],
    expenses: [
      {
        id: "exp-1",
        name: "Alquiler / Vivienda",
        amount: fix1,
        frequency: "MONTHLY",
        type: "FIXED",
        category: "HOUSING",
        isEssential: true,
      },
      {
        id: "exp-2",
        name: "Servicios e Internet",
        amount: fix2,
        frequency: "MONTHLY",
        type: "FIXED",
        category: "SERVICES",
        isEssential: true,
      },
      {
        id: "exp-3",
        name: "Suscripciones y Software",
        amount: fix3,
        frequency: "MONTHLY",
        type: "FIXED",
        category: "SUBSCRIPTIONS",
      },
      {
        id: "exp-4",
        name: "Seguro Médico / Prepaga",
        amount: fix4,
        frequency: "MONTHLY",
        type: "FIXED",
        category: "INSURANCE",
        isEssential: true,
      },
      {
        id: "exp-5",
        name: "Supermercado y Alimentación",
        amount: var1,
        frequency: "MONTHLY",
        type: "VARIABLE",
        category: "FOOD",
        isEssential: true,
      },
      {
        id: "exp-6",
        name: "Combustible y Transporte",
        amount: var2,
        frequency: "MONTHLY",
        type: "VARIABLE",
        category: "TRANSPORT",
      },
      {
        id: "exp-7",
        name: "Salidas y Gastronomía",
        amount: var3,
        frequency: "MONTHLY",
        type: "VARIABLE",
        category: "ENTERTAINMENT",
      },
      {
        id: "exp-8",
        name: "Farmacia y Cuidado Personal",
        amount: var4,
        frequency: "MONTHLY",
        type: "VARIABLE",
        category: "HEALTH",
      },
    ],
    savings: [
      {
        id: "sav-1",
        name: "Fondo de Emergencia",
        amount: sav1,
        frequency: "MONTHLY",
        type: "EMERGENCY_FUND",
        currentBalance: sav1 * 3,
      },
      {
        id: "sav-2",
        name: "Inversión y Retiro",
        amount: sav2,
        frequency: "MONTHLY",
        type: "RETIREMENT",
      },
    ],
    goals: [
      {
        id: "goal-1",
        name: "Ahorro para Vacaciones",
        amount: goal1,
        frequency: "MONTHLY",
        category: "TRAVEL",
      },
      {
        id: "goal-2",
        name: "Equipamiento Tecnológico",
        amount: goal2,
        frequency: "MONTHLY",
        category: "TECHNOLOGY",
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Creates a clean, empty budget for user customization.
 */
export function createEmptyBudget(currency: CurrencyCode = "ARS"): Budget {
  return {
    id: `budget-${Date.now()}`,
    name: "Mi Presupuesto",
    currency,
    period: "MONTHLY",
    incomes: [],
    expenses: [],
    savings: [],
    goals: [],
    updatedAt: new Date().toISOString(),
  };
}

// Drafts live in React state. Persistence is explicit through Firestore.
export function loadBudget(currency: CurrencyCode = "ARS"): Budget { return createEmptyBudget(currency); }
export function saveBudget(_budget: Budget): void { void _budget; }
export function resetBudget(currency: CurrencyCode = "ARS"): Budget { return getStarterBudget(currency); }
export function clearBudget(currency: CurrencyCode = "ARS"): Budget { return createEmptyBudget(currency); }
