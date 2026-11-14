/** Static, unverified figures are intentionally not exposed as economic references. */
import type { CurrencyCode } from "../currency/types";
import type { ConceptReference } from "@/components/ui/concept-help";
export function getInflationReference(currency: CurrencyCode): ConceptReference | undefined { void currency; return undefined; }
export function getRateReference(currency: CurrencyCode): ConceptReference | undefined { void currency; return undefined; }
