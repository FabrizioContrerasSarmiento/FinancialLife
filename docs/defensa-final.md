# Defensa final de FinancialLife UMAI

## Guion de presentación de 5 minutos

### 0:00–0:40 · Problema y propuesta

“FinancialLife es una aplicación educativa para entender y planificar finanzas personales. El problema que aborda es la fragmentación: una persona suele necesitar una app para presupuesto, otra calculadora para metas y una plataforma distinta para analizar inversiones. La propuesta reúne esas tareas y permite probarlas sin registro; la cuenta se solicita solamente para persistir datos privados.”

Mostrar la portada y señalar “Empezá sin registrarte”.

### 0:40–1:30 · Recorrido público

Abrir una calculadora —por ejemplo, interés compuesto— y modificar capital, aporte, tasa y plazo. Explicar:

- el cálculo ocurre en motores TypeScript, no en la IA;
- los valores son supuestos editables;
- el resultado se actualiza en la interfaz;
- la nota legal aclara que es una simulación.

Mostrar otra familia de producto: presupuesto, planificador o mercados. Indicar que las fuentes externas tienen nombre, fecha y tipo de referencia.

### 1:30–2:15 · Autenticación y persistencia

Iniciar sesión con una cuenta de demostración preparada por el estudiante. No exponer la contraseña en pantalla. Mostrar:

1. alta o edición de una meta, presupuesto o movimiento;
2. guardado de un resultado;
3. apertura desde `/mis-guardados`;
4. cierre de sesión.

Explicar que el SDK obtiene el UID de `auth.currentUser` y escribe en `users/{uid}/...`. Las reglas comparan ese UID con `request.auth.uid` y deniegan las demás rutas.

### 2:15–3:05 · Arquitectura

“Next.js App Router organiza páginas, layout, metadata, estados de carga/error y tres Route Handlers. Las páginas son Server Components por defecto; formularios, Firebase y gráficos son Client Components. AuthContext distribuye la sesión. Las escrituras privadas van directamente a Firestore y su autorización está en las reglas.”

Explicar los Route Handlers:

- `/api/asistente` mantiene la clave OpenRouter en servidor, valida consentimiento, tamaño y rate limit;
- `/api/indicadores` valida las series del BCRA;
- `/api/exchange-rates` valida cotizaciones del proveedor.

### 3:05–3:50 · Asistente IA

Abrir el botón flotante de una herramienta. Mostrar la pantalla de consentimiento y “Ver qué datos se compartirán”. Realizar una consulta educativa breve.

“El contexto contiene la herramienta, parámetros y resultados visibles. Excluye campos conocidos de identidad. La IA interpreta; no recalcula, no garantiza rendimientos y rechaza señales de compra o venta.”

### 3:50–4:35 · Calidad y seguridad

Mencionar solo evidencia ejecutada:

- TypeScript, ESLint y build de producción aprobados;
- 191 aserciones funcionales;
- 126 comprobaciones de Firestore Emulator con propietario, segunda identidad simulada y visitante;
- consulta real a OpenRouter y respuestas reales de BCRA y tipo de cambio;
- alias público de Vercel con HTTP 200.

“Las reglas locales fueron probadas, pero no afirmo que estén publicadas ni que producción esté aislada hasta probar dos cuentas reales.”

### 4:35–5:00 · Cierre

“El aprendizaje principal fue separar cálculo, interfaz, persistencia y servicios externos, y no tratar la validación visual como seguridad. FinancialLife está compilado y documentado; antes de la entrega falta la validación manual con dos cuentas reales, confirmar las reglas publicadas y revisar la visibilidad del repositorio.”

## Recorrido de demostración

### Preparación previa

