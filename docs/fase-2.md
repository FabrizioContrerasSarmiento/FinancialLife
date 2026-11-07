# Fase 2 — Home y herramientas financieras

Referencia: `FabrizioContrerasSarmiento/FinLife`, commit `2cb2249`. El repositorio original no fue modificado.

## Migración

Home: Hero, introducción/manifiesto, herramientas interactivas, planificación y presupuesto, educación inicial, inversiones y simulaciones, beneficios/cómo funciona y CTA de cuenta/herramientas. Se conserva la composición original, con ampliaciones editoriales para cubrir el alcance académico. Header/Footer globales sin duplicación.

Se reutilizaron `components/landing`, el directorio de calculadoras, ocho páginas, `CalculatorLayout`, gráficos Recharts, selectores de moneda y motores TypeScript (`finance`, `goals`, `inflation`, formateo/monedas). Las fórmulas se conservan. Solo se añadió una interfaz para el motor original de préstamos. Lucide y Recharts son las dos dependencias añadidas, ambas presentes en el original.

Las páginas exportan metadata desde Server Components; los formularios, gráficos y filtros son Client Components. Los parámetros iniciales son ejemplos hipotéticos, no datos del usuario ni cotizaciones. Los campos inválidos muestran un mensaje y conservan el último resultado válido. El estado se pierde al recargar: no se guarda ni transmite la simulación.

## Comprobación manual

Ejecutar `npm run dev`. Todas las herramientas son públicas, accesibles desde `/calculadoras` y el menú Herramientas.

| Ruta | Comprobación |
| --- | --- |
| `/calculadoras/interes-compuesto` | Capital 1000, aporte 0, TNA 0%, 1 año: resultado 1000. Subir tasa: verificar intereses y curva. Cambiar frecuencia y moneda. |
| `/calculadoras/ahorro` | Meta 12000, ahorro actual 0, plazo 12 meses y tasa 0%: aporte requerido 1000/mes. Cambiar al modo aporte y comprobar proyección. |
| `/calculadoras/inflacion` | Capital 1100, inflación 10%, 1 año: poder adquisitivo 1000. Activar comparación de escenarios y ajustar tasas. |
| `/calculadoras/objetivo` | Ajustar objetivo, capital actual y plazo: verificar aporte necesario, viabilidad e hitos. |
| `/calculadoras/fondo-emergencia` | Ajustar gasto mensual y meses de cobertura: comprobar fondo requerido y diferencia con ahorro actual. |
| `/calculadoras/jubilacion` | Ajustar edad, retiro, aportes y tasa: revisar patrimonio, objetivo y brecha. La edad de retiro debe ser mayor a la actual. |
| `/calculadoras/viaje` | Cambiar transporte, hospedaje, días y presupuesto: comprobar total y ahorro mensual. |
| `/calculadoras/auto` | Ajustar precio, ahorro, plazo y costos asociados: comprobar capital faltante y aporte necesario. |
| `/calculadoras/prestamos` | Capital 12000, TNA 0%, 12 cuotas: cuota 1000. Subir tasa: revisar intereses y saldo final cercano a cero en la tabla. |

En cada herramienta: vaciar un campo, ingresar un negativo fuera del rango, corregirlo y verificar el mensaje y la actualización. Probar móvil (375px), tablet (768px) y escritorio; abrir menú, usar teclado, seleccionar moneda y revisar gráficos. Cambiar moneda solo cambia denominación/formato; no consulta cotizaciones ni convierte automáticamente.

En Home: recorrer cada CTA y enlace, seleccionar herramientas y abrirlas. Verificar una única cabecera y pie. Repetir `/login`, `/registro`, `/dashboard` para comprobar que el flujo previo sigue disponible.

## Verificación ejecutada

- TypeScript y ESLint únicamente en los adaptadores/componentes editados relevantes.
- `node scripts/verify-finance.cjs`: 12 aserciones sobre cuota a tasa cero, amortización, interés compuesto, ahorro, inflación y entradas inválidas.
- HTTP local: Home, directorio, las nueve herramientas y las tres rutas de Fase 1 respondieron 200, con un Header/Footer cada una.
- Sin build, lint global ni suites completas. La interacción visual en navegador y la prueba en dispositivos reales quedan para la comprobación manual; HTTP no valida esos comportamientos.

## Pendientes y límites

- Interés simple: no hay página ni motor independiente en la referencia inspeccionada; no se inventó una implementación.
- Rentabilidad independiente: no existe como calculadora separada. Las proyecciones/rendimientos se exploran mediante interés compuesto, objetivos y retiro.
- Historial/guardado de simulaciones: pendiente para cuentas autenticadas. La UI lo indica y no promete guardar. Movimientos del dashboard conservan su persistencia de Fase 1.
- Conversor de divisas, planificador completo, TradingView, IA y monetización no se migraron en esta fase.
- Firebase Auth y Firestore Rules no se modificaron. Tampoco se desplegó ni se publicaron reglas.

