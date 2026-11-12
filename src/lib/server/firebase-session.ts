import "server-only";

const FIREBASE_LOOKUP_ENDPOINT =
  "https://identitytoolkit.googleapis.com/v1/accounts:lookup";
const MAX_TOKEN_LENGTH = 8192;

export class SessionVerificationError extends Error {
  constructor(
    public readonly status: 401 | 403 | 503,
    message: string,
  ) {
    super(message);
    this.name = "SessionVerificationError";
  }
}

async function firebaseErrorCode(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => null)) as
    | { error?: { message?: unknown } }
    | null;
  return typeof payload?.error?.message === "string"
    ? payload.error.message.split(" ", 1)[0]
    : "";
}

function bearerToken(request: Request): string {
  const authorization = request.headers.get("authorization") ?? "";
  const match = /^Bearer ([^\s]+)$/u.exec(authorization);
  if (!match || match[1].length > MAX_TOKEN_LENGTH) {
    throw new SessionVerificationError(
      401,
      "Debes iniciar sesión para realizar esta acción.",
    );
  }
  return match[1];
}

export async function verifyFirebaseSession(request: Request): Promise<string> {
  const token = bearerToken(request);
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ?? "";
  if (!apiKey) {
    throw new SessionVerificationError(
      503,
      "No se pudo verificar la sesión por una configuración incompleta.",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${FIREBASE_LOOKUP_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ idToken: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new SessionVerificationError(
      503,
      "No se pudo verificar la sesión. Intentá nuevamente.",
    );
  }

  if (response.status === 400) {
    const code = await firebaseErrorCode(response);
    if (
      code === "INVALID_ID_TOKEN" ||
      code === "TOKEN_EXPIRED" ||
      code === "USER_NOT_FOUND" ||
      code === "USER_DISABLED"
    ) {
      throw new SessionVerificationError(
        401,
        "Tu sesión venció. Iniciá sesión nuevamente.",
      );
    }
    throw new SessionVerificationError(
      503,
      "No se pudo verificar la sesión por una configuración incompleta.",
    );
  }
  if (response.status === 401) {
    throw new SessionVerificationError(
      401,
      "Tu sesión venció. Iniciá sesión nuevamente.",
    );
  }
  if (!response.ok) {
    throw new SessionVerificationError(
      503,
      "El servicio de sesión no está disponible. Intentá nuevamente.",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | { users?: Array<{ localId?: unknown; disabled?: unknown }> }
    | null;
  const user = payload?.users?.[0];
  if (!user || typeof user.localId !== "string" || !user.localId || user.disabled === true) {
    throw new SessionVerificationError(
      401,
      "Tu sesión venció. Iniciá sesión nuevamente.",
    );
  }
  return user.localId;
}
