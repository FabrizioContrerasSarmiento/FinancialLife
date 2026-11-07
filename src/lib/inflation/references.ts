/**
 * FINLIFE Inflation & Return Rate Market References
 * Provides neutral historical/official benchmark figures for LATAM & USD.
 * Explicitly indicates period, country/region, and source.
 * Pure informative reference: never presents as recommendation or advice.
 */

import { CurrencyCode } from "../currency/types";
import { ConceptReference } from "@/components/ui/concept-help";

export function getInflationReference(
  currency: CurrencyCode
): ConceptReference | undefined {
  switch (currency) {
    case "USD":
      return {
        value: "3.0% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "EE.UU.",
        source: "Referencia estática del proyecto original",
      };
    case "ARS":
      return {
        value: "31.5% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Argentina",
        source: "Referencia estática del proyecto original",
      };
    case "BRL":
      return {
        value: "4.8% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Brasil",
        source: "Referencia estática del proyecto original",
      };
    case "CLP":
      return {
        value: "4.5% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Chile",
        source: "Referencia estática del proyecto original",
      };
    case "UYU":
      return {
        value: "5.1% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Uruguay",
        source: "Referencia estática del proyecto original",
      };
    case "MXN":
      return {
        value: "4.7% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "México",
        source: "Referencia estática del proyecto original",
      };
    case "COP":
      return {
        value: "5.8% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Colombia",
        source: "Referencia estática del proyecto original",
      };
    case "PEN":
      return {
        value: "2.0% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Perú",
        source: "Referencia estática del proyecto original",
      };
    default:
      return undefined;
  }
}

export function getRateReference(
  currency: CurrencyCode
): ConceptReference | undefined {
  switch (currency) {
    case "USD":
      return {
        value: "6.5% - 8.0% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "EE.UU. / Internacional",
        source: "Referencia estática del proyecto original",
      };
    case "ARS":
      return {
        value: "31.0% - 39.0% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Argentina",
        source: "Referencia estática del proyecto original",
      };
    case "BRL":
      return {
        value: "10.5% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Brasil",
        source: "Referencia estática del proyecto original",
      };
    case "CLP":
      return {
        value: "5.5% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Chile",
        source: "Referencia estática del proyecto original",
      };
    case "UYU":
      return {
        value: "8.5% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Uruguay",
        source: "Referencia estática del proyecto original",
      };
    case "MXN":
      return {
        value: "10.5% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "México",
        source: "Referencia estática del proyecto original",
      };
    case "COP":
      return {
        value: "9.75% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Colombia",
        source: "Referencia estática del proyecto original",
      };
    case "PEN":
      return {
        value: "5.25% anual",
        period: "Supuesto educativo de FinLife, no verificado",
        region: "Perú",
        source: "Referencia estática del proyecto original",
      };
    default:
      return undefined;
  }
}
