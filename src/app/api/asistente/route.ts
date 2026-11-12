import {
  ASSISTANT_DISCLAIMER,
  AssistantValidationError,
  MAX_REQUEST_BYTES,
  isActionRequest,
  localActionResponse,
  validateAssistantRequest,
  type AssistantRequest,
  type AssistantResponse,
} from "@/lib/assistant/core";
import {
  generateOpenRouterCompletion,
  OpenRouterError,
} from "@/lib/assistant/openrouter";
import {
  SessionVerificationError,
  verifyFirebaseSession,
} from "@/lib/server/firebase-session";
import { checkAssistantRateLimit } from "@/lib/server/rate-limit";

function noStoreJson(body: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store");
  return Response.json(body, { ...init, headers });
}

function errorJson(message: string, status: number, headers?: HeadersInit): Response {
  return noStoreJson({ error: "Solicitud rechazada", message }, { status, headers });
}

class RequestTooLargeError extends Error {}

async function readLimitedBody(request: Request): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_REQUEST_BYTES) {
      await reader.cancel();
      throw new RequestTooLargeError();
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

function providerErrorResponse(error: OpenRouterError): Response {
  if (error.kind === "configuration") {
    return errorJson("El asistente no está disponible por una configuración del servidor.", 503);
  }
  if (error.kind === "unauthorized" || error.kind === "forbidden") {
    return errorJson("El servicio de IA no pudo autorizar la solicitud.", 502);
  }
  if (error.kind === "rate-limit") {
    return errorJson(
      "El servicio de IA alcanzó temporalmente su límite. Esperá un momento antes de volver a intentarlo.",
      429,
      error.retryAfter ? { "Retry-After": error.retryAfter } : undefined,
    );
  }
  if (error.kind === "timeout") {
    return errorJson("El servicio de IA tardó demasiado en responder. Intentá nuevamente.", 504);
  }
  if (error.kind === "invalid-response") {
    return errorJson("El servicio de IA devolvió una respuesta inválida. Intentá nuevamente.", 502);
  }
  return errorJson("El servicio de IA no pudo completar la solicitud. Intentá nuevamente.", 502);
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0];
  if (contentType !== "application/json") {
    return errorJson("Enviá la consulta como JSON.", 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    return errorJson("La solicitud es demasiado grande.", 413);
  }

  let rawBody: string;
  try {
    rawBody = await readLimitedBody(request);
  } catch (error) {
    if (error instanceof RequestTooLargeError) {
      return errorJson("La solicitud es demasiado grande.", 413);
    }
    return errorJson("No pudimos leer la solicitud.", 400);
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return errorJson("El JSON de la solicitud no es válido.", 400);
  }

  let assistantRequest: AssistantRequest;
  try {
    assistantRequest = validateAssistantRequest(parsedBody);
  } catch (error) {
    if (error instanceof AssistantValidationError) {
      return errorJson(error.message, 400);
    }
    return errorJson("La solicitud no es válida.", 400);
  }

  let rateLimitIdentity: string;
  if (request.headers.get("authorization")) {
    try {
      rateLimitIdentity = `user:${await verifyFirebaseSession(request)}`;
    } catch (error) {
      if (error instanceof SessionVerificationError) {
        return errorJson(error.message, error.status);
      }
      return errorJson("No se pudo verificar la sesión.", 503);
    }
  } else {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
    const guestAddress = forwarded || request.headers.get("x-real-ip") || "local";
    rateLimitIdentity = `guest:${guestAddress.slice(0, 100)}`;
  }

  const limit = checkAssistantRateLimit(rateLimitIdentity);
  if (limit.limited) {
    return errorJson(
      "Esperá un minuto antes de volver a intentarlo.",
      429,
      { "Retry-After": String(limit.retryAfter) },
    );
  }

  if (isActionRequest(assistantRequest.question)) {
    return noStoreJson(localActionResponse());
  }

  try {
    const result = await generateOpenRouterCompletion(assistantRequest);
    return noStoreJson({
      answer: result.content,
      disclaimer: ASSISTANT_DISCLAIMER,
      available: true,
    } satisfies AssistantResponse);
  } catch (error) {
    if (error instanceof OpenRouterError) {
      return providerErrorResponse(error);
    }
    return errorJson("No pudimos completar la consulta. Intentá nuevamente.", 500);
  }
}
