# Fase 4 — migración e integración

Referencia inspeccionada: FinLife `39e957f`. Fecha: 7 de noviembre de 2026. Destino: `/workspace/FinancialLife`. No se reinicializó Next.js, no se modificó FinLife y no se realizó deploy. Los cambios de Fases 2/3 presentes al comenzar se conservaron.

La [matriz de cobertura](cobertura-finlife.md) distingue rutas implementadas, diferencias y servicios pendientes. No se afirma equivalencia visual pixel a pixel ni funcionamiento remoto no comprobado.

## Implementación

- Planificador original completo: plantillas, parámetros, inflación, rendimientos asumidos, escenarios, What-If, hitos y gráficos. Guardado explícito de la configuración base, apertura/edición/eliminación/archivo; seguimiento separado de aportes reales. Incluye vivienda, viajes, auto, emergencia, retiro, educación y metas personalizadas.
- Presupuesto original: ingresos, gastos fijos/variables, ahorro, metas, distribución 50/30/20, escenarios y proyección temporal. Edición de partidas, selección de mes, metas vinculadas y gasto real frente al previsto. Inicio vacío; el botón Ejemplo carga la plantilla educativa original. No se guarda automáticamente en localStorage ni Firestore.
- Proyecciones originales: evolución nominal/real, escenarios, sensibilidad, tabla anual y retiro. Se conserva capital, frecuencia, plazo, tasas, aportes crecientes y configuración de retiro. Importación explícita del presupuesto más recientemente actualizado en la misma moneda, mostrando nombre y período. Tasas y SWR son supuestos, no garantías.
- Dashboard original de planes/actividad, integrado con el ABM existente: movimientos por moneda, mes y categoría, balance y gráfico acumulado. Los documentos anteriores se interpretan como ARS, tal como se crearon; no se migran ni sobrescriben automáticamente.
- Historial original unificado: objetivos, presupuestos, proyecciones y backtests. Se conserva también `/historial/backtesting`.
- Cuenta original: email/fecha de creación, logout, cambio de contraseña con reautenticación y eliminación explícita. Las cuentas Google usan reautenticación por Google. Recuperación de contraseña mediante Firebase; no se registran contraseñas ni tokens.
- Alertas: pantalla original y traducción de las condiciones de `AlertService.java`. Aporte mensual planificado, objetivo a 90 días, objetivo alcanzado y presupuesto sin revisión en 30 días. Se generan una vez desde los planes reales, conservan leído/descartado y preferencias. No hay servicio de correo ni scheduler; se evalúan al consultar, como en el original. `reviewReminders` se conserva; no tiene condición propia implementada en Java.
- Conversor original Money/ExchangeRate: sin tasa inventada precargada; exige fuente y fecha declaradas. Cambiar el par elimina la cotización previa; invertir el par calcula la inversa. Es una simulación manual: **la aplicación no verifica esa cotización** ni descarga tipos de cambio.
- Layout global único, enlaces desde Home/Header/Footer, metadata y estados de carga/error/not-found. Menú móvil/tablet, filas adaptables, gráficos/tablas con desplazamiento interno y foco en diálogos principales.
- `/health`: layout original adaptado a diagnóstico local del SDK, sin declarar conexión remota. `/asistente`: pantalla original con estado de proveedor no disponible, sin enviar preguntas.

## Reutilización y diferencias

Los motores de cálculo se copiaron de la referencia, no se reescribieron: 6 módulos de presupuesto, 4 de proyecciones, 6 de metas, 6 de monedas y 22 de finanzas coinciden con sus archivos originales. Se adaptaron almacenamiento/tipos, importación del presupuesto, límites de entrada y UI. Las salvaguardas de backtesting de Fase 3 se conservan.

Diferencias deliberadas: Firebase sustituye Java; los planes guardan más parámetros que el DTO original para reproducir su resultado al reabrir; no hay conversiones arbitrarias ARS/USD ni presupuestos de ejemplo presentados como datos personales. Formularios de login/registro y extensiones de Home de Fase 1/2 se conservaron. El asistente no tiene proveedor. Las calculadoras individuales no tienen guardado propio en el original y no se declara que lo tengan aquí.

## Firestore

Todo se deriva de `auth.currentUser.uid`. Los adaptadores de planes capturan la cuenta al iniciar cada operación; si cambia la sesión, las operaciones posteriores fallan. La interfaz se remonta por UID y las suscripciones se limpian. AuthContext controla la UI; **las reglas controlan el acceso a los datos**.

