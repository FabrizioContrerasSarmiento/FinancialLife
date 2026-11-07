import type { Metadata } from "next";
import { SavedHistory } from "@/components/backtesting/saved-history";
export const metadata: Metadata = {title:"Estrategias guardadas | FinancialLife UMAI",robots:{index:false}};
export default function Page(){return <SavedHistory/>;}
