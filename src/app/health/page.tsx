import type { Metadata } from "next";
import Client from "./client";
export const metadata:Metadata={title:"Configuración | FinancialLife UMAI",robots:{index:false,follow:false}};
export default function Page(){return <Client/>;}
