import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Inflación y poder adquisitivo | FinancialLife UMAI", description: "Simulación educativa de inflación y poder adquisitivo. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
