# Cambios

## 2026-12-09 · Fuente del 21,1% e instrucciones

- La inflación promedio anual de 21,1% para 2027 se identifica como la proyectada por el Gobierno Nacional en el Presupuesto Nacional 2027 en Fuentes, el dataset de comparación (`deflator.sourceType: official-projection`), la serie histórica y la documentación. Sin cambios en porcentajes, factor ni cálculos; se actualizan las huellas SHA-256 de las dos entradas en `home-highlights-2027.json`.
- `AGENTS.md`: la interfaz publicada es `web/` (no `src/`) y los datos se cargan con rutas relativas.

## 2026-12-09 · v2 · Regreso desde informes, etapas y autorizaciones

- Informes por área: el enlace «Informes por área» de cada ficha usa `#presupuesto?vista=areas&seccion=informes&desde=<id>` (antes agregaba un segundo `#` y terminaba en Resumen). Vuelve al listado, lo ubica en pantalla y pone el foco en la tarjeta de origen; funciona también al abrir o recargar por URL.
- Inflación 2027: Fuentes la identifica como proyección oficial de inflación promedio anual para 2027 del Presupuesto nacional 2027 (21,1%). En las fichas, «Sin inflación» pasa a «Variación real, descontada la inflación estimada». Sin cambios en el factor 1,211.
- Etapa de cada dato: en las fichas, el importe 2027 se rotula «2027 sancionado» cuando coincide con la ley para sus jurisdicciones y conserva «proyecto» cuando no (Hacienda, Deuda y Tesoro: el informe incluye aplicaciones financieras). En Historia se distinguen 1997 (criterio distinto, punto hueco y tramo punteado), la ejecución 1998–2025 (2025 provisorio) y las autorizaciones 2026 (vigente al 30/09) y 2027 sancionado. Sin cambios en series ni deflactores.
- Resumen 2027: «Gasto de capital» (18%, clasificación económica) y «Bienes de uso» (8,9%, objeto del gasto) se nombran por separado, con una aclaración breve en cada lugar.
- Qué cambia: gráfico de tres autorizaciones del mismo universo fiscal: crédito sancionado 2026 ($ 17,34 billones), vigente al 30/09/2026 ($ 19,88 billones) y 2027 sancionado en pesos promedio de 2026 ($ 19,90 billones = $ 24,09 billones ÷ 1,211). Se muestra sólo si el vigente coincide con la base de la comparación. Inicio enlaza a esta vista desde la cifra «Frente a 2026».
- Gráficos de líneas (Historia, PBG, dólares y Cuentas 2026): globo de valores al pasar el cursor, tocar o recorrer con el teclado (flechas, Inicio, Fin, Esc), con línea guía y etapa del dato. En Historia y PBG, 2026 vigente (círculo hueco, franja clara, tramo discontinuo) y 2027 sancionado (rombo, franja más intensa con borde, tramo punteado) se separan y se rotulan con su importe; en dólares se marca 2026 vigente. La leyenda de PBG decía «presupuesto» para los años con PBG estimado: ahora dice «PBG estimado».
## 2026-12-09 · v2 · Informes por área y anexo por programa

- Áreas y programas: 13 tarjetas con el resumen de los informes sobre el Presupuesto 2027 (sin el Instituto de Gestión Electoral). Cada ficha muestra lo principal, sancionado y gastado a precios constantes, el presupuesto 2027 por programa con su variación real, las metas físicas y el detalle plegado, con enlaces a los programas y a la ficha del área.
- Cuentas 2026: nueva vista «Por programa» (anexo de ejecución desagregada al 3T): de dónde salió la suba del gasto, programas con más cambios, construcciones 2023–2026 y por función, obras principales, partidas con baja ejecución, seis áreas por programa y personal, ayudas, contratos y julio–septiembre. En Resumen, composición y ejecución por área o función; en Gastos, agrupación por área y por partida; en Ingresos, composición de los recursos del trimestre.
- Presupuesto 2027 · Resumen: «De cada $100» y «2027 en cifras» en lugar del gráfico de gasto real 2027 frente a 2026.
- Provincias: sólo el corte más reciente de cada año (sin «Enero–marzo 2026»), mapa a la altura del ranking y lupa de CABA. Gobierno: «Autoridades y funcionarios».
## 2026-12-09 · v2 · Lectura simple y datos a junio y septiembre

- Cada bloque: hallazgo como título, gráfico, selectores debajo y un solo «Cómo se lee» plegado. Se retiran «En esta página», «Ver como tabla», la tira del trámite y las aclaraciones repetidas del flujo de dinero. El Presupuesto 2027 figura como ley aprobada.
- Vuelven el buscador (encabezado e Inicio), el explorador «Áreas y programas» por área, programa y partida con fichas de programa (en qué gasta, metas 2027, ejecución 2026), las obras 2027 del Plan Plurianual, la cuenta ahorro–inversión en Presupuesto y en Cuentas 2026, el gasto corriente sobre el PBG y el presupuesto en dólares.
- Provincias: nuevo período enero–junio 2026 (II trimestre, provisorio); primero el mapa y el ranking, después CABA frente a otra provincia. El período de presupuestos 2026 cambia de id (`2026-presupuesto`).
- Dólares a precios de julio–septiembre de 2026 con 2026 al 30/09/2026 (US$ 13.099 millones). La serie en pesos se muestra a precios de julio–septiembre de 2026.
- Fuentes: lista actualizada de documentos de origen y aclaración «datos exactos, lectura simple».
## 2026-12-04 · v2 · Relanzamiento con el Presupuesto 2027 sancionado

- Nueva interfaz en `web/`, con la arquitectura del sitio de la Provincia de Buenos Aires: seis secciones (Inicio, Presupuesto 2027, Cuentas 2026, Historia y comparación, Gobierno, Fuentes), un gráfico por bloque con su hallazgo como título, sin índices de página ni capas superpuestas. La interfaz anterior (`src/`) se conserva y vuelve a publicarse quitando `"ui": "v2"` de `config/site.json`.
- Presupuesto 2027 como ley sancionada el 03/12/2026, con los importes del despacho (iguales al proyecto) y el artículo 12 de bonos para proveedores. Resumen con trámite, cascada del ahorro al resultado y tres momentos; composición del gasto, cambios reales frente al vigente 2026, recursos y fichas de las 22 áreas con destacados, ejecución a septiembre y programas principales.
- Cuentas 2026: placas inspiradas en el informe al tercer trimestre (gasto enero–septiembre y julio–septiembre 2023–2026, saldo acumulado por trimestre, aporte de cada rubro al cambio de los recursos, composición, ejecución corriente y de capital, deuda) y ejecución por jurisdicción frente al 75% del año.
- Nuevo dataset `data/execution/ejecucion-3t-2026.json` (importador `scripts/import-ejecucion-3t-2026.ps1`): nominales de junio y septiembre 2023–2026 e IPCBA mensual. Los valores reales se calculan en el sitio a precios de julio–septiembre de 2026 y coinciden con el informe: gasto enero–septiembre 13.296 / 12.152 / 12.452 / 12.484 mil millones.
- Sin cambios en importes, fuentes ni deflactores de los datasets existentes.
## 2026-12-01 · v16 · Claridad y despacho de comisión

