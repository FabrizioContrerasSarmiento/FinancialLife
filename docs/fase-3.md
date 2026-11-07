# Fase 3 — Inversiones, TradingView y backtesting

Referencia migrada: `FabrizioContrerasSarmiento/FinLife`, commit `39e957fc73a6344bd00e9e1790c044e954835e72`. El primer análisis sobre `2cb2249` quedó superado por este nuevo push. El código original no se modificó.

## Funcionalidades y origen

- `/inversiones`: lista y detalle educativos originales de categorías; comparación de perfiles, ventajas, riesgos y widget por instrumento.
- `/mercados`: integración de los componentes originales `InvestmentHeader`, `ExploreAssetView`, `CompareAssetsView`, `PortfolioSimulatorView` y `AssetCatalogModal`. Catálogo con búsqueda y filtros, gráficos, comparación de activos y carteras ponderadas.
- `/simulador-inversiones`: sirve la misma vista que `/mercados` para que los componentes de simulación originales queden accesibles (la referencia redirigía a educación de inversiones).
- `/backtesting`: configuración, métricas, evolución, drawdown/recuperación, comparación, explicaciones y análisis what-if del original. Estrategias: DCA, capital inicial, cartera diversificada y comparación DCA/capital inicial. Frecuencias mensual, trimestral y anual; períodos 3 años, 5 años, todos y personalizado.
- `/historial/backtesting`: historial privado de parámetros guardados explícitamente, con apertura, edición y eliminación. Se sustituyó la persistencia Java por Firebase SDK. No se copió el backend Java ni se rehízo Auth.

Header/Footer siguen siendo los globales. Se añadieron enlaces en navegación, pie y sección de inversiones de Home. No hay cambios en el ABM de movimientos.

## TradingView y datos

Se reutiliza el widget oficial **Advanced Chart** mediante `https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js`. Se monta solo en cliente, conserva símbolos/configuración original y toolbar con temporalidades, y limpia script, contenido y callback de error al desmontar. Incluye atribución enlazada a TradingView, fallback cuando falta símbolo y reintento tras error de script. No extrae datos del iframe ni usa scraping/APIs privadas. Solo transmite el símbolo/configuración del gráfico, nunca los montos de la simulación.

La disponibilidad y demora de cotizaciones del widget dependen de TradingView y del mercado. No se promete tiempo real. En este entorno, el acceso al script oficial fue rechazado por el proxy con HTTP 403: queda pendiente comprobar la interacción real en un navegador con acceso al servicio. Para usar el widget en un entorno con red restringida deben habilitarse los destinos oficiales que solicite TradingView, comenzando por `s3.tradingview.com` y `www.tradingview.com`.

Los motores locales usan únicamente las series de ejemplo incluidas en el original, con fechas 2020–2025. No se verificó su procedencia como históricos oficiales y no se generaron precios adicionales. No hay proveedor externo configurado (`MARKET_DATA_BASE_URL`/`MARKET_DATA_API_KEY` ausentes), ni nuevos secretos requeridos. El catálogo es estático; sus datos no son cotizaciones actuales. No se trasladó el adaptador externo sin configurar ni las rutas API que las vistas originales no consumen.

Backtesting muestra inicialmente la falta de históricos verificados. Para calcular, el visitante debe activar expresamente las series de demostración. SPY, QQQ, AGG y GLD tienen 61 observaciones mensuales completas. AL30 y MERVAL tienen huecos en la referencia: se informa la falta de datos y no se interpolan ni sustituyen precios. TradingView puede igualmente mostrar su gráfico si el símbolo está disponible.

## Correcciones necesarias respecto de la referencia

Se conservan las fórmulas centrales, con validaciones adicionales de montos finitos, configuración, fechas y alineación de series. Las carteras del original alineaban por índice, incluso con fechas distintas: ahora se rechaza una selección sin fechas coincidentes. El rango personalizado también se aplica a carteras, donde el original lo ignoraba. No se emplean precios futuros ni se rellena una serie con el último valor de otra fecha. Los estados de error no conservan resultados anteriores visibles.

