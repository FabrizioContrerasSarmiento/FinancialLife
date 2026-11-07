import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Préstamos y cuotas | FinancialLife UMAI", description: "Cuota fija y tabla de amortización con el motor financiero original de FinLife." };
export default function Page() { return <Calculator />; }
