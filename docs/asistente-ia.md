# Asistente financiero con IA — migración pre-Fase 5

Fecha de verificación: 7 de noviembre de 2026. Referencia original: `FabrizioContrerasSarmiento/FinLife`, rama `main`, commit `39e957fc73a6344bd00e9e1790c044e954835e72`. El repositorio original se auditó en una copia temporal y no fue modificado. No existe una etiqueta o rama llamada “FASE 18”; el asistente aparece en ese commit.

## Qué se reutilizó y qué se migró

Se reutilizó la pantalla original `/asistente`: título, textos, textarea de cinco filas, límite visible de 1200 caracteres, botón, respuesta única, disclaimer, responsive y ubicación autenticada bajo “Mi cuenta”. El original no tenía conversación, historial, persistencia, selector de modelo ni enlaces desde calculadoras, presupuesto o planificadores; no se agregaron.

El `POST /api/assistant` Java se migró a `POST /api/asistente` como Route Handler de Next.js. `AssistantService`, `OpenRouterProvider`, sus DTO y sus tres pruebas se trasladaron a TypeScript y a una verificación puntual. El frontend dejó de mostrar el fallback fijo y ahora consulta ese handler local. No se agregó un SDK: se usa `fetch` del servidor.

Archivos principales:

- `src/app/asistente/client.tsx`: interfaz original, token Firebase y consentimiento.
- `src/app/api/asistente/route.ts`: validación, autorización, límite y respuesta.
- `src/lib/assistant/core.ts`: prompt, contrato, normalización y rechazo local.
- `src/lib/assistant/openrouter.ts`: única frontera con OpenRouter y la clave.
- `src/lib/server/firebase-session.ts`: verificación server-side de la sesión.
- `src/lib/server/rate-limit.ts`: diez consultas por UID cada 60 segundos.
- `scripts/verify-assistant.cjs`: pruebas sintéticas y prueba real opt-in.

## Modelo y prompt

El modelo configurado en el original era exactamente `openrouter/free`. Es un router gratuito, no un modelo subyacente estable; por eso el original tampoco podía documentar un único modelo concreto servido. Se conserva `openrouter/free` como valor predeterminado y configurable mediante `OPENROUTER_MODEL`. El servidor acepta únicamente ese router o IDs terminados en `:free`; el cliente no puede elegir un modelo y una configuración paga se rechaza antes de llamar al proveedor.

Las consultas reales del 7 de noviembre de 2026 fueron respondidas primero por `nvidia/nemotron-3.5-lightning:free` y, en la repetición final, por `dots-studio/dots-3-note-preview:free`. Esa variación es esperable porque `openrouter/free` enruta dinámicamente.

El prompt conserva las reglas Java: español rioplatense, claridad para principiantes, máximo tres párrafos breves, explicación de conceptos o resultados ya calculados, sin reemplazar cálculos, inventar mercado actual ni dar recomendaciones personalizadas. Debe rechazar compras, ventas, señales y predicciones y terminar con “Información educativa; no constituye una recomendación de inversión.”

Antes de llamar a OpenRouter también se conserva el filtro local de compras, ventas, “qué compro”, “en qué invierto”, señales, predicciones, acciones, cripto y recomendaciones. Ese rechazo no consume una consulta del proveedor.

## Configuración

Copiar `.env.example` a `.env.local` y completar:

```dotenv
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openrouter/free
```

`OPENROUTER_API_KEY` y `OPENROUTER_MODEL` no llevan prefijo `NEXT_PUBLIC_`: solo se leen desde módulos server-only. `.env.local` permanece ignorado por Git. En otro equipo o en Vercel hay que volver a cargar ambas variables. Si falta la clave o el modelo no es gratuito, la UI muestra una explicación y no realiza la llamada.

La configuración local existente quedó con `OPENROUTER_MODEL=openrouter/free`; no se imprimió, copió ni versionó la clave. No se hizo deploy ni push.

## Contrato, contexto e historial

El handler acepta `application/json` con este contrato:

```json
{
  "question": "¿Qué significa diversificar?",
  "context": "Opcional, máximo 1600 caracteres",
  "consent": true
}
```