- Estado del trámite del Presupuesto 2027 en Inicio y en el Resumen del proyecto: presentado (30/09), despacho de la Comisión de Presupuesto (25/11) y votación pendiente, con enlace al expediente en la Legislatura.
- El despacho mantiene los totales del proyecto. El único cambio sustantivo es el nuevo artículo 12, que permite emitir otro tanto de los bonos de la Ley 7.008 (hasta $600.000 millones adicionales). Se muestra en la tarjeta de bonos, ahora identificada como ley aprobada el 29/10/2026, y en la deuda de Avance 2026.
- Avance 2026: la deuda pasa a un bloque visible con su variación en dólares; la cuenta completa y el financiamiento quedan en un solo desplegable; se retiran del Resumen las composiciones de julio–septiembre que repetían Ingresos y Gastos.
- Un desplegable por bloque: cuenta paso a paso e importes completos; mapa fiscal y su tabla; subas y bajas con su tabla; valores y método de la comparación en dólares. En las fichas de Áreas, el método y los datos pendientes pasan a «Fuentes y alcance», sin nombres de archivos ni páginas.
- Sin cambios en importes, fuentes, deflactores ni en la forma de los demás gráficos.

## 2026-11-30 · Proyecto 2027 y detalle a septiembre

- Inicio presenta el proyecto y sus principales cambios antes del mapa fiscal. El aviso de actualización lleva al Avance 2026, cuyos gráficos quedan debajo del mapa en Inicio.
- Se incorpora el detalle oficial a septiembre en las 22 jurisdicciones, programas, partidas principales, buscador e intereses. Avance incorpora dos composiciones de julio–septiembre.
- Evolución y las comparaciones del Proyecto 2027 usan el supuesto de inflación promedio anual de 21,1%. Se actualizan las lecturas derivadas.

## 2026-11-27 · Ejecución a septiembre 2026

- Resumen, Gastos e Ingresos muestran composiciones con rectángulos seleccionables. Se puede abrir una categoría para seguir su jerarquía o consultar importes, comparaciones y fuentes.
- Gastos e Ingresos distinguen los primeros nueve meses de julio–septiembre. El corte se conserva al compartir el enlace. Las subas y bajas reales tienen mapas separados y tablas con montos comparables.
- El resumen explica la caída del saldo real, el repunte trimestral de ingresos y la diferencia de ritmo entre gasto corriente y de capital. Las aperturas muestran los cambios por función, por partida y por áreas, y la diferencia de cambio en los ingresos no tributarios.

## 2026-11-19 · Recuperar el cierre y abrir los componentes

- Inicio recupera el gráfico del déficit anual 2025 y actualiza la comparación del margen a enero–septiembre de 2024, 2025 y 2026.
- El gráfico de variaciones incorpora un botón que muestra los principales rubros de ingresos y partidas de gasto, con montos ejecutados y variaciones reales. Los grupos restantes se suman sin duplicaciones.
- La comparación del margen usa el saldo y los ingresos del mismo período. Se incorpora el ingreso oficial de septiembre de 2024 a su referencia histórica y se reutilizan los totales ya verificados de 2025 y 2026.

## 2026-11-18 · Portada de ejecución y tipografía

- Inicio prioriza el tercer trimestre de 2026 con dos gráficos: saldo acumulado por año y variaciones reales de ingresos y gastos frente al mismo corte de 2025.
- Los puntos de 2023–2026 se calculan con cortes oficiales. El saldo se ajusta trimestre por trimestre a precios de julio–septiembre de 2026. La portada ofrece selector de corte, tablas y fuentes.
- Las viñetas 2027 quedan ocultas con una bandera reversible. Se conservan sus enlaces directos. El proyecto, el mapa fiscal y el buscador siguen accesibles desde Inicio.
- Se adopta DM Sans local, la familia de Presupuesto PBA, con su licencia OFL.

### Recorridos y lectura

- La navegación recupera los nombres completos en escritorio al volver desde móvil. El selector distingue propuesta, ejecución y cierre anual. En móvil, las cuatro pestañas de Proyecto 2027 caben en una fila.
- Resumen 2027 abre con el monto, la variación y el saldo, seguido de la cuenta fiscal. La búsqueda de áreas y los puntos de análisis se reubican más abajo. Se agregan accesos compartibles a comparación, áreas y obras.
- Comparar abre con CABA frente a Buenos Aires, el indicador y las etapas elegidas. El mapa, la lista y la evolución quedan a continuación. Una sola selección de provincia actualiza ambas lecturas y conserva el foco. El indicador elegido encabeza la tabla bilateral.
- Las tablas que necesitan desplazamiento horizontal muestran una ayuda, admiten teclado e identifican la primera columna. Las tablas que caben conservan su presentación compacta. Se corrige el contraste de la referencia provincial en oscuro.
- Los accesos de sección conservan provincia, base y demás opciones de la URL.

## 2026-11-17 · Avance 2026, enero a septiembre

- Nuevo corte inicial de Avance 2026: saldo, deuda, gastos e ingresos al 30/09. Se conserva el enlace al corte de junio.
- Se incorpora el informe de Contaduría (Exp. 3561/2026) con páginas por fila. Los gastos se exploran por finalidad/función, área/unidad/programa, inciso/partida, carácter económico y ubicación.
- Comparaciones enero–septiembre contra el mismo período de 2025, ajustadas con el promedio observado del IPCBA. Presupuestos anuales 2027/2026 conservan el ajuste promedio anual de la versión publicada.
- Septiembre actualiza las bases agregadas de Proyecto 2027, las fichas de Áreas, Comparar CABA y los puntos de gasto total, capital e ingresos en Evolución. Las vistas que necesitan el detalle cruzado o el código exacto de intereses distinguen el corte de junio.
- Inicio muestra el saldo observado de 2026. El escenario de cierre se recalcula con el cuarto trimestre de 2025 y se identifica como estimación.
- Menos texto repetido en tarjetas y gráficos. Las fórmulas y supuestos quedan en Fuentes y metodología.

## 2026-11-17 · Inflación promedio anual

- Por pedido del dueño, todas las comparaciones a precios constantes usan la inflación promedio anual del IPCBA (promedio contra promedio). 2014–2025 ya la usaban y no cambian. 2026 pasa a 32,3% estimado (IPCBA observado hasta octubre) y 2027 a 21,3% estimado; antes se derivaban de supuestos diciembre/diciembre de 30% y 18% (32,2% y 21,4%).
- La comparación del Proyecto 2027 con 2026 divide por 1,213 en lugar de 1,18: frente al ampliado pasa de +2,7% a −0,1% y frente al votado de +17,7% a +14,5%. Se regeneraron comparación, áreas, fichas, servicios, buscador, aumentos de ingresos, destacados de Áreas y viñetas de Inicio, más la serie de Evolución, presupuestos históricos y PBG.
- Se retira la «otra estimación con precios promedio anuales»: ahora coincide con la principal. Un titular de Áreas cambia por su regla («Primaria casi sin cambio» → «Primaria baja en términos reales», −3,3%) y deja de mostrarse la discrepancia de intereses (+93%, ahora verificado). Decisión 28; nuevo `scripts/reprice-2027-comparisons.py` y opción `--reprice` del PBG para recalcular sin los PDF ni libros externos.
- `ipcba.csv` incorpora septiembre (2.644,33) y octubre de 2026 (2.695,00) del IDECBA, Informe de resultado 2069 (06/11/2026). IPCBA observado hasta octubre de 2026; noviembre y diciembre al ritmo implícito en el 32,3% (≈1,7% mensual). El promedio 2026 y la base abril–junio no cambian, por lo que no se mueve ninguna cifra real.

## 2026-10-21 · v15 B · Destacados y lenguaje

