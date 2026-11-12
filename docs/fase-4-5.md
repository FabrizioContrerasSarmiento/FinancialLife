# Fase 4.5 — metas visuales e IA contextual

Fecha de implementación local: 11 de noviembre de 2026. No se hizo push, deploy ni publicación de reglas.

## Funcionalidades agregadas

Las metas persistidas muestran nombre, categoría, moneda, monto objetivo, monto ahorrado, porcentaje, barra de progreso, dinero restante, aporte mensual, fecha estimada y estado (`ACTIVO`, `COMPLETADO`, `PAUSADO` o `ARCHIVADO`). Permiten registrar y eliminar aportes con confirmación, pausar/reactivar y editar los datos desde el planificador general. El historial completo conserva fecha, importe, nota y moneda.

Los planificadores de auto, viaje, jubilación/retiro, fondo de emergencia y objetivo personalizado ahora ofrecen `Guardar meta` además de conservar el guardado histórico de la simulación. Vivienda y las categorías generales se crean mediante las plantillas ya existentes del planificador `/planificador`; no se creó otro planificador. El borrador de un visitante se conserva en `sessionStorage` durante el login y requiere confirmación antes de escribir.

Dashboard y Mis guardados reutilizan `users/{uid}/goals`: muestran el avance calculado y abren `/planificador?id=...` para recuperar y editar la configuración. La eliminación desde Mis guardados conserva la confirmación existente y borra también la subcolección de aportes.

## Componentes y servicios reutilizados

- `SavePlanButton`, `GuestSavePrompt` y el borrador del guardado universal para autenticación y retorno.
- `persistenceService` y `users/{uid}/goals`, sin un segundo repositorio de metas.
- `GoalTracking` como vista visual y editor del historial.
- `UniversalSaveButton` como punto común de calculadoras, planificadores e inversiones.
- El Route Handler `/api/asistente`, el proveedor `openrouter.ts`, la allowlist de modelos gratuitos y el rate limit existentes.
- Motores financieros originales para todos los resultados proyectados. La IA solo recibe y explica sus salidas.

## Fórmulas de seguimiento real

El progreso persistente no aplica rendimientos, inflación ni tipo de cambio:

```text
aporte_registrado = suma de documentos de contributions en la moneda de la meta
monto_ahorrado = capital_inicial_persistido + aporte_registrado
restante = max(0, objetivo - monto_ahorrado)
progreso = min(100, monto_ahorrado / objetivo × 100)
meses_estimados = ceil(restante / aporte_mensual)
```

Si el restante es cero, la fecha es la actual. Si el aporte mensual es cero o insuficiente para calcular un plazo finito, se muestra `Sin estimación`. La fecha suma meses calendario sin inventar tasas. El capital inicial se cuenta una vez desde el documento padre y cada aporte una vez desde su documento hijo; registrar un aporte no modifica el capital inicial.

La conversión desde planificadores usa sus resultados originales: costo total y ahorro mensual requerido en auto; presupuesto estimado y ahorro requerido en viaje; fondo recomendado y aporte elegido en emergencia; capital objetivo, edades, aporte y tasa ingresada en retiro; parámetros completos del objetivo personalizado. Los planificadores que no incluyen inflación o rendimiento persisten cero, no un supuesto nuevo.

## Modelo Firestore

```text
users/{uid}/goals/{goalId}
  name, selectedType, currency, targetAmount, currentAmount
  periodicContribution, targetMonths, deadlineYears
  assumedInflation, assumedReturnRate, status
  unit, createdAt, updatedAt

users/{uid}/goals/{goalId}/contributions/{contributionId}
  amount, currency, contributionDate, note, unit, createdAt
```

Las reglas existentes validan propietario, campos, moneda y estado; una contribución debe usar la misma moneda que su meta. No fue necesario agregar una colección ni ampliar el contrato de reglas. Las reglas locales no se desplegaron y el aislamiento entre dos cuentas sigue pendiente de prueba remota.

## Integración con OpenRouter y privacidad

`AIAnalyzeButton` está disponible en resultados de calculadoras, planificadores, metas, presupuesto, proyecciones, inversiones/carteras y backtesting cuando existe un resultado interpretable. No se agregó a directorios ni páginas informativas.

Cada apertura construye un contexto mínimo de campos escalares, con herramienta y ruta de origen. Arrays grandes se reducen a su cantidad. Las claves que parezcan UID, email, token, contraseña, secreto o API key se excluyen. El modal muestra el texto exacto antes del envío, permite explicar, comparar o pedir sugerencias educativas, y exige una casilla de consentimiento para cada POST; se desmarca después de cada respuesta. Cancelar no envía nada.

Las simulaciones locales pueden analizarse sin login. Si hay una sesión, el token se verifica para asignar el límite al usuario; sin sesión se limita por dirección de red. La identidad solo se usa localmente para el límite y no se incluye en el prompt. La clave `OPENROUTER_API_KEY` continúa en `server-only`; el servidor rechaza modelos pagos, limita tamaño/longitud, usa timeout y traduce errores del proveedor sin exponer secretos. Los fallos transitorios del router gratuito (red/5xx, timeout o respuesta inválida) se reintentan una sola vez; configuración, autenticación y límite 429 no se reintentan.

## Pruebas ejecutadas

```text
npx tsc --noEmit
node scripts/verify-phase-4-5.cjs
node scripts/verify-planning.cjs
node scripts/verify-assistant.cjs
node scripts/verify-assistant.cjs --live
```

Resultados: TypeScript correcto; 21 aserciones de Fase 4.5, 21 de planificación y 49 sintéticas del asistente. La ejecución real sumó dos comprobaciones y OpenRouter respondió correctamente mediante `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` (51 en total). Se comprobaron suma sin doble conteo, restante, porcentaje, fecha, `Sin estimación`, mapeo de planificadores, minimización de campos privados, acceso público al endpoint, consentimiento, reintento transitorio, modelo gratuito, límites y fallbacks.

El ESLint dirigido a todos los archivos TypeScript/TSX modificados pasó. `npm run lint` global continúa fallando por `@typescript-eslint/no-require-imports` en los scripts `.cjs` históricos de verificación; no reportó errores en el código de la aplicación. El nuevo script incluye la excepción local correspondiente.

## Pendientes reales

1. Publicar `firestore.rules` y probar creación, edición, aportes, pausa, reapertura y eliminación con dos cuentas Firebase descartables.
2. Repetir la prueba `--live` en cada entorno futuro y verificar el flujo completo desde navegador; la llamada real local ya pasó.
3. Revisión responsive y accesible final con sesión real, especialmente modales, teclado y textos extensos.
4. Para despliegues con varias instancias, reemplazar o complementar el rate limit en memoria con uno compartido/de plataforma.
