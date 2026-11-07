import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Fondo de emergencia | FinancialLife UMAI", description: "Simulación educativa de fondo de emergencia. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
