import "server-only";

import {
  ASSISTANT_SYSTEM_PROMPT,
  buildAssistantUserPrompt,
  isAllowedFreeModel,
  type AssistantRequest,
} from "@/lib/assistant/core";

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_TIMEOUT_MS = 30_000;
const MAX_OUTPUT_TOKENS = 1600;

export type OpenRouterErrorKind =
  | "configuration"
  | "unauthorized"
  | "forbidden"
  | "rate-limit"
  | "provider"
  | "timeout"
  | "invalid-response";

export class OpenRouterError extends Error {
  constructor(
    public readonly kind: OpenRouterErrorKind,
    message: string,
    public readonly retryAfter?: string,
  ) {
    super(message);
    this.name = "OpenRouterError";
  }
}

export interface OpenRouterResult {
  content: string;
  model: string;
  finishReason: string;
}

function serverConfiguration(): { apiKey: string; model: string } {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim() ?? "";
  const model = process.env.OPENROUTER_MODEL?.trim() || "openrouter/free";
  if (!apiKey) {
    throw new OpenRouterError(
      "configuration",
      "Falta configurar OPENROUTER_API_KEY en el servidor.",
    );
  }
  if (!isAllowedFreeModel(model)) {
    throw new OpenRouterError(
      "configuration",
      "OPENROUTER_MODEL debe ser openrouter/free o terminar en :free.",
    );
  }
  return { apiKey, model };
}

function providerError(response: Response): OpenRouterError {
  if (response.status === 401) {
    return new OpenRouterError("unauthorized", "OpenRouter rechazó la clave.");
  }
  if (response.status === 403) {
    return new OpenRouterError("forbidden", "OpenRouter denegó el acceso.");
  }
  if (response.status === 429) {
    return new OpenRouterError(
      "rate-limit",
      "OpenRouter alcanzó su límite de uso.",
      response.headers.get("retry-after") ?? undefined,
    );
  }
  return new OpenRouterError(
    "provider",
    `OpenRouter respondió con estado ${response.status}.`,
  );
}

export async function generateOpenRouterCompletion(
  request: Pick<AssistantRequest, "question" | "context">,
): Promise<OpenRouterResult> {
  const { apiKey, model } = serverConfiguration();

  let response: Response;
  try {
    response = await fetch(OPENROUTER_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Title": "FinancialLife UMAI",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: ASSISTANT_SYSTEM_PROMPT },
          {
            role: "user",
            content: buildAssistantUserPrompt(request.question, request.context),
          },
        ],
        temperature: 0.2,
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        reasoning: { effort: "minimal", exclude: true },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(OPENROUTER_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new OpenRouterError("timeout", "OpenRouter demoró demasiado.");
    }
    throw new OpenRouterError("provider", "No fue posible consultar OpenRouter.");
  }

  if (!response.ok) throw providerError(response);

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name)) {
      throw new OpenRouterError("timeout", "OpenRouter demoró demasiado.");
    }
    throw new OpenRouterError(
      "invalid-response",
      "OpenRouter devolvió una respuesta inválida.",
    );
  }

  const root = payload as {
    model?: unknown;
    choices?: Array<{
      finish_reason?: unknown;
      message?: { content?: unknown };
    }>;
  };
  const choice = root.choices?.[0];
  const content =
    typeof choice?.message?.content === "string"
      ? choice.message.content.trim()
      : "";
  const finishReason =
    typeof choice?.finish_reason === "string"
      ? choice.finish_reason
      : "unknown";
  if (finishReason === "length") {
    throw new OpenRouterError(
      "invalid-response",
      "OpenRouter devolvió una respuesta incompleta.",
    );
  }
  if (!content) {
    throw new OpenRouterError(
      "invalid-response",
      "OpenRouter no devolvió contenido.",
    );
  }

  return {
    content,
    model: typeof root.model === "string" ? root.model : "unknown",
    finishReason,
  };
}
