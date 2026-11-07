import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Ahorro para viajes | FinancialLife UMAI", description: "Simulación educativa de ahorro para viajes. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
