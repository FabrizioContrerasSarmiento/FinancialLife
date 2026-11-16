# Checklist de entrega de FinancialLife UMAI

Auditoría realizada el 16 de noviembre de 2026. Estados:

- **Completo**: existe y fue comprobado en el alcance indicado.
- **Pendiente**: falta una acción concreta antes de entregar.
- **No verificado**: existe o se espera, pero no pudo comprobarse con evidencia suficiente.
- **No aplica**: no forma parte de la implementación declarada.

## Producto y experiencia

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| Propuesta definida en una oración | Completo | Primer párrafo del README. |
| Problema, público y objetivos | Completo | README: Problema y propuesta; Objetivos. |
| Herramientas utilizables sin cuenta | Completo | Calculadoras, planificadores, mercados y backtesting renderizan públicamente; captura y HTTP local. |
| Entidad principal con ABM | Completo | Movimientos y entidades de planificación implementan alta, listado, modificación y baja. |
| Flujo de guardado y recuperación | Implementado / No verificado extremo a extremo | Código auditado y snapshot corregido; falta repetir contra Firebase real. |
| Diseño responsive | Parcial | Portada 1440×1000 y calculadora 390×844 capturadas; falta matriz completa autenticada. |
| Estados de carga, error y vacío | Completo | `loading.tsx`, `error.tsx`, `not-found.tsx` y estados por componente. |

## React y Next.js

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| App Router y layout global | Completo | `src/app/layout.tsx`, 38 páginas generadas en build. |
| Componentes reutilizables y props | Completo | UI, calculadoras, presupuesto, backtesting y persistencia. |
| `useState`, `useEffect`, listas y condicionales | Completo | Client Components auditados. |
| Context API | Completo | `AuthContext` y contexto de moneda. |
| Server y Client Components justificados | Completo | README y separación `page.tsx` / `client.tsx`. |
| Formularios con validación | Completo | Auth, movimientos, metas, presupuesto, proyecciones y calculadoras. |
| Route Handlers o Server Actions | Completo | Tres Route Handlers; Server Actions no utilizados. |
| Ruta dinámica `[id]` o `[slug]` | Pendiente | Se usa `?id=`. Definir un caso real antes de agregarla. |
| Metadata específica | Completo parcial | Rutas principales definen metadata; no se auditó unicidad de todas. |

## Autenticación y datos

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| Email/contraseña | Implementado / No verificado real | Firebase Auth en `AuthForm`; probar alta y login reales. |
| Proveedor Google | Implementado / No verificado real | `GoogleAuthProvider` + popup; revisar proveedor y dominio autorizado. |
| Recuperación de contraseña | Implementado / No verificado real | `sendPasswordResetEmail`; confirmar recepción real. |
| Cierre de sesión | Implementado / No verificado real | `signOut` en `AuthProvider`; probar en Vercel. |
| Datos asociados al UID | Completo local | Todas las rutas privadas usan `users/{uid}`. |
| Aislamiento entre usuarios | Completo en emulador / No verificado real | 126 comprobaciones con dos identidades simuladas y visitante. |
| Visitante sin acceso privado | Completo en emulador | Lecturas/escrituras anónimas denegadas. |
| CRUD permitido al propietario | Completo en emulador | Movimientos, metas/aportes, presupuestos/partidas, proyecciones, backtests, guardados, preferencias y alertas. |
| Reglas publicadas en producción | No verificado | Requiere autorización expresa y comparación previa. |
| Protección privada en servidor | Pendiente de arquitectura | Actualmente redirección cliente + reglas Firestore; no hay cookie/middleware. |

## Seguridad y secretos

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| `.env.local` ignorado | Completo | `.gitignore` y `git check-ignore`. |
| `.env.example` sin valores | Completo | Ocho variables documentadas. |
| Sin secretos en archivos versionados | Completo para patrones revisados | Escaneo de claves privadas, Firebase y OpenRouter sin hallazgos. |
| Clave OpenRouter solo servidor | Completo | `server-only`, variable sin `NEXT_PUBLIC_`. |
| Consentimiento antes de contexto IA | Completo | Modal del asistente y validación `consent === true`. |
| Rate limit IA | Completo con limitación | Límite en memoria; no distribuido entre instancias Vercel. |