| Colección bajo `users/{uid}` | Contenido y protección |
| --- | --- |
| `transactions/{id}` | Movimientos existentes; nuevos campos `currency`, `unit: major`. Tipo, monto, categoría, descripción, fecha válida y createdAt inmutable. Lectura heredada ARS sin escritura automática. |
| `goals/{id}` | Nombre, moneda/unidad, tipo, objetivo, capital actual, plazo exacto, aporte, inflación, rendimiento, estado y timestamps. Moneda inmutable al editar para proteger aportes previos. |
| `goals/{id}/contributions/{id}` | Aporte registrado positivo, moneda igual al objetivo, unidad, fecha válida, nota limitada y timestamp. Alta/eliminación explícitas. |
| `budgets/{id}` | Nombre, moneda/unidad, período MONTHLY, mes YYYY-MM, totales y timestamps. |
| `budgets/{id}/entries/{id}` | Partidas tipadas: grupo, nombre, monto, frecuencia, categoría y campos opcionales validados. Moneda igual al padre; metas vinculadas del mismo UID y moneda. Guardado en lote con el padre. |
| `projections/{id}` | Configuración original completa, incluido retiro opcional, moneda/unidad y timestamps. Listas de pausas/retiros limitadas y validadas. |
| `backtests/{id}` | Esquema de Fase 3 conservado; nuevos guardados añaden unidad major. Los documentos existentes siguen siendo legibles/editables. |
| `alerts/{id}` | Recordatorios derivados con ID de deduplicación; mensaje/ruta/categoría/nivel limitados. Actualizaciones permiten solamente estado leído/descartado y readAt. |
| `preferences/alerts` | Cuatro flags booleanos originales. |

`unit: major` significa unidades principales de la moneda indicada (pesos, dólares, etc.), no centavos. Los registros no mezclan monedas. Los presupuestos admiten hasta 200 partidas y 10 objetivos vinculados por guardado; entradas numéricas limitadas a 1.000.000.000, totales presupuestarios a 10^12, textos/listas acotados. Las reglas mantienen denegación por defecto y listas de campos permitidos. No se usan JSON opacos para guardar partidas presupuestarias.

La eliminación de cuenta borra subcolecciones y documentos antes de eliminar Firebase Auth. Es reintentable, pero no una transacción única entre Auth y Firestore: si falla, se informa el error y puede haber datos ya borrados. Esta acción requiere confirmación y reautenticación en la aplicación. No se ejecutó sobre ninguna cuenta durante esta fase.

## Firebase: configuración y publicación pendientes

Las seis variables públicas existentes de `.env.local` siguen ignoradas por Git. No hay variables nuevas para esta fase. En otro equipo/Vercel hay que configurar las seis claves de `.env.example`. Nunca colocar credenciales Admin en variables NEXT_PUBLIC.

1. En Firebase Console, proyecto `financiallife-e5050`, habilitar Email/Password y Google; completar email de soporte.
2. Autorizar `localhost` y luego el dominio de Vercel en Authentication. Revisar plantilla y URL de recuperación de contraseña.
3. Crear Firestore en modo producción si todavía no existe.
4. Publicar **todo** `firestore.rules` desde Firestore → Rules → Publish. Alternativamente, con Firebase CLI instalado y una cuenta autorizada:

   ```bash
   firebase login
   firebase deploy --only firestore:rules --project financiallife-e5050
   ```

5. Confirmar en Console la versión publicada y ejecutar el flujo con dos cuentas de prueba.

**Crear el archivo local no publica las reglas. No se publicaron ni se certificó su compilación en el emulador.** El emulador intentó descargar `cloud-firestore-emulator-v1.22.0.jar` desde `storage.googleapis.com` y la red del entorno impidió completar la descarga. No se tocaron servicios ni datos de producción para sustituir esa prueba.

## Comprobaciones realizadas

- `npx tsc --noEmit --incremental false`: sin errores. TypeScript no genera build.
- ESLint acotado a los adaptadores y componentes/páginas afectados revisados: sin errores ni advertencias al finalizar.
- `node scripts/verify-finance.cjs`: 12 aserciones previas.
- `node scripts/verify-investments.cjs`: 23 aserciones previas.
- `node scripts/verify-planning.cjs`: 21 aserciones de presupuesto, normalización de períodos, proyección/retiro a tasa cero, conversión explícita, monedas incompatibles y entradas inválidas.
- Chromium real: Home, planificador, presupuesto, proyecciones, conversor, historial, cuenta, recuperación y mercados respondieron 200. Historial/cuenta redirigen al login conservando `next`. Sin errores de JavaScript en esas visitas; sin desbordamiento horizontal a 390 px.
- Interacción en Chromium: agregar/editar partida, pestañas del presupuesto, escenarios/tabla/retiro, menú móvil y Escape. Planificador sin overflow a 320, 768 y 1280 px. Se corrigió una compresión de nombres de partidas detectada en móvil.
- TradingView: Chromium intentó cargar el script oficial Advanced Chart y recibió `net::ERR_TUNNEL_CONNECTION_FAILED`; no se interpretó un 403 de curl como prueba del navegador. Sin iframe funcional en este entorno. Verificar en una red con acceso a TradingView.
- Chromium adicional: `/health` y conversor respondieron 200 sin overflow ni errores; conversión con entrada sintética y reinicio de tasa al cambiar par verificados.
- `.env.local` continúa ignorado. El checkout original no tiene modificaciones.