- Sustituye las lecturas mezcladas por destacados con titular, cifra y una sola base ampliada 2026; publicidad última. Añade 25 lecturas curadas de cinco áreas, con rutas de origen, fórmulas y verificación de continuidad.
- Simplifica términos, desarrolla siglas, concentra la fecha del padrón en el directorio y quita personas inexistentes del rótulo de estructura. Conserva etiquetas oficiales en ayudas y fuentes.
- Corrige el signo $ y «nbsp;» en Ingresos 2026 mediante una sustitución con función, que evita interpretar $& como patrón de JavaScript. Los importes permanecen iguales.
- No se adoptan tasas, costos por beneficiario ni traspasos sin respaldo en los datos disponibles. Detalle en DESTACADOS_V15.md. PR encadenado al de Inicio; pendiente de autorización de fusión.

## 2026-10-21 · v15 A · Inicio y escenarios

- Oculta los dos bloques inferiores mediante banderas; conserva el acceso superior al proyecto. Actualiza el encabezado del mapa y las viñetas 1, 2 y 4.
- Añade escenarios condicionales de cierre 2026 y gasto 2027, reproducibles desde los datos existentes, con estimación y supuestos visibles. No cambia importes anteriores ni agrega deuda complementaria a los agregados.
- Capturas antes/después y controles de rutas equivalentes, banderas, teclado, contraste y desbordamiento. Entrega en PR con vista previa; sin autorización de fusión.

## 2026-10-15 — disposición de Resumen, Áreas y Evolución

- El mismo bloque «Presupuesto de toda la Ciudad · 2026» pasa del directorio de Áreas 2027 al comienzo de Resumen en Avance 2026. Se conserva la opción de ordenar áreas por ampliación durante 2026 y el total del directorio; no se agrega una pestaña Áreas a 2026.
- «Otras lecturas del presupuesto» queda después de las 22 tarjetas. Los enlaces con `mirada`, incluida Ejecución, conservan la lectura elegida y desplazan hasta ella al abrir o recargar.
- La comparación en dólares se muestra abierta, con tablas y fuentes de detalle plegables. El desplegable de comparaciones históricas deja de mostrar el gráfico 2005–2026, su selector y su método; conserva habitantes, partidas y comparación entre años. El dataset permanece disponible.
- Datos y textos conservados, salvo la línea introductoria del desplegable. Controles de orden, enlaces, scroll, lectura y contraste en claro/oscuro a 375/1440 px; entrega mediante PR con vista previa, sin fusionar.

## 2026-10-14 — ABL en los aumentos de ingresos 2027

- Se suma ABL e Inmobiliario a «Lo que más aumenta en 2027», conservando los cinco rubros destacados y el orden por aumento real en pesos frente al votado 2026.
- Se reutiliza el rubro Inmuebles del dataset conciliado: +11,9303% real y $131.420 millones frente al votado; +7,5771% y $86.844 millones frente al ampliado a junio. Mismo factor 1,18, importes y fuentes (Planilla 11, PDF p. 183; recursos 2026, p. 5), sin cambios de datos o metodología.
- Se aclara que es recaudación prevista conjunta de ABL e Inmobiliario, no un aumento uniforme de las boletas. Se comprueban presencia, orden, cifras, contraste y lectura a 375/1440 px en ambos temas.

## 2026-10-14 — Inicio con listas y lectura concentrada

- Título principal y encabezado de la segunda fila en mayúsculas y centrados. Textos y rótulos de las viñetas actualizados; montos existentes conservados, incluidos Turismo y la estimación PASO.
- Pop-ups con una frase breve, total y componentes ordenados por importe, con enlaces. Los criterios completos, exclusiones y estimaciones se conservan en la metodología específica de Inicio.
- Revisión del Mensaje 2027: no se encontró proyección oficial de déficit al cierre 2026. Cuadro 5.1 (PDF p. 157, impresa 146) informa +$4.254,0 M para el vigente al 30/06; no es cierre previsto. Cuadro 2.6 (p. 66) confirma el corte; p. 153 prevé superávit 2027. Se conserva el semestre en la tarjeta y queda preparada una fila condicionada a una estimación negativa verificada.
- Se retira el segundo botón del bloque violeta. Presupuesto por habitante y presupuesto 2026 quedan ocultos con banderas reversibles; impuestos propios por habitante se presenta solo, a la izquierda y sin columnas vacías. Se conservan su nota y sus fuentes.
- Vista previa y pruebas completas antes de fusionar. Publicación directa autorizada por el propietario en su mensaje posterior.

## 2026-10-14 — precisión y lectura del Inicio

- Viñeta 1: +8,3% real frente a 2025 en tarjeta y pop-up, a partir del mismo campo calculado sobre currentPrimary. Se retira la baja de inversión de esa fila, conservándola en el texto y el detalle.
- Gasto corriente (sin intereses) conserva su nombre en Evolución e incluye transferencias corrientes; Funcionamiento queda para el grupo de incisos 1–3 de las fichas. Intereses de la deuda (21410000) e Intereses y otros gastos de la deuda (inciso 7) se distinguen en Resumen, Áreas, CAIF y visualizaciones.
- Logo original intacto a 88/64 px; encabezado de 104/80 px y selector de tema sin relleno heredado. Rótulos de las filas a 12 px; se mantiene el bloque compacto.
- Pop-ups con importes abreviados y exactos en ayuda/descarga; límite de bonos mencionado una sola vez. Una sola portada: nombre pequeño sobre la pregunta, sin repetir la introducción anterior; el bloque de presupuesto y el resto de Inicio se conservan.
- Pruebas de igualdad tarjeta/pop-up, fórmula histórica, rótulos de deuda, encabezado, tipografía, ambas paletas y 375/1440 px. Entrega mediante PR y vista previa, sin fusionar hasta nueva autorización.

## 2026-10-14 — logo oficial e íconos de Inicio

- Encabezado con el PNG oficial blanco aportado, conservado byte a byte, a 64/48 px y enlazado a Inicio. Se retiran el águila anterior y el texto reconstruido. Favicon, Apple y redes derivan del logo completo, sin recoloración, recorte ni redibujo.
- Doce franjas suaves con once SVG locales de Lucide, también en títulos de los pop-ups. Un ícono por fila en Las cuentas no cierran; 30 px en escritorio, 24 en móvil, con colores institucionales y de déficit según tema. Textos, cifras, fuentes y cálculos de las viñetas intactos.
- Licencia, commit y hashes de los SVG documentados y distribuidos localmente. Se comprueban nitidez, proporción, integridad del original, contraste de íconos ≥3:1, móvil sin desbordes y recursos de identidad disponibles, con capturas en ambos temas y anchos.

## 2026-10-14 — v12 · cuatro lecturas de Inicio

- Nuevo bloque de cuatro viñetas, buscador global compacto y pop-ups accesibles compartibles. El Inicio anterior conserva sus contenidos; título principal único, animación suave de 240 ms/10 px sin contenido oculto y respeto de reducir movimiento.
- Archivo generado único con componentes, programas, exclusiones, fuentes, fórmulas y hashes. Publicidad/comunicación $233.015 M; eventos sin duplicar Usina $110.659 M; PASO estimada $28.845 M; viñeta 3 $372.519 M. Las diferencias respecto de la propuesta se documentan en INICIO_VINETAS.md.
- Operación del Reciclado encabeza agenda verde, sin doble conteo en conducción. Agenda verde $489.472 M al sumar pesos exactos; la suma de filas redondeadas da $489.473 M. Viñeta 4 $2.113.626 M (≈ $2,11 billones).
- Récord acotado a gasto corriente sin intereses real de la serie disponible; cierre, semestres y proyecto separados. Los bonos a proveedores y Belgrano Sur siguen fuera del gasto presupuestario. PASO se explica como supuesto de simulación del 35%, sin fuente histórica verificada ni ahorro garantizado.
- Evolución abre en gasto corriente sin intereses y respeta las series explícitas en URL, también gasto total. Se completa el gráfico de barras de personal por las 22 áreas solicitado en v11.
- Pruebas de datos, doble conteo, dos temas, 375/1440 px, teclado, enlaces recargables, búsqueda, scroll rápido y movimiento reducido incorporadas al CI. Publicación directa autorizada por el propietario.

