// Recorrido de la interfaz del relanzamiento (web/) bajo el subpath de GitHub Pages.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.SITE_URL||'http://127.0.0.1:8766/Presupuesto-CABA/';
const clean=t=>t.replace(/[\u00a0\u202f]/g,' ');
const routes=['#inicio','#presupuesto','#presupuesto?vista=gasto','#presupuesto?vista=gasto&composicion=who','#presupuesto?vista=cambios','#presupuesto?vista=recursos','#presupuesto?vista=areas','#presupuesto?vista=areas&nodo=40','#presupuesto?vista=areas&por=partida','#presupuesto?vista=areas&informe=salud','#presupuesto?vista=areas&seccion=informes&desde=salud','#presupuesto?vista=obras','#cuentas','#cuentas?vista=gastos','#cuentas?vista=ingresos','#cuentas?vista=programas','#historia','#historia?serie=pbg','#historia?serie=usd','#historia?vista=provincias','#gobierno','#fuentes','#buscar?q=hospital'];
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
 const page=await browser.newPage(), errors=[], failed=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(new URL(r.url()).origin===new URL(base).origin&&r.status()>=400)failed.push(r.status()+' '+r.url());});
 // Carga completa en cada paso: un cambio sólo de hash no recarga la página.
 const open=async route=>{await page.goto('about:blank');await page.goto(base+route);};
 const ready=async()=>{await page.waitForFunction(()=>document.querySelector('main')?.getAttribute('aria-busy')==='false');await page.evaluate(()=>document.fonts.ready);};
 for(const width of [1440,375,320])for(const route of routes){
  await page.setViewportSize({width,height:1000});await open(route);await ready();
  if(route.startsWith('#buscar'))await page.waitForFunction(()=>/resultado/.test(document.querySelector('#search-count')?.textContent||''));
  const text=clean(await page.locator('main').innerText());
  assert(!text.includes('No pudimos cargar'),route+' '+width+': error de carga');
  assert(text.length>400,route+' '+width+': contenido vacío');
  // Lectura simple: sin índices de página ni tablas de datos en la vista principal.
  assert(!/En esta página|Ver como tabla/.test(text),route+' '+width+': texto de apoyo de más');
  assert.equal(await page.locator('main table').count(),0,route+' '+width+': tabla en la vista');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' '+width+': desborde horizontal');
  assert.equal(await page.locator('.nav-inner a[aria-current="page"]').count(),route.startsWith('#buscar')?0:1,route+' navegación');
 }
 await page.setViewportSize({width:1440,height:1000});
 // Inicio: cifras, flujo con los selectores debajo y buscador.
 await open('#inicio');await ready();
 assert(clean(await page.locator('.hero .tag').innerText()).includes('Datos oficiales'));
 assert(clean(await page.locator('.metrics').first().innerText()).includes('24,09 billones'));
 await page.waitForFunction(()=>document.querySelectorAll('.flow-ribbons path').length===12);
 assert(await page.evaluate(()=>{const svg=document.querySelector('.flow-ribbons'),c=document.querySelector('#flujo-fiscal .controls');return !!svg&&!!c&&(svg.compareDocumentPosition(c)&Node.DOCUMENT_POSITION_FOLLOWING);}),'selectores del flujo debajo del gráfico');
 await page.locator('[data-flow-node="rec_tributos_propios"]').click();
 assert(clean(await page.locator('#flow-from-detail').innerText()).includes('Ingresos Brutos'));
 await page.locator('[data-flow-unit="hundred"]').click();
 assert(page.url().includes('lectura=100'));
 await page.locator('[data-flow-view="who"]').click();
 assert.equal(await page.locator('.flow-out .flow-node').count(),22);
 await page.locator('.hero-search input').fill('subte');await page.locator('.hero-search button').click();
 await page.waitForFunction(()=>location.hash.startsWith('#buscar')&&/resultado/.test(document.querySelector('#search-count')?.textContent||''));
 const found=clean(await page.locator('#search-results').innerText());
 assert(found.includes('Subterráneos de Buenos Aires')&&found.includes('Línea F'),'buscador: programa y obra');
 await page.locator('[data-result="obra"]').first().click();await page.waitForFunction(()=>document.querySelector('#detail')?.open);
 assert(clean(await page.locator('#detail-content').innerText()).includes('2027–2029'));
 await page.keyboard.press('Escape');
 // Presupuesto: cuenta ahorro–inversión, ficha de área, explorador y obras.
 await open('#presupuesto');await ready();
 assert.equal(await page.locator('svg.waterfall rect').count(),6);
 await open('#presupuesto?vista=areas&area=40');await ready();
 await page.waitForFunction(()=>document.querySelector('#detail')?.open);
 assert(clean(await page.locator('#detail-content').innerText()).includes('Ministerio de Salud'));
 await page.waitForFunction(()=>document.querySelectorAll('#area-programs li').length>0);
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('#detail').open&&!location.hash.includes('area='));
 await page.locator('.treemap [data-explore="40"]').click();await page.waitForFunction(()=>location.hash.includes('nodo=40')&&document.querySelectorAll('.treemap [data-program]').length>0);await ready();
 assert(await page.locator('.treemap [data-program]').count()>20,'programas de Salud');
 await page.locator('.treemap [data-program]').first().click();await page.waitForFunction(()=>document.querySelector('#detail')?.open);
 assert(clean(await page.locator('#detail-content').innerText()).includes('En qué gasta'));
 await page.keyboard.press('Escape');
 await page.locator('[data-explore-mode="partida"]').click();await page.waitForFunction(()=>location.hash.includes('por=partida')&&document.querySelector('.treemap [data-principal]'));
 await page.locator('.treemap [data-principal]').first().click();await page.waitForFunction(()=>document.querySelector('#detail')?.open);
 assert(clean(await page.locator('#detail-content').innerText()).includes('Qué áreas la usan'));
 await page.keyboard.press('Escape');
 // Informes por área: trece tarjetas (sin el Instituto de Gestión Electoral) y su ficha.
 await open('#presupuesto?vista=areas');await ready();
 assert.equal(await page.locator('.informe-card').count(),13);
 await page.locator('[data-informe="cultura"]').click();await page.waitForFunction(()=>location.hash.includes('informe=cultura')&&document.querySelector('#informe-temas'));
 assert(clean(await page.locator('main h2.h3').first().innerText()).startsWith('Cultura'));
 assert.equal(await page.locator('#informe-historia .chart-list>div').count(),3);
 assert(await page.locator('.metas li').count()>=3);
 // Regreso desde la ficha: listado de informes, sin segundo # en la ruta y con foco en la tarjeta de origen.
 await page.locator('.crumbs a',{hasText:'Informes por área'}).click();
 await page.waitForFunction(()=>location.hash==='#presupuesto?vista=areas&seccion=informes&desde=cultura'&&document.activeElement?.dataset?.informe==='cultura');
 assert.equal(await page.locator('.subnav [aria-current="page"]').innerText(),'Áreas y programas');
 await open('#presupuesto?vista=obras');await ready();
 assert.equal(await page.locator('#obras-lista .result-list li').count(),12);
 await page.locator('.treemap [data-jur]').first().click();await page.waitForFunction(()=>location.hash.includes('jur=')&&/^Obras de/.test(document.querySelector('#obras-lista h2')?.textContent.trim()||''));await ready();
 assert(clean(await page.locator('#obras-lista h2').innerText()).startsWith('Obras de'));
 // Inicio → Qué cambia: tres autorizaciones del mismo universo, desde cero.
 await open('#inicio');await ready();
 await page.locator('.metrics a',{hasText:'Ver qué cambia'}).click();
 await page.waitForFunction(()=>location.hash==='#presupuesto?vista=cambios'&&document.querySelector('#autorizaciones svg'));await ready();
 assert.equal(await page.locator('#autorizaciones svg rect').count(),3);
 assert.deepEqual((await page.locator('#autorizaciones text.col-value').allTextContents()).map(clean),['$ 17,34','$ 19,88','$ 19,90']);
 await open('#presupuesto?vista=cambios');await ready();
 await page.locator('[data-change-metric="amount"]').click();await page.waitForFunction(()=>location.hash.includes('medida=amount'));await ready();
 // Cuentas: placas con las cifras conciliadas del informe al 3T y cuenta ahorro–inversión.
 await open('#cuentas');await ready();
 assert.equal(await page.locator('.placa').count(),7);
 const accounts=clean(await page.locator('main').innerText());
 for(const figure of ['13,30','12,15','12,45','12,48'])assert(accounts.includes(figure),'gasto acumulado '+figure);
 assert(accounts.includes('+1,1%'),'recursos julio–septiembre');
 assert(accounts.includes('Superávit de $ 984.125 millones'),'cuenta ahorro–inversión 2026');
 assert.equal(await page.locator('#caif svg.waterfall rect').count(),6);
 await page.locator('[data-caif="anio25"]').click();await page.waitForFunction(()=>location.hash.includes('caif=anio25'));await ready();
 assert(clean(await page.locator('#caif h2').innerText()).startsWith('Déficit'));
 assert.equal(await page.locator('#ejecucion-areas .exec-list li').count(),12);
 await page.locator('[data-comp="area"]').click();await page.waitForFunction(()=>location.hash.includes('comp=area'));await ready();
 // Por programa: anexo de ejecución desagregada.
 await open('#cuentas?vista=programas');await ready();
 assert.equal(await page.locator('.placa').count(),6);
 await page.locator('[data-ambito="salud"]').click();await page.waitForFunction(()=>location.hash.includes('ambito=salud'));await ready();
 assert(clean(await page.locator('#por-area').innerText()).includes('Garrahan'));
 // Historia: series en pesos, sobre el PBG y en dólares.
 await open('#historia?serie=pbg');await ready();
 assert(clean(await page.locator('main h2').first().innerText()).includes('economía porteña'));
 await open('#historia');await ready();
 assert(clean(await page.locator('.stage-key').innerText()).includes('2027 sancionado'),'etapas de la serie histórica');
 // Globo de valores: foco por teclado muestra el último año; flecha izquierda pasa al vigente 2026.
 const line=page.locator('svg.line-chart').first();await line.focus();
 await page.waitForFunction(()=>{const t=document.querySelector('.chart-tip');return t&&!t.hidden&&t.innerText.includes('2027')&&t.innerText.includes('sancionado');});
 await page.keyboard.press('ArrowLeft');
 await page.waitForFunction(()=>document.querySelector('.chart-tip').innerText.includes('vigente al 30/09/2026'));
 assert.equal(await page.locator('svg.line-chart .mark-label').count(),2);
 await page.keyboard.press('Escape');
 await open('#historia?serie=usd');await ready();
 assert(clean(await page.locator('main h2').first().innerText()).includes('US$ 13.099 M'));
 // Provincias: primero el mapa y el ranking (enero–junio 2026), después CABA frente a otra provincia.
 await open('#historia?vista=provincias');await ready();
 const prov=clean(await page.locator('main').innerText());
 assert(prov.includes('Enero–junio 2026')&&!/Enero–marzo/i.test(prov),'provincias: sólo el corte más reciente');
 assert.equal(await page.locator('.map .caba-inset').count(),1,'lupa de CABA en el mapa');
 assert(await page.locator('.ranking li').count()>=20);
 assert.equal(await page.locator('.ranking li.selected').count(),1);
 assert(await page.locator('.pairs li').count()>=6);
 await page.locator('#pair-province').selectOption('82');await page.waitForFunction(()=>location.hash.includes('vs=82'));await ready();
 assert(clean(await page.locator('#frente-a h2').innerText()).includes('Santa Fe'));
 await page.locator('#cmp-indicator').selectOption('personnel');await page.waitForFunction(()=>location.hash.includes('indicador=personnel'));await ready();
 // Gobierno: niveles de conducción y recorrido por dependencias.
 await open('#gobierno');await ready();
 assert(clean(await page.locator('main h2').first().innerText()).includes('cargos jerárquicos'));
 assert.deepEqual(await page.locator('.conduction .metric').allTextContents(),['10','18','82','344','932','855']);
 await page.locator('.treemap [data-gov]').first().click();await page.waitForFunction(()=>/nodo=[1-9]/.test(location.hash)&&document.querySelectorAll('.crumbs a').length>0);await ready();
 assert(await page.locator('.crumbs a').count()>=1);
 assert.deepEqual(errors,[],'errores de JavaScript');
 assert.deepEqual(failed,[],'recursos con error');
 await browser.close();
 console.log('Relanzamiento: '+routes.length+' vistas en tres anchos, flujo, buscador, explorador, obras, informes por área, cuenta ahorro–inversión, anexo por programa, series, provincias y gobierno sin errores.');
})().catch(e=>{console.error(e);console.log('::error title=Recorrido v2::'+String(e&&e.message||e).replace(/\r?\n/g,' ').slice(0,900));process.exit(1);});
