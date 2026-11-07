import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Objetivos y proyecciones | FinancialLife UMAI", description: "Simulación educativa de objetivos y proyecciones. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