## 2026-10-14 — v11 · buscador, personal y publicidad

- Buscador global accesible con lupa, `/`, panel móvil, filtros, más resultados, etiquetas temáticas editables y enlaces compartibles. Motor común en Resumen y Áreas; entradas 2026/2027 deduplicadas por códigos y correspondencias, con continuidades pendientes sin inferir eliminaciones.
- Partidas principales verificadas con el Excel oficial 2026 y las fichas 2027. Publicidad y propaganda suma $133.915.908.563 en 26 programas; primer destacado adicional de las áreas y ranking en Servicios. Personal suma $9.950.480.728.332 en ocho partidas, con vista propia, ambas bases, áreas, gabinete y fuentes; sin salarios individuales.
- Cinco aumentos relevantes de ingresos, ordenados por aumento real frente al votado y con comparación frente al ampliado. Se conserva el supuesto de inflación de 18% y las advertencias de clasificación y traspasos.
- Barras como opción inicial de gasto en ambos anchos; selección de Rectángulos en URL, ramas del mapa ordenadas por importe, montos abreviados y tarjeta de personal con base votada.
- Fuentes originales, deflactores históricos y revisiones de cargos intactos. Pruebas de búsquedas, duplicados, teclado, enlace recargable, continuidad, contraste y fichas incorporadas al CI. Publicación al finalizar autorizada expresamente por el propietario.

## 2026-10-13 — v10 · verificación de cuadros de cargos

- Auditoría de los 16 PDF de los ocho pares publicados: 2.501 páginas, 24 cuadros, extracción independiente por celdas y suma de unidades únicas. No se encuentran cuadros omitidos ni duplicados contados; se conservan las cifras y las ocho comparaciones parciales.
- Encabezados de los diez escalafones sin cambios entre años. El informe `VERIFICACION_CARGOS_2026_2027.md` detalla páginas, unidades presupuestadas sin fila de cargos, cambios de unidades incluidas y límites de lectura. Son seis bajas y dos subas; no se interpretan como movimientos de personas.
- Obligaciones del Tesoro muestra «+1 cargo», con comprobación en ambos temas y anchos. Tablas y CSV de lectura no contienen el plural incorrecto. No se modifica el dataset ni la revisión restrictiva de Jefatura.
- Se corrige el fondo de las tablas al pasar el cursor en modo oscuro, un defecto de contraste reproducido en producción durante las pruebas. La comprobación visual cubre filas bajo el cursor en Cargos e Intereses.
- Entrega mediante PR con vista previa; producción pendiente de autorización expresa, según el alcance de v10.

## 2026-10-13 — v9 · cierre y publicación de la Parte B

- Jefatura de Gobierno deja de mostrar una variación comparable de cargos: los cuadros no abren las mismas unidades y hay recodificaciones. Se conserva la extracción original y se aplica una revisión de presentación más restrictiva, con motivo y páginas.
- Ocho pares de cargos comparables, con exclusiones visibles tomadas de sus propias notas y flechas en las tasas. Seguridad aclara que el cuadro no informa la dotación policial.
- Ejecución 2025 conserva el nombre histórico de Infraestructura junto al actual, también en la ficha y CSV de lectura. El cotejo de las 22 denominaciones sólo identifica ese cambio.
- Cifras, fuentes y CSV originales intactos; suite completa y capturas de Ejecución/Cargos en ambos temas. Publicación de B autorizada expresamente por el propietario al finalizar.

## 2026-10-12 — v8 · presentación combinada de A y B

- Se integra main (Parte A publicada) en el PR 21, conservando ambas entregas y sin fusionar el borrador a producción.
- Ejecución 2025 ordenada por ejecutado/votado; ampliado al cierre como medida secundaria, con advertencia y etiquetas de cambios de dependencia de 2026.
- Aperturas: el proyecto 2027 queda como punto aislado; la línea de ejecución termina en 2025. No hay un conteo homogéneo de proyecto 2026 cargado en estos datasets; no se infiere eliminación de unidades.
- Cargos: nueve pares comparables visibles, cantidades de ambos proyectos y variaciones; las trece áreas restantes indican por qué no reciben comparación.
- Nombres centralizados en las nuevas vistas y un CSV de lectura separado; JSON/CSV de fuente sin cambios. Singular de programa corregido.
- Otros servicios: las 290 fichas financieras no abren partidas parciales; se aclara en el detalle sin inferir una composición.
- Suite completa sobre A+B, prueba del corte entre fuentes y capturas de las siete lecturas a 375 px en ambos temas.

## 2026-10-12 — v7 Parte B · lecturas de toda la Ciudad

- Ejecución por jurisdicción en 2025 y primeros semestres 2025/2026; se bloquean variaciones de alcance no confirmado.
- Conteos de aperturas fiscales 2013–2025 y proyecto 2027, distintos de personas; servicios contratados por principal, variaciones reales frente a las dos bases 2026 y concentración por área.
- Transferencias por tipo y receptor verificado, con corriente/capital sin desagregar identificado; intereses/ingresos corrientes 2013–2027 y proyectos complementarios separados.
- Programas de actividades centrales/comunes y cuadros parciales de cargos 2026/2027, sin inferir eficiencia ni dotación total.
- Stock de deuda provisorio al 30/09/2026: US$1.994,6 millones, Cuadro 2.7, PDF p. 68. Pendientes explícitos: perímetro exclusivo Subte/Policía, padrón histórico y total homogéneo de cargos. No se imputan cifras.
- PR independiente preparado por pedido del propietario; no se publica en producción sin autorización.

## 2026-10-12 — v7 Parte A · preparación del stream

- Saldos fiscales separados de ingresos y gastos, con colores coherentes en claro y oscuro; tabla histórica móvil compacta, barras de gasto violetas y selector de tema con un único icono.
- Impuestos propios 2027 por habitante ($5,40 millones), apertura de Inmuebles recaudada en 2025 y Patentes visibles; importes, páginas y cálculos descargables. Se evita presentar un promedio como impuesto individual o asegurar traslado íntegro a precios.
- Directorio ordenable por ampliación nominal durante 2026 (+14,6% en toda la Ciudad). Se conservan las advertencias de cambios de alcance.
- Buscador de los 499 programas, además de áreas y unidades; fichas enlazables con programa seleccionado. Canal de aportes preparado y oculto por falta de destino.
- PR independiente con vista previa; no se modifica producción sin autorización.


## 2026-10-12 — Correcciones v5 de móvil, contraste y destacados

