# Factores de cálculo

## Estado de implementación

Cobertura parcial. No se considera terminada la solicitud global. Los controles existentes y los motores se mantienen; no se agregan formularios paralelos ni explicaciones de fórmulas.

Se integró consulta de IPC interanual argentino junto al campo de inflación en inflación, objetivo, planificador y proyecciones. Aplicación únicamente mediante «Usar valor actualizado», usando el onChange existente; nunca al cargar. En otras monedas se informa que no hay proveedor integrado. Los valores siguen entrando al guardado existente; la procedencia del indicador aún no se persiste en los guardados.

Se retiraron las referencias estáticas no verificadas de inflación y rendimientos. No se convierten tasas de referencia en rendimientos garantizados ni ofertas bancarias.

## Fuentes y disponibilidad

- IPC: API monetaria BCRA v3, serie descrita como inflación interanual, excluyendo REM/esperada. Fuente primaria indicada: INDEC. Observación histórica, no pronóstico. Se informa fecha de observación, unidad y fuente; consulta sin caché. Se rechazan fechas futuras o de más de 75 días y valores no numéricos. El plazo de 75 días es un límite de antigüedad, no una garantía de que el proveedor publicó el mes más reciente.
- BCRA: https://api.bcra.gob.ar/estadisticas/v3.0/Monetarias. La consulta real está bloqueada por el proxy (CONNECT 403). El contrato se verifica con fixtures; falta contrastarlo con una respuesta real y permitir api.bcra.gob.ar en la red.
- Monedas: proveedor existente https://open.er-api.com/v6/latest/USD. Referencia diaria indicativa, no dólar oficial/blue ni precio operable. Ya rechaza datos de más de 72 horas. No se modificó el conversor.
- Activos: las series internas de investment/market-data.ts son de demostración. TradingView no suministra precios a los motores. No se incorporó proveedor nuevo de precios actuales.

## Inventario de controles y estados

Inventario estático extraído de los componentes; incluye estados auxiliares que no son factores. La presencia en esta lista no acredita una prueba de interacción. Montos se expresan en la moneda seleccionada; tasas en porcentaje; plazos en meses/años según el control.

### `src/app/calculadoras/prestamos/calculator.tsx`

Estados: currency, principal, rate, months.

Controles rotulados: Capital prestado; Tasa nominal anual (%); Cantidad de cuotas mensuales.

### `src/app/calculadoras/auto/calculator.tsx`

Estados: currency, vehiclePrice, transferExpenses, currentSavings, targetMonths, monthlyInsurance, monthlyFuel, monthlyTaxes, monthlyMaintenanceAndGarage.

Controles rotulados: Precio de Lista del Auto; Gastos de Transferencia / Patentamiento; Ahorro Disponible para el Auto; Seguro Automotor Mensual; Combustible / Recarga Estimada; Patente e Impuestos (mes); Cochera, Mantenimiento y Lavados (mes).

### `src/app/calculadoras/fondo-emergencia/calculator.tsx`

Estados: currency, housingExpense, foodExpense, utilitiesExpense, healthcareExpense, transportExpense, otherEssentialExpense, currentEmergencySavings, targetMonthsOption, monthlySavingsContribution.

Controles rotulados: Vivienda (Alquiler / Hipoteca); Alimentación y Supermercado; Servicios (Luz, Gas, Internet, Agua); Salud y Medicamentos; Transporte Básico; Otros Gastos Indispensables; Ahorro Actual para Emergencias; Capacidad de Aporte Mensual.

### `src/app/calculadoras/inflacion/calculator.tsx`

Estados: currency, initialAmount, annualInflationRate, years, showScenarios, lowRate, baseRate, highRate.

Controles rotulados: Capital Actual; Inflación Anual Estimada; Escenario Bajo; Escenario Base; Escenario Alto.

### `src/app/calculadoras/objetivo/calculator.tsx`

Estados: currency, goalName, targetCost, currentSavings, targetMonths, monthlyContribution, expectedAnnualReturn, annualInflationRate.

Controles rotulados: Costo Estimado del Objetivo (Hoy); Ahorro Inicial; Aporte Mensual Planificado; Rendimiento Anual; Inflación Estimada.

### `src/app/calculadoras/viaje/calculator.tsx`

Estados: currency, destination, transportCost, lodgingCost, foodAndDailyCost, activitiesCost, contingencyPercent, monthsLeft, savedSoFar.

Controles rotulados: Pasajes y Traslados; Alojamiento Total; Comidas y Gastos Diarios; Actividades y Extras; Margen de Imprevistos; Ahorro ya Disponible.

### `src/app/calculadoras/ahorro/calculator.tsx`

Estados: currency, calculationMode, targetAmount, currentSavings, targetMonths, monthlyContribution, annualRate.

Controles rotulados: Objetivo Monetario; Ahorro Actual; Aporte Mensual Disponible; Rendimiento Anual Opcional.

### `src/app/calculadoras/interes-compuesto/calculator.tsx`

Estados: currency, initialCapital, monthlyContribution, annualRate, years, compoundingFrequency.

