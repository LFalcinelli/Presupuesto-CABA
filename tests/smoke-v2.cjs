// Recorrido de la interfaz del relanzamiento (web/) bajo el subpath de GitHub Pages.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.SITE_URL||'http://127.0.0.1:8766/Presupuesto-CABA/';
const clean=t=>t.replace(/ /g,' ');
const routes=['#inicio','#presupuesto','#presupuesto?vista=gasto','#presupuesto?vista=gasto&composicion=who','#presupuesto?vista=cambios','#presupuesto?vista=recursos','#presupuesto?vista=areas','#cuentas','#cuentas?vista=gastos','#cuentas?vista=ingresos','#historia','#historia?vista=provincias','#gobierno','#fuentes'];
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
  const text=clean(await page.locator('main').innerText());
  assert(!text.includes('No pudimos cargar'),route+' '+width+': error de carga');
  assert(text.length>400,route+' '+width+': contenido vacío');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' '+width+': desborde horizontal');
  assert.equal(await page.locator('.nav-inner a[aria-current="page"]').count(),1,route+' navegación');
 }
 await page.setViewportSize({width:1440,height:1000});
 // Inicio: ley sancionada, cifras y flujo.
 await open('#inicio');await ready();
 assert(clean(await page.locator('.hero .tag').innerText()).includes('Ley sancionada'));
 assert(clean(await page.locator('.metrics').first().innerText()).includes('24,09 billones'));
 await page.waitForFunction(()=>document.querySelectorAll('.flow-ribbons path').length===12);
 await page.locator('[data-flow-node="rec_tributos_propios"]').click();
 assert(clean(await page.locator('#flow-from-detail').innerText()).includes('Ingresos Brutos'));
 await page.locator('[data-flow-unit="hundred"]').click();
 assert(page.url().includes('lectura=100'));
 await page.locator('[data-flow-view="who"]').click();
 assert.equal(await page.locator('.flow-out .flow-node').count(),22);
 // Presupuesto: trámite completo, cascada y ficha de área.
 await open('#presupuesto');await ready();
 assert.equal(await page.locator('.stage-strip li.done').count(),3);
 assert.equal(await page.locator('svg.waterfall rect').count(),6);
 await open('#presupuesto?vista=areas&area=40');await ready();
 await page.waitForFunction(()=>document.querySelector('#detail')?.open);
 assert(clean(await page.locator('#detail-content').innerText()).includes('Ministerio de Salud'));
 await page.waitForFunction(()=>document.querySelectorAll('#area-programs li').length>0);
 await page.keyboard.press('Escape');assert(!page.url().includes('area='));
 await page.locator('#area-query').fill('educa');await page.waitForFunction(()=>document.querySelectorAll('#area-list .area-card').length===1);
 await open('#presupuesto?vista=cambios');await ready();
 await page.locator('[data-change-metric="amount"]').click();await page.waitForFunction(()=>location.hash.includes('medida=amount'));
 // Cuentas: placas con las cifras conciliadas del informe al 3T.
 await open('#cuentas');await ready();
 assert.equal(await page.locator('.placa').count(),7);
 const accounts=clean(await page.locator('main').innerText());
 for(const figure of ['13,30','12,15','12,45','12,48'])assert(accounts.includes(figure),'gasto acumulado '+figure);
 assert(accounts.includes('+1,1%'),'recursos julio–septiembre');
 assert.equal(await page.locator('#ejecucion-areas .exec-list li').count(),12);
 // Historia y comparación.
 await open('#historia?vista=provincias');await ready();
 assert(await page.locator('.ranking li').count()>=20);
 assert.equal(await page.locator('.ranking li.selected').count(),1);
 await page.locator('#cmp-indicator').selectOption('personnel');await page.waitForFunction(()=>location.hash.includes('indicador=personnel'));
 // Gobierno: niveles de conducción y recorrido por dependencias.
 await open('#gobierno');await ready();
 assert.deepEqual(await page.locator('.conduction .metric').allTextContents(),['10','18','82','344','932','855']);
 await page.locator('.treemap [data-gov]').first().click();await page.waitForFunction(()=>/nodo=[1-9]/.test(location.hash));await ready();
 assert(await page.locator('.crumbs a').count()>=1);
 assert.deepEqual(errors,[],'errores de JavaScript');
 assert.deepEqual(failed,[],'recursos con error');
 await browser.close();
 console.log('Relanzamiento: '+routes.length+' vistas en tres anchos, flujo, ficha de área, placas 3T, comparación y gobierno sin errores.');
})().catch(e=>{console.error(e);process.exit(1);});