- Confirmar que [la aplicación](https://financial-life-kappa.vercel.app) carga.
- Tener dos cuentas de prueba propias, sin datos personales reales.
- Verificar email/contraseña y Google en Firebase Authentication.
- Confirmar que las reglas publicadas coinciden con `firestore.rules` solo después de la autorización correspondiente.
- Preparar un movimiento, una meta, un presupuesto y un resultado guardado de ejemplo.
- Tener una alternativa local (`npm run dev`) si falla una API externa.

### Demo principal

1. Portada → Calculadoras → Interés compuesto.
2. Cambiar parámetros y explicar el resultado.
3. Abrir el asistente contextual, revisar privacidad, consentir y consultar.
4. Guardar resultado: como visitante debe ofrecer login/registro y preservar temporalmente el borrador.
5. Autenticarse y confirmar el guardado.
6. Abrir `/mis-guardados`, filtrar y recuperar el resultado.
7. Abrir Planificador, crear o editar una meta y registrar un aporte.
8. Abrir Movimientos y demostrar alta, modificación y baja.
9. Cerrar sesión y confirmar que las herramientas públicas siguen disponibles y los datos privados redirigen al login.
10. Con la segunda cuenta, confirmar que no aparecen datos de la primera.

### Plan de contingencia

- Si OpenRouter falla: mostrar el manejo de error y explicar la prueba automatizada real ya registrada.
- Si BCRA o cambio falla: mostrar que se conserva la entrada manual y no se inventa un dato.
- Si Google bloquea el popup: continuar con email/contraseña y registrar el problema de dominio/proveedor.
- Si Firestore deniega: no cambiar reglas en vivo; mostrar el emulador y revisar la publicación después.

## Arquitectura para explicar oralmente

1. `src/app/layout.tsx` monta una vez `AuthProvider`, Header, contenido y Footer.
2. Los `page.tsx` de servidor definen estructura y metadata; delegan interactividad a archivos `client.tsx` o componentes cliente.
3. `AuthProvider` observa `onAuthStateChanged`; `SessionBoundary` controla la experiencia de rutas privadas después de hidratar.
4. Los servicios de persistencia crean referencias bajo el UID activo. No aceptan un UID arbitrario enviado por un formulario.
5. Firestore Rules constituye la frontera de autorización real para los documentos.
6. Los motores financieros son módulos puros o mayormente puros, separados de React y de Firebase.
7. Los Route Handlers protegen secretos o normalizan proveedores externos.

## Justificación de Next.js

- App Router ordena layouts, páginas, metadata y estados por segmento.
- Server Components reducen JavaScript donde no hace falta interactividad.
- Client Components permiten formularios reactivos, Firebase Web SDK y gráficos.
- Route Handlers evitan exponer la clave OpenRouter y centralizan validación/caché de proveedores.
- El build estático de las páginas públicas mejora la entrega inicial; las APIs se resuelven bajo demanda.

No se usan Server Actions porque las mutaciones privadas pasan por el SDK Web de Firestore. Tampoco existe middleware de sesión, ya que no se implementó una cookie de servidor. Es una decisión simple para este alcance, con la limitación de que la redirección privada ocurre en cliente.

## Justificación de Firebase

- Authentication resuelve email/contraseña, Google, recuperación y ciclo de sesión.
- Firestore encaja con documentos por usuario y subcolecciones para aportes y partidas.
- Las reglas permiten expresar aislamiento por UID y validaciones de esquema sin un backend CRUD adicional.
- El emulador permite probar seguridad sin tocar producción.

La API key Web de Firebase es configuración pública. La seguridad no depende de ocultarla, sino de Authentication, dominios autorizados y reglas correctas. No existe una clave Admin en el cliente.

## Preguntas técnicas probables

### ¿Dónde se protege realmente la información de un usuario?

En `firestore.rules`. La interfaz oculta o redirige por usabilidad, pero cada `match /users/{uid}/...` exige `request.auth.uid == uid`. Además hay una denegación global al final.

### ¿Cómo sabés que un usuario no lee datos de otro?

El emulador ejecutó 126 comprobaciones con `alice`, `bob` y un visitante. Las lecturas y escrituras cruzadas fueron denegadas. Falta repetir la prueba con dos cuentas reales y las reglas efectivamente publicadas.

### ¿Por qué no alcanza con AuthContext?

Porque es código del navegador y puede modificarse. AuthContext sirve para la experiencia y para obtener la sesión; las reglas deciden si Firestore acepta la operación.

### ¿Por qué `NEXT_PUBLIC_FIREBASE_API_KEY` puede estar en el navegador?

Es la clave de identificación de la configuración Web, no una credencial administrativa. Debe restringirse por plataforma cuando corresponda, pero la autorización de datos depende de reglas y tokens de usuario.

### ¿Dónde se guarda cada entidad?

En subcolecciones de `users/{uid}`: `transactions`, `goals`, `budgets`, `projections`, `backtests`, `savedItems`, `preferences` y `alerts`. Metas y presupuestos tienen subcolecciones `contributions` y `entries`.

### ¿Cómo se evita guardar datos de otro UID desde el cliente?

Los servicios construyen la ruta con `auth.currentUser.uid`. Aunque un cliente modificado intentara otra ruta, las reglas rechazarían la operación.

### ¿Qué diferencia hay entre Mis guardados e Historial?

Mis guardados unifica metas, presupuestos, proyecciones y backtests con snapshots explícitos de calculadoras e inversiones. Historial se concentra en entidades persistentes de planificación.

### ¿Cómo se restaura una calculadora?

El guardado conserva `toolId`, ruta, parámetros, resumen y resultado. Al abrir, coloca un borrador versionado en `sessionStorage`, navega a la herramienta y esta restaura sus controles. Firestore conserva el snapshot; `sessionStorage` solo transporta la selección durante la navegación.

### ¿Por qué usar `sessionStorage` y no parámetros en la URL?

Evita URLs enormes con información financiera y mantiene el borrador limitado a la pestaña. No sustituye Firestore: el dato persistente sigue asociado al UID.

### ¿La IA hace los cálculos?

No. Los motores TypeScript calculan primero. La IA recibe un resumen minimizado para explicarlo, después del consentimiento.

### ¿Cómo se protege la clave OpenRouter?

`OPENROUTER_API_KEY` no tiene prefijo público, se lee en `src/lib/assistant/openrouter.ts`, marcado `server-only`, y se usa únicamente desde el Route Handler.

### ¿El asistente exige iniciar sesión?

El botón contextual funciona para visitantes con rate limit por dirección. Si llega un bearer token, el servidor lo verifica y limita por UID. La página general `/asistente` sí requiere sesión.

### ¿Qué pasa si OpenRouter no responde?

El Route Handler distingue configuración, autorización, rate limit, timeout y respuesta inválida. La interfaz muestra el error y las calculadoras siguen funcionando.

### ¿De dónde salen inflación y tasas?

De series identificadas del BCRA. El parser verifica ID, descripción, periodicidad, unidad, moneda, fecha y antigüedad antes de mostrar el dato.

### ¿El conversor muestra dólar blue u oficial?

No. Usa una referencia diaria internacional de ExchangeRate-API y lo declara expresamente. No debe interpretarse como precio operativo local.

### ¿Qué se ejecuta en servidor y qué en cliente?

Páginas/layout y Route Handlers se ejecutan en servidor. Formularios, Firebase Web SDK, estados, efectos, gráficos y modales se ejecutan en cliente.

### ¿Usaste Server Actions?

No. Se usan Route Handlers para IA e indicadores, y SDK cliente + reglas para CRUD de Firestore.

### ¿Por qué no hay ruta dinámica `[id]`?

La implementación original recupera entidades con `?id=`. Es una limitación frente a la consigna. No se agregó una ruta artificial en la auditoría porque se pidió no introducir funcionalidades nuevas.

### ¿Qué pruebas se hicieron?

TypeScript, ESLint, siete suites focalizadas, consulta real a OpenRouter, pruebas reales de proveedores, emulador Firestore, build de producción, HTTP local/Vercel y dos capturas reales.

### ¿Qué no está verificado?

Dos cuentas reales, Google Auth en navegador, coincidencia de reglas publicadas, todas las vistas responsive y visibilidad pública del repositorio.

## Frases que conviene evitar

- No decir “la seguridad de producción está verificada”. Decir “las reglas locales pasaron el emulador; falta comparar/publicar y probar dos cuentas reales”.
- No decir “la IA calcula”. Decir “la IA explica resultados calculados por la aplicación”.
- No decir “todas las APIs siempre funcionan”. Explicar los fallbacks y la dependencia externa.
- No decir “el repositorio es público” hasta comprobarlo sin sesión.
- No afirmar que existe middleware, Server Actions o rutas dinámicas.