- Modo oscuro coherente en resultados fiscales, treemaps, pistas de barras, tablas, mapas y lecturas históricas; tinta de las celdas elegida por contraste sobre el fondo real. Se corrige también la anotación histórica en tema claro.
- Comparación interanual de ejecución bloqueada para Gabinete, Espacio Público, reorganizaciones documentadas y diferencias votado/ampliado superiores al 25%. Se retira el 264% de Gabinete; sólo Consejo de la Magistratura conserva esa lectura entre las fichas actuales.
- Selector móvil de tema con icono de 44 px y tres opciones accesibles; pestaña activa visible, índice de ficha breve y títulos de desplegables encima de sus descripciones. Último KPI ocupa toda la fila y se evitan cortes dentro de montos fiscales.
- Gastos en móvil abren con barras ordenadas; rectángulos permanecen seleccionables y la elección se conserva en la URL. Se corrige el renderizado recursivo de composiciones y el rótulo de conceptos menores.
- Auditoría automatizada de 51 rutas en claro/oscuro, 375/1440 px y desplegables cerrados/abiertos (408 estados), junto con la suite funcional existente. No cambian datos, fuentes, importes, homologaciones ni deflactores.

## 2026-10-12 — Móvil, temas y accesibilidad (PR 18)

- Vista previa pública por PR en `/preview/pr-N/`, con producción compilada desde `main` y comprobación de que su portada se conserva. Se retienen las otras vistas previas entre publicaciones; sólo se despliegan PR del propietario desde este repositorio.
- Navegación móvil en una fila desplazable, encabezado compacto que se oculta al bajar, selector de base plegado e índice de ficha fijo con controles de 44 px. Se elige la fila horizontal porque conserva los destinos visibles sin cubrir contenido con una barra inferior.
- Inicio con dos composiciones compactas y detalle desplegable. Fichas con monto principal a todo el ancho y secciones secundarias plegadas; el proyecto ajustado muestra también su equivalente nominal. Ingresos con nombres sobre las barras, comparación provincial neutra y lista inicial en móvil.
- Historia completa dentro del ancho móvil, etiquetas cada cinco años, unidad del eje y selector accesible de año. No cambian series, escalas ni ajustes de precios. Apariciones sin demora en móvil.
- Tokens centralizados y selector claro/oscuro/automático persistente, adaptación al sistema y color de navegador. Superficies, diagramas, ejes, mapas, foco y variaciones usan la paleta del tema; el mapa oscuro aclara los valores mayores.
- Espacios no separables para importes, diccionario de nombres para mostrar, tablas equivalentes de barras y anuncios de cambio de vista/base. Fecha de revisión generada al compilar.
- Destacados: base ampliada explícita en Gabinete/Espacio Público; gramática de proporciones extremas; Gestión Electoral reunida con transferencias de Justicia. Autódromo distingue el original 2026 (programa 88, PDF p. 18) del ampliado de junio, que proviene de ejecución. La frase general sobre personal se reemplaza por ejecución del mismo semestre de 2025 cuando existe correspondencia exacta de jurisdicción.
- Pruebas de 22 fichas × dos bases × dos temas × dos anchos, contraste AA de texto en las seis vistas de revisión y tokens, objetivos táctiles, texto al 200% a 320 px y preferencia automática. Entrega con 24 capturas antes/después; la versión anterior carecía de tema oscuro. Sin cambios en datos, montos, homologaciones, fuentes ni deflactores. PR sin fusionar hasta autorización.

## 2026-10-11 — Revisión integral de lectura ciudadana (PR 17)

- Vocabulario central y guía con enlaces estables: votado, ampliado, ejecutado, funcionamiento, inversión, transferencias y servicios contratados. Se conservan los nombres oficiales en fuentes y tooltips.
- Votado 2026 como base por defecto en las cuatro vistas de Proyecto 2027 y en Comparar CABA; ampliado a junio seleccionable. La base se conserva en la URL y entre vistas. Resumen muestra ambas tasas sin alterar el factor 1,18.
- Montos abreviados a primera vista, importes completos disponibles en desplegables o tooltips. Estimación con precios promedio anuales plegada. Proporciones pequeñas y casi completas identificadas sin aparentar cero o totalidad; intereses: 99,8% del saldo previo.
- Ingresos con barras ordenadas, nombres visibles, apertura de Ingresos Brutos y Sellos y agrupación inferior al 1%. En gastos, las composiciones que necesitarían códigos o rótulos ocultos ofrecen barras navegables.
- Cuenta fiscal con saldo final visible y pasos intermedios plegados en 2025, 2026 y 2027. Financiamiento distingue endeudamiento/otros pasivos de inversión financiera; no se denomina deuda nueva a todo el agregado.
- Comparación provincial con indicadores agrupados, sin indicadores por superficie y con advertencia de estacionalidad del primer trimestre. Se mantienen fechas y universos de empleo y ejecución separados.
- Destacados extremos sólo con continuidad funcional documentada y montos de ambas etapas; composición redactada en oraciones. Gestión Electoral incorpora el monto de la ficha financiera (Justicia, PDF p. 195), sin atribuirle toda la ampliación. Tesoro describe compromisos documentados (PDF p. 6); Tesoro y Deuda no usan la lectura de funcionamiento/inversión de los ministerios.
- Pruebas de bases independientes para siete aperturas, continuidad de selección, glosario, diagramas, barras y responsive; se conservan conciliaciones y revisión de 22 áreas por dos bases. No cambian datasets, montos, homologaciones, fuentes ni deflactores. Entrega en PR, sin publicación automática.

## 2026-10-11 — Áreas de Gobierno: destacados y lectura de las fichas

- Destacados con materialidad en pesos y peso del programa, cálculo compartido con el gráfico de movimientos y un máximo de cinco textos de 35 palabras en una columna; sin relleno ni bajas parciales de inversión que parezcan eliminar un programa.
- Encabezados, directorio y aperturas muestran montos nominales del proyecto. Variaciones reales con el supuesto vigente del 18%; equivalencia de 2026 identificada debajo del monto. Un único selector de base evita mezclar modos de precios.
- Gabinete y Espacio Público identifican el traspaso de funciones en tarjetas y primera lectura; composición y movimientos usan el ampliado para incorporar ese cambio. Justicia y Desarrollo Económico mantienen la causa de la ampliación por verificar.
- Comparación y mayores movimientos primero; composición fusionada en una barra apilada, incisos plegados, destinatarios documentados y financiamiento sustancial visible. Ocho unidades/programas iniciales, resto accesible. Directorio sin resumen repetido ni microtextos de composición.
- Variaciones con violeta y gris azulado en todas las vistas; se conservan los colores que identifican ingresos, egresos y saldos fiscales. Contraste AA y controles automáticos de las 44 variantes editoriales, además de pruebas de escritorio y móvil.
- Usa los datos cargados: no reextrae documentos ni cambia fuentes, importes, homologaciones o deflactores. Entrega en PR para revisión editorial, sin publicación automática.

## 2026-10-10 — Áreas de Gobierno completas y lectura consistente

- 22 fichas jurisdiccionales con 339 unidades y 499 programas fiscales: principales, financiación por programa, metas, cargos cuando están publicados, obras plurianuales y páginas de origen. Sumas conciliadas con Planilla 4.
- Base votada 2026 por defecto y opción ampliada a junio; elección conservada entre listado, fichas y recargas. Destacados y variaciones recalculados con la base, sin textos cacheados.
- Lectura separada de funcionamiento, inversión directa y transferencias; SBASE permanece con destino económico mixto sin desagregar. Servicios no personales y partidas principales visibles, sin inferir contratos ni empleados.
- Cambios de dependencia de Higiene Urbana documentados; ampliaciones de Justicia y Desarrollo Económico descritas sin atribuir causas no demostradas. Diferencias entre planillas identificadas; 224 comparaciones de programas permanecen por verificar, sin inferir creaciones ni eliminaciones.
- Porcentajes con una regla común en todo el sitio; datos y dinero sin redondear. Pruebas del sitio y de las 22 fichas con ambas bases, escritorio y 375 px.
- Mantiene 18% supuesto; no se encontró una tasa macro numérica verificable en el documento general revisado. Entrega en rama y PR, según decisión 16.


