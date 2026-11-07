# Correcciones pre-Fase 5

Trabajo local sobre FinancialLife UMAI. No se modificó el FinLife original, no se publicaron reglas, no se hizo deploy ni push. Se conservaron motores financieros, autenticación Firebase, datos e historial existentes.

## 1. Login y registro

**Problema:** el Header ofrecía Login y Registro como accesos separados, redundantes.

**Solución:** un único acceso «Iniciar sesión» para visitantes. El formulario de Login permite alternar «Crear cuenta» e «Iniciar sesión» sin abandonar el destino pendiente. Conserva confirmación de contraseña, Firebase email/password y Google. `/registro` conserva compatibilidad y redirige a `/login?mode=register`, manteniendo el destino, como en el cambio remoto integrado antes del push. Autenticados conservan Mi cuenta, Dashboard y Cerrar sesión. El Footer deja de repetir Registro.

**Estado:** resuelto en la interfaz; los proveedores y dominios autorizados deben estar habilitados en Firebase para probar credenciales reales.

## 2. Movimientos y sesión

**Problema:** Herramientas → Movimientos apuntaba al dashboard completo, una ruta privada. Además había un enlace «Abrir Presupuesto» que apuntaba al dashboard privado aunque el presupuesto es público. La redirección de un visitante al Login es esperada; en la inspección no se encontró una redirección que ignorara el estado loading de Firebase.

**Solución:** `/movimientos` reutiliza el ABM existente dentro de `SessionBoundary`. Espera el primer resultado de `onAuthStateChanged`: durante loading no decide redirigir; con sesión renderiza los movimientos; sin sesión vuelve a Login con `next=/movimientos` y una explicación de privacidad. La creación de cuenta y Google conservan ese destino. Los enlaces de presupuesto van a `/presupuesto`, que es público. `/dashboard` sigue existiendo.

Se conserva la suscripción por usuario, el remontaje por UID y la colección derivada de `auth.currentUser.uid`; no se relajaron reglas ni se aceptan UIDs de terceros.

**Estado:** navegación/gate resueltos localmente. No se certifica haber reproducido o corregido un fallo de credenciales, persistencia o configuración remota: falta comprobar con una cuenta Firebase real que login → movimientos → recarga mantiene la sesión, y probar una segunda cuenta.

## 3. Calculadoras y planificadores

**Problema:** catálogo y Home mezclaban cálculos generales con herramientas para proyectos; cantidades y rótulos de filtros estaban fijos.

**Solución:** el mismo componente de directorio sirve dos catálogos, sin copiar cálculos ni componentes:

| Ruta | Herramientas |
| --- | --- |
| `/calculadoras` | Interés compuesto, ahorro, inflación, préstamos y conversor. |
| `/planificadores` | Auto, casa, viaje, jubilación, fondo de emergencia y metas generales. |

Casa abre `/planificador?tipo=HOME`, seleccionando la plantilla original de vivienda. Los otros planificadores reutilizan sus URLs anteriores bajo `/calculadoras/...`; esas URLs no se borraron ni se reemplazaron sus motores. Los enlaces de regreso llevan al catálogo adecuado. Header/Home/Footer diferencian los grupos; Home destaca cálculos generales y enlaza a planificadores. Presupuesto y proyecciones conservan sus funciones y accesos contextuales. Los conteos se calculan desde el catálogo filtrado.

**Estado:** resuelto; sin migración de datos ni cambios de fórmulas.

## 4. Conversor automático

**Problema:** exigía tasa, fuente y fecha manuales.

**Solución:** las únicas entradas principales son monto, moneda origen y moneda destino. Un Route Handler consulta el endpoint público sin clave `https://open.er-api.com/v6/latest/USD` de ExchangeRate-API Open Access. No envía el monto ni datos personales al proveedor. Conserva las 16 monedas del registro original; si una no tiene cotización válida, muestra indisponibilidad.

- Endpoint local: `GET /api/exchange-rates?from=USD&to=ARS`.
- URL del proveedor fija; monedas permitidas validadas. No permite URLs arbitrarias.
- Conversión cruzada mediante `rates[to] / rates[from]`, con cálculo y redondeo Money/ExchangeRate originales en el navegador.
- Valida éxito, base USD, tasa USD=1, valores finitos positivos y fecha del proveedor. Rechaza cotizaciones de más de 72 horas o fechas futuras inválidas.
- Caché de consulta de una hora, timeout de 10 segundos, error 503 sin tasa ni monto simulado. Entradas de monedas inválidas reciben 400.
- Fuente y enlace de atribución, fecha UTC y tipo de cotización se muestran como información, no como campos editables.
- Tipo: referencia indicativa diaria, no cotización oficial, dólar blue ni precio de operación; puede diferir de bancos, mercados, impuestos y comisiones.
- Cambiar el par cancela la petición anterior y oculta el resultado previo. Mismo origen/destino usa identidad monetaria (1), sin proveedor y sin atribuirle una cotización externa.

**Bloqueo real:** la red de este entorno rechazó el túnel a `open.er-api.com` con 403. El endpoint de la aplicación y Chromium devolvieron/mostraron indisponibilidad correctamente. No se obtuvo una cotización real y no se declara el proveedor validado de extremo a extremo. El formato y cálculo de éxito se probaron exclusivamente con fixtures sintéticas, identificadas como tales en las pruebas.

