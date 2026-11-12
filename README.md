# FinancialLife UMAI — pre-Fase 5

Versión académica de FinLife con Next.js App Router, TypeScript, React, Tailwind CSS, Firebase Authentication y Cloud Firestore. Vercel es el destino previsto; no se realizó deploy.

## Correcciones pre-Fase 5

Login con creación de cuenta integrada, ruta privada `/movimientos`, catálogos separados de calculadoras y planificadores y conversor con proveedor público. El acceso al proveedor está bloqueado en este entorno; se muestra indisponibilidad sin cotizaciones inventadas. Ver [problemas, soluciones y pruebas](docs/correcciones-pre-fase-5.md).

## Asistente financiero con IA

Migrado desde el commit original `39e957f`: misma pantalla, prompt educativo, rechazo de señales de compra/venta, respuesta única y fallback, ahora mediante un Route Handler Next.js y OpenRouter solo con modelos gratuitos. La clave queda en servidor, Firebase verifica la sesión sin confiar en UID del cliente y el envío exige consentimiento explícito. Se comprobó `openrouter/free` con respuestas reales; la prueba final fue servida por `dots-studio/dots-3-note-preview:free`. Consultá [configuración, seguridad, pruebas y diferencias](docs/asistente-ia.md).

## Planificación, historial y cuenta

Migrados del frontend original: planificador de metas, presupuesto, proyecciones/retiro, conversor de monedas, dashboard de planes, historial unificado, cuenta, recuperación y alertas. Persistencia Firebase por UID con guardado explícito. Consultá [cobertura](docs/cobertura-finlife.md) y [Fase 4](docs/fase-4.md) para archivos, verificaciones y diferencias. Reglas aún sin publicar; prueba remota pendiente.

## Inversiones y backtesting

Migrados del nuevo commit `39e957f`: educación de inversiones, widget TradingView, exploración y comparación de activos, carteras y backtesting educativo. Historial de estrategias con guardado explícito por UID. Ver [Fase 3](docs/fase-3.md) para datos, límites, nuevas reglas a publicar y verificación manual.

## Home y calculadoras

Home original migrada y ampliada, ocho calculadoras originales y una interfaz de préstamos con su motor de amortización. Consultá [Fase 2](docs/fase-2.md) para el inventario, límites y verificación manual de cada herramienta.

## Inicio

Node.js >= 20.9 y npm. Desde la raíz:

```bash
npm ci
# Solo si todavía no existe .env.local:
cp .env.example .env.local
npm run dev
```

Completá las seis variables de `.env.example` con la configuración Web de Firebase y agregá `OPENROUTER_API_KEY` y `OPENROUTER_MODEL=openrouter/free`. En el entorno de desarrollo actual ya están en `.env.local`, que permanece ignorado por Git. En otros equipos y en Vercel deben cargarse nuevamente. Las variables `NEXT_PUBLIC_*` son públicas en el navegador; la clave OpenRouter nunca debe llevar ese prefijo ni subirse al repositorio.

## Flujo implementado

- `/registro`: email/password, confirmación de contraseña y Google.
- `/login`: email/password y Google; conserva un destino local mediante `next`.
- `/dashboard`: ingresos, gastos, balance y alta, listado, edición y eliminación de movimientos, separados por moneda y mes, junto al resumen original de planes.
- Logout y navegación según sesión. Menú móvil y desplegable de herramientas.
- Estados de sesión, carga, lista vacía, errores y confirmación de eliminación.
- Una suscripción de Firestore por usuario, limpiada al cambiar sesión.

Los documentos están en `users/{uid}/transactions/{id}` y contienen `type` (`income`/`expense`), `amount`, `category`, `description`, `date` (`YYYY-MM-DD`), `currency`, `unit: major` y `createdAt` (timestamp del servidor, inmutable). El monto debe ser positivo, de hasta 1.000.000.000 y con hasta dos decimales. Las categorías admiten 60 caracteres y las descripciones 500. Las fechas admitidas van de 1900 a 2099.

## Firebase Console: pasos manuales

En el proyecto `financiallife-e5050`:

