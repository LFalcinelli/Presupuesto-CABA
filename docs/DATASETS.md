# Datasets y schemas

El índice canónico es `data/index.json`. Cada entrada incluye id, nombre, path, período, fecha de actualización de la fuente (null si no consta), fuente, tipo y descripción. `files` registra descargas asociadas; `resources` conserva aliases para el motor existente.

## Incorporaciones 2027

- `budget-depth-2027`: `data/budget/2027/budget-depth.json` y CSV. Lecturas derivadas, schema 1: `execution` (votado, ampliado, devengado, tasas y factores de los períodos 2025-4/2025-2/2026-2); `structure` (jurisdicciones/unidades/programas por códigos completos); `services` (principales del inciso 3, ambas bases 2026, factor 1,18 y concentración con páginas por programa); `transfers` (tipos, receptores verificados y monto sin apertura corriente/capital); `debt` (intereses/ingresos corrientes con celdas, stock y página); `support` (programas centrales/comunes); `positions` (cuadros parciales, páginas, exclusiones y comparabilidad). `comparablePerimeter` y `pending` conservan faltantes sin imputar. El CSV contiene importes originales, actualizados, etapas y fuentes. Reproducir con `scripts/build-budget-depth.py --execution-2026 ARCHIVO --extracted-dir CARPETA --cache-dir CARPETA --budget-pdf PDF`; comprueba hashes oficiales y conciliaciones. Los archivos brutos y cachés de preparación permanecen fuera del repositorio; el build usa sólo los JSON versionados.

- `investments.json`: los 309 proyectos conservan nombre oficial, código, referencias e importes. `displayName`/`displayNameMethod` registran etiquetas de lectura y expansiones editoriales; `components` contiene denominaciones publicadas, tres importes y páginas PDF. Cada año concilia con el proyecto. Reproducir con `python scripts/enrich-investment-names.py ruta/al/presupuesto.pdf` (pypdf); comprueba SHA-256 y no publica el documento.

- `execution-history`, schema 2 (09/10/2026): `rows` es gasto total 1997–2027; `series.currentPrimary.rows` contiene gasto corriente sin intereses; `series.capital.rows`, gasto de capital; `series.revenue.rows`, recursos totales (corrientes y capital), efectivos hasta 2025 y presupuestados en 2026–2027. Las cuatro series conservan importe original, valor real, índice medio, factor, estimación de precios y etapa. Recaudación conserva celdas del concepto 6) IDECBA y trazabilidad a ingresos vigentes 2026 y Planilla 16 de 2027; tiene método y notas propios. `priceAdjustment` guarda meses observados, `assumptions` (inflación promedio anual 2026 y 2027), `assumptionType: annualAverage`, promedios, fuentes/hashes y entradas CIFRA/empalme histórico para reproducir el cálculo. `execution-history.csv` incluye columna `serie`. Reconstrucción: `python scripts/build-execution-history.py`; ingestión opcional con `--cifra XLSX --legacy-prices XLSX`. Descargas brutas fuera del repositorio; el build no requiere Python. Desde la auditoría del 07/10/2026, ejecutar después python scripts/align-caba-history-prices.py para alinear budget-history-long, category-history y sus CSV de CABA. Desde el 17/11/2026 siguen, en este orden: `python scripts/build-pbg-caba.py --reprice`, `node scripts/update-project-2027-comparison.mjs`, `python scripts/build-composition-comparisons.py`, `python scripts/reprice-2027-comparisons.py` (áreas, fichas, servicios y buscador sin los PDF), `node scripts/build-revenue-increases.mjs`, `node scripts/build-area-highlights.mjs` y `node scripts/build-home-highlights.mjs`. Sus originales y etapas no cambian. El índice de comparación provincial y la serie USD no se recalculan.

