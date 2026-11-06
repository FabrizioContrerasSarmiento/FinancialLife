export function friendlyError(error: unknown): string {
  const code = (error as { code?: string })?.code;
  const messages: Record<string, string> = {
    "auth/invalid-credential": "Email o contraseña incorrectos.",
    "auth/email-already-in-use": "Este email ya tiene una cuenta. Iniciá sesión.",
    "auth/invalid-email": "Ingresá un email válido.",
    "auth/weak-password": "Usá una contraseña de al menos 6 caracteres.",
    "auth/popup-closed-by-user": "Se cerró la ventana de Google. Podés volver a intentarlo.",
    "auth/popup-blocked": "Permití ventanas emergentes para ingresar con Google.",
    "auth/unauthorized-domain": "Este dominio todavía no está autorizado en Firebase Authentication.",
    "auth/operation-not-allowed": "Este proveedor de acceso no está habilitado en Firebase.",
    "auth/too-many-requests": "Demasiados intentos. Esperá unos minutos.",
    "auth/network-request-failed": "No se pudo conectar. Revisá tu conexión.",
    "permission-denied": "Acceso denegado. Verificá la sesión y la publicación de las reglas de Firestore.",
    "unavailable": "Firestore no está disponible. Intentá nuevamente.",
  };
  return (code && messages[code]) || "No se pudo completar la operación. Intentá nuevamente.";
}

export function safeDestination(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\x00-\x20]/.test(value)) return "/dashboard";
  try {
    const url = new URL(value, "https://finlife.local");
    if (url.origin !== "https://finlife.local" || ["/login", "/registro"].includes(url.pathname)) return "/dashboard";
    return url.pathname + url.search + url.hash;
  } catch { return "/dashboard"; }
}