## 2026-10-09 — Recaudación histórica

- Última opción «Recaudación total» en el selector 1997–2027: recursos corrientes y de capital, sin endeudamiento, con el mismo ajuste por inflación de la historia del gasto.
- Recaudación efectiva hasta 2025 e ingresos previstos para 2026–2027 diferenciados; comparación 2005–2025, consulta por año, tabla y CSV. Se conservan los datos y escalas de gasto.

## 2026-10-09 — Áreas de Gobierno (propuesta en rama)

- Cuarta pestaña del Proyecto 2027: directorio de 22 jurisdicciones, búsqueda, tipos institucionales y fichas con URL propia.
- Infraestructura: 13 unidades y 27 programas, etapas 2026/2027, composición, financiamiento, cargos, obras y mayores movimientos en pesos comparables.
- Homologación documentada de recodificaciones y agrupaciones de funciones; antecedentes inciertos señalados sin inferir eliminaciones. Padrón 2026 integrado con alcance y sin duplicar personas.
- Importador reproducible de PDF, tablas accesibles y pruebas de datos, enlaces y pantallas móviles. Se conserva el buscador y su historial. Los PDF de trabajo no se publican.
- Entrega mediante Pull Request, sin publicación en producción en esta misión.


## 2026-10-09 — Composición y cambios reales del gasto y los ingresos

- Selector uniforme de finalidad y función, jurisdicciones, incisos y gasto corriente/capital en Gastos; cada rectángulo conserva su detalle navegable.
- Proyecto 2027: gráficos de variación real en Gastos e Ingresos frente al presupuesto vigente al 30/06/2026, con el supuesto del 18%. Aperturas conciliadas por funciones, jurisdicciones, incisos, finalidad, clasificación económica y origen de ingresos.
- Jurisdicción 31: Infraestructura y Movilidad e Infraestructura reunidas; no se representa el cambio de nombre como una desaparición y una creación.
- Ingresos: un único recuadro de impuestos a la producción con sus componentes visibles, colores verdes y porcentajes del total. Sin niveles repetidos de recuadros anidados.
- Comparaciones de ejecución: todas las funciones semestrales visibles; comparación anual comienza por finalidad/función y suma jurisdicciones.


## 2026-10-07 — Auditoría ciudadana y coherencia de lectura

- Presupuestos y partidas históricos de CABA usan los factores de la serie principal; originales y etapas conservados. Comparación 2027/2026 con el supuesto del 18% y escenario anual visible.
- Botones de portada diferenciados, Personal resaltado y treemaps con leyendas únicas. Fuentes públicas en el recorrido y metodología breve en ocho temas.
- Intereses, origen nacional de los recursos y proyectos separados visibles. Comparación provincial con presupuesto inicial opcional. Montos del período y valores actualizados por inflación rotulados.
- Signos y unidades consistentes, advertencia previa en comunas, aviso de carga, tarjetas móviles más compactas y fecha de revisión separada del corte de datos.
- Decisiones adoptadas, adaptadas y descartadas en AUDITORIA_CIUDADANA.md. Validación de datos, navegación, fuentes, enlaces, escritorio y móvil.


## 2026-10-07 — Gráficos abiertos y lectura ciudadana

- Resumen 2027 integra la comparación con 2026; quedan tres pestañas y los enlaces anteriores siguen funcionando. Cuenta fiscal visible para 2025, enero–junio 2026 y proyecto 2027: flujos proporcionales de ingresos, gastos de capital e intereses, cuatro saldos y financiamiento separado cuando está disponible.
- Historia: flecha anclada en los puntos 2005/2025; techo de 20 billones para total/corriente; nueva serie de capital con los mismos factores y base abril–junio 2026. Capital usa una escala de 5 billones para mantener legibilidad. No cambian nominales, deflactores ni etapas anteriores.
- Comparación bilateral visible: dos presupuestos anuales 2026, tres indicadores de enero–marzo 2026 (tributos propios, capital y saldo financiero como proporciones), y empleo público 2024. Historia provincial con cinco recorridos individuales y techo 250 en base 2005 = 100.
- Rectángulos mayores, navegación con un toque y detalle accesible. Cuando una categoría supera el 50%, se abre su interior sólo si los componentes están verificados y suman el total; porcentajes siempre sobre el total del gráfico. Ranking de variaciones e interanuales a la vista.
- Menús más legibles, sin «Estás en». Guía específica de presupuesto por habitante y metodología organizada por temas, con el detalle técnico opcional. No se equipara presupuesto per cápita a impuestos individuales.
- Obras: 309 proyectos del PDF oficial con componentes conciliados en 2027, 2028 y 2029. Nombres ampliados para lectura, originales conservados; detalle de cada componente y año. Constructor opcional desde el PDF con control de hash, sin publicarlo.
- Referencias externas tomadas como conceptos de lectura (cuenta visible y comparación), sin copiar textos, estética, cifras ni métodos de inflación. Se mantienen ocultos salarios y comparación internacional.
- Validación: conciliaciones de datos, enlaces antiguos, selección/recarga, interacción por teclado, cuenta fiscal y lectura móvil en 1440, 390 y 320 px; capturas de revisión.

## 2026-10-06 — Revisión del deflactor de la historia principal

- Sólo la vista «30 años de gasto público»: IPCBA desde 2013, CIFRA original 2007–2012, empalme aportado antes de 2007 con puente documentado. El resultado total 2005–2025 pasa de +113,7% a +119,0%; no se conserva el +120,6% del cálculo provisorio sugerido.
- 2026 y 2027 también en la base abril–junio 2026: $19,30 y $19,27 billones estimados, usando IPCBA observado hasta agosto y supuestos diciembre/diciembre de 30% y 18%. Nominales publicados intactos; no se atribuye a datos observados el tramo proyectado.
- Selector recargable de gasto total/corriente sin intereses. 2026 corriente con precisión del mensaje; 2027 calculado desde la planilla exacta, sin redondear anticipadamente.
- Se retira la flecha desanclada y se destacan los puntos 2005/2025. Seguridad rotulada 2016–2017. No se confunden eventos de financiamiento con nuevas funciones del gobierno.
- JSON/CSV, constructor reproducible y pruebas de índices, proyecciones, universos y navegación. USD histórico y metodologías de otras vistas preservados. Sustituye el criterio nominal 2027 de la entrada anterior.
- La primera lectura del enlace espera a que terminen los módulos de la interfaz; corrige una carrera de carga detectada al recargar Inicio con una selección del mapa.

## 2026-10-06 — Portada, gráficos y evolución histórica

