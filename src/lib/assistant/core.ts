export const ASSISTANT_DISCLAIMER =
  "Información educativa; no constituye una recomendación de inversión.";

export const ASSISTANT_SYSTEM_PROMPT = `Sos el asistente educativo de FinLife. Respondé en español rioplatense, con claridad para principiantes y en no más de tres párrafos breves.
Explicá conceptos financieros y resultados ya calculados por FinLife. No reemplaces cálculos, no inventes datos de mercado actuales y no des recomendaciones personalizadas.
Rechazá compras, ventas, señales y predicciones; reencuadralas hacia educación, riesgos y cómo interpretar una simulación.
Cerrá siempre con esta advertencia: Información educativa; no constituye una recomendación de inversión.`;

export const MAX_QUESTION_LENGTH = 1200;
export const MAX_CONTEXT_LENGTH = 1600;
export const MAX_REQUEST_BYTES = 16_384;

const ACTION_REQUEST =
  /\b(comprar|vender|qu[eé] compro|en qu[eé] invierto|señal(?:es)?|predic(?:ci[oó]n|ciones)|predecir|qu[eé] acci[oó]n|qu[eé] cripto|recomend\w*)\b/iu;

export interface AssistantRequest {
  question: string;
  context?: string;
  consent: true;
}

export interface AssistantResponse {
  answer: string;
  disclaimer: string;
  available: boolean;
}

const PRIVATE_CONTEXT_KEY = /(?:^|_)(?:uid|email|token|secret|password|api.?key|user.?id)(?:$|_)/iu;

function collectContextFields(
  value: unknown,
  prefix: string,
  output: Array<[string, string | number | boolean]>,
  depth = 0,
): void {
  if (output.length >= 24 || depth > 2 || value === null || value === undefined) return;
  if (["string", "number", "boolean"].includes(typeof value)) {
    if (typeof value === "number" && !Number.isFinite(value)) return;
    output.push([prefix, value as string | number | boolean]);
    return;
  }
  if (Array.isArray(value)) {
    if (value.length > 0) output.push([`${prefix}.cantidad`, value.length]);
    return;
  }
  if (typeof value !== "object") return;
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (PRIVATE_CONTEXT_KEY.test(key) || output.length >= 24) continue;
    collectContextFields(item, prefix ? `${prefix}.${key}` : key, output, depth + 1);
  }
}

/** Builds the exact minimized text shown to the user and sent to OpenRouter. */
export function buildToolAnalysisContext(input: {
  tool: string;
  origin: string;
  parameters?: Record<string, unknown>;
  results?: Record<string, unknown>;
}): string {
  const fields: Array<[string, string | number | boolean]> = [];
  collectContextFields(input.parameters ?? {}, "parametros", fields);
  collectContextFields(input.results ?? {}, "resultados", fields);
  const lines = [
    `Herramienta: ${normalizeAssistantText(input.tool).slice(0, 100)}`,
    `Origen: ${normalizeAssistantText(input.origin).slice(0, 120)}`,
    ...fields.map(([key, value]) => `${key}: ${String(value).slice(0, 160)}`),
  ];
  return lines.join("\n").slice(0, MAX_CONTEXT_LENGTH);
}

export class AssistantValidationError extends Error {}

export function normalizeAssistantText(value: string): string {
  return value.trim().replace(/\s+/gu, " ");
}

export function validateAssistantRequest(value: unknown): AssistantRequest {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AssistantValidationError("La solicitud no es válida.");
  }

  const body = value as Record<string, unknown>;
  const allowedFields = new Set(["question", "context", "consent"]);
  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    throw new AssistantValidationError("La solicitud contiene campos no admitidos.");
  }
  if (typeof body.question !== "string") {
    throw new AssistantValidationError("La consulta es obligatoria.");
  }

  const question = normalizeAssistantText(body.question);
  if (!question) {
    throw new AssistantValidationError("La consulta es obligatoria.");
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    throw new AssistantValidationError(
      `La consulta no puede superar los ${MAX_QUESTION_LENGTH} caracteres.`,
    );
  }
  if (body.context !== undefined && typeof body.context !== "string") {
    throw new AssistantValidationError("El contexto no es válido.");
  }

  const context =
    typeof body.context === "string"
      ? normalizeAssistantText(body.context)
      : undefined;
  if (context && context.length > MAX_CONTEXT_LENGTH) {
    throw new AssistantValidationError(
      `El contexto no puede superar los ${MAX_CONTEXT_LENGTH} caracteres.`,
    );
  }
  if (body.consent !== true) {
    throw new AssistantValidationError(
      "Necesitamos tu consentimiento antes de enviar la consulta a OpenRouter.",
    );
  }

  return { question, ...(context ? { context } : {}), consent: true };
}

export function isActionRequest(question: string): boolean {
  return ACTION_REQUEST.test(question);
}

export function buildAssistantUserPrompt(
  question: string,
  context?: string,
): string {
  if (!context) return `Consulta educativa: ${question}`;
  return `Consulta educativa: ${question}\n\nResumen de resultado calculado por FinLife (no contiene datos de identidad):\n${context}`;
}

export function isAllowedFreeModel(model: string): boolean {
  if (model === "openrouter/free") return true;
  return /^[a-z0-9._-]+\/[a-z0-9._-]+:free$/iu.test(model);
}

export function localActionResponse(): AssistantResponse {
  return {
    answer:
      "No puedo indicar compras, ventas, señales ni predicciones. Puedo ayudarte a entender riesgos, diversificación o cómo leer una simulación de FinLife.",
    disclaimer: ASSISTANT_DISCLAIMER,
    available: true,
  };
}

export function unavailableResponse(
  reason: "configuration" | "rate-limit" | "provider" = "provider",
): AssistantResponse {
  const answer =
    reason === "configuration"
      ? "El asistente no está disponible porque OpenRouter no está configurado correctamente. Revisá la clave y el modelo gratuito del servidor."
      : reason === "rate-limit"
        ? "El asistente alcanzó temporalmente el límite del proveedor gratuito. Esperá un minuto antes de volver a intentarlo."
        : "El asistente no está disponible ahora. Podés seguir usando las calculadoras y simulaciones de FinLife.";
  return { answer, disclaimer: ASSISTANT_DISCLAIMER, available: false };
}