No se mezclan monedas para simular sin tipos de cambio: cambiar denominación no convierte precios. Las métricas conservan el criterio original sobre saldos con aportes: CAGR/volatilidad/drawdown no equivalen a una rentabilidad TIR ajustada por flujos. El original no incluye comisiones, impuestos, slippage ni dividendos separados; esas limitaciones están visibles. La comparación lump sum con el mismo total presupone disponibilidad de todo ese capital desde el inicio. No hay garantías de rendimiento.

## Firestore

Los parámetros se guardan únicamente al pulsar Guardar, bajo `users/{uid}/backtests/{id}`. Documento: `name`, `config`, `createdAt`, `updatedAt`. Configuración estructurada: estrategia, capital/aporte, frecuencia, moneda, activo, hasta seis asignaciones, período/fechas y modo de comparación. No se guardan cotizaciones, resultados, tokens ni contraseñas.

Las reglas agregan acceso por UID, campos permitidos, tipos, enums, límites de montos/tamaños y timestamps. La colección de movimientos mantiene sus reglas previas. AuthContext controla la UI; las reglas controlan el acceso real a datos.

**Publicación manual pendiente:** guardar el archivo no publica reglas. Con una cuenta autorizada:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project financiallife-e5050
```

No se publicaron reglas, no se hizo deploy ni se escribieron datos de prueba en Firebase. La descarga del emulador permanece bloqueada por el entorno; aislamiento real y guardado deben verificarse después de publicar las reglas. No se afirma una validación ejecutada en el emulador.

## Comprobaciones y guía manual

Comprobaciones ejecutadas: TypeScript, lint acotado a los adaptadores relevantes y `node scripts/verify-investments.cjs` (23 aserciones). Casos: DCA, drawdown, no modificación del pasado al agregar datos futuros, configuraciones inválidas, fechas desalineadas, ausencia de datos y rango personalizado de cartera. Las nueve rutas comprobadas por HTTP respondieron 200 con un único Header/Footer, incluido el alias del simulador. HTTP no valida la interacción del navegador ni Auth/Firestore remotos. Sin build, lint global ni suites completas.

1. `npm run dev`; abrir `/inversiones`, elegir categoría y volver al listado. Probar el widget, temporalidades, cambio de categoría, navegación atrás y fallo de red.
2. `/mercados`: buscar AAPL, SPY y activos argentinos; cambiar filtros. AAPL no tiene serie local: debe verse falta de datos, no una simulación fabricada. Elegir SPY/USD para simulación educativa.
3. Comparar SPY/QQQ/AGG/GLD; cambiar período. En carteras ajustar pesos al 100%; una suma inválida no debe mostrar resultados. AL30/MERVAL deben indicar series insuficientes.
4. `/backtesting`: comprobar que no hay resultados antes de activar la demostración. Probar los cuatro modos, frecuencia, 3Y/5Y y fechas personalizadas. Cambiar a un activo sin datos y verificar que no quedan métricas del escenario anterior.
5. Visitante: Guardar invita a registrarse. Con sesión y reglas publicadas: guardar, abrir `/historial/backtesting`, editar parámetros, guardar y eliminar. Probar otra cuenta: no debe acceder a los documentos del primer UID.
6. Probar móvil, tablet y escritorio: menú, modales, selector de activos, tablas y gráficos. La revisión visual/interactiva en navegador queda pendiente.
7. Repetir login y ABM de movimientos para comprobar la integración después de publicar las reglas.

## Archivos

Creados: `src/app/{inversiones,mercados,simulador-inversiones,backtesting,historial/backtesting}/`, `src/components/{investment,backtesting,persistence}/`, `src/components/ui/{button,concept-help,slider-with-input}.tsx`, `src/lib/{investment,backtesting}/`, `scripts/verify-investments.cjs`, `docs/fase-3.md`.

Modificados para integración: `firestore.rules`, navegación y Footer globales, `src/components/landing/planning-section.tsx`, `src/app/globals.css`, `README.md`, `docs/fase-3-referencia.md`. Las dependencias existentes bastaron; no se agregaron paquetes de Fase 3.

Pendiente: proveedor de históricos verificados, validación interactiva de TradingView y flujo remoto de persistencia/reglas. No se implementaron asistente IA, pagos ni monetización. Los cambios previos de Fase 2 se preservaron.