**Pendiente:** permitir acceso HTTPS a `open.er-api.com` desde el entorno de ejecución y verificar una respuesta real, las monedas disponibles y su fecha. En Vercel comprobar esa conectividad antes de dar el conversor por operativo. No hay API key ni variables privadas nuevas. No se agregó un proveedor pago ni un modo manual de respaldo.

Documentación del proveedor y atribución: https://www.exchangerate-api.com/docs/free.

## 5. Mercados y Backtesting

**Problema:** Mercados se titulaba «Simulador de Inversiones» y hablaba de rentabilidad e históricos, confundiendo su función con Backtesting y la procedencia de los ejemplos.

**Solución:** Mercados se presenta como exploración de activos, comparación y carteras, con sus tres modos existentes y TradingView. Backtesting explica su configuración de estrategias, aportes, período y análisis temporal. Hay enlaces contextuales entre ambos y se identifica explícitamente la demostración.

Se conservan las cuatro estrategias existentes: aportes periódicos, capital inicial, cartera diversificada y comparación de estrategias. También se conservan gráficos de evolución/aportes, métricas, drawdown y recuperación, comparación, What-If e historial Firebase. Backtesting mantiene la activación explícita de las series de demostración. No se cambiaron motores, no se convirtieron ejemplos en datos históricos reales y no se duplicaron pantallas.

**Estado:** separación de objetivos e interfaces resuelta. Históricos verificables y conectividad de TradingView continúan pendientes de la configuración/proveedores ya documentados en Fase 3/4.

## Archivos modificados/creados

- `src/components/layout/{navigation,footer}.tsx`: accesos y grupos.
- `src/components/auth-form.tsx`, `session-boundary.tsx`: registro integrado, explicación/destino de Movimientos; gate de sesión conservado.
- `src/app/movimientos/page.tsx`: ruta privada que reutiliza Transactions.
- `src/app/calculadoras/calculator.tsx`, `src/app/planificadores/page.tsx`: directorio reutilizado con catálogos separados.
- `src/app/planificador/client.tsx`: selección contextual de plantilla HOME.
- `src/components/calculators/CalculatorLayout.tsx`: regreso según grupo y opciones para el conversor sin selector duplicado ni textos de tasa manual.
- `src/components/landing/{tools-section,planning-section}.tsx`: grupos en Home.
- `src/app/calculadoras/conversor/client.tsx`, `src/app/api/exchange-rates/route.ts`, `src/lib/exchange-rates.ts`: consulta, validación, estados y conversión.
- `src/components/investment/{InvestmentHeader,market-workspace}.tsx`, `src/components/backtesting/BacktestingHeader.tsx`: propósito, procedencia y enlaces.
- `scripts/verify-exchange-rates.cjs`: comprobaciones puntuales de cotizaciones y handler.
- `README.md` y este documento.

Sin dependencias, variables Firebase, reglas ni colecciones nuevas.

## Pruebas realizadas

- TypeScript: `npx tsc --noEmit --incremental false`, sin errores.
- ESLint limitado a los archivos TypeScript/TSX afectados, sin errores ni advertencias.
- `node scripts/verify-exchange-rates.cjs`: 19 aserciones con fixtures sintéticas: conversión cruzada, inversa, fecha, monedas faltantes, base incorrecta, tasas negativas/infinitas, cotizaciones vencidas/futuras; respuestas 400, identidad sin consulta, 503 sin resultado y éxito del handler con proveedor simulado. Ninguna consulta externa en ese script.
- Chromium real a 390 px: Login alterna registro y vuelve sin cambiar la URL; Movimientos visitante redirige con destino y explicación. Calculadoras y planificadores contienen sus grupos separados. Casa, Mercados, Backtesting y conversor responden 200, sin errores JavaScript ni overflow en las visitas revisadas.
- Header a 390, 768 y 1280 px: sin Registro separado ni desbordamiento horizontal.
- URLs antiguas de auto, viaje, jubilación, emergencia, objetivo y simulador: HTTP 200. Tras integrar el cambio remoto `2fce52a`, `/registro` redirige a Login en modo registro; Chromium verificó confirmación de contraseña, alternancia de modos y conservación de `next=/movimientos`, sin errores JavaScript.
- Conversor real: error de disponibilidad del proveedor mostrado, sin importe. Conversor con respuesta sintética interceptada en la prueba: importe formateado, fuente y fecha visibles. Esto no acredita una cotización real.
- `git diff --check`: sin problemas de espacios.

Sin build, lint global ni suites completas.

## Comprobaciones manuales pendientes

1. Con una cuenta real: iniciar sesión por contraseña y Google, abrir Movimientos desde Herramientas, recargar y confirmar que no vuelve a Login. Salir y volver a ingresar con `next=/movimientos`.
2. Con cuenta B: comprobar que no ve movimientos de A. Las reglas actuales deben estar publicadas; esta corrección no las publica.
3. Desde una red con acceso al proveedor: consultar dos monedas diferentes y verificar fecha, fuente y referencia contra la respuesta pública. Probar par ausente y proveedor caído.
4. Confirmar carga del widget TradingView fuera de la restricción de red del entorno.

Implementación sin deploy. La publicación en GitHub se realiza únicamente ante la solicitud posterior del usuario.