- Mapa interactivo completo trasladado a Inicio, entre el bloque de cifras y las preguntas. Sus selecciones, ramas y unidad de lectura conservan enlaces recargables desde #inicio.
- Hero: aproximación «≈ $24,1 billones de pesos» principal; importe exacto secundario. Botón «Presupuesto GCBA 2027», descripción continua en escritorio y espaciado ajustado.
- Períodos destacados; cuatro entradas principales conservadas. Sólo en Evolución se retiran ubicación y explicación de precios repetidas.
- Historia: 31 observaciones, eje hasta 25 billones, curvas sin nuevos extremos, marcadores mayores y tramos punteados 1997–1998 y 2025–2026–2027. Hitos del Subte (2013) y funciones de seguridad (2016) dentro del gráfico. Se corrige la referencia del Subte a Ley 4472, artículos 2 y 76.
- Comparación 2005–2025: +113,7% de gasto ejecutado real, calculado con los factores existentes. Valores originales contrastados con SP_Fi_AX01, celdas L28 y AF28, expresadas en millones. Reemplaza la lectura 2015–2025 (+9,9%), sin corregir ni cambiar los datos o deflactores. 1997 conserva su diferencia contable; 2025 es provisorio; 2026 es presupuesto; 2027 continúa como referencia nominal separada.
- Contraste USD 2005–2026 más visible: totales, barras por finalidad con acceso a funciones y alternativa por objeto. Tablas y método completos disponibles. No cambia A3500, inflación estadounidense ni etapas comparadas; no se presenta como poder de compra local.
- Gastos 2027: composición antes del buscador; Servicios Sociales muestra ocho funciones desde el inicio, con tonos relacionados y detalle al pulsar. Deuda conserva una etiqueta legible y acceso al detalle.
- Deslizamientos suaves con soporte de movimiento reducido. Curvas de líneas preservan cada observación y los cortes de cobertura. Los detalles de gráficos acompañan al elemento enfocado con teclado durante el desplazamiento; Escape los cierra.
- La publicación anterior en ChatGPT Sites se restringió al propietario mediante acceso custom, sin invitados ni grupos. GitHub Pages sigue como publicación de trabajo.


## 2026-10-05 — Lectura ciudadana y comparación bilateral

- Inicio organizado desde preguntas, con una única entrada principal al mapa fiscal. Se mantienen visibles el déficit 2025 y el menor superávit semestral como proporción de los ingresos.
- Resumen fiscal con saldo destacado, dos barras de ingresos/gastos y una sola cuenta detallada; perspectiva semestral expresada por cada $100 ingresados, con iguales períodos y sin confundir superávit con déficit.
- Comparación CABA/provincia en dos columnas centradas, siluetas oficiales y selector. Presupuesto 2026, ejecución 2025 y puestos públicos 2024 separados, con todos los indicadores disponibles bajo demanda.
- Navegación móvil con selector de período, pestañas pertinentes y orientación; adaptación de importes completos a 320 px, textos largos y etiquetas visibles para rectángulos pequeños. Historia con lectura de diez años descontando inflación y términos más claros.
- Cifras, fuentes, denominadores y ajuste estimado IPC 18% conservados. Sueldos y comparación internacional siguen ocultos. Evaluación y descartes fundamentados en `docs/REVISION_COMUNICACION.md`.

## 2026-10-05 — Mapa fiscal y lectura del Proyecto 2027

- Mapa propio de ingresos → caja común → destinos, integrado en Resumen; cuatro perspectivas, expansión progresiva, lectura por cada $100, cifras completas y fuente al seleccionar. Colores distintos para ingresos y destinos, versión vertical móvil y detalle inferior que se puede cerrar.
- Tres etapas del presupuesto: 2026 inicial, actualizado a junio y proyecto 2027. La comparación permite elegir las dos bases de 2026 y mantiene el ajuste estimado con el supuesto de inflación del 18% definido por el usuario.
- Explicación del margen financiero proyectado y ventana con el paso a paso de la CAIF. Explorador de los 309 proyectos de inversión oficiales, búsqueda, filtros y previsiones 2027–2029 en ventanas de detalle.
- Bonos para proveedores, Belgrano Sur y emergencia hídrica presentados por separado, sin sumar autorizaciones al mapa ni incorporar cambios tributarios.
- Nuevos datasets conciliados y trazabilidad por página; importador reproducible y pruebas de jerarquía, conexiones, etapas, obras, enlaces profundos y cuatro anchos de pantalla. Corrección de una actualización responsive demorada al cambiar de vista.
- Evaluación selectiva del master R1–R12 y motivos de los descartes en `docs/ITERACION_MAPA_2027.md`. Se conserva el diseño y la arquitectura propios, sin tomar textos, código ni datasets del sitio de referencia.

## 2026-10-05 — Conducción, comparación provincial y portada

- Sueldos de funcionarios y CABA en el mundo quedan ocultos por configuración. Se retiran sus pestañas, botones, referencias y enlaces de metodología; las rutas antiguas conducen a Estructura del Gobierno o a la comparación provincial. Se conservan los datos para una futura reactivación.
- Conducción trasladada a Estructura del Gobierno: 10 ministros, 18 secretarios, 82 subsecretarios, 344 directores generales, 932 gerentes operativos y 855 subgerentes. Nuevo export de cantidades sin remuneraciones, con el corte y sus límites; no se confunden esos seis niveles con el padrón general de 2.595 personas.
- Listados de responsables bajo demanda y navegación por dependencias con foco en el nivel elegido. Se retiran los desplegables que repetían exactamente el gráfico de personas.
- Comparación provincial con una sola entrada, controles y nombres más claros, mapa con selección persistente, ficha breve y sin la comparación de CABA consigo misma. Historia de gasto real en primer plano; composición, otros indicadores y fuentes bajo demanda.
- Inicio: déficit 2025 de $281.525.677.404 destacado, junto al 2,1% de los ingresos; primeros semestres comparados por cada $100 ingresados ($20,1 / $14,3 / $11,4). Se aclara que los tres tuvieron superávit y que en pesos corrientes el saldo creció. Importes, universos, períodos y deflactores sin cambios.
- Validación: 53 datasets, 34 vistas en escritorio/móvil, interacción de listados, Resto y dependencias, selección provincial e indicadores históricos; revisión adicional a 320 y 768 px. Sin errores de navegador ni desbordamiento horizontal.

## 2026-10-01 — Arquitectura visual y UX final · revisión por PR

- Hero unificado con Proyecto 2027 protagonista, importe completo, monto por porteño y presupuesto 2026 secundario; sin duplicar el inicio editorial.
- Cuatro destinos principales, metodología por dominio y período de cierre con sólo sus pestañas pertinentes. Tablas, fórmulas y alcance bajo demanda.
- Componente de puntos conectados para porcentaje real y cambio real en pesos, escalas adaptativas y tooltip compartido con teclado y toque. Montserrat y treemaps existentes conservados.
- Historia 1997–2027: valores y factores 1997–2026 intactos; 2027* nominal, sin deflactar, separado con diamante y conexión punteada. Advertencia visible y enlaces normativos oficiales para los hitos.
- Capa CSS del proyecto consolidada, navegación blanca sticky, pestañas móviles horizontales y movimiento reducido. Sin framework ni biblioteca nueva.
- Revisión dirigida en cuatro anchos y siete capturas locales; controles de conciliación, navegación y descargas ampliados. Documento breve `FINAL_UX_REVIEW.md`.
- Rama `feature/final-visual-ux-2027`: no modificar `main`, fusionar ni publicar; entrega para revisión humana.

## 2026-10-01 — Comparación real estimada y publicación

- IPC diciembre/diciembre 2027 de 18,0%, indicado por el usuario, aplicado con factor 1,18 a la comparación de autorizaciones anuales. Se identifica como proyección y aproximación, con procedencia documentada.
- Vista real estimada por defecto, selector nominal/real y enlaces que conservan la elección. Aumento total: +21,2% nominal / +2,7% real estimado.
- Importes oficiales, portada y ejecución preservados. Script reproducible y controles de conciliación de los valores ajustados.
- Configuración, contenido y datasets cargados con la versión del build, para evitar conservar datos anteriores en caché tras una publicación.
- El usuario autoriza publicar en GitHub Pages el Proyecto 2027 con este ajuste, mediante merge del PR validado.

