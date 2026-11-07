"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CurrencyCode, CurrencyDefinition, FormatCurrencyOptions } from '@/lib/currency/types';
import { CurrencyRegistry } from '@/lib/currency/registry';
import { formatCurrency } from '@/lib/currency/formatter';

interface CurrencyContextValue {
  currency: CurrencyCode;
  currencyDef: CurrencyDefinition;
  setCurrency: (code: CurrencyCode) => void;
  formatAmount: (amount: number, options?: FormatCurrencyOptions) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export interface CurrencyProviderProps {
  children: React.ReactNode;
  initialCurrency?: CurrencyCode;
}

export function CurrencyProvider({
  children,
  initialCurrency = 'ARS',
}: CurrencyProviderProps) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const queryCurrency = urlParams.get('currency');
        if (queryCurrency && CurrencyRegistry.isSupportedCurrency(queryCurrency)) {
          return queryCurrency as CurrencyCode;
        }
        const stored = sessionStorage.getItem('finlife_guest_currency');
        if (stored && CurrencyRegistry.isSupportedCurrency(stored)) {
          return stored as CurrencyCode;
        }
      } catch {
        // Fallback to initialCurrency on restricted environments
      }
    }
    return initialCurrency;
  });

  const currencyDef = useMemo(() => {
    return CurrencyRegistry.isSupportedCurrency(currency)
      ? CurrencyRegistry.getCurrency(currency)
      : CurrencyRegistry.getDefaultCurrency();
  }, [currency]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (CurrencyRegistry.isSupportedCurrency(code)) {
      setCurrencyState(code);
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('finlife_guest_currency', code);
        } catch {
          // Ignore storage restrictions
        }
      }
    }
  }, []);

  const formatAmount = useCallback(
    (amount: number, options?: FormatCurrencyOptions) => {
      return formatCurrency(amount, currency, options);
    },
    [currency]
  );

  const value = useMemo(
    () => ({
      currency,
      currencyDef,
      setCurrency,
      formatAmount,
    }),
    [currency, currencyDef, setCurrency, formatAmount]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

/**
 * Hook to access active guest currency context.
 * Falls back safely to default currency if used outside a Provider.
 */
export function useCurrency(): CurrencyContextValue {
  const context = useContext(CurrencyContext);
  if (context) {
    return context;
  }

  // Graceful fallback for components rendered without Provider
  const defaultDef = CurrencyRegistry.getDefaultCurrency();
  return {
    currency: defaultDef.code,
    currencyDef: defaultDef,
    setCurrency: () => {},
    formatAmount: (amount: number, options?: FormatCurrencyOptions) =>
      formatCurrency(amount, defaultDef.code, options),
  };
}