- `project-2027`: `data/budget/2027/project.json` y `project.csv`. `schemaVersion`, `year`, `status`, `source`, `universe`, `population`, `summary`, `breakdowns`, `creditAuthorizations`, `macroAssumptions`, `limitations`, `reconciliation`. Cada métrica/apertura conserva `value`, `unit`, `status`, `type`, `source`, `pdfPage`, `reference` y fórmula cuando corresponde. Finalidades y funciones relacionadas, 22 jurisdicciones, ocho objetos, clasificación económica y composición de recursos.
- `project-comparison-2026`: `data/budget/2027/comparison-2026.json`. `projectYear`, `projectStatus`, `referenceYear`, `referenceDate`, `referenceStatus`, `source2026`, `source2027`, `universe`, `unit`, `inflationAdjusted: true`, `deflator`, `defaultDisplay`, `adjustedUnit`, `totals`, `groups` por finalidad/objeto, `method`. Guarda importes publicados y ajustados, diferencias y tasas nominales/reales estimadas, fuentes y procedencia de la inflación estimada. `deflator` incluye indicador, porcentaje (21,1), factor (1,211), `basis: annual-average`, origen (`sourceType: official-projection`, Presupuesto Nacional 2027), fórmula, `historySource` y limitación; el factor se toma de `execution-history`. No mezcla presupuesto con ejecución.
- `salary-latest-reference`: `data/salaries/latest-reference.json`. `latest`, `president`, `ratio`, `method`, fechas de verificación y hashes oficiales. Sólo importes necesarios, sin CUIL. Históricos de salarios preservados.
- Importación reproducible: `scripts/import-project-2027.py /ruta/documento.pdf`; dependencia de mantenimiento opcional `pdfplumber`. `node scripts/update-project-2027-comparison.mjs` reproduce los ajustes desde el deflactor guardado. El build consume los JSON versionados y no necesita Python ni el PDF.
- `featuredBudgetYear`, `featuredBudgetStatus` y `featuredBudgetFile` seleccionan el proyecto destacado. `currentBudgetYear`, `currentBudgetFile` y `currentExecutionPeriod` siguen describiendo el presupuesto/ejecución 2026.

| Dataset | Archivo | Estructura principal |
| --- | --- | --- |
| `2013-4` | `data/budget/2013/2013-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2014-4` | `data/budget/2014/2014-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2015-4` | `data/budget/2015/2015-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2016-4` | `data/budget/2016/2016-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2017-4` | `data/budget/2017/2017-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2018-4` | `data/budget/2018/2018-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2019-4` | `data/budget/2019/2019-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2020-4` | `data/budget/2020/2020-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2021-4` | `data/budget/2021/2021-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2022-4` | `data/budget/2022/2022-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, normalizationNote, factors |
| `2023-4` | `data/budget/2023/2023-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2024-4` | `data/budget/2024/2024-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2025-2` | `data/budget/2025/2025-2.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2025-4` | `data/budget/2025/2025-4.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `2026-2` | `data/budget/2026/2026-2.json` | schemaVersion, year, quarter, sourceFile, sourceUrl, sourceSheet, sourceRows, sha256, allTotals, rows, factors, fiscalTotals |
| `annual-comparison` | `data/execution/annual-comparison.json` | updated, base, expense, income |
| `approved-vs-executed` | `data/execution/approved-vs-executed.json` | updated, periods, method, budgetSource, amendmentSource, amendmentNews |
| `budget-history-long` | `data/history/budget-history-long.json` | schemaVersion, updated, base, deflatorFile, metric, method, notes, rows, classificationMethod, sanctionedSource, benchmark2026 |
| `budget-history-usd` | `data/history/budget-history-usd.json` | schemaVersion, updated, base, minYear, currentYear, selection, method, fxSource, fxSha256, historicalDailyFx, usCpi, notes |
| `caif` | `data/fiscal-results/caif.json` | updated, unit, scope, method, periods, formulas, context |
| `category-history` | `data/history/category-history.json` | updated, method, classificationSource, series |
| `comparisons-argentina` | `data/provinces/comparisons-argentina.json` | schemaVersion, updated, defaultPeriod, defaultIndicator, population, quarterlyAifSourceRows, functionSourceRows, annualSourceRowPolicy, indicators, periods, notes, area |
| `comparisons-world` | `data/international/comparisons-world.json` | schemaVersion, updated, year, fxDate, reference, defaultBasis, defaultCurrency, metric, populationMethod, fxMethod, scopeMethod, ppa |
| `conduction` | `data/government/conduction.json` | ministers, secretaries, excluded, cut, catalogDate, verifiedAt, sources, rawMinisterRows, rawSecretaryRows, directSecretariats, dependentSecretariats, deduplication |
| `employment` | `data/government/employment.json` | year, count, scope, definition, source, sheet, cell, sha256, sourceNotes |
| `execution-history` | `data/history/execution-history.json` | updated, metric, source, sourceSha256, sourceSheet, base, rows, method, notes, earlyInflation, events |
| `government-directory` | `data/government/government-directory.json` | source, checkedAt, sourceFile, sourceSha256, count, scope, cutNote, categories, nodes, people, method |
| `income-2025-4` | `data/revenue/income-2025-4.json` | period, sourceFile, rows, total |
| `income-2026-2` | `data/revenue/income-2026-2.json` | period, sourceFile, rows, total |
| `income-comparison` | `data/revenue/income-comparison.json` | updated, period, comparison, base, factors, total, groups, taxes, sourceWorkbook, sourceSheet, sourceWorkbookSha256, officialSources |
| `inflation-long` | `data/history/inflation-long.json` | schemaVersion, updated, base, baseIndex, indexBase, name, method, sourceType, localFile, localSha256, sheet, localRange |
| `institutional-structure` | `data/government/institutional-structure.json` | updated, retrievedAt, source, landing, areasSource, sha256, verificationStatus, pages, method, note |
| `manifest` | `data/budget/manifest.json` | targetIndex, base, updated, periods, ipc |
| `national-spending-history` | `data/provinces/national-spending-history.json` | schemaVersion, updated, base, deflatorFile, metric, technicalMetric, method, rows |
| `organigram` | `data/government/organigram.json` | updated, structureDate, primaryInput, inputSha256, officialSource, officialPdf, pdfDate, method, limitation, wordInventoryCount, wordMatchedCount, unmatchedWord |
| `population-annual` | `data/provinces/population-annual.json` | updated, kind, purpose, method, validation, sourceWorkbook, vintages, totals, rows |
| `province-paths` | `data/provinces/province-paths.json` | source, publisher, viewBox, note, features |
| `rem-benchmark-2026` | `data/budget/rem-benchmark-2026.json` | vintage, surveyStart, surveyEnd, publishedAt, budgetSanctionedAt, source, reportSource, sourceSheet, sha256, observedThrough, annualDecemberPercent, annualDecemberDisplayPercent |
| `salaries` | `data/salaries/salaries.json` | months, rows, note |
| `salary-hierarchy` | `data/salaries/salary-hierarchy.json` | cut, retrievedAt, source, sourceFile, catalogUpdated, sha256, method, limitation, rawRows, compatibleRows, totalUnique, duplicateRows |
| `salary-history` | `data/salaries/salary-history.json` | rows, sources, deduplicated, latest, base, note, realBasis, presidentReference |
| `semester-analysis` | `data/execution/semester-analysis.json` | sourceFile, sourceSheet, sourceSheetSha256, base, factors, fiscal, functions, incisos, jurisdictions, communes, method |
| `budget-history-categories` | `data/history/budget-history-categories.csv` | CSV con encabezados |
| `ipcba` | `data/history/ipcba.csv` | CSV con encabezados |
| `salary-jorge-macri` | `data/salaries/salary-jorge-macri.csv` | CSV con encabezados |
| `series` | `data/budget/series.csv` | CSV con encabezados |
| `budget-current-2026` | `data/budget/2026/current.json` | budget, executed, date, population, perCapita, source, universe, verificationStatus, method, year, quarter, period |
| `population-caba` | `data/provinces/population-caba.json` | value, year, edition, source, reference, nationalSource |
| `fx-caba` | `data/international/fx-caba.json` | value, date, currencyPair, source, series, sourceSheet, sourceRow, sha256, method |

