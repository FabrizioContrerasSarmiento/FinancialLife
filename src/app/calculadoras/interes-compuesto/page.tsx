import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Interés compuesto | FinancialLife UMAI", description: "Simulación educativa de interés compuesto. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
