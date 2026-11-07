import type { Metadata } from "next";
import Directory from "../calculadoras/calculator";
export const metadata: Metadata={title:"Planificadores | FinancialLife UMAI"};
export default function Page(){return <Directory planners />;}
