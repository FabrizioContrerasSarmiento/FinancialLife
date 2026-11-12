# Guardado universal de FinancialLife

Fecha de implementación: 9 de noviembre de 2026.

## Alcance

Todas las calculadoras, planificadores y simuladores continúan disponibles sin autenticación. La cuenta se solicita al intentar persistir información o al abrir `/mis-guardados`. La sección Movimientos es privada y requiere una sesión iniciada.

### Calculadoras con guardado de parámetros y resultado

- Interés compuesto.
- Ahorro mensual.
- Inflación y poder adquisitivo, incluidos los escenarios configurados.
- Préstamos y tabla de amortización.
- Conversor de monedas, con tasa, fuente y fecha devueltas por la consulta.

### Planificadores con guardado

- Compra de auto.
- Viajes.
- Jubilación y retiro.
- Fondo de emergencia.
- Objetivo financiero.
- Planificador general y sus plantillas de viaje, auto, vivienda, emergencia, educación y retiro.

### Otros sistemas cubiertos

- Presupuesto personal: reutiliza `users/{uid}/budgets` y sus partidas.
- Proyecciones: reutiliza `users/{uid}/projections`.
- Backtesting: reutiliza `users/{uid}/backtests`.
- Exploración de activos, comparación y cartera: usan el guardado universal.
- Movimientos: permanece como sección privada y reutiliza `users/{uid}/transactions`; no se expone ni se carga sin sesión.

## Herramientas sin guardado

- Directorios, contenidos educativos y fichas informativas que no producen una configuración reutilizable.
- Widget externo de TradingView: se consulta como fuente independiente y no genera una simulación propia de FinancialLife.
- Alertas, asistente, perfil y salud: son funciones de cuenta o diagnóstico, no herramientas de cálculo.

## Componentes y servicios

- `UniversalSaveButton`: adapta resultados nuevos al flujo de guardado existente.
- `SavePlanButton`: conserva un borrador versionado en `sessionStorage`, solicita login solo al guardar, restaura el trabajo y abre la confirmación sin guardar automáticamente.
- `GuestSavePrompt`: ofrece Iniciar sesión y Crear cuenta con retorno a la herramienta.
- `saved-items.ts`: valida, crea, consulta, renombra y elimina guardados universales.
- `/mis-guardados`: combina las colecciones existentes con `savedItems`, y permite buscar, filtrar, abrir, renombrar y eliminar.

## Firestore

Los sistemas existentes no se duplicaron:

| Datos | Ruta |
| --- | --- |
| Metas y planificadores generales | `users/{uid}/goals/{id}` |
| Presupuestos | `users/{uid}/budgets/{id}` |
| Proyecciones | `users/{uid}/projections/{id}` |
| Backtesting | `users/{uid}/backtests/{id}` |
| Movimientos | `users/{uid}/transactions/{id}` |
| Calculadoras y configuraciones de inversión nuevas | `users/{uid}/savedItems/{id}` |

Cada documento de `savedItems` incluye nombre, identificador y etiqueta de herramienta, categoría, ruta permitida, moneda, resumen, versión, fechas y dos JSON limitados: parámetros y resultado histórico. El cliente nunca recibe ni envía un UID para decidir permisos: la referencia se construye con `auth.currentUser.uid` y las reglas exigen `request.auth.uid == uid`.

`firestore.rules` incorpora validación de claves, tamaños, moneda, herramienta, ruta, versión y timestamps para `savedItems`. Las reglas fueron modificadas localmente, pero **no se desplegaron**.

## Flujo de autenticación

1. El visitante usa la herramienta y calcula normalmente.
2. Al pulsar Guardar, el borrador se guarda en `sessionStorage` con versión, clave de herramienta y ruta.
3. Se muestra: "Iniciá sesión o creá una cuenta para guardar este resultado".
4. Login o registro recibe solo la ruta de retorno mediante `next`; los datos financieros no viajan en la URL.
5. Al volver, se restauran los parámetros y se abre el formulario de nombre.
6. El usuario confirma. Recién entonces se escribe en Firestore.
7. Reabrir desde Mis guardados restaura parámetros; el resultado guardado permanece como histórico. Si el usuario recalcula y vuelve a guardar, se crea un documento nuevo y no se pisa el histórico anterior.

## Pruebas realizadas

- `npx tsc --noEmit`: correcto.
- ESLint dirigido a los componentes modificados: correcto tras corregir efectos y texto JSX.
- `npm run lint`: ejecutado; sigue fallando por scripts `.cjs` preexistentes con `require()` (`verify-assistant`, `verify-exchange-rates`, `verify-finance`, `verify-investments` y `verify-planning`). No se modificaron porque no pertenecen a este alcance.
- Pruebas puntuales: 12 aserciones financieras, 21 de planificación, 23 de inversiones/backtesting y 19 de cotizaciones; todas correctas.
- Servidor local: `/movimientos` quedó protegido por `SessionBoundary`; `/calculadoras/interes-compuesto`, `/mercados` y `/mis-guardados` respondieron HTTP 200.
- Revisión estática de rutas públicas, referencias bajo UID, restauración por sesión y enlaces de navegación.

## Pendientes

- Publicar `firestore.rules` en el proyecto Firebase autorizado.
- Ejecutar pruebas integrales con dos cuentas Firebase reales para demostrar aislamiento remoto, incluidas lectura cruzada denegada, renombrado y eliminación.
- Ejecutar el recorrido visual autenticado en escritorio y móvil contra una instancia con credenciales Firebase válidas. La automatización visual local no estuvo disponible: fallaron tanto el canal nativo de Windows como el host del navegador integrado.
- Las conversiones reabiertas recalculan con la cotización vigente, mientras Mis guardados conserva la tasa y resultado históricos originales.