`question` es obligatoria, se normaliza y admite hasta 1200 caracteres. Desde Fase 4.5, las herramientas completan `context` con el resumen mínimo que muestran previamente en el modal; la pantalla personal `/asistente` sigue enviando solo el texto escrito. Campos extra como `uid`, `model` o `history` se rechazan. La respuesta conserva `{ answer, disclaimer, available }`.

No existe historial: cada envío reemplaza la respuesta anterior y se mandan exactamente un mensaje de sistema y uno de usuario. Nada se guarda en Firestore, localStorage ni logs de aplicación.

## Seguridad y privacidad

- La pantalla personal requiere Firebase Auth. Los botones contextuales admiten simulaciones públicas: con token el Route Handler lo verifica y limita por UID; sin token limita por dirección de red. No acepta un UID del navegador ni lo envía a OpenRouter.
- El límite es de diez POST por identidad de sesión o dirección cada 60 segundos. Es una protección en memoria por instancia; para varias instancias productivas debe sumarse el rate limiting de la plataforma o un almacén compartido.
- La solicitud completa admite como máximo 16 KiB y se corta durante la lectura si supera el límite. Se validan content type, JSON, tipos, longitudes, consentimiento y campos permitidos. OpenRouter tiene timeout de 10 segundos y salida máxima de 700 tokens, como el servicio Java.
- FinLife no envía movimientos completos, email, UID ni secretos. Los botones transmiten únicamente los parámetros y resultados escalares que el modal enumera; claves privadas se filtran y arrays extensos se reducen a su cantidad.
- La casilla de consentimiento es obligatoria para cada envío contextual y se desmarca luego de responder. Esta es una diferencia deliberada frente al original, que no tenía consentimiento explícito.
- La clave viaja únicamente como bearer entre el servidor y OpenRouter. No se devuelve al navegador ni se incluye en errores.

Errores de sesión 401/403 redirigen al login. El límite local devuelve 429 y `Retry-After`. Los 401/403 del proveedor se traducen a configuración no disponible y el 429 a límite gratuito. Los fallos transitorios (red/5xx, timeout, respuesta vacía o truncada) se reintentan una vez; si ambos intentos fallan se usa el fallback con `available=false`. Los detalles del proveedor no se exponen.

## Verificación realizada

```bash
npx tsc --noEmit --incremental false
npx eslint src/app/asistente/client.tsx src/app/api/asistente/route.ts src/lib/assistant/core.ts src/lib/assistant/openrouter.ts src/lib/server/firebase-session.ts src/lib/server/rate-limit.ts
node scripts/verify-assistant.cjs
$env:OPENROUTER_MODEL='openrouter/free'; node scripts/verify-assistant.cjs --live
```

TypeScript pasó y la verificación actual contiene 49 aserciones sintéticas sobre validación, minimización del contexto, límite de lectura, consentimiento, allowlist gratuita, reintento transitorio, payload, rechazo local, rate limiting, sesión y manejo de 401/403/429/5xx. La ejecución real del 11 de noviembre de 2026 sumó dos comprobaciones: OpenRouter respondió contenido no vacío y declaró `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` (51 en total). Desde Fase 4.5, un POST válido sin sesión puede responder para analizar una simulación pública; `/asistente` continúa siendo una pantalla personal autenticada.

La prueba real fue directa al servicio TypeScript con la clave local; no fue un flujo completo de navegador porque no se usó una cuenta Firebase de prueba autenticada. El Route Handler sí se probó con respuestas Firebase/OpenRouter simuladas. No se ejecutó un build completo, no se hizo deploy y no se verificó visualmente una sesión autenticada en todos los breakpoints.

## Pendientes manuales

1. Cargar `OPENROUTER_API_KEY` y `OPENROUTER_MODEL=openrouter/free` en cada entorno futuro.
2. Probar `/asistente` con una cuenta Firebase descartable y conectividad a `identitytoolkit.googleapis.com` y `openrouter.ai`.
3. Para producción multi-instancia, agregar rate limiting compartido o habilitar el de la plataforma.
4. Repetir la revisión responsive y de lector de pantalla con una sesión real.