Las tablas detalladas de gasto comparten columnas `s` (inicial), `v` (actualizado), `d` (devengado); `codes` y `names` alinean las dimensiones. `fiscal` identifica el universo corriente/capital. No sumar sus agregados con las filas.

Para actualizar una unidad: consultar su metadata y fuente, preparar el JSON/CSV revisado, importarlo con `scripts/update-dataset.mjs` y ejecutar tests del dominio. Construir el sitio no cambia esos datos.

La estructura 2027 debe añadir un archivo bajo `data/budget/2027/`, con metadata verificada, registrar el dataset y seleccionar su path mediante `currentBudgetFile`. No sustituir datos de 2026.

## Conducción sin remuneraciones · 05/10/2026

`conduction-counts` → `data/government/conduction-counts.json`: corte, fuente, método, límites y seis niveles con `id`, `name`, `count`. Proyección de las cantidades ya verificadas de `conduction` y `salary-hierarchy`; no contiene importes, normas ni fórmulas salariales. La interfaz de Gobierno carga esta proyección y los listados de `conduction`, sin cargar datasets de remuneraciones. No equivale a una partición del padrón general, que conserva otro corte y más categorías.

## Informes por área · Proyecto 2027 · 05/10/2026

`area-reports-2027` → `data/budget/2027/area-reports.json`: `areas` (22 jurisdicciones), `units` (394 unidades de la base 2026), `coverage`, `deflator`, `historyMethod`, `sources`. Las áreas contienen `current2026`, `project2027`, variaciones nominal/ajustada, ocho objetos y referencia a Planilla 4. Las unidades se identifican por sus cinco códigos completos, con `parent` y `project2027: null` en la vista base; `detail2027` enlaza la apertura verificada cuando se importa. No heredan el importe del ministerio. Cada `history` tiene año, período, devengado nominal, factor IPCBA, valor actualizado y motivo de ausencia. Fuentes y SHA por período permiten conciliar contra los datasets originales. No contiene remuneraciones individuales ni datos de planta inferidos.