## Archivos creados y modificados

- `package-lock.json` — modificado
- `package.json` — modificado
- `src/app/globals.css` — modificado
- `src/app/page.tsx` — modificado
- `src/components/layout/footer.tsx` — modificado
- `src/components/layout/navigation.tsx` — modificado
- `scripts/verify-finance.cjs` — creado
- `src/app/calculadoras/ahorro/calculator.tsx` — creado
- `src/app/calculadoras/ahorro/page.tsx` — creado
- `src/app/calculadoras/auto/calculator.tsx` — creado
- `src/app/calculadoras/auto/page.tsx` — creado
- `src/app/calculadoras/calculator.tsx` — creado
- `src/app/calculadoras/error.tsx` — creado
- `src/app/calculadoras/fondo-emergencia/calculator.tsx` — creado
- `src/app/calculadoras/fondo-emergencia/page.tsx` — creado
- `src/app/calculadoras/inflacion/calculator.tsx` — creado
- `src/app/calculadoras/inflacion/page.tsx` — creado
- `src/app/calculadoras/interes-compuesto/calculator.tsx` — creado
- `src/app/calculadoras/interes-compuesto/page.tsx` — creado
- `src/app/calculadoras/jubilacion/calculator.tsx` — creado
- `src/app/calculadoras/jubilacion/page.tsx` — creado
- `src/app/calculadoras/loading.tsx` — creado
- `src/app/calculadoras/objetivo/calculator.tsx` — creado
- `src/app/calculadoras/objetivo/page.tsx` — creado
- `src/app/calculadoras/page.tsx` — creado
- `src/app/calculadoras/prestamos/calculator.tsx` — creado
- `src/app/calculadoras/prestamos/page.tsx` — creado
- `src/app/calculadoras/viaje/calculator.tsx` — creado
- `src/app/calculadoras/viaje/page.tsx` — creado
- `src/components/calculators/CalculatorChart.tsx` — creado
- `src/components/calculators/CalculatorLayout.tsx` — creado
- `src/components/calculators/CurrencySelector.tsx` — creado
- `src/components/calculators/NumberInput.tsx` — creado
- `src/components/calculators/PercentageInput.tsx` — creado
- `src/components/calculators/SavePlanPrompt.tsx` — creado
- `src/components/calculators/index.ts` — creado
- `src/components/currency/CurrencySelector.tsx` — creado
- `src/components/landing/concept-section.tsx` — creado
- `src/components/landing/cta-section.tsx` — creado
- `src/components/landing/hero-section.tsx` — creado
- `src/components/landing/hero-visual.tsx` — creado
- `src/components/landing/how-it-works-section.tsx` — creado
- `src/components/landing/planning-section.tsx` — creado
- `src/components/landing/tools-section.tsx` — creado
- `src/lib/country/types.ts` — creado
- `src/lib/currency/formatter.ts` — creado
- `src/lib/currency/registry.ts` — creado
- `src/lib/currency/types.ts` — creado
- `src/lib/finance/annuities/amortization.ts` — creado
- `src/lib/finance/annuities/future-value.ts` — creado
- `src/lib/finance/annuities/index.ts` — creado
- `src/lib/finance/annuities/present-value.ts` — creado
- `src/lib/finance/compound/index.ts` — creado
- `src/lib/finance/core/errors.ts` — creado
- `src/lib/finance/core/index.ts` — creado
- `src/lib/finance/core/money.ts` — creado
- `src/lib/finance/core/precision.ts` — creado
- `src/lib/finance/emergency/index.ts` — creado
- `src/lib/finance/goals/index.ts` — creado
- `src/lib/finance/index.ts` — creado
- `src/lib/finance/inflation/index.ts` — creado
- `src/lib/finance/projections/index.ts` — creado
- `src/lib/finance/rates/conversions.ts` — creado
- `src/lib/finance/rates/fisher.ts` — creado
- `src/lib/finance/rates/index.ts` — creado
- `src/lib/finance/retirement/index.ts` — creado
- `src/lib/finance/savings/index.ts` — creado
- `src/lib/finance/types/index.ts` — creado
- `src/lib/finance/validation/index.ts` — creado
- `src/lib/finance/withdrawals/index.ts` — creado
- `src/lib/formatting/currency.ts` — creado
- `src/lib/formatting/index.ts` — creado
- `src/lib/goals/calculations.ts` — creado
- `src/lib/goals/index.ts` — creado
- `src/lib/goals/scenarios.ts` — creado
- `src/lib/goals/templates.ts` — creado
- `src/lib/goals/types.ts` — creado
- `src/lib/goals/validation.ts` — creado
- `src/lib/inflation/calculations.ts` — creado
- `src/lib/inflation/index.ts` — creado
- `src/lib/inflation/types.ts` — creado
- `src/lib/utils.ts` — creado
- `docs/fase-2.md` — creado.
- `README.md` — actualizado.