1. Authentication → Sign-in method: habilitar Email/Password y Google. Configurar email de soporte de Google.
2. Authentication → Settings → Authorized domains: agregar `localhost` para desarrollo y el dominio final que se utilice en Vercel. No pegar URLs con rutas.
3. Crear Cloud Firestore si todavía no existe, elegir la región y usar modo de producción.
4. Publicar las reglas de este repositorio antes de usar movimientos, planes, historial y alertas. Ver colecciones y prueba entre cuentas en docs/fase-4.md.
5. En Vercel, cuando se decida desplegar, configurar las seis variables Web, las dos variables OpenRouter de `.env.example` y autorizar ese dominio en Firebase.

No se han activado proveedores de Firebase, publicado reglas ni creado datos remotos desde esta tarea.

## Publicación de reglas

Crear `firestore.rules` localmente **no publica las reglas**. Desde esta carpeta, con una cuenta autorizada:

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project financiallife-e5050
```

Alternativa: copiar `firestore.rules` en Firebase Console → Firestore Database → Rules y pulsar **Publicar**. Revisar las reglas actuales antes de reemplazarlas si ese proyecto ya sirve a otra aplicación.

AuthContext protege la interfaz y redirige visitantes; **las reglas protegen los datos**. No hay una cookie de sesión propia ni se exponen movimientos en HTML de servidor. Toda operación SDK deriva el UID de `auth.currentUser`; las reglas comparan ese UID con `request.auth.uid`. El Route Handler del asistente vuelve a verificar el ID token en Firebase y deriva allí el UID, sin aceptar uno enviado por el cliente. Accesos a otros usuarios y rutas desconocidas se deniegan. No se almacenan contraseñas ni tokens manualmente; Firebase SDK gestiona la sesión. No hay Firebase Admin ni llamadas al backend Java.

## Cómo probar el flujo completo

1. Habilitar los servicios y publicar las reglas siguiendo los pasos anteriores.
2. Abrir `/dashboard?origen=prueba` sin sesión: debe redirigir a login conservando `next`.
3. Ir a registro, crear una cuenta de prueba con email/password: debe volver al dashboard.
4. Crear un ingreso de 1000 y un gasto de 250: ver ingresos 1000, gastos 250 y balance 750.
5. Recargar: ambos movimientos deben persistir. Editar el gasto a 300: balance 700.
6. Eliminar un movimiento, cancelar otra eliminación y verificar ambos resultados.
7. Cerrar sesión e ingresar nuevamente. Repetir el acceso mediante Google.
8. En otra cuenta, el listado debe estar vacío. Intentar acceder al UID anterior desde el simulador de reglas debe denegarse.
9. Probar monto cero/negativo, fecha inexistente y campos vacíos. Verificar estados de error ante reglas no publicadas o conexión interrumpida.
10. En móvil, tablet y escritorio: abrir/cerrar menú, usar desplegable, completar formulario y revisar ausencia de desbordamientos.

## Fidelidad y alcance

Referencia: `FabrizioContrerasSarmiento/FinLife`, frontend leído sin modificarlo.

- Header: markup, logo FL, altura, colores, posición sticky y breakpoint móvil del original; nombre adaptado a FinancialLife UMAI y navegación por sesión.
- Footer: misma composición de columnas 5/3/4, fondo, espaciados y jerarquía; enlaces y textos adaptados al alcance académico.
- Tipografías Manrope y DM Mono del original, servidas localmente con licencias OFL en `public/fonts/`.
- Portada existente conservada, retirando su Header/Footer duplicados y actualizando el estado de fase.
- Dashboard: adaptación de la cabecera y tarjetas de `BudgetHeader`/`BudgetMetrics` al ABM. No es una copia del presupuesto completo del original.
- El original consultado no contiene login funcional ni dashboard autenticado: esos formularios son nuevos con su lenguaje visual. Su `/registro` era una página informativa para invitados.
- Calculadoras migradas en Fase 2: ver `docs/fase-2.md`. TradingView e inversiones se incorporaron en Fase 3; el asistente IA se migró en pre-Fase 5. Pagos continúan fuera del alcance.

Las páginas y metadata permanecen en Server Components; AuthProvider, formularios, navegación interactiva y dashboard usan Client Components por Firebase, suscripciones y eventos. Header/Footer se montan una sola vez en el layout global.

## Verificación y límites

Se verificaron tipos, ESLint solo en archivos nuevos relevantes, validaciones de entradas/redirecciones y respuestas HTTP de portada, login, registro y dashboard en modo desarrollo. No se ejecutaron build, lint global ni suites completas. La respuesta HTTP del dashboard valida su carga, no un acceso autenticado a datos. Pasaron 19 aserciones puntuales sobre validación de movimientos y destinos de redirección. Para el asistente pasaron 43 aserciones sintéticas, el Route Handler devolvió 401 sin sesión en modo desarrollo y una prueba real de OpenRouter sumó dos comprobaciones; el flujo de navegador autenticado queda pendiente. Ver [detalle](docs/asistente-ia.md).

Las pruebas de seguridad en emulador quedaron **sin ejecutar**: la descarga oficial desde `storage.googleapis.com` fue bloqueada por la red del entorno (HTTP 403). Debe permitirse ese dominio en la configuración de red para repetirlas. No se afirma que las reglas hayan sido validadas por el emulador ni desplegadas. Para operar Firebase desde un entorno con red restringida también se necesita acceso a `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firestore.googleapis.com`, `financiallife-e5050.firebaseapp.com` y a los destinos del acceso con Google.

El flujo real contra Firebase y el inicio de sesión Google requieren los pasos manuales anteriores. La lista carga todos los movimientos y ordena por fecha; la paginación queda pendiente para grandes volúmenes. No se habilitó caché persistente de Firestore.

## Uso de IA

Codex se utilizó para adaptar el diseño de referencia y preparar Auth, ABM, reglas, la migración TypeScript del asistente y documentación. OpenRouter procesa únicamente las consultas que la persona acepta enviar desde `/asistente`; no recibe datos automáticos de Firestore. La reflexión y validación académica del estudiante quedan pendientes.

---

## Consigna original de la cursada

# TP Final — Aplicación web completa

> Programación III · UMAI
> Tema libre · Next.js · Firebase / PostgreSQL · Vercel

## Descripción

Desarrollar una aplicación web completa, de tema y tipo a elección, que integre lo trabajado durante la cursada.

El tipo de proyecto es libre: SaaS, ecommerce, experiencia experimental o transmedia, red social de nicho, herramienta interna, plataforma de contenido, etc. Puede retomar y extender un TP anterior o ser una idea nueva.

El resultado debe ser una aplicación funcional, publicada y con un nivel de terminación que permita usarla en producción en el futuro. No se busca cantidad de pantallas, sino una app coherente, bien resuelta y que demuestre lo aprendido.

## Objetivo

Diseñar, desarrollar y publicar una aplicación web propia que:

- Resuelva un problema o proponga una experiencia concreta para un usuario definido.
- Integre frontend, autenticación, persistencia de datos y deploy.
- Aplique los conceptos de React y Next.js vistos en clase.
- Pueda ser explicada y defendida técnicamente por quien la desarrolló.

## Benchmark

Antes de programar, cada estudiante debe analizar entre **2 y 3 productos existentes** similares a su propuesta y documentar en el README:

- Nombre y enlace de cada referencia.
- Qué problema resuelven y para quién.
- Funcionalidades principales.
- Qué se toma como referencia (flujo, navegación, diseño, modelo de datos).
- Qué diferencia a la propuesta propia.

Referencias posibles según el tipo de proyecto:

| Tipo | Referencias |
| --- | --- |
| SaaS / productividad | Notion, Linear, Trello, Todoist, Cal.com |
| Ecommerce | Tiendanube, tiendas en Shopify, Mercado Libre |
| Comunidad / contenido | Letterboxd, Goodreads, Product Hunt |
| Experimental / transmedia | Sitios premiados en Awwwards, referencias del TP6 |

## Stack sugerido

- **Next.js** (App Router, JavaScript) + **Tailwind CSS**.
- **Firebase Authentication** para el login.
- **Base de datos**, una de las dos opciones:
  - **Cloud Firestore** (Firebase).
  - **PostgreSQL** hosteado en **Neon**.
- **Vercel** para el deploy.

Se pueden sumar otras librerías o servicios (Three.js, Stripe en modo test, Resend, Vercel Blob, etc.) siempre que se justifique su uso en el README.

## Requisitos mínimos

### Producto

- Propuesta definida en una oración: qué es, para quién y qué problema resuelve.
- Al menos una entidad principal propia del dominio con ABM (alta, baja, modificación y listado).
- Rutas públicas y rutas privadas.
- Flujo completo de punta a punta: un usuario puede registrarse, usar la funcionalidad principal y ver el resultado persistido.
- Diseño responsive, consistente y con jerarquía visual clara.

### React y Next.js

Se espera ver aplicados los conceptos trabajados en clase:

- Componentes reutilizables y comunicación mediante props.
- `useState` y `useEffect` usados donde corresponde.
- Renderizado de listas con `map` y `key`, y renderizado condicional.
- Manejo de eventos y formularios con validación.
- Estado global con Context API cuando la app lo requiera (usuario activo, carrito, preferencias).
- App Router: layouts, al menos una ruta dinámica (`[id]`, `[slug]`) y navegación con `Link`.
- Uso justificado de Server Components y Client Components (`"use client"`).
- Escrituras mediante Server Actions o Route Handlers.
- Estados de carga, error y vacío (`loading.js`, `error.js`, `not-found.js` o equivalentes).
- Metadata específica por página.

### Autenticación y datos

- Login con Firebase Authentication (email/contraseña y al menos un proveedor social o anónimo).
- Datos asociados al usuario autenticado.
- Un usuario no puede leer ni modificar datos de otro: reglas de Firestore o validación en servidor.
- Protección de rutas privadas (middleware o validación en servidor).
- Variables de entorno fuera del repositorio, con un `.env.example` documentado.

### Deploy

- App publicada en Vercel y funcionando con la base de datos en la nube.
- Datos de prueba cargados y al menos un usuario de prueba para la corrección.

## Opcionales

Suman valor. Se deben elegir **al menos 2**:

- Roles (por ejemplo `admin` / `user`) con panel de administración.
- Búsqueda, filtros, ordenamiento o paginación.
- Upload de imágenes (Firebase Storage, Vercel Blob u otro).
- Envío de emails transaccionales.
- Pagos simulados o en modo test.
- Dashboard con gráficos o métricas.
- SEO: Open Graph, sitemap y metadata dinámica.
- Dark mode o accesibilidad cuidada (teclado, contraste, textos alternativos).
- Escena 3D o interacción experimental integrada al producto.

## Uso de IA

Se permite el uso de herramientas de IA (ChatGPT, Claude, Copilot, Cursor, etc.) con las mismas condiciones que en los TPs anteriores:

- Incluir en el README un **consentimiento sobre el uso de IA**: qué herramientas se usaron y para qué partes del proyecto.
- Incluir una **reflexión sobre el uso de IA**: qué aportó, qué hubo que corregir y qué se aprendió.
- Quien entrega debe poder explicar cualquier parte del código. Lo que no se pueda explicar en la defensa no se considera aprobado.

## Entregables

1. Repositorio en GitHub con historial de commits del desarrollo.
2. Link público a la app en Vercel.
3. README del proyecto con:
   - Nombre, propuesta en una oración y descripción.
   - Benchmark.
   - Tecnologías utilizadas y decisiones técnicas principales.
   - Modelo de datos (entidades y relaciones).
   - Mapa de navegación o diagrama de flujo.
   - Opcionales implementados.
   - Instrucciones de instalación, variables de entorno y usuario de prueba.
   - Capturas de pantalla.
   - Consentimiento y reflexión sobre el uso de IA.
4. Presentación y demo en vivo con explicación técnica del código.

## Criterios de evaluación

- Funcionamiento completo del flujo principal en el deploy.
- Correcta aplicación de los conceptos de React y Next.js.
- Autenticación, persistencia y seguridad de los datos por usuario.
- Organización del código: componentes, carpetas y responsabilidades.
- Calidad del diseño y de la experiencia de uso.
- Claridad de la documentación y del benchmark.
- Defensa técnica del proyecto.

Cualquier propuesta superadora será tenida en cuenta.

---

**Cátedra Programación III — UMAI**
