# FinancialLife UMAI

FinancialLife UMAI es una aplicación web educativa para personas que quieren comprender, planificar y registrar sus finanzas personales sin depender de una cuenta para realizar simulaciones. Reúne calculadoras, planificadores, presupuesto, inversiones y backtesting; la autenticación se utiliza para persistir información privada y recuperarla desde cualquier sesión del mismo usuario.

- Aplicación desplegada: [financial-life-kappa.vercel.app](https://financial-life-kappa.vercel.app)
- Repositorio configurado: [FabrizioContrerasSarmiento/FinancialLife](https://github.com/FabrizioContrerasSarmiento/FinancialLife)
- Cátedra: Programación III, UMAI

El alias público de Vercel respondió HTTP 200 durante la auditoría del 16 de noviembre de 2026. El remoto Git está configurado con la URL indicada, pero el acceso anónimo a GitHub respondió 404; por lo tanto, su visibilidad pública debe revisarse antes de la entrega.

## Problema y propuesta

Las herramientas financieras suelen estar fragmentadas entre calculadoras aisladas, aplicaciones de presupuesto y plataformas de inversión. También pueden exigir registro antes de permitir una primera exploración. FinancialLife busca reducir esa fricción mediante una experiencia unificada y educativa:

- las simulaciones y herramientas principales son públicas;
- los supuestos, monedas, tasas y fuentes se muestran de forma explícita;
- el guardado es opcional y se asocia al usuario autenticado;
- los resultados se presentan como estimaciones, no como promesas ni recomendaciones financieras.

## Objetivos

1. Facilitar cálculos financieros frecuentes con entradas comprensibles y validación.
2. Integrar metas, presupuestos, proyecciones, movimientos e inversiones en una misma navegación.
3. Permitir registro e inicio de sesión mediante Firebase Authentication con email/contraseña y Google.
4. Persistir cada dato privado bajo el UID de su propietario en Cloud Firestore.
5. Explicar resultados mediante un asistente educativo, con consentimiento previo y sin reemplazar los motores de cálculo.
6. Aplicar App Router, componentes reutilizables, Context, hooks, formularios, estados de carga/error/vacío y Route Handlers.

## Funcionalidades principales

### Uso público

- Calculadoras de interés compuesto, ahorro, inflación, préstamos, auto, viaje, jubilación, fondo de emergencia y objetivos.
- Conversor de monedas con una cotización externa de referencia.
- Planificador de metas, presupuesto mensual y proyecciones de largo plazo.
- Exploración y comparación de activos, simulación de carteras y gráficos de TradingView.
- Backtesting educativo con aportes periódicos, capital inicial, carteras y comparación de estrategias.
- Asistente contextual flotante en las herramientas. Antes de enviar parámetros o resultados a OpenRouter muestra el contexto y solicita consentimiento.

### Con cuenta

- Registro e inicio de sesión con email/contraseña o Google; recuperación de contraseña y cierre de sesión.
- CRUD de movimientos, metas y aportes, presupuestos, proyecciones, backtests y resultados guardados.
- Biblioteca unificada en `/mis-guardados`, historial, alertas, dashboard y gestión de cuenta.
- Recuperación de parámetros guardados al volver a abrir la herramienta de origen.

Las operaciones financieras reales, transferencias, pagos y custodia de fondos no forman parte del proyecto.

## Benchmark

| Plataforma | Problema que resuelve y público | Referencia tomada | Diferencia de FinancialLife |
| --- | --- | --- | --- |
| [Wallet by BudgetBakers](https://support.budgetbakers.com/hc/en-us/articles/12212428113810-What-is-the-Wallet-app) | Seguimiento de gastos, presupuestos, objetivos e informes para finanzas personales; admite carga manual y sincronización bancaria. | Organización de movimientos, presupuestos, metas y lectura rápida del estado financiero. | FinancialLife no se conecta a bancos ni mueve dinero; prioriza simuladores educativos públicos y supuestos explícitos. |
| [Fintual](https://fintual.com/) | Plataforma regulada de inversión con alternativas por plazo, reserva y jubilación. | Lenguaje accesible, organización de objetivos y explicación de inversión para personas no expertas. | FinancialLife no administra inversiones: calcula escenarios hipotéticos y separa los cálculos de cualquier orientación generada por IA. |
| [Portfolio Visualizer](https://www.portfoliovisualizer.com/backtest-portfolio) | Construcción y comparación de carteras históricas, métricas de riesgo, drawdown, aportes y rebalanceo. | Comparación de estrategias, evolución histórica y advertencias sobre resultados hipotéticos. | FinancialLife ofrece un catálogo acotado y una experiencia en español integrada con planificación personal; no pretende igualar su cobertura de activos o métricas. |

## Tecnologías

- Next.js 16.4.5 con App Router, Cache Components y Partial Prefetching.
- React 19.3 y TypeScript 5.
- Tailwind CSS 4 y componentes propios; Recharts para visualizaciones.
- Firebase Authentication y SDK Web de Cloud Firestore.
- OpenRouter para el asistente educativo, mediante un Route Handler y una clave solo de servidor.
- API de estadísticas del BCRA, ExchangeRate-API Open Access y widget de TradingView.
- Vercel como plataforma del despliegue existente.

## Arquitectura general

```mermaid
flowchart LR
    U[Usuario o visitante] --> UI[Next.js App Router\nServer + Client Components]
    UI --> AUTH[Firebase Authentication]
    UI --> FS[Cloud Firestore\nusers/uid/...]
    FS --> RULES[Reglas por UID\ny validación de esquema]
    UI --> API[Route Handlers /api/*]
    API --> OR[OpenRouter]
    API --> BCRA[BCRA]
    API --> FX[ExchangeRate-API]
```

Responsabilidades principales:

- `src/app`: rutas, metadata, estados `loading`/`error` y Route Handlers.
- `src/components`: interfaz reutilizable, navegación, autenticación, guardado, metas, presupuesto, inversión y backtesting.
- `src/lib/finance`, `src/lib/goals`, `src/lib/budget`, `src/lib/projections`, `src/lib/backtesting`: cálculos y validaciones de dominio.
- `src/lib/persistence`: acceso del cliente a colecciones privadas de Firestore.
- `src/lib/assistant` y `src/lib/server`: minimización del contexto, validación, sesión opcional, rate limit y conexión de servidor con OpenRouter.
- `firestore.rules`: autorización por UID y restricciones de campos, tipos y rangos.

## React y Next.js utilizados realmente

### Server Components

Los `page.tsx` y `layout.tsx` son Server Components por defecto. Definen metadata, componen páginas y mantienen en servidor la estructura que no necesita APIs del navegador. Ejemplos: `src/app/layout.tsx`, las páginas de calculadoras y los wrappers de historial, cuenta y presupuesto.

### Client Components, hooks y Context

Los archivos interactivos usan `"use client"` para formularios, Firebase, efectos y gráficos. Se utilizan:

- `useState` para formularios, resultados, modales y estados de petición;
- `useEffect` para observar la sesión, cargar datos y limpiar suscripciones;
- `useMemo`, `useCallback` y `useRef` en filtros, restauración y cálculos derivados;
- hooks propios como `useAuth` y `useDialogFocus`;
- `AuthContext` para la sesión global y `CurrencyContext` para preferencias monetarias donde corresponde.

### Formularios

Login, registro, recuperación de contraseña, movimientos, metas, presupuesto, proyecciones y calculadoras usan formularios controlados del cliente con validación antes de escribir. Firestore vuelve a validar el esquema mediante reglas; la interfaz no es la frontera de seguridad.

### Route Handlers y Server Actions

Se utilizan tres Route Handlers:

- `POST /api/asistente`: valida tamaño y esquema, exige consentimiento, aplica rate limit, verifica el token Firebase cuando existe y consulta OpenRouter.
- `GET /api/indicadores`: consulta y valida series del BCRA.
- `GET /api/exchange-rates`: consulta y valida cotizaciones de referencia.

No se utilizan Server Actions. Las escrituras privadas se realizan con el SDK cliente de Firebase y se autorizan con reglas de Firestore. Esta decisión evita mantener una sesión propia de servidor, pero hace que la protección visual de páginas privadas ocurra tras hidratar el cliente.

## Rutas principales

| Acceso | Rutas | Propósito |
| --- | --- | --- |
| Público | `/`, `/calculadoras`, `/calculadoras/*`, `/planificadores` | Descubrimiento y calculadoras. |
| Público | `/planificador`, `/presupuesto`, `/proyecciones` | Planificación sin guardado obligatorio. |
| Público | `/inversiones`, `/mercados`, `/simulador-inversiones`, `/backtesting` | Educación, carteras y pruebas históricas. |
| Autenticación | `/login`, `/registro`, `/forgot-password` | Acceso, alta y recuperación. |
| Privado en cliente | `/dashboard`, `/movimientos`, `/mis-guardados`, `/historial`, `/historial/backtesting` | Datos asociados al usuario. |
| Privado en cliente | `/cuenta`, `/alertas`, `/asistente` | Perfil, alertas y pantalla general del asistente. |
| Diagnóstico | `/health` | Comprueba configuración local del SDK; no certifica conectividad ni reglas publicadas. |

El asistente contextual dentro de herramientas públicas admite visitantes con rate limit por dirección. La pantalla general `/asistente` requiere sesión. Los guardados usan query strings como `?id=...`; actualmente no existe una ruta dinámica `[id]`, requisito académico que permanece pendiente para no agregar una funcionalidad artificial durante la auditoría final.

## Modelo de datos

Todos los datos privados se ubican bajo `users/{uid}`:

| Ruta Firestore | Contenido |
| --- | --- |
| `transactions/{id}` | Ingresos y gastos por fecha, categoría, moneda y unidad. |
| `goals/{id}` | Meta, plazo, aporte, supuestos y estado. |
| `goals/{id}/contributions/{id}` | Aportes registrados para el seguimiento. |
| `budgets/{id}` | Cabecera mensual, moneda y totales. |
| `budgets/{id}/entries/{id}` | Ingresos, gastos, ahorros y metas del presupuesto. |
| `projections/{id}` | Entradas y supuestos de una proyección de largo plazo. |
| `backtests/{id}` | Nombre y configuración de la estrategia. |
| `savedItems/{id}` | Herramienta, ruta, parámetros y resultado serializados. |
| `preferences/alerts` | Preferencias booleanas de avisos. |
| `alerts/{id}` | Avisos generados para metas y presupuestos. |

Los montos se guardan en unidades monetarias mayores con `unit: "major"`. No se realizan conversiones implícitas entre documentos.

## Seguridad

`firestore.rules` aplica las siguientes garantías locales:

- exige una sesión y que `request.auth.uid` coincida con el `{uid}` de la ruta;
- deniega por defecto cualquier ruta no declarada;
- valida claves admitidas, tipos, rangos, fechas, monedas y timestamps;
- conserva `createdAt` en actualizaciones relevantes;
- comprueba la moneda del padre en aportes y partidas vinculadas.

La auditoría ejecutó el emulador con dos identidades simuladas (`alice` y `bob`) y un visitante. Pasaron 126 comprobaciones de listado y CRUD sobre todas las rutas usadas. Esto valida el archivo local, no confirma que sea idéntico a las reglas publicadas en `financiallife-e5050`. No se publicaron reglas ni se modificó Firebase de producción.

No se probaron dos cuentas reales. Por ese motivo no se declara verificada la separación en producción. La publicación y la prueba cruzada real requieren autorización y ejecución manual.

## Fuentes económicas y financieras

| Dato | Fuente | Tratamiento |
| --- | --- | --- |
| Inflación interanual argentina | [API de estadísticas del BCRA, variable 28](https://api.bcra.gob.ar/estadisticas/v4.0/monetarias?idVariable=28) | Se validan descripción, periodicidad, unidad, fecha y antigüedad máxima. |
| Tasa de depósitos a 30 días | [API de estadísticas del BCRA, variable 12](https://api.bcra.gob.ar/estadisticas/v4.0/monetarias?idVariable=12) | Se informa TNA o equivalente anual con renovación mensual; no se promete una tasa futura. |
| Conversión de monedas | [ExchangeRate-API Open Access](https://www.exchangerate-api.com/docs/free) | Referencia indicativa diaria; no representa dólar oficial, blue ni precio de operación. |
| Gráficos de mercado | [TradingView](https://www.tradingview.com/) | Widget externo sujeto a disponibilidad y demoras del mercado. |
| Explicaciones IA | [OpenRouter](https://openrouter.ai/) | Solo modelos gratuitos admitidos por configuración; contexto minimizado y consentimiento explícito. |

Si una fuente externa falla, la aplicación conserva el valor manual o informa indisponibilidad; no inventa cotizaciones ni indicadores.

## Instalación

Requisitos: Node.js 20.9 o superior y npm.

```bash
git clone https://github.com/FabrizioContrerasSarmiento/FinancialLife.git
cd FinancialLife
npm ci
cp .env.example .env.local
npm run dev
```

En Windows PowerShell, el copiado equivalente es:

```powershell
Copy-Item .env.example .env.local
```

### Variables de entorno

Completar sin subir valores secretos:

| Variable | Exposición | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Pública en navegador | Configuración Web de Firebase; no es una clave Admin. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Pública | Dominio de Authentication. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Pública | Debe apuntar a `financiallife-e5050` para este proyecto. |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Pública | Parte de la configuración Web. |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Pública | Parte de la configuración Web. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Pública | Identificador de la aplicación Web. |
| `OPENROUTER_API_KEY` | Solo servidor | Credencial de OpenRouter. Nunca usar prefijo `NEXT_PUBLIC_`. |
| `OPENROUTER_MODEL` | Solo servidor | `openrouter/free` o un modelo cuyo identificador termina en `:free`. |

`.env.local` está ignorado por Git. La auditoría no encontró patrones de claves privadas, claves OpenRouter ni claves Firebase reales en archivos versionados.

## Comandos de calidad

```bash
npx tsc --noEmit
npm run lint
node scripts/verify-finance.cjs
node scripts/verify-planning.cjs
node scripts/verify-investments.cjs
node scripts/verify-economic.cjs
node scripts/verify-exchange-rates.cjs
node scripts/verify-assistant.cjs --live
node scripts/verify-phase-4-5.cjs
npx firebase-tools emulators:exec --only firestore --project demo-finlife "node scripts/verify-firestore-rules.mjs"
npm run build
```

## Pruebas realizadas el 16/11/2026

- TypeScript: aprobado.
- ESLint global: aprobado después de ajustar la configuración de scripts CommonJS de verificación.
- 191 aserciones funcionales: 12 financieras, 29 de planificación, 23 de inversiones/backtesting, 23 económicas, 19 de cambio, 64 del asistente —incluida una consulta real a OpenRouter— y 21 de seguimiento/minimización.
- Firestore Emulator: 126 comprobaciones de acceso, aislamiento y CRUD aprobadas con propietario, segunda identidad simulada y visitante.
- Build Next.js de producción: aprobado; compilación, TypeScript y generación de 38 páginas completadas.
- Fuentes reales: BCRA respondió IPC y tasa; ExchangeRate-API respondió USD/ARS después de una primera indisponibilidad transitoria correctamente informada.
- Vercel: el último deployment de `main` figura `READY` y el alias público respondió HTTP 200. Los cambios locales de esta auditoría no fueron desplegados.

## Capturas reales

Capturas obtenidas del build de producción local auditado:

![Portada de FinancialLife en escritorio](docs/capturas/inicio-escritorio.png)

![Calculadora de interés compuesto en viewport móvil](docs/capturas/calculadora-movil.png)

La automatización de una sesión de Chrome existente se detuvo por no poder verificar con seguridad la URL activa. Las capturas se obtuvieron luego mediante una instancia headless aislada. No se completó una matriz visual de todas las rutas ni una prueba autenticada móvil.

## Limitaciones y pendientes conocidos

- Verificar registro, login, Google, logout, recuperación y CRUD contra Firebase real con dos cuentas de prueba.
- Comparar y publicar `firestore.rules` en producción solo con autorización expresa.
- Confirmar que el dominio de Vercel esté autorizado en Firebase Authentication.
- Revisar la visibilidad pública del repositorio GitHub, que respondió 404 sin autenticación.
- Agregar una ruta dinámica real solo si se define un caso de uso académico válido; actualmente se usa `?id=`.
- La protección de páginas privadas es una redirección de cliente. La confidencialidad de los datos depende de las reglas; no existe cookie de sesión propia ni middleware de autenticación.
- Las series históricas incluidas para AL30 y MERVAL están vacías; la interfaz debe tratarlas como no disponibles. La cobertura verificada de SPY, QQQ, AGG y GLD es de 61 observaciones por serie.
- El rate limit del asistente vive en memoria por instancia y no es distribuido entre funciones de Vercel.
- No hay paginación de Firestore para historiales grandes.

## Declaración de uso de Inteligencia Artificial

### A. IA utilizada durante el desarrollo

Se utilizó Codex como apoyo durante el desarrollo y la auditoría para consultar dudas técnicas, planificar tareas, proponer implementaciones, revisar código, detectar errores, preparar pruebas y redactar documentación. El uso de IA no elimina la responsabilidad del autor del proyecto: las propuestas deben comprenderse, contrastarse con la implementación real y validarse mediante pruebas antes de incorporarse.

Esta declaración no afirma que todo el código haya sido escrito manualmente. Tampoco atribuye al sistema de IA decisiones que corresponden al responsable del proyecto y de la entrega académica.

### B. IA integrada en FinancialLife

FinancialLife incorpora un asistente financiero educativo conectado a OpenRouter. El asistente puede explicar resultados ya producidos por calculadoras, presupuestos, planificadores, metas e inversiones. Los motores TypeScript de la aplicación realizan los cálculos; el modelo no sustituye esas fórmulas.

Antes de compartir el contexto visible de una simulación o meta, la interfaz muestra qué datos se enviarán y solicita consentimiento. El contexto se minimiza y excluye campos de identidad conocidos. La IA:

- ofrece orientación educativa;
- no garantiza resultados financieros;
- no reemplaza asesoramiento profesional;
- rechaza señales personalizadas de compra o venta y predicciones;
- depende de un proveedor externo, sus modelos disponibles y sus límites de servicio.

### C. Reflexión crítica

La IA aceleró la exploración de alternativas, la revisión transversal y la documentación de una base de código amplia. También introdujo riesgos: propuestas incompatibles con la versión real del framework, exceso de confianza, errores sutiles y textos que podían afirmar pruebas no ejecutadas. El aprendizaje principal fue separar propuesta de evidencia: leer la documentación local, inspeccionar el código, probar los caminos críticos y registrar las limitaciones.

En la funcionalidad integrada, la ventaja es ofrecer explicaciones accesibles y contextuales. Sus límites son la variabilidad de respuestas, la posible indisponibilidad del proveedor, el tratamiento externo de datos consentidos y la incapacidad del modelo para garantizar precisión financiera. Por eso FinancialLife conserva cálculos deterministas, advertencias, minimización de contexto y control explícito del usuario.

## Defensa técnica y entrega

- [Guion y preguntas para la defensa](docs/defensa-final.md)
- [Checklist de entrega](docs/checklist-entrega.md)
- [Cobertura funcional](docs/cobertura-finlife.md)
- [Asistente IA](docs/asistente-ia.md)
- [Guardado universal](docs/guardado-universal.md)
- [Factores de cálculo](docs/factores-calculo.md)

## Conclusiones

FinancialLife integra en un mismo producto conceptos de React, Next.js, autenticación, persistencia por usuario, APIs externas y cálculos financieros. La arquitectura mantiene públicas las herramientas exploratorias y reserva la persistencia privada para usuarios autenticados. La auditoría dejó evidencia reproducible de tipos, lint, motores, APIs, reglas locales y build, y separó claramente lo comprobado de lo que todavía requiere acceso manual a producción.
