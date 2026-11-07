/**
 * FINLIFE Goal Domain — Templates
 * Pre-configured goal metadata presets to streamline the guest planning experience.
 * Contains only descriptive metadata and initial suggested defaults, no financial math.
 */

import { GoalTemplate } from "./types";

export const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    type: "TRAVEL",
    title: "Viaje / Aventura",
    defaultName: "Viaje Soñado",
    description:
      "Vuelos, alojamiento, excursiones y viáticos para tu próxima aventura.",
    defaultMonths: 18,
    defaultInflationRate: 4.0,
    defaultExpectedRate: 6.0,
    iconName: "Plane",
  },
  {
    type: "CAR",
    title: "Compra de Auto",
    defaultName: "Próximo Vehículo",
    description: "Adquisición de vehículo, anticipo o cambio de unidad.",
    defaultMonths: 24,
    defaultInflationRate: 5.0,
    defaultExpectedRate: 7.0,
    iconName: "Car",
  },
  {
    type: "HOME",
    title: "Vivienda / Casa Propia",
    defaultName: "Ahorro para la Casa",
    description: "Adelanto o enganche para comprar tu departamento o terreno.",
    defaultMonths: 60,
    defaultInflationRate: 4.5,
    defaultExpectedRate: 8.0,
    iconName: "Home",
  },
  {
    type: "EMERGENCY_FUND",
    title: "Fondo de Emergencia",
    defaultName: "Colchón de Seguridad",
    description:
      "Respaldo de liquidez para cubrir de 3 a 6 meses de gastos ante imprevistos.",
    defaultMonths: 12,
    defaultInflationRate: 0.0,
    defaultExpectedRate: 5.0,
    iconName: "ShieldAlert",
  },
  {
    type: "EDUCATION",
    title: "Educación / Carrera",
    defaultName: "Posgrado o Especialización",
    description:
      "Matrículas, maestrías, cursos internacionales o certificaciones.",
    defaultMonths: 24,
    defaultInflationRate: 4.0,
    defaultExpectedRate: 6.5,
    iconName: "GraduationCap",
  },
  {
    type: "RETIREMENT",
    title: "Jubilación / Independencia",
    defaultName: "Fondo de Retiro",
    description:
      "Construcción de patrimonio a largo plazo para asegurar un retiro digno.",
    defaultMonths: 180, // 15 years
    defaultInflationRate: 3.5,
    defaultExpectedRate: 8.5,
    iconName: "Clock",
  },
  {
    type: "GENERAL",
    title: "Objetivo Personalizado",
    defaultName: "Meta Libre",
    description:
      "Cualquier proyecto o suma que quieras alcanzar a tu propio ritmo.",
    defaultMonths: 36,
    defaultInflationRate: 5.0,
    defaultExpectedRate: 7.0,
    iconName: "Target",
  },
];

export function getGoalTemplate(type: string): GoalTemplate {
  const found = GOAL_TEMPLATES.find(
    (t) => t.type.toUpperCase() === type.toUpperCase(),
  );
  return found || GOAL_TEMPLATES[GOAL_TEMPLATES.length - 1]; // Fallback to GENERAL
}
