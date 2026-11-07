import type { Metadata } from "next";
import Calculator from "./calculator";
export const metadata: Metadata = { title: "Jubilación y retiro | FinancialLife UMAI", description: "Simulación educativa de jubilación y retiro. Cálculo local, sin guardar datos." };
export default function Page() { return <Calculator />; }
