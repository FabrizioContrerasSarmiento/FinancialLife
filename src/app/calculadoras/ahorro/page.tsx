import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Ahorro periódico | FinancialLife UMAI", description: "Simulación educativa de ahorro periódico. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
