# Cobertura FinLife → FinancialLife UMAI

Referencia: [`39e957fc73a6344bd00e9e1790c044e954835e72`](https://github.com/FabrizioContrerasSarmiento/FinLife/tree/39e957fc73a6344bd00e9e1790c044e954835e72), HEAD remoto verificado el 7 de noviembre de 2026. Se inspeccionaron las 26 páginas originales antes de implementar (ver hallazgos abajo). No se modificó el repositorio original.

**Cobertura de rutas no significa equivalencia certificada de servicios.** Firebase remoto, TradingView y la prueba integral autenticada del asistente tienen pendientes explícitos. No se afirma fidelidad visual pixel a pixel.

Módulo | Ruta original | Ruta UMAI | Estado | Diferencias | Acción necesaria
--- | --- | --- | --- | --- | ---
| / | `/` | `/` | Reutilizada/adaptada | Hero, concepto, herramientas, pasos y CTA originales; se conservan extensiones educativas de Fase 2 y se conectan presupuesto/metas. No se repuso publicidad con cifras sin verificar. | Comparación visual final contra una instancia original. |
| /alertas | `/alertas` | `/alertas` | Pantalla y lógica Java adaptadas | Recordatorio mensual de aportes, vencimientos a 90 días, objetivo alcanzado y presupuesto sin revisar 30 días. Se generan desde planes reales y se deduplican/persisten por UID; leído/descartado y preferencias. | Prueba remota pendiente; reviewReminders carece de regla de generación también en Java. |
| /asistente | `/asistente` | `/asistente` | Migrado con OpenRouter gratuito e integración contextual | Interfaz, prompt, filtro educativo, respuesta única y fallback originales; herramientas con contexto mínimo visible y consentimiento por envío. Las simulaciones públicas pueden consultar sin login; la pantalla personal conserva sesión. | Cargar variables por entorno y probar el flujo completo; ver [Fase 4.5](fase-4-5.md). |
| /backtesting | `/backtesting` | `/backtesting` | Migrado en Fase 3, conservado | Aporte periódico, capital inicial, cartera diversificada y comparación; comisiones/impuestos no implementados en la referencia. Demo opt-in, sin look-ahead; filtros/validaciones previos conservados. | Probar guardado existente tras publicar reglas; históricos reales pendientes de proveedor. |
| /calculadoras | `/calculadoras` | `/calculadoras` | Directorio original reutilizado | Buscador/filtros y todas las calculadoras originales, incluido conversor. UMAI añade préstamos con motor original. | Comprobar enlaces desde Home/Header. |
| /calculadoras/ahorro | `/calculadoras/ahorro` | `/calculadoras/ahorro` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/auto | `/calculadoras/auto` | `/calculadoras/auto` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/conversor | `/calculadoras/conversor` | `/calculadoras/conversor` | Migrado; modo manual educativo | Motor Money/ExchangeRate original. Sin tasa precargada. Fuente/fecha declaradas obligatorias; reset de tasa al cambiar par. No hay verificación externa ni conversión con cotización real automática. | Conectar proveedor verificable solo si se decide; no presentar simulación manual como cotización validada. |
| /calculadoras/fondo-emergencia | `/calculadoras/fondo-emergencia` | `/calculadoras/fondo-emergencia` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/inflacion | `/calculadoras/inflacion` | `/calculadoras/inflacion` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/interes-compuesto | `/calculadoras/interes-compuesto` | `/calculadoras/interes-compuesto` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/jubilacion | `/calculadoras/jubilacion` | `/calculadoras/jubilacion` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/objetivo | `/calculadoras/objetivo` | `/calculadoras/objetivo` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /calculadoras/viaje | `/calculadoras/viaje` | `/calculadoras/viaje` | Migrado en Fase 2, conservado | Fórmulas, parámetros y gráficos originales. Simulación pública. El original no guarda estas calculadoras individualmente; guardado gestionado por planificador/proyecciones. | Verificación manual detallada en fase-2.md. |
| /cuenta | `/cuenta` | `/cuenta` | Pantalla original adaptada | Email/fecha, logout, cambio de contraseña con reautenticación y eliminación explícita de datos y usuario. Google administra su contraseña. | Probar con cuenta descartable; borrado de datos y Auth no es una única transacción. |
| /dashboard | `/dashboard` | `/dashboard` | Implementado; datos remotos pendientes de probar | Pantalla original de planes/actividad, ABM de movimientos y progreso visual de metas con ahorrado, restante y porcentaje. Solo datos de Firestore. | Publicar reglas y probar con dos cuentas. |
| /forgot-password | `/forgot-password` | `/forgot-password` | Pantalla original adaptada | Mismo formulario; envío mediante Firebase Auth. Errores de red visibles. | Configurar plantillas/dominio y comprobar recepción de correo. |
| /health | `/health` | `/health` | Adaptación de infraestructura | Layout/indicadores originales; diagnóstico local del SDK. No consulta Java/PostgreSQL/Redis ni declara conexión real sin comprobar. | Verificación remota manual en Firebase. |
| /historial | `/historial` | `/historial` | Pantalla original adaptada | Filtros, resumen, abrir, archivar objetivos y eliminar planes. Unifica objetivos/presupuestos/proyecciones/backtests originales y existentes. | Probar datos reales y aislamiento. |
| /inversiones | `/inversiones` | `/inversiones` | Migrado en Fase 3, conservado | Educación y categorías del original. | Sin proveedor adicional requerido. |
| /login | `/login` | `/login` | Funcionalidad conservada | Firebase email/password y Google. Se conserva el formulario UMAI de Fase 1, no es réplica visual exacta del formulario Java. Nuevo enlace de recuperación. | Prueba de acceso real y revisión visual final. |
| /planificador | `/planificador` | `/planificador` | Migrado con meta y seguimiento completo | Plantillas originales, hitos, escenarios, What-If y gráficos. Progreso real, historial de aportes, restante, fecha estimada y pausa/reactivación. Auto, viaje, retiro, emergencia y objetivo especializado crean metas en la misma colección. | Validar CRUD y aislamiento en Firebase. |
| /presupuesto | `/presupuesto` | `/presupuesto` | Migrado e integrado | Estructura, distribución 50/30/20, What-If y proyección originales. Alta/edición/baja de partidas, vínculos a metas, mes y comparación real. Inicio vacío; ejemplo explícito. Sin localStorage automático. | Validar persistencia y comparación con movimientos de la misma moneda/mes. |
| /proyecciones | `/proyecciones` | `/proyecciones` | Migrado con guardado completo | Evolución nominal/real, sensibilidad, escenarios, tabla anual, ahorro creciente y retiro originales. Guarda parámetros/edades/SWR; importa presupuesto guardado en igual moneda. Se quitaron conversiones ARS/USD arbitrarias. | Probar reapertura y edición, incluida pestaña retiro. |
| /registro | `/registro` | `/registro` | Funcionalidad conservada | Formulario UMAI de Fase 1, Firebase y confirmación de contraseña. Diferencia visual documentada; no se rehízo autenticación. | Verificar proveedores Firebase. |
| /simulador-inversiones | `/simulador-inversiones` | `/simulador-inversiones` | Ruta original conservada | Alias de /mercados, con explorar activo, comparar activos y cartera. Simulaciones sobre series de demostración, sin fuente histórica verificable configurada. | Verificación externa de datos, no reemplazar con cifras inventadas. |

## Componentes compartidos y rutas extra

- Header/Footer únicos en layout global, con fuentes locales Manrope/DM Mono, logo FL, identidad naranja/azul/blanco y navegación conectada. Marca FinancialLife UMAI; hamburguesa hasta 1023 px para evitar colisión del menú ampliado. Son adaptaciones del original, no una certificación visual 1:1.
- `/mercados`: ruta UMAI para el simulador; `/historial/backtesting`: historial específico conservado; `/calculadoras/prestamos`: interfaz de Fase 2 con fórmula original. No se eliminaron rutas anteriores.
- Monedas: mismo registro original de 16 códigos (10 en selector principal): ARS, USD, BRL, CLP, UYU, PYG, BOB, PEN, COP, MXN; extensiones CRC, DOP, GTQ, HNL, NIO, VES. Mismos símbolos/decimales y clases Money/ExchangeRate. No hay conversión automática en presupuestos ni movimientos.
- Vivienda/casa no tiene calculadora independiente en la referencia: es la plantilla HOME del planificador. No se inventó otra ruta ni fórmula.
- Calculadoras individuales: el componente original de invitado tampoco guarda sus entradas. No se declara historial de estas calculadoras. Guardado completo disponible en metas, presupuesto, proyecciones y backtesting.

## Auditoría inicial y resultado

Al iniciar faltaban planificador, presupuesto, proyecciones/retiro, conversor, cuenta, recuperación, historial unificado, alertas, asistente y diagnóstico. Dashboard mostraba solamente movimientos. Se reutilizaron los componentes originales para cerrar esas diferencias; Java se reemplazó por adaptadores Firebase y la lógica determinista de recordatorios.

Comparación de archivos con la referencia: 6 módulos de cálculo/tipos/categorías de presupuesto idénticos (storage adaptado), 4 módulos de proyecciones idénticos (types ampliado para guardar retiro), 6 de metas, 6 de monedas y 22 del motor financiero idénticos. No se alteraron las fórmulas de estos motores. Las salvaguardas de inversiones/backtesting de Fase 3 se mantienen documentadas en fase-3.md.

## Diferencias todavía abiertas

1. Auth visual de Fase 1 y extensiones de Home se conservaron. No se promete réplica visual exacta; se verificó el responsive de las pantallas públicas nuevas.
2. Firebase Auth/Firestore: implementación local terminada, publicación de reglas y prueba real entre dos cuentas pendientes. El emulador no pudo descargar su JAR por la red del entorno.
3. TradingView: widget oficial existente; Chromium reportó `net::ERR_TUNNEL_CONNECTION_FAILED` para el script. Verificación en otra red pendiente.
4. Históricos de inversiones son demostraciones del original; faltan cotizaciones/históricos verificables. Conversor manual identifica procedencia declarada, no verificada por la aplicación.
5. Asistente: servicio y prueba real directa terminados; falta verificar el flujo integral con una cuenta Firebase real. `openrouter/free` puede seleccionar distintos modelos gratuitos y el límite en memoria es por instancia.
6. No se verificó acceso con lectores de pantalla ni todos los estados autenticados en navegador. Los diálogos principales tienen foco, Escape y recorrido Tab; historial conserva su modal original.

## Guardado universal y acceso público (9 de noviembre de 2026)

- Movimientos permanece privado y requiere sesión; las calculadoras, planificadores, presupuesto, proyecciones, inversiones y backtesting se pueden abrir y usar sin login.
- Se agregó guardado a interés compuesto, ahorro, inflación, préstamos, conversor, auto, viaje, jubilación, fondo de emergencia, objetivo financiero, exploración/comparación de activos y carteras.
- El planificador general, presupuesto, proyecciones y backtesting conservan y reutilizan su persistencia original.
- `/mis-guardados` centraliza los registros existentes y los nuevos resultados, con apertura, restauración de configuración, búsqueda, filtros, renombrado y eliminación.
- El borrador previo al login se conserva en `sessionStorage`; la URL contiene únicamente la ruta de retorno y nunca los datos financieros.
- Se agregaron reglas locales para `users/{uid}/savedItems`. Su publicación y la prueba remota entre dos cuentas siguen pendientes. Detalle: [guardado-universal.md](guardado-universal.md).

## Fase 4.5: metas visuales e IA contextual (11 de noviembre de 2026)

- Auto, viaje, retiro, fondo de emergencia y objetivo personalizado crean metas persistentes; vivienda continúa en la plantilla HOME existente.
- Dashboard, Mis guardados y planificador muestran el mismo progreso derivado de capital inicial más historial de aportes, sin conversiones ni rendimientos implícitos.
- Calculadoras, planificadores, metas, presupuesto, proyecciones, inversiones/carteras y backtesting incluyen análisis contextual con consentimiento por envío.
- El contexto exacto se muestra antes del POST y excluye identificadores/campos secretos. Las simulaciones públicas no requieren login.
- Implementación, fórmulas, pruebas y pendientes: [fase-4-5.md](fase-4-5.md).
