"use client";
import { useEffect,useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { CalculatorLayout,NumberInput } from "@/components/calculators";
import { CurrencyRegistry } from "@/lib/currency/registry";
import type { CurrencyCode } from "@/lib/currency/types";
import { Money } from "@/lib/finance/core/money";
import { ExchangeRate,convertMoney } from "@/lib/currency/exchange-rate";
import { formatMoney } from "@/lib/currency/formatter";
import type { ExchangeQuote } from "@/lib/exchange-rates";
import { UniversalSaveButton } from "@/components/persistence";
export default function ConversorPage() {
 const [from,setFrom]=useState<CurrencyCode>("USD"),[to,setTo]=useState<CurrencyCode>("ARS");
 const [amount,setAmount]=useState(100),[retry,setRetry]=useState(0);
 const [state,setState]=useState<{pair:string;quote:ExchangeQuote|null;error:string}>({pair:"",quote:null,error:""});
 const pair=`${from}/${to}/${retry}`;
 useEffect(()=>{
  const controller=new AbortController();
  fetch(`/api/exchange-rates?from=${from}&to=${to}`,{signal:controller.signal}).then(async response=>{
    const body=await response.json();if(!response.ok)throw new Error(body.error??"Cotización no disponible.");
    if(body.from!==from||body.to!==to||!Number.isFinite(body.rate)||body.rate<=0)throw new Error("Cotización inválida.");
    if(!controller.signal.aborted)setState({pair,quote:body,error:""});
  }).catch(error=>{if(!controller.signal.aborted)setState({pair,quote:null,error:error instanceof Error?error.message:"No se pudo obtener la cotización."});});
  return ()=>controller.abort();
 },[from,to,retry,pair]);
 const active=state.pair===pair;const quote=active?state.quote:null;const error=active?state.error:"";
 let result:string|null=null;let conversionError="";
 if(quote)try{result=formatMoney(convertMoney(Money.fromDecimal(amount,from),to,new ExchangeRate(from,to,quote.rate,{type:"reference",source:quote.source,timestamp:quote.updatedAt??undefined})));}catch(e){conversionError=e instanceof Error?e.message:"Monto inválido.";}
 const currencies=CurrencyRegistry.getSupportedCurrencies(true);
 return <CalculatorLayout title="Conversor de monedas" category="DIVISAS // COTIZACIÓN DE REFERENCIA" description="Convertí entre las monedas de FinLife con una cotización pública automática. El monto se calcula en tu navegador." currency={from} onCurrencyChange={setFrom} showCurrencySelector={false} modeLabel="COTIZACIÓN PÚBLICA" inputNotice="Ingresá el monto y elegí el par de monedas. La cotización se consulta automáticamente; solo se persiste si elegís Guardar resultado." toolName="conversor" saveAction={quote&&result?<UniversalSaveButton toolId="currency-converter" toolLabel="Conversor de monedas" category="CALCULATOR" route="/calculadoras/conversor" currency={from} defaultName={`Conversión ${from} a ${to}`} resultSummary={`${amount} ${from} = ${result}`} parameters={{from,to,amount}} result={{converted:result,rate:quote.rate,source:quote.source,updatedAt:quote.updatedAt??null}} onRestore={(p)=>{setFrom(p.from as CurrencyCode);setTo(p.to as CurrencyCode);setAmount(Number(p.amount));}}/>:undefined} disclaimer="Cotización de referencia indicativa. El precio de una operación puede variar según banco, mercado, impuestos y comisiones." inputs={<>
 <NumberInput label="Monto" value={amount} onChange={setAmount} prefix={from} min={0} step={0.01}/>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{([["Moneda origen",from,setFrom],["Moneda destino",to,setTo]] as const).map(([label,value,setValue])=><label key={label} className="text-xs font-bold">{label}<select className="mt-2 w-full border border-line-strong p-2" value={value} onChange={e=>setValue(e.target.value as CurrencyCode)}>{currencies.map(c=><option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}</select></label>)}</div>
 <button type="button" className="inline-flex items-center gap-2 text-sm text-electric-blue" onClick={()=>{setFrom(to);setTo(from);}}><ArrowLeftRight className="h-4 w-4"/>Invertir par</button>
 </>} results={<section className="border border-line-subtle p-6 space-y-4 min-w-0" aria-live="polite">
 {!active?<p role="status">Obteniendo cotización…</p>:error?<div role="alert"><p>{error}</p><button className="action secondary mt-4" onClick={()=>setRetry(r=>r+1)}>Reintentar</button></div>:<>
 <h2 className="font-mono text-sm">Monto convertido ({to})</h2>{conversionError?<p role="alert">{conversionError}</p>:<p className="break-words text-3xl sm:text-4xl font-extrabold">{result}</p>}
 {quote&&<><p className="font-mono text-sm break-words">1 {from} = {quote.rate.toLocaleString("es-AR",{maximumSignificantDigits:10})} {to}</p><p className="text-xs text-text-muted">{quote.kind}</p><p className="text-xs">Fuente: {quote.sourceUrl?<a className="text-electric-blue underline" href={quote.sourceUrl} target="_blank" rel="noreferrer">{quote.source}</a>:quote.source}</p>{quote.updatedAt&&<p className="text-xs">Actualizada: <time dateTime={quote.updatedAt}>{new Date(quote.updatedAt).toLocaleString("es-AR",{timeZone:"UTC"})} UTC</time></p>}</>}
 </>}
 </section>}/>;
}
