"use client";
import { useState } from "react";
import { CalculatorLayout, NumberInput, PercentageInput, CalculatorChart } from "@/components/calculators";
import { calculateLoanPayment, generateAmortizationSchedule } from "@/lib/finance/annuities/amortization";
import { formatCurrency, type CurrencyCode } from "@/lib/formatting";
import { UniversalSaveButton } from "@/components/persistence";
export default function Calculator() {
 const [currency,setCurrency] = useState<CurrencyCode>("ARS");
 const [principal,setPrincipal] = useState(100000);
 const [rate,setRate] = useState(24);
 const [months,setMonths] = useState(12);
 const payment = calculateLoanPayment(principal, rate / 12, months);
 const schedule = generateAmortizationSchedule(principal, rate / 12, months);
 return <CalculatorLayout title="Préstamos y cuotas" category="FINANCIACIÓN // CUOTA FIJA" description="Simulá un préstamo con sistema francés. TNA dividida en 12 períodos mensuales; sin comisiones, impuestos ni seguros." currency={currency} onCurrencyChange={setCurrency}
 saveAction={<UniversalSaveButton toolId="loans" toolLabel="Préstamos y cuotas" category="CALCULATOR" route="/calculadoras/prestamos" currency={currency} defaultName="Simulación de préstamo" resultSummary={`Cuota: ${formatCurrency(payment,currency)} · Total: ${formatCurrency(payment*months,currency)}`} parameters={{currency,principal,rate,months}} result={{payment,total:payment*months,interest:payment*months-principal,schedule}} onRestore={(p)=>{setCurrency(p.currency as CurrencyCode);setPrincipal(Number(p.principal));setRate(Number(p.rate));setMonths(Number(p.months));}} />}
 inputs={<><NumberInput label="Capital prestado" value={principal} onChange={setPrincipal} min={1} max={1e9} prefix={currency} /><PercentageInput label="Tasa nominal anual (%)" value={rate} onChange={setRate} max={500} /><NumberInput label="Cantidad de cuotas mensuales" value={months} onChange={n => setMonths(Math.max(1,Math.round(n)))} min={1} max={600} step={1} /></>}
 results={<><div className="p-6 border-l-2 border-electric-blue bg-surface-subtle"><h2 className="font-mono text-xs uppercase">Cuota mensual estimada</h2><p className="mt-2 text-3xl font-bold break-words">{formatCurrency(payment,currency)}</p><p className="mt-4 text-sm">Total: {formatCurrency(payment*months,currency)} · Intereses: {formatCurrency(payment*months-principal,currency)}</p></div><CalculatorChart data={schedule.map(item => ({...item}))} xAxisKey="period" series={[{dataKey:"balance",name:"Saldo pendiente",color:"#2638d9"}]} /><div className="overflow-x-auto"><table className="w-full text-sm text-left"><caption className="text-left font-bold py-3">Amortización mensual</caption><thead><tr>{["Cuota","Pago","Capital","Interés","Saldo"].map(t=><th className="p-2" key={t}>{t}</th>)}</tr></thead><tbody>{schedule.map(row=><tr className="border-t border-line-subtle" key={row.period}><th className="p-2">{row.period}</th>{[row.payment,row.principal,row.interest,row.balance].map((n,i)=><td className="p-2 whitespace-nowrap" key={i}>{formatCurrency(n,currency)}</td>)}</tr>)}</tbody></table></div></>} />;
}