Reconstrucción opcional: `python scripts/build-area-reports-2027.py /ruta/al/PDF-oficial.pdf` (requiere pdfplumber). No se necesita Python para construir o publicar el sitio. El importador exige el SHA del PDF ya verificado y conserva los factores históricos existentes.


## Áreas de Gobierno · 09/10/2026

El agregado `area-reports-2027` suma `initial2026`, `executed2026`, `institutionType`, `officials` (valor nullable, raíz de padrón, corte, alcance y SHA) y `detailFile` opcional por área. Los campos monetarios anteriores no cambian. `coverage` distingue unidades de la vista base y unidades con detalle jurisdiccional.

`government-area-<código>-2027` → `data/budget/2027/areas/<código>.json`, schemaVersion 2 para las 22 jurisdicciones: `stages`, `sources` (archivo, hash, año, estado y páginas; sin rutas locales), `financing`, `positions`, `economic`, `units`, `programs`, `changes`, `reorganization2026`, `sourceIssues`, `excludedFinancialPrograms`, `validation`. En total: 339 unidades y 499 programas dentro del agregado fiscal. Cada programa conserva incisos, principales y financiación (con páginas), metas, descripciones y antecedentes. `financialPages` incluye todas las fichas utilizadas; `derivedFromPages` identifica consolidaciones menos hijos explícitos. Los programas pendientes mantienen base nula.

`antecedents` identifica documentos 2026; `baselineKeys` identifica códigos efectivamente sumados del archivo de ejecución, incluidos códigos recodificados o transferidos. Se agregan todos los caracteres institucionales fiscales y no se duplica una base entre dos programas. Las variaciones y destacados se calculan en el navegador según la base; no se consumen frases o tasas cacheadas. Las revisiones explícitas se guardan en `area-reviews/<código>.json`; el método de contraste textual y sus límites figuran en METODOLOGIA.

La ficha se carga por `Site.url`, sin PDF en el navegador. Ruta: `#proyecto-2027?vista=areas&area=31&base=initial`; admite `base=current`, `unidad`, `programa`, `valores=nominal`, `ranking=programs` y `orden`. La base inicial es predeterminada. Lista, ficha, recarga y enlace compartido conservan la elección. Los enlaces antiguos de áreas y unidades con apertura llevan a la ficha correspondiente.

Preparación reproducible (PDF y caché fuera del repositorio):

```text
python scripts/government_documents.py --pdf-2026-dir <carpeta> --pdf-2027-dir <carpeta> --cache-dir <cache-externa> --output-dir <salida-externa>
python scripts/import-all-government-areas.py --extracted-dir <salida-externa>
```

El constructor estático y CI no requieren Python ni acceso a las carpetas de fuentes.

## Referencias ciudadanas v7

`data/revenue/tax-reference-2027.json` y CSV: tributos propios, promedio por habitante, apertura recaudada de Inmuebles 2025 y totales votado/ampliado 2026; archivo y página.

`data/budget/2027/program-index.json` y CSV: índice liviano de 499 programas de las 22 jurisdicciones; ID, área, unidad, importe, fuente y página. Se deriva con `node scripts/build-citizen-references.mjs` sin nuevos documentos. El navegador carga el detalle financiero del área sólo al seleccionarla.

V8 (presentación): `budget-depth-display.csv` deriva del CSV de fuente, con nombres del diccionario central y la medida ejecutado/votado 2025. Reproducir con `node scripts/build-budget-depth-display.mjs`. No reemplaza el CSV original, sus fuentes ni el JSON; las cifras y fuentes base conservan sus hashes. El punto de aperturas 2027 se separa en la interfaz, sin alterar las filas del dataset.

## pbg-caba · denominador histórico
Ruta: data/history/pbg-caba.json. 31 filas 1997–2027 con year, pbgNominal (pesos), status, source.page/source.file, sourceSha256, sourceSheet, cell y formula. No contiene numeradores. link registra cocientes 2004–2009, ancla y rango; quarterlyControl contiene controles y valores fuente; assumptions registra crecimiento, precios heredados y control nominal. Fuentes anuales 2023/2024 y trimestrales 2025 conservan su carácter provisorio. Reproducción: instalar openpyxl/xlrd y ejecutar python scripts/build-pbg-caba.py --sources DIR, con los cinco libros y manifest.json que identifica sus huellas y URLs. Los archivos brutos quedan fuera de public.

- `detail-2026-3.json`: agregados de la planilla oficial de septiembre por carácter, jurisdicción, subjurisdicción, entidad, unidad ejecutora, programa, finalidad, función, inciso y código económico. Conserva cantidades de origen, hashes, totales fiscales y financieros y conciliación con el expediente.