No se ejecutaron build, lint global ni suites completas. No se probaron operaciones Firebase reales ni la separación entre dos cuentas: esa es una verificación pendiente, no un resultado aprobado.

## Verificación manual

Iniciar con `npm run dev` y abrir `http://localhost:3000`.

1. Visitante: navegar Header y Footer en 320/768/1280 px; abrir/cerrar hamburguesa y desplegables. `/planificador`, `/presupuesto`, `/proyecciones`, calculadoras y mercados deben funcionar públicamente. Guardar pide sesión; rutas privadas conservan destino.
2. Metas: elegir HOME o viaje, variar capital actual, objetivo, meses, inflación y tasa; comparar hitos/escenarios. Guardar, ir a Historial, reabrir y verificar todos los valores. Editar y guardar debe actualizar el mismo ID. Registrar/eliminar aportes reales y comprobar progreso; archivar/eliminar desde Historial.
3. Presupuesto: crear ingreso mensual y gasto anual; verificar normalización mensual. Editar/eliminar partidas, revisar 50/30/20, What-If y proyección. Vincular una meta de la misma moneda. Guardar y reabrir el mismo mes/moneda.
4. Movimientos: crear gastos con código de categoría (por ejemplo FOOD), mes y moneda iguales al presupuesto; comprobar comparación real/previsto. Crear otro en distinta moneda/mes y verificar que no se suma. Comprobar edición, borrado y datos heredados ARS.
5. Proyecciones: capital 1000 + aporte 100 mensual, un año, tasas cero → 2200. Alternar frecuencia/ahorro creciente y pestañas. Configurar retiro, guardar/reabrir y verificar edades/SWR. Importar un presupuesto guardado en la misma moneda; no debe tomar otra moneda.
6. Conversor: sin tasa/fuente/fecha no hay resultado. Usar una referencia propia fechada; verificar dirección/inversión del par y redondeo. Cambiar moneda borra la tasa anterior. El resultado siempre es manual, no una cotización verificada por FinLife.
7. Historial: abrir/editar/eliminar cada tipo; los backtests existentes siguen en historial unificado y específico. No debe guardarse nada al simular sin pulsar Guardar.
8. Cuenta: probar login/registro Google y contraseña, logout, recuperación y cambio de contraseña. Usar una cuenta descartable para eliminación; confirmar reautenticación y ausencia de documentos después.
9. Seguridad: con A guardar un plan y un movimiento; salir y entrar con B. No deben aparecer los registros de A. Abrir `?id=ID_DE_A` debe mostrar error sin datos. En Rules Playground/emulador probar lectura/escritura cruzada, usuario anónimo, campos adicionales, montos negativos, moneda incompatible y fechas inválidas: todos deben rechazarse. Confirmar CRUD válido con el dueño.
10. Alertas: crear meta con aporte >0; abrir Alertas, marcar leída/descartar y recargar. Probar preferencias y deduplicación; comprobar que se basan en planes guardados, no datos de ejemplo.

## Archivos de esta fase

Nuevos grupos (reutilización de fuente original donde aplica):

- `src/app/{planificador,presupuesto,proyecciones,historial,cuenta,alertas,asistente,health,forgot-password}/`: páginas Server con metadata y vistas Client; loading/error en los módulos correspondientes. Se conserva `historial/backtesting` previo.
- `src/app/calculadoras/conversor/`, `src/app/not-found.tsx`.
- `src/components/{budget,projections,goals,auth,shared}/`, `planning-dashboard.tsx`, `session-boundary.tsx`, `use-dialog-focus.ts`; componentes UI originales auxiliares.
- `src/lib/{budget,projections,persistence}/`, `auth-compat.ts`, `inflation/references.ts`; auxiliares originales de moneda.
- `scripts/verify-planning.cjs`, `docs/cobertura-finlife.md`, `docs/fase-4.md`.

Adaptados: `src/app/dashboard/page.tsx`, `globals.css`, directorio de calculadoras; `components/dashboard.tsx`, `auth-form.tsx`, navegación/footer, sección de planificación Home, componentes compartidos de guardado, NumberInput/SliderWithInput, texto de ExploreAssetView; `lib/transactions.ts`, `types/transaction.ts`, `lib/backtesting/storage.ts`, `lib/inflation/index.ts`, `firestore.rules` y README. No se añadieron dependencias en Fase 4; los cambios de package/lock que ya existían pertenecen a Fases 2/3.

## Pendiente / Fase 5

Publicar y probar reglas/Auth, comprobar flujo real y aislamiento con dos cuentas, configurar Vercel y desplegar, validar TradingView desde la red de producción, comparar visualmente con una instancia original. Proveedores de cotizaciones/históricos verificables y asistente seguro siguen sin configurar; no se presentan como funcionalidades terminadas. Sin push nuevo ni despliegue en esta fase.
