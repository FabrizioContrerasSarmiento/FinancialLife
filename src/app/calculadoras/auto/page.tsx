import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Compra de auto | FinancialLife UMAI", description: "Simulación educativa de compra de auto. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