## Cálculos, datos externos e IA

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| Motores financieros | Completo | 12 pruebas base y 29 de planificación. |
| Inversiones y backtesting | Completo con limitaciones | 23 pruebas; SPY/QQQ/AGG/GLD con 61 observaciones; AL30/MERVAL sin serie. |
| BCRA IPC y tasa | Completo | 23 pruebas y respuestas reales del 16/11/2026. |
| Conversión de monedas | Completo con dependencia externa | 19 pruebas sintéticas; respuesta real USD/ARS tras un 503 transitorio. |
| Primera consulta OpenRouter | Completo | Consulta real aprobada; modelo gratuito servido registrado en informe. |
| IA no reemplaza cálculos | Completo | Prompt, README y declaración de IA. |

## Calidad técnica

| Verificación | Estado | Resultado |
| --- | --- | --- |
| `npx tsc --noEmit` | Completo | Exit code 0. |
| `npm run lint` | Completo | Exit code 0 después del ajuste para scripts CommonJS. |
| Suites funcionales | Completo | 191 aserciones aprobadas. |
| Firestore Emulator | Completo | 126 comprobaciones aprobadas. |
| `npm run build` | Completo | Next.js 16.4.5 compiló y generó 38 páginas. |
| Prueba visual escritorio | Completo parcial | Portada real capturada. |
| Prueba visual móvil | Completo parcial | Interés compuesto real a 390×844; falta cobertura total. |

## Documentación académica

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| Nombre, presentación y problema | Completo | README. |
| Objetivos y funcionalidades | Completo | README. |
| Tecnologías y arquitectura | Completo | README + diagrama Mermaid. |
| Modelo de datos y seguridad | Completo | README y `firestore.rules`. |
| Rutas principales | Completo | Tabla del README. |
| React/Next realmente usados | Completo | Server/Client, hooks, Context, formularios y handlers. |
| Benchmark de 2 o 3 plataformas | Completo | Wallet, Fintual y Portfolio Visualizer con fuentes oficiales. |
| Capturas reales | Completo | `docs/capturas/`. |
| Instalación y variables | Completo | README y `.env.example`. |
| URL Vercel | Completo | Alias público respondió HTTP 200. |
| URL GitHub | Configurada / No verificada pública | Remoto existente; acceso anónimo respondió 404. |
| Pruebas y limitaciones | Completo | README y este checklist. |
| Declaración de IA | Completo | Sección A/B/C en README. |
| Guion y preguntas de defensa | Completo | `docs/defensa-final.md`. |

## Despliegue

| Requisito | Estado | Evidencia / acción |
| --- | --- | --- |
| Proyecto Vercel existente | Completo | `financial-life`, framework Next.js. |
| Último deployment de `main` | Completo | Estado `READY`, commit `bfbd2b1...`. |
| Alias público | Completo | `https://financial-life-kappa.vercel.app`, HTTP 200. |
| Cambios de auditoría desplegados | Pendiente | No se hizo push ni deploy, por instrucción. |
| Variables de producción completas | No verificado | Revisar en Vercel sin revelar valores. |
| Dominio autorizado en Firebase | No verificado | Confirmar en Authentication → Authorized domains. |
| Usuario de prueba para profesor | Pendiente manual | Crear/seleccionar cuenta de demostración y comunicarla por canal seguro. |

## Acciones manuales antes de entregar

1. Probar registro, login, Google, recuperación y logout en el alias público.
2. Probar el flujo completo con dos cuentas reales y confirmar aislamiento.
3. Comparar reglas locales con producción; solicitar autorización antes de publicar.
4. Revisar variables de entorno y dominio autorizado en Vercel/Firebase.
5. Hacer visible el repositorio al profesor o concederle acceso; verificar que el enlace deje de responder 404 para él.
6. Definir si se incorporará una ruta dinámica con valor real para cumplir la consigna.
7. Revisar todas las rutas en móvil, tablet y escritorio.
8. Repetir TypeScript, lint, suites y build sobre el commit exacto que se vaya a entregar.
9. Hacer push/deploy solo por decisión del responsable del proyecto.