Controles rotulados: Capital Inicial; Aporte Mensual; Tasa Anual Estimada (TNA).

### `src/app/calculadoras/jubilacion/calculator.tsx`

Estados: currency, currentAge, retirementAge, desiredMonthlyIncome, currentSavings, monthlyContribution, annualReturnRate, safeWithdrawalRate.

Controles rotulados: Edad Actual; Edad de Retiro; Ingreso Mensual Deseado en el Retiro; Patrimonio / Inversiones Actuales; Aporte Mensual Actual; Rendimiento Anual Real Esperado; Tasa de Retiro Seguro (SWR).

### `src/app/planificador/client.tsx`

Estados: selectedType, goalName, targetAmount, currency, targetMonths, currentAmount, periodicContribution, annualInflationRate, expectedAnnualRate, loadedPlanName, loadedGoalId, goalStatus, savedId, loadError, loadingPlan, showWhatIf, whatIfExtraLumpSum, whatIfContingencyPercent, whatIfRateDelta, showScenarios.

Controles rotulados: Costo Hoy (Precio Actual); Capital Ahorrado Inicial; Aporte Periódico Planificado; Inflación Estimada; Rendimiento Esperado.

### `src/app/presupuesto/client.tsx`

Estados: budget, activeTab, loadedPlanName, month, editing, isAddModalOpen, addModalKind, resetModalAction, savedId, loadError, loadingPlan.

Controles rotulados: Ver controles compuestos y selectores del componente.

### `src/app/proyecciones/client.tsx`

Estados: input, activeTab, loadedPlanName, savedId, loadError, loadingPlan.

Controles rotulados: Ver controles compuestos y selectores del componente.

### `src/app/backtesting/client.tsx`

Estados: demoEnabled, loadedId, loadError, config, result, isLoading, errorMessage, loadedPlanName.

Controles rotulados: Ver controles compuestos y selectores del componente.

### `src/components/investment/ExploreAssetView.tsx`

Estados: selectedAssetId, initialCapital, monthlyContribution, periodYears, isCatalogOpen, prevCurrency.

Controles rotulados: Ver controles compuestos y selectores del componente.

### `src/components/investment/PortfolioSimulatorView.tsx`

Estados: positions, initialCapital, monthlyContribution, isCatalogOpen, prevCurrency.

Controles rotulados: Ver controles compuestos y selectores del componente.

### `src/components/investment/CompareAssetsView.tsx`

Estados: selectedIds, initialCapital, periodYears, isCatalogOpen, prevCurrency.

Controles rotulados: Ver controles compuestos y selectores del componente.

## Factores adicionales y pendientes por motor

| Herramienta | Factores reales / revisión pendiente |
|---|---|
| Interés compuesto | Capital, aporte, TNA, años y frecuencia. Verificar equivalencia de frecuencia de aporte y capitalización; no aplicar tasa BCRA sin compatibilidad de moneda/base. |
| Ahorro | Modo objetivo/aporte, objetivo, saldo, meses, aporte y rendimiento anual. |
| Auto / viaje | Costos desglosados, ahorro, plazo y contingencia cuando corresponda; precios son presupuestos manuales. |
| Fondo de emergencia | Gastos esenciales por rubro, meses de cobertura, ahorro y aporte mensual. |
| Jubilación | Edades, capital, aporte, rentabilidad y retiro. Pendiente auditoría de constantes internas y controles faltantes. |
| Préstamos | Capital, TNA y cuotas; períodos mensuales y sistema francés fijos. Sin comisiones, seguros, impuestos ni indexación. UVA/CER no corresponden al motor nominal actual: requieren modalidad indexada antes de aplicarlos. |
| Objetivos | Costo, ahorro, aporte, meses, rendimiento, inflación; escenarios y aportes extraordinarios. |
| Presupuesto | Ingresos/gastos/ahorros/metas, frecuencia, moneda, período, escenarios y conversión explícita. No reemplazar gastos por IPC. |
| Proyecciones | Capital, aportes/frecuencia, años, rendimiento, inflación, crecimiento de aportes, capitalización, pausas, retiros y meta; revisar exposición de todos los campos opcionales del motor. |
| Activos/comparación/carteras | Activo, capital, fechas, aportes, ponderaciones, rebalanceo y series. Pendiente verificación de todos los controles y proveedor real. |
| Backtesting | Estrategia, activos, fechas, capital, aportes, rebalanceo y benchmark. Mantener series históricas y distinguir demostración. No reemplazar un histórico por precio actual. |

## Verificación y pendientes

- TypeScript pasó tras integrar los cuatro campos.
- verify-economic.cjs: 15 aserciones con fixtures, incluida sensibilidad del resultado a la inflación aplicada.
- Pendiente: prueba visual de aplicación manual, cambio de moneda, restauración y procedencia guardada en cada herramienta.
- Pendiente: exposición exhaustiva de constantes/factores implícitos, tasas oficiales compatibles, indicadores UVA/CER solo en motores pertinentes, y precios de activos mediante proveedor comprobado.
- Las pruebas sintéticas no acreditan acceso real al BCRA ni cobertura de recálculo visual en todas las herramientas.
