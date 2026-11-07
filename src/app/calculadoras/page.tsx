import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Calculadoras financieras | FinancialLife UMAI", description: "Simulación educativa de calculadoras financieras. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
