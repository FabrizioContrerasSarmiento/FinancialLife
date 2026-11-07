"use client";

import React, { useState } from "react";
import { CalculatorLayout, NumberInput } from "@/components/calculators";
import { CurrencyCode } from "@/lib/currency/types";
import { CurrencyRegistry } from "@/lib/currency/registry";
import { formatCurrency, formatMoney } from "@/lib/currency/formatter";
import { ExchangeRate, convertMoney } from "@/lib/currency/exchange-rate";
import { Money } from "@/lib/finance/core/money";
import { ArrowLeftRight, CheckCircle2, Info, RefreshCw } from "lucide-react";

export default function ConversorPage() {
  const [sourceCurrency, setSourceCurrency] = useState<CurrencyCode>("USD");
  const [targetCurrency, setTargetCurrency] = useState<CurrencyCode>("ARS");
  const [amount, setAmount] = useState<number>(100);
  const [rate, setRate] = useState<number>(0);

  const [quoteSource,setQuoteSource]=useState("");
  const [quoteDate,setQuoteDate]=useState("");

  const sourceDef = CurrencyRegistry.isSupportedCurrency(sourceCurrency)
    ? CurrencyRegistry.getCurrency(sourceCurrency)
    : CurrencyRegistry.getDefaultCurrency();

  const targetDef = CurrencyRegistry.isSupportedCurrency(targetCurrency)
    ? CurrencyRegistry.getCurrency(targetCurrency)
    : CurrencyRegistry.getCurrency("ARS");

  // Perform conversion with explicit ExchangeRate object
  let convertedMoney: Money | null = null;
  let errorMsg = "";
  let invertedRate = 0;

  try {
    if(!quoteSource.trim() || !quoteDate) throw new Error("Ingresá una tasa, su fuente y fecha. La referencia manual no se verifica automáticamente.");
    const exchangeRate = new ExchangeRate(
      sourceCurrency,
      targetCurrency,
      rate,
      {
        type: "manual",
        source: quoteSource,
        timestamp: quoteDate,
      },
    );
    const inputMoney = Money.fromDecimal(amount, sourceCurrency);
    convertedMoney = convertMoney(inputMoney, targetCurrency, exchangeRate);
    invertedRate = exchangeRate.invert().rate;
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : "Error en la conversión";
  }

  const handleSwapCurrencies = () => {
    const prevSource = sourceCurrency;
    const prevTarget = targetCurrency;
    setSourceCurrency(prevTarget);
    setTargetCurrency(prevSource);
    // Invert the rate cleanly
    if (rate > 0) {
      setRate(parseFloat((1 / rate).toFixed(6)));
    }
  };

  return (
    <CalculatorLayout
      category="DIVISAS // CONVERSIÓN LATAM"
      title="Conversor de Monedas (Tasa Manual)"
      description="Herramienta determinista para convertir importes entre diferentes monedas utilizando una tasa de cambio explícita. Probá conversiones entre divisas latinoamericanas y dólares sin depender de APIs externas."
      currency={sourceCurrency}
      onCurrencyChange={c=>{setSourceCurrency(c);setRate(0);setQuoteSource("");setQuoteDate("");}}
      toolName="conversor de monedas"
      disclaimer="La tasa de cambio utilizada es provista exclusivamente por el usuario a modo de simulación. FINLIFE no descarga cotizaciones de internet, bancos ni brokers en esta fase."
      inputs={
        <>
          <NumberInput
            label="Monto a Convertir"
            hint={`Importe en moneda origen (${sourceCurrency})`}
            value={amount}
            onChange={setAmount}
            prefix={sourceCurrency}
            min={0}
            step={10}
          />

          {/* Currency Selection Grid */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
                Par de Monedas
              </span>
              <button
                type="button"
                onClick={handleSwapCurrencies}
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-electric-blue hover:text-dark transition-colors"
                title="Invertir dirección"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Invertir par</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="source-curr-select"
                  className="font-mono text-[11px] font-semibold text-text-muted uppercase block mb-1"
                >
                  Moneda Origen
                </label>
                <select
                  id="source-curr-select"
                  value={sourceCurrency}
                  onChange={(e) =>
                    (setSourceCurrency(e.target.value as CurrencyCode),setRate(0),setQuoteSource(""),setQuoteDate(""))
                  }
                  className="w-full bg-surface-subtle border border-line-strong font-mono text-xs font-bold text-dark py-2 px-3 rounded-xs focus:outline-none focus:border-electric-blue"
                >
                  {CurrencyRegistry.getSupportedCurrencies().map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="target-curr-select"
                  className="font-mono text-[11px] font-semibold text-text-muted uppercase block mb-1"
                >
                  Moneda Destino
                </label>
                <select
                  id="target-curr-select"
                  value={targetCurrency}
                  onChange={(e) =>
                    (setTargetCurrency(e.target.value as CurrencyCode),setRate(0),setQuoteSource(""),setQuoteDate(""))
                  }
                  className="w-full bg-surface-subtle border border-line-strong font-mono text-xs font-bold text-dark py-2 px-3 rounded-xs focus:outline-none focus:border-electric-blue"
                >
                  {CurrencyRegistry.getSupportedCurrencies().map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Exchange rate input */}
          <div className="space-y-1.5 pt-2 border-t border-line-subtle">
            <div className="flex justify-between items-baseline">
              <label
                htmlFor="rate-input"
                className="font-mono text-xs font-bold uppercase tracking-wider text-dark"
              >
                Tasa de Cambio Manual
              </label>
              <span className="font-mono text-[10px] text-text-muted">
                1 {sourceCurrency} = X {targetCurrency}
              </span>
            </div>
            <div className="relative">
              <input
                id="rate-input"
                type="number"
                value={rate || ""}
                onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
                step="any"
                min="0.000001"
                className="w-full bg-surface-subtle border border-line-strong font-mono text-sm font-bold text-dark py-2 px-3 rounded-xs focus:outline-none focus:border-electric-blue"
              />
            </div>
            <label className="block text-xs">Fuente de referencia<input aria-label="Fuente de cotización" value={quoteSource} maxLength={200} onChange={e=>setQuoteSource(e.target.value)} placeholder="URL o nombre de la fuente consultada" className="block w-full border p-2" /></label>
            <label className="block text-xs">Fecha de referencia<input aria-label="Fecha de cotización" type="date" value={quoteDate} onChange={e=>setQuoteDate(e.target.value)} className="block w-full border p-2" /></label>
            <p className="text-[11px] text-text-muted">
              Ingresá la cotización de referencia para esta simulación.
            </p>
          </div>
        </>
      }
      results={
        <div className="space-y-6">
          <p className="text-xs text-text-muted">Fuente declarada: {quoteSource || "Pendiente"} · Fecha: {quoteDate || "Pendiente"}. Simulación manual, sin verificación externa.</p>
          {/* Informational Reference Tag */}
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xs flex items-start gap-3">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <span className="font-mono font-bold uppercase tracking-wider text-amber-900 block">
                Tasa manual de referencia
              </span>
              <p className="text-amber-800 leading-relaxed">
                Esta herramienta utiliza exclusivamente la cotización ingresada
                manualmente por el usuario. FINLIFE no realiza scraping ni se
                conecta a cotizaciones en tiempo real en esta fase.
              </p>
            </div>
          </div>

          {/* Main Primary Result Card */}
          <div className="border border-line-subtle bg-surface-subtle/30 p-6 rounded-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-electric-blue" />
                Monto Convertido ({targetCurrency})
              </span>
              <span className="font-mono text-xs text-text-muted">
                {targetDef.name}
              </span>
            </div>

            {errorMsg ? (
              <div className="font-mono text-lg text-hot-orange font-bold">
                {errorMsg}
              </div>
            ) : (
              <>
                <div className="font-mono text-3xl sm:text-5xl font-extrabold text-dark tracking-tight">
                  {convertedMoney ? formatMoney(convertedMoney) : "—"}
                </div>
                <p className="mt-2 text-xs text-text-muted">
                  Equivalente de {formatCurrency(amount, sourceCurrency)}{" "}
                  aplicando la tasa 1 {sourceCurrency} = {rate} {targetCurrency}
                  .
                </p>
              </>
            )}
          </div>

          {/* Currency Details & Rate Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-line-subtle p-4 rounded-xs bg-white space-y-1">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase">
                Tasa Directa
              </span>
              <p className="font-mono text-lg font-bold text-dark">
                1 {sourceCurrency} = {rate} {targetCurrency}
              </p>
              <span className="text-[11px] text-text-muted block">
                Decimales destino: {targetDef.decimals} ({targetDef.locale})
              </span>
            </div>

            <div className="border border-line-subtle p-4 rounded-xs bg-white space-y-1">
              <span className="font-mono text-[11px] font-semibold text-text-muted uppercase flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-text-muted" />
                Tasa Invertida de Referencia
              </span>
              <p className="font-mono text-lg font-bold text-dark">
                1 {targetCurrency} ={" "}
                {invertedRate > 0 ? invertedRate.toFixed(6) : "—"}{" "}
                {sourceCurrency}
              </p>
              <span className="text-[11px] text-text-muted block">
                Recíproco matemático exacto
              </span>
            </div>
          </div>

          {/* Decimals Specification Note */}
          <div className="border border-line-subtle p-5 rounded-xs bg-white space-y-2">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-dark">
              Política de Formato & Decimales de Presentación
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-text-muted pt-1">
              <div>
                <strong className="text-dark">
                  {sourceDef.name} ({sourceCurrency}):
                </strong>
                <p>
                  Símbolo: {sourceDef.symbol} · Separador decimal: &quot;
                  {sourceDef.decimalSeparator}&quot; · Decimales estándar:{" "}
                  {sourceDef.decimals}
                </p>
              </div>
              <div>
                <strong className="text-dark">
                  {targetDef.name} ({targetCurrency}):
                </strong>
                <p>
                  Símbolo: {targetDef.symbol} · Separador decimal: &quot;
                  {targetDef.decimalSeparator}&quot; · Decimales estándar:{" "}
                  {targetDef.decimals}
                </p>
              </div>
            </div>
          </div>
        </div>
      }
    />
  );
}