## 2026-10-01 — Proyecto de Presupuesto 2027 y lectura bajo demanda

- Incorporación del documento oficial PDLEY-2026-36: total del artículo 1 conciliado con CAIF y clasificaciones, sin sumar figurativas, aplicaciones financieras ni proyectos externos.
- Proyecto 2027 separado de Avance 2026: Resumen, Gastos, Ingresos y comparación nominal con el presupuesto actualizado 2026. Configuración de presupuesto destacado independiente de la ejecución.
- Portada con presupuesto 2026, gasto solicitado 2027 y monto 2027 por habitante; ejecución reciente y resultado fiscal 2025 conservados.
- Metodología indexada por dominio; mapa provincial antes de las explicaciones extensas, barras internacionales más legibles y treemaps con paleta violeta sobria.
- Sueldos: pieza compacta con último bruto ordinario de Jorge Macri y referencia presidencial verificados; conducción y registro mensual conservados. Historial disponible para descarga, sin gráfico ni foto en la vista.
- Datos originales 2026 e históricos preservados. No se incorporan cambios tributarios ni los proyectos separados de deuda o emergencia.
- Desarrollo en `feature/proyecto-presupuesto-2027`, mediante PR: sin merge ni publicación a producción.

## 2026-09-30 — Migración a GitHub Pages

- Snapshot recuperable del estado publicado: commit de origen `723750b831d28fec95932a5e137f2c45e158fda3`; etiqueta local `pre-github-migration-2026-09-30`.
- Interfaz en `src/`, datos por dominio en `data/`, configuración central y textos de portada separados.
- Catálogo liviano de datasets y documentación canónica para Codex y Claude.
- Construcción reproducible con Node, dependencias declaradas y publicación automática desde `main`.
- Resolución centralizada de assets/datasets bajo el subpath de GitHub Pages.
- Sin modificaciones de cifras, metodología, diseño ni navegación del producto.

## 2026-09-22 — Estado de producto preservado

- Portada fiscal, inicial versus ejecutado, historia oficial 1997–2026 y navegación por el padrón de autoridades.
- Este registro resume el snapshot; no importa los documentos internos de iteraciones anteriores.

## 05/10/2026 · Mini informes por área en Proyecto 2027

- Buscador en Resumen y Gastos: ministerios, hospitales y otras unidades; ventana de informe y enlace compartible.
- 22 áreas con presupuesto 2027/2026, lectura por encima/debajo de inflación proyectada (18%), composición y partidas. 394 unidades de 2026 con presupuesto propio e historial, sin inventar la apertura 2027 que falta.
- Historial 2013–2025 con factores IPCBA existentes, selector anual, huecos de identidad y etapas separadas. No se infiere cantidad de empleados ni contratos.
- Validación independiente de todos los importes y años; búsqueda, teclado, recarga de enlaces y móvil en 1440/390/320 px.

## 2026-10-15 — v13 A · credibilidad (propuesta)

- Ampliado por defecto y cuatro escenarios coherentes con sus bases; el votado real se mantiene por aclaración del propietario. Supuesto del sitio de 18%, sin atribución privada visible.
- Viñetas con autoría editorial, total temprano, saldo positivo 2027, deuda separada, publicidad/medios distinguidos, exclusiones en eventos y revisión de programas centrales. Criterio y composición por programa en REVISION_V13_ESTRUCTURA.md, pendientes de aprobación.
- PASO neta de publicidad, estimación visible y condicionada a su realización; pesos relativos calculados sobre impuestos propios, sin sumar las viñetas.
- Retratos retirados del artefacto; pie y metadatos neutrales; etapas distintas de la comparación USD explícitas y variación en pesos junto a ellas.
- PR encadenado sobre el 29; sin fusionar ni cambiar producción.

## 2026-10-15 — v13 B · fuentes y búsqueda (propuesta)
Inicio coherente en búsquedas y enlaces; cierre de búsqueda con Escape/navegación, asociaciones temáticas explícitas, ranking sin forzar ABL. Descargas técnicas fuera de la interfaz; trazabilidad en GitHub. Se conservan los originales y cifras de datos.

## 2026-10-15 — v13 C · accesibilidad y recursos (propuesta)
Ayudas de términos con botón, Escape y retorno de foco incluso dentro de pop-ups; alternativa tabular del mapa. Logo derivado a 348×192, original intacto; favicon optimizado. Módulos desactivados de mundo y salarios fuera de la carga inicial; originales conservados. El versionado de todos los JS/CSS ya era correcto y se agrega un control de regresión. La consolidación general de postprocesadores se difiere: su condición de igualdad visual exige aislar ese cambio de las nuevas ayudas, sin una refactorización amplia en este pedido.

- Se evita el doble redondeo del peso de las viñetas sobre impuestos propios. El contraste visible en dólares expresa sus montos en US$ millones, sin cambiar valores de origen. Las ayudas en línea mantienen un área táctil de al menos 24 px.

## 2026-10-19 · v14 Parte 1 (vista previa)
- Control visual adicional: rótulos Subte y Policía en escritorio y móvil, y capturas del estado final con movimiento reducido; sus animaciones siguen disponibles en la web.
- Quinta opción histórica Gasto corriente / PBG, con URL compartible, tabla equivalente, ficha por año y comparación 2005–2025 en puntos porcentuales.
- Denominador reproducible, fuentes y huellas verificadas; autorizaciones con estimaciones diferenciadas. Permanecen intactas las cuatro series previas y todos los importes y factores existentes.
- PR separado de pulido, pendiente de autorización para fusionar.

## 2026-10-19 · v14 Parte 2 (vista previa)
- Sin cambios en datos, cifras, etapas, bases ni textos editoriales de las viñetas. Cuatro índices compactos con enlaces compartibles; ningún bloque retirado ni cambiado a plegado.
- Anotación histórica recta y discontinua, separada de los datos; círculo y rombo huecos para autorizaciones. Se mantiene la interpolación monótona existente, que ya evita extremos inexistentes.
- Dinero y nombres centralizados; fuentes con rótulos propios, flechas internas/externas consistentes y ayudas contextuales para las variantes de jerga. El estado de continuidad del buscador queda sólo en el detalle, en lenguaje sencillo.
- Siete pasadas de presentación sobre un único fragmento; cuatro implementaciones diferidas, formateadores reutilizados y limpieza dinámica agrupada. El mapa lee su geometría antes de dibujar; se evita repetir escrituras que fuerzan maquetación. Aviso de carga tras 400 ms.
- Paleta y tamaños en theme-tokens.css; estilos de treemap reunidos, sin alterar su geometría. Dos !important retirados de rótulos históricos con selectores equivalentes. Logo optimizado existente conservado; original intacto.
- Orden real de carga y globales documentados en PRODUCTO.md, con plan futuro propuesto y no aplicado. Se retira mayorPortrait por ausencia de referencias; mayorInfo sigue disponible para el módulo salarial desactivado.
- Comparación de 56 estados: mismos importes visibles, gráficos, tarjetas y destinos. Las fuentes oficiales conservan sus enlaces; no se ofrecen descargas.

## 2026-10-19 · Publicación de v14 autorizada
- Por pedido del propietario, se oculta el bloque del Inicio «Elegí cómo recorrer el gasto» mediante flags.homeProjectRoutes=false. Se conserva el código para reactivarlo; los accesos a gastos, ingresos y personal siguen en Explorar los datos.
- Se autoriza integrar y publicar conjuntamente la serie Gasto corriente / PBG y el pulido. No cambian cifras ni metodología en este ajuste.
