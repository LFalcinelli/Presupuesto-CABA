'use strict';
// Gasto Público CABA · relanzamiento 2027. Sitio estático: lee los JSON verificados de data/ y dibuja
// gráficos propios (charts.js, flow.js). Las cifras no se redondean en origen: sólo al mostrarlas.
// Criterio de lectura: título con el hallazgo, un gráfico, los selectores debajo y la explicación plegada.

const main=document.querySelector('main'), dialog=document.querySelector('#detail'), content=document.querySelector('#detail-content');
const sections={inicio:'Inicio',presupuesto:'Presupuesto 2027',cuentas:'Cuentas 2026',historia:'Historia y comparación',gobierno:'Gobierno',fuentes:'Fuentes',buscar:'Buscar'};
const budgetViews={resumen:'Resumen',gasto:'En qué se gasta',cambios:'Qué cambia',recursos:'De dónde sale',areas:'Áreas y programas',obras:'Obras'};
const accountViews={resumen:'Resumen',gastos:'Gastos',ingresos:'Ingresos',programas:'Por programa'};
const historyViews={evolucion:'Treinta años',provincias:'Frente a las provincias'};
const files={
  config:'config/site.json', map:'data/budget/2027/fiscal-map.json', project:'data/budget/2027/project.json',
  comparison:'data/budget/2027/comparison-2026.json', areas:'data/budget/2027/area-reports.json', informes:'data/budget/2027/informes-areas.json', highlights:'data/budget/2027/area-highlights.json',
  index:'data/budget/2027/search-index.json', investments:'data/budget/2027/investments.json', topics:'content/search-topics.json',
  execution:'data/execution/ejecucion-3t-2026.json', anexo:'data/execution/anexo-3t-2026.json', q3:'data/budget/2026/2026-3.json', caif:'data/fiscal-results/caif.json',
  history:'data/history/execution-history.json', usd:'data/history/usd-2026-3.json', pbg:'data/history/pbg-caba.json',
  provinces:'data/provinces/comparisons-argentina.json', paths:'data/provinces/province-paths.json',
  counts:'data/government/conduction-counts.json', directory:'data/government/government-directory.json'
};
const sources={
  law:['Legislatura porteña · Ley de Presupuesto 2027','https://parlamentaria.legislatura.gob.ar/pages/expediente.aspx?id=142695'],
  contaduria:['DG Contaduría · Ejecuciones presupuestarias','https://buenosaires.gob.ar/gcaba_historico/haciendayfinanzas/direccion-general-contaduria/informacion-contable/ejecuciones-presupuestarias'],
  open:['Buenos Aires Data · Presupuesto ejecutado','https://data.buenosaires.gob.ar/dataset/presupuesto-ejecutado'],
  ipcba:['IDECBA · Índice de precios de la Ciudad (IPCBA)','https://www.estadisticaciudad.gob.ar/eyc/categoria-banco-datos/series-empalmadas/'],
  idecba:['IDECBA · Finanzas públicas (cuadro SP_Fi_AX01)','https://www.estadisticaciudad.gob.ar/eyc/categoria-banco-datos/series-empalmadas/'],
  pbg:['IDECBA · Producto Bruto Geográfico','https://www.estadisticaciudad.gob.ar/eyc/banco-datos/producto-geografico-bruto-a-precios-basicos-millones-de-pesos-a-precios-corrientes-por-categoria-de-la-clanae-ciudad-de-buenos-aires-anos-20042013/'],
  bcra:['BCRA · Tipo de cambio de referencia (Comunicación A3500)','https://www.bcra.gob.ar/PublicacionesEstadisticas/Tipos_de_cambios.asp'],
  bls:['BLS · Índice de precios al consumidor de EE. UU. (CPI-U)','https://www.bls.gov/cpi/'],
  provinces:['Ministerio de Economía · Ejecución presupuestaria provincial','https://www.argentina.gob.ar/economia/sechacienda/coordinacion-fiscal-provincial/ejecucion-presupuestaria-provincial/ejecuciones'],
  ign:['IGN · División política','https://www.ign.gob.ar/nuestrasactividades/geografia/datosargentina/divisionpolitica'],
  officials:['Buenos Aires Data · Autoridades superiores y funcionarios','https://data.buenosaires.gob.ar/dataset/autoridades-superiores-funcionarios'],
  organigram:['GCBA · Organigrama 2026','https://cdn2.buenosaires.gob.ar/organigrama/Organigrama_GCBA_2026.pdf']
};

// ---------- Utilidades ----------
const cache={};
const load=key=>cache[key]||(cache[key]=fetch('./'+files[key]).then(r=>{if(!r.ok)throw Error(files[key]);return r.json();}).catch(e=>{delete cache[key];throw e;}));
const loadArea=code=>cache['area-'+code]||(cache['area-'+code]=fetch('./data/budget/2027/areas/'+encodeURIComponent(code)+'.json').then(r=>r.ok?r.json():null).catch(()=>null));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normal=x=>String(x??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\w ]/g,' ').toLowerCase().replace(/\s+/g,' ').trim();
const money=x=>formatMoney(x,{style:'short'});
const exactMoney=x=>formatMoney(x);
const signedMoney=x=>(x>0?'+':'')+money(x);
// Etiquetas cortas para gráficos: billones con dos decimales o miles de millones.
const compactMoney=x=>{const a=Math.abs(x),s=x<0?'−':'';return s+'$ '+(a>=1e12?formatNumber(a/1e12,2)+' billones':formatNumber(a/1e6,0)+' M');};
const usdMoney=x=>'US$ '+formatNumber(x/1e6,0)+' M';
const signedPct=x=>formatPercent(x,{signed:true});
const share=(x,base)=>formatShare(100*x/base);
const trillions=(x,d=2)=>formatNumber(x/1e12,d);
const narrow=()=>matchMedia('(max-width: 560px)').matches;
const route=(section,params={})=>'#'+section+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
const source=(key,text)=>'<a href="'+esc(sources[key][1])+'" target="_blank" rel="noopener">'+esc(text||sources[key][0])+' ↗</a>';
const intro=(over,title,text)=>'<div class="section-head"><p class="eyebrow">'+over+'</p><h1>'+title+'</h1>'+(text?'<p class="lead">'+text+'</p>':'')+'</div>';
const head=(over,title)=>'<div class="section-head"><p class="eyebrow">'+over+'</p><h2>'+title+'</h2></div>';
const card=(label,value,note,cls='')=>'<article class="panel metric-card"><strong>'+label+'</strong><span class="metric '+cls+'">'+value+'</span>'+(note?'<p class="small">'+note+'</p>':'')+'</article>';
const toggles=(name,options,current,aria)=>'<div class="flow-toggles" role="group" aria-label="'+esc(aria)+'">'+Object.entries(options).map(([k,v])=>'<button type="button" data-'+name+'="'+k+'" aria-pressed="'+(k===current)+'">'+esc(v)+'</button>').join('')+'</div>';
// Selectores debajo del gráfico y explicación plegada: la visualización va primero.
const controls=(...parts)=>parts.join('')?'<div class="controls">'+parts.join('')+'</div>':'';
const subnav=(section,views,current,aria)=>'<nav class="subnav" aria-label="'+aria+'">'+Object.entries(views).map(([v,label])=>'<a class="button" '+(v===current?'aria-current="page" ':'')+'href="'+route(section,{vista:v})+'">'+label+'</a>').join('')+'</nav>';
const pick=(q,key,options,fallback)=>Object.hasOwn(options,q.get(key))?q.get(key):fallback;
const tone=x=>x<0?'red':'green';
const summaryValues=project=>Object.fromEntries(Object.entries(project.summary).map(([k,v])=>[k,v&&typeof v==='object'?v.value:v]));
const dateText=iso=>{const [y,m,d]=iso.split('-');return d+'/'+m+'/'+y;};
const bars=rows=>'<div class="chart-list">'+rows.map(([name,value,base,cls,note])=>'<div><div class="bar-meta"><strong>'+esc(name)+'</strong><strong>'+money(value)+'</strong></div><div class="track" aria-hidden="true"><div class="fill '+(cls||'')+'" style="width:'+Math.max(0,Math.min(100,100*Math.abs(value)/base)).toFixed(3)+'%"></div></div>'+(note?'<p class="small no-bottom">'+note+'</p>':'')+'</div>').join('')+'</div>';
// Panel de lectura: hallazgo como título, unidad, un gráfico y una frase.
const placa=({over,title,unit,chart,note,id})=>'<article class="panel placa"'+(id?' id="'+id+'"':'')+'><p class="eyebrow">'+over+'</p><h3>'+title+'</h3>'+(unit?'<p class="small unit">'+unit+'</p>':'')+chart+(note?'<p class="callout compact">'+note+'</p>':'')+'</article>';
const sentence=x=>{const s=String(x).trim().toLocaleLowerCase('es-AR');return s.charAt(0).toLocaleUpperCase('es-AR')+s.slice(1);};

const accents={auditoria:'Auditoría',defensoria:'Defensoría',publico:'Público',publica:'Pública',procuracion:'Procuración',educacion:'Educación',economico:'Económico',habitat:'Hábitat',gestion:'Gestión',conduccion:'Conducción',administracion:'Administración',direccion:'Dirección',area:'Área',areas:'Áreas',tecnica:'Técnica',jefatura:'Jefatura',policia:'Policía',seguridad:'Seguridad',informacion:'Información',comunicacion:'Comunicación',vehiculos:'Vehículos',transito:'Tránsito',economica:'Económica',politica:'Política',politicas:'Políticas',innovacion:'Innovación',educativa:'Educativa',educativo:'Educativo',tecnologia:'Tecnología',sanitaria:'Sanitaria',cultura:'Cultura'};
const keepUpper=/^(caba|gcba|csjn|ausa|abl|iibb|ipcba|sbase|ivc|ii|iii|iv|bid|caf)$/;
function pretty(label){
  let after=true;
  return String(label).replace(/\s+/g,' ').trim().toLocaleLowerCase('es-AR').split(' ').map(s=>{
    const core=s.replace(/^[("¿“]+|[).,:;"”]+$/g,'');
    let out;
    if(keepUpper.test(core))out=s.toLocaleUpperCase('es-AR');
    else if(!after&&/^(de|del|la|las|los|el|y|a|en|e|o|u|con|por|para|al|sobre)$/.test(s))out=s;
    else out=(accents[core]&&!/[áéíóú]/.test(core)?s.replace(core,accents[core].toLocaleLowerCase('es-AR')):s).replace(/^([("¿“]*)(.)/,(_,a,c)=>a+c.toLocaleUpperCase('es-AR'));
    after=/[.:\-–(]$/.test(s)||s==='-';
    return out;
  }).join(' ');
}

function readRoute(){
  const [raw,q]=location.hash.slice(1).split('?');
  return {id:Object.hasOwn(sections,raw)?raw:'inicio',q:new URLSearchParams(q)};
}
function choose(section,params){
  const hash=route(section,params);
  if(location.hash!==hash)history.replaceState(null,'',hash);
}

// ---------- Cuenta ahorro–inversión–financiamiento (CAIF) ----------
function caifPeriods(project,q3,ex,caif){
  const s=summaryValues(project), f=q3.fiscal, a=caif.periods['2025-4'];
  const rec=code=>ex.rows.find(r=>r.group==='Recurso'&&r.code===code).sep['2025'];
  const eco=pre=>ex.rows.filter(r=>r.group==='Carácter económico'&&r.code.startsWith(pre)).reduce((v,r)=>v+r.sep['2025'],0);
  const prev={currentIncome:rec('total')-rec('2'),capitalIncome:rec('2'),currentExpense:eco('21'),capitalExpense:eco('22')};
  prev.result=prev.currentIncome+prev.capitalIncome-prev.currentExpense-prev.capitalExpense;
  return {
    '2027':{label:'Presupuesto 2027',short:'2027',currentIncome:s.currentRevenue,capitalIncome:s.capitalRevenue,currentExpense:s.currentExpense,capitalExpense:s.capitalExpense,result:s.financialResult},
    ene26:{label:'Enero–septiembre 2026',short:'Ene–sep 2026',currentIncome:f.currentIncome,capitalIncome:f.capitalIncome,currentExpense:f.currentExpense,capitalExpense:f.capitalExpense,result:f.financialResult},
    ene25:{label:'Enero–septiembre 2025',short:'Ene–sep 2025',...prev},
    anio25:{label:'Año 2025',short:'Año 2025',currentIncome:a.currentIncome,capitalIncome:a.capitalIncome,currentExpense:a.currentExpense,capitalExpense:a.capitalExpense,result:a.financialResult}
  };
}
function caifChart(c,label){
  const steps=[
    {label:'Ingresos corrientes',value:c.currentIncome,kind:'total'},
    {label:'Gastos corrientes',value:-c.currentExpense,kind:'down'},
    {label:'Ahorro corriente',value:c.currentIncome-c.currentExpense,kind:'total'},
    {label:'Ingresos de capital',value:c.capitalIncome,kind:'up'},
    {label:'Gastos de capital',value:-c.capitalExpense,kind:'down'},
    {label:'Resultado',value:c.result,kind:'total'}
  ];
  return waterfall(steps,{format:compactMoney,label,narrow:narrow()});
}
const caifTitle=c=>(c.result>=0?'Superávit de ':'Déficit de ')+money(Math.abs(c.result));
const caifHow='Ingresos corrientes: impuestos, coparticipación y otros ingresos habituales. Gastos corrientes: sueldos, insumos, servicios, transferencias e intereses. Lo que sobra es el ahorro corriente, que se usa para obras y equipamiento (gasto de capital). El resultado es previo al financiamiento: no es el saldo de caja. Importes en pesos de cada período.';

// ---------- Inicio ----------
function heroTiles(map){
  const purposes=map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='purpose');
  const leaves=purposes.flatMap((p,i)=>map.nodes.filter(n=>n.parent===p.id).map(n=>({...n,group:i})));
  const rects=squarify(leaves.filter(n=>n.value>0).sort((a,b)=>b.value-a.value),0,0,100,100);
  return '<svg class="hero-tiles" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+rects.map(r=>'<rect x="'+(r.x+.4).toFixed(2)+'" y="'+(r.y+.4).toFixed(2)+'" width="'+Math.max(0,r.w-.8).toFixed(2)+'" height="'+Math.max(0,r.h-.8).toFixed(2)+'" rx="1.2" class="t'+r.group+'"/>').join('')+'</svg>';
}
async function home(q){
  const [map,project,comparison,ex]=await Promise.all([load('map'),load('project'),load('comparison'),load('execution')]);
  const s=summaryValues(project), t=map.totals;
  const node=id=>map.nodes.find(n=>n.id===id);
  const iibb=node('tax_iibb').value, educ=node('fun_educ').value+node('fun_salud').value, staff=node('obj_personal').value;
  const total=ex.rows.find(r=>r.group==='Total');
  const execPct=100*total.sep['2026']/total.current2026;
  const keys=[
    ['Ingresos Brutos',share(iibb,t.revenue)+' de los recursos','Es el impuesto que más aporta: '+money(iibb)+' en 2027.',route('presupuesto',{vista:'recursos'})],
    ['Educación y salud',share(educ,t.expense)+' del gasto','Las dos funciones más grandes suman '+money(educ)+'.',route('presupuesto',{vista:'gasto'})],
    ['Sueldos',share(staff,t.expense)+' del gasto','El personal es el mayor rubro: '+money(staff)+'.',route('presupuesto',{vista:'gasto',composicion:'object'})],
    ['2026 a septiembre',formatShare(execPct)+' ejecutado','Se gastó '+money(total.sep['2026'])+' con el 75% del año transcurrido.',route('cuentas')]
  ];
  return '<section class="hero"><div><span class="tag">Datos oficiales · lectura simple</span><h1>Gasto Público CABA</h1><p>Cuánto gasta la Ciudad de Buenos Aires, de dónde sale el dinero y cómo se usó en 2026. Cifras oficiales exactas, contadas de forma simple.</p>'+
    '<form class="hero-search" role="search" data-search-form><input type="search" name="q" aria-label="Buscar en el presupuesto" placeholder="Buscá un programa, un área o una obra"><button class="button primary" type="submit">Buscar</button></form></div>'+heroTiles(map)+'</section>'+
    '<div class="metrics four">'+card('Gasto 2027',money(s.fiscalExpense),'Presupuesto aprobado')+card('Recursos 2027',money(s.fiscalRevenue),'Impuestos, coparticipación y otros')+card('Resultado',signedMoney(s.financialResult),'Recursos y gastos casi iguales')+card('Frente a 2026',signedPct(comparison.totals.realVariationPct)+' real','Descontada la inflación estimada · <a href="'+route('presupuesto',{vista:'cambios'})+'">Ver qué cambia</a>')+'</div>'+
    homeFlow(map,q)+
    '<section class="section">'+head('Cuatro claves','Lo que hay que saber')+
    '<div class="keys">'+keys.map(([k,v,txt,url])=>'<a class="panel key-card" href="'+esc(url)+'"><span class="eyebrow">'+k+'</span><strong class="metric">'+v+'</strong><p>'+txt+'</p><span class="action">Ver detalle →</span></a>').join('')+'</div></section>'+
    '<section class="section">'+head('Explorá los datos','Tres formas de mirar las cuentas')+
    '<div class="paths">'+[
      [route('cuentas'),'01','¿Cómo se ejecutó 2026?','Gasto, recursos, saldo y deuda a septiembre, en pesos de hoy.','Ver las cuentas'],
      [route('historia'),'02','¿Cómo cambió el gasto?','Treinta años de gasto y la Ciudad frente a las provincias.','Ver la historia'],
      [route('presupuesto',{vista:'areas'}),'03','¿En qué gasta cada área?','Programas, metas y obras de cada ministerio.','Explorar áreas']
    ].map(([url,no,title,text,go])=>'<a class="panel story-link" href="'+esc(url)+'"><span class="route-no">'+no+'</span><h3>'+title+'</h3><p>'+text+'</p><span class="action">'+go+' →</span></a>').join('')+'</div></section>';
}

// ---------- Presupuesto 2027 ----------
async function budget(q){
  const view=pick(q,'vista',budgetViews,'resumen');
  const body=await ({resumen:()=>budgetSummary(),gasto:()=>spendView(q),cambios:()=>changesView(q),recursos:()=>revenueView(),areas:()=>areasView(q),obras:()=>worksView(q)}[view]());
  return intro('Presupuesto 2027','Presupuesto 2027','Cuánto gastará la Ciudad en 2027, de dónde saldrá el dinero y qué cambia frente a 2026.')+
    subnav('presupuesto',budgetViews,view,'Secciones del Presupuesto 2027')+body;
}
async function budgetSummary(){
  const [project,q3,ex,caif,map,inv,{programs}]=await Promise.all([load('project'),load('q3'),load('execution'),load('caif'),load('map'),load('investments'),indexData()]);
  const s=summaryValues(project), c=caifPeriods(project,q3,ex,caif)['2027'], total=map.totals.expense;
  // De cada $100: lo que se paga, de mayor a menor.
  const parts=map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='object'&&n.value>0).sort((a,b)=>b.value-a.value);
  const short={'Servicios no personales':'Servicios','Bienes de consumo':'Insumos','Bienes de uso':'Bienes de uso','Servicio de la deuda':'Deuda','Activos financieros':'Préstamos y aportes'};
  const hundred='<div class="hundred" role="img" aria-label="De cada $100 del gasto 2027: '+esc(parts.map(p=>(short[p.label]||p.label)+' $'+formatNumber(100*p.value/total,1)).join(', '))+'">'+parts.map((p,i)=>'<span style="width:'+(100*p.value/total).toFixed(3)+'%;--dot:'+chartPalette(i)+'"></span>').join('')+'</div>'+
    '<ul class="hundred-legend">'+parts.map((p,i)=>'<li style="--dot:'+chartPalette(i)+'"><strong>$ '+formatNumber(100*p.value/total,p.value/total<.01?1:0)+'</strong> '+esc(short[p.label]||p.label)+'</li>').join('')+'</ul>';
  const capital=map.nodes.find(n=>n.id==='econ_capital').value, interest=map.nodes.find(n=>n.id==='econ_intereses').value;
  const live=programs.filter(p=>p.project2027>0).length, works=inv.projects.filter(p=>p.amounts[0]>0).length;
  return '<div class="metrics">'+card('Gasto total',money(s.fiscalExpense),exactMoney(s.fiscalExpense))+card('Recursos',money(s.fiscalRevenue),exactMoney(s.fiscalRevenue))+card('Resultado',signedMoney(s.financialResult),'Prácticamente en equilibrio','green')+'</div>'+
    '<section class="section panel"><p class="eyebrow">La cuenta de 2027</p><h2 class="h3">El ahorro corriente de '+money(c.currentIncome-c.currentExpense)+' paga las obras</h2>'+
    caifChart(c,'Cuenta ahorro–inversión 2027: de los ingresos corrientes al resultado')+
    howto(caifHow,source('law','Ley de Presupuesto 2027 · artículos 1 a 5'))+'</section>'+
    '<section class="section panel"><p class="eyebrow">De cada $100 que gasta la Ciudad</p><h2 class="h3">$ '+formatNumber(100*parts[0].value/total,0)+' son sueldos</h2>'+hundred+
    howto('Reparto del gasto total de 2027 según lo que se paga. Servicios son los contratados a terceros (por ejemplo recolección, limpieza, mantenimiento y vigilancia); transferencias, los subsidios, las becas y los aportes a otras instituciones; insumos, los bienes de consumo. Bienes de uso ('+share(map.nodes.find(n=>n.id==='obj_buso').value,total)+', objeto del gasto) son las construcciones, maquinarias y equipos; no equivale al gasto de capital ('+share(capital,total)+', clasificación económica), que se muestra en «2027 en cifras».',source('law','Ley 2027 · gasto por objeto'))+'</section>'+
    '<section class="section">'+head('2027 en cifras','Lo que hay que saber del presupuesto')+
    '<div class="metrics four">'+
    card('Por habitante',money(s.perCapita),'Unos $ '+formatNumber(s.perCapita/365,0)+' por día por cada porteño')+
    card('Gasto de capital',money(capital),share(capital,total)+' del gasto · clasificación económica')+
    card('Intereses de la deuda',money(interest),'$ '+formatNumber(100*interest/total,1)+' de cada $100')+
    card('Programas',formatNumber(live),'Y '+formatNumber(works)+' obras con fondos en 2027')+'</div>'+
    howto('Por habitante: gasto total dividido por la población del Censo 2022 ('+formatNumber(project.population.value)+' personas). Gasto de capital ('+share(capital,total)+'): clasificación económica; incluye la inversión real directa, propia y por terceros, y las transferencias e inversiones financieras de capital. Bienes de uso ('+share(map.nodes.find(n=>n.id==='obj_buso').value,total)+'): objeto del gasto; sólo construcciones, maquinarias y equipos. Son dos clasificaciones del mismo gasto: no se suman ni se restan.',source('law','Ley de Presupuesto 2027'))+'</section>';
}
const spendViews={purpose:'Para qué',who:'Quién lo administra',object:'Qué se paga',economic:'Corriente y capital'};
async function spendView(q){
  const view=pick(q,'composicion',spendViews,'purpose');
  const map=await load('map'), total=map.totals.expense;
  let items;
  if(view==='who'){const a=await load('areas');items=a.areas.map(r=>({id:r.code,label:pretty(r.name),value:r.project2027}));}
  else if(view==='purpose'){const roots=map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='purpose');items=roots.flatMap((p,i)=>map.nodes.filter(n=>n.parent===p.id).map(n=>({id:n.id,label:n.label,value:n.value,color:chartPalette(i),note:p.label})));}
  else if(view==='economic'){const roots=map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='economic');items=roots.flatMap((p,i)=>{const k=map.nodes.filter(n=>n.parent===p.id);return k.length?k.map(n=>({id:n.id,label:n.label,value:n.value,color:chartPalette(i)})):[{id:p.id,label:p.label,value:p.value,color:chartPalette(i)}];});}
  else items=map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='object').map(n=>({id:n.id,label:n.label,value:n.value}));
  const notes={purpose:'Cada rectángulo es una función y cada color, una finalidad.',who:'Cada rectángulo es una jurisdicción; tocalo para abrir la ficha del área.',object:'Lo que se compra o se paga: sueldos, servicios, obras, transferencias y deuda.',economic:'Gasto corriente (funcionamiento) y de capital (obras y equipamiento).'};
  const legend=view==='purpose'?'<ul class="chart-legend multi swatch">'+map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='purpose').map((p,i)=>'<li style="--dot:'+chartPalette(i)+'">'+esc(p.label)+' · '+share(p.value,total)+'</li>').join('')+'</ul>':'';
  return '<section class="section">'+head('Presupuesto 2027','¿En qué se gasta?')+
    '<div class="panel">'+legend+
    treemap(items,{total,format:money,label:'Composición del gasto 2027: '+spendViews[view],height:narrow()?440:460,kind:view==='who'?'area':'tile'})+
    controls(toggles('spend-view',spendViews,view,'Composición del gasto'))+
    howto('Cada rectángulo es proporcional a su parte del gasto total de '+money(total)+'. '+notes[view],source('law','Ley de Presupuesto 2027 · planillas anexas'))+'</div></section>';
}
const changeGroups={jurisdictions:'Áreas',purposes:'Finalidades',functions:'Funciones',objects:'Qué se paga'}, changeMetrics={pct:'Variación real',amount:'Diferencia en pesos'};
async function changesView(q){
  const [c,q3]=await Promise.all([load('comparison'),load('q3')]);
  const group=pick(q,'agrupar',changeGroups,'jurisdictions'), metric=pick(q,'medida',changeMetrics,'pct');
  const rows=c.groups[group].filter(r=>r.reference>0&&r.project>0).map(r=>({id:r.id,label:pretty(r.name),pct:r.realVariationPct,amount:r.realDifference,project:r.project,href:group==='jurisdictions'?route('presupuesto',{vista:'areas',area:r.jurisdictionCode||r.id}):''}));
  rows.sort((a,b)=>b[metric]-a[metric]);
  const obj=name=>c.groups.objects.find(r=>r.name===name);
  // Tres autorizaciones del mismo universo fiscal. Se muestran sólo si el vigente 2026 de la ejecución al 30/09 coincide con la base de la comparación.
  const s26=q3.fiscalTotals.s, v26=q3.fiscalTotals.v, adj27=c.totals.project/c.deflator.factor;
  const sameUniverse=Math.abs(v26-c.totals.reference)<1&&Math.abs(adj27-c.totals.projectAdjusted)<1;
  const authorizations=sameUniverse?'<section class="section panel" id="autorizaciones"><p class="eyebrow">Autorizaciones presupuestarias</p><h2 class="h3">En pesos de 2026, el 2027 sancionado queda en el nivel del vigente 2026 ('+signedPct(100*(adj27/v26-1))+')</h2><p class="small unit">Billones de pesos · 2027 expresado en pesos promedio de 2026 (÷ '+formatNumber(c.deflator.factor,3)+')</p>'+
    columns([{label:'2026 sancionado',value:s26,note:exactMoney(s26)+' · crédito sancionado'},{label:'2026 vigente',value:v26,note:exactMoney(v26)+' · vigente al 30/09/2026'},{label:'2027 sancionado',value:adj27,note:exactMoney(c.totals.project)+' nominales ÷ '+formatNumber(c.deflator.factor,3)}],{format:x=>'$ '+trillions(x),label:'Autorizaciones de gasto: 2026 sancionado, 2026 vigente al 30/09/2026 y 2027 sancionado en pesos de 2026',highlight:'2027 sancionado',narrow:narrow(),width:narrow()?340:620,height:narrow()?220:240})+
    '<p class="callout compact">Son autorizaciones de gasto, no ejecución. Durante 2026 el crédito pasó de '+money(s26)+' sancionados a '+money(v26)+' vigentes al 30/09 ('+signedPct(100*(v26/s26-1))+' nominal). El 2027 sancionado, '+money(c.totals.project)+', equivale a '+money(adj27)+' en pesos de 2026.</p>'+
    howto('Mismo universo en las tres barras: gastos corrientes y de capital de la Administración Gubernamental, sin figurativas ni aplicaciones financieras. 2026 sancionado y vigente salen de la ejecución de la DG Contaduría al 30/09/2026, en pesos corrientes de 2026. 2027 es el importe de la Ley de Presupuesto 2027 dividido por '+formatNumber(c.deflator.factor,3)+': supone la inflación promedio anual de '+formatNumber(c.deflator.percentage,1)+'% proyectada por el Gobierno Nacional para 2027 en el Presupuesto Nacional 2027, no inflación observada.',source('law','Ley de Presupuesto 2027')+' · '+source('contaduria','Ejecución al 30/09/2026'),'Supuesto y fuentes')+'</section>':'';
  return '<section class="section">'+head('2027 frente a 2026','¿Qué sube y qué baja?')+
    '<div class="metrics four">'+card('Gasto total',signedPct(c.totals.realVariationPct)+' real',money(c.totals.project)+' en 2027')+card('Personal',signedPct(obj('Personal').realVariationPct)+' real','Sueldos y cargas sociales')+card('Bienes de uso',signedPct(obj('Bienes de uso').realVariationPct)+' real','Obras y equipamiento',obj('Bienes de uso').realVariationPct<0?'red':'')+card('Servicio de la deuda',signedPct(obj('Servicio de la deuda').realVariationPct)+' real','Intereses y gastos de la deuda')+'</div>'+
    authorizations+'<div class="panel section-tight">'+
    diverging(rows.map(r=>({id:r.id,label:r.label,value:r[metric],note:metric==='pct'?money(r.project)+' en 2027':signedPct(r.pct)+' real',href:r.href})),{format:metric==='pct'?signedPct:signedMoney,label:'Variación real 2027 frente a 2026 por '+changeGroups[group].toLowerCase()})+
    controls(toggles('change-group',changeGroups,group,'Agrupar por'),toggles('change-metric',changeMetrics,metric,'Medida'))+
    howto('El presupuesto 2027 se pasa a pesos de 2026 con la inflación promedio de '+formatNumber(c.deflator.percentage,1)+'% proyectada por el Gobierno Nacional para 2027 (Presupuesto Nacional 2027) y se compara con el presupuesto vigente a septiembre de 2026. Variación real = 2027 ÷ vigente 2026 ÷ '+formatNumber(c.deflator.factor,3)+' − 1.',source('law','Ley 2027')+' · '+source('contaduria','Vigente 2026'))+'</div></section>';
}
async function revenueView(){
  const [map,c]=await Promise.all([load('map'),load('comparison')]);
  const t=map.totals.revenue, groups=map.nodes.filter(n=>n.parent==='rec_total');
  const leavesOf=(n,color)=>{const k=map.nodes.filter(x=>x.parent===n.id);return k.length?k.flatMap(x=>leavesOf(x,color)):[{id:n.id,label:n.label,value:n.value,color}];};
  const items=groups.flatMap((g,i)=>leavesOf(g,chartPalette(i))).filter(x=>x.value>0);
  const node=id=>map.nodes.find(n=>n.id===id);
  const own=node('rec_tributos_propios').value, nation=node('rec_copart').value+node('tr_nacion').value;
  const rows=c.groups.revenue.filter(r=>r.reference>0).map(r=>({id:r.id,label:pretty(r.name),value:r.realVariationPct,note:money(r.project)+' en 2027'})).sort((a,b)=>b.value-a.value);
  return '<section class="section">'+head('Presupuesto 2027','¿De dónde sale el dinero?')+
    '<div class="metrics">'+card('Impuestos propios',share(own,t)+' de los recursos',money(own))+card('Ingresos Brutos',share(node('tax_iibb').value,t),money(node('tax_iibb').value))+card('Desde Nación',share(nation,t),'Coparticipación y acuerdo con la Corte')+'</div>'+
    '<div class="panel section-tight"><ul class="chart-legend multi swatch">'+groups.map((g,i)=>'<li style="--dot:'+chartPalette(i)+'">'+esc(g.label)+'</li>').join('')+'</ul>'+
    treemap(items,{total:t,format:money,label:'Composición de los recursos 2027',height:420})+
    howto('Cada rectángulo es proporcional a su parte de los recursos de '+money(t)+'; cada color es un tipo de recurso. El acuerdo con la Corte Suprema completa la coparticipación de la Ciudad y figura como transferencia nacional.',source('law','Ley 2027 · cálculo de recursos'))+'</div>'+
    '<div class="panel section"><p class="eyebrow">2027 frente a 2026</p><h3>Qué cambia en los recursos</h3>'+diverging(rows,{format:signedPct,label:'Variación real de los recursos 2027 frente a 2026'})+
    howto('Variación real frente al presupuesto vigente de 2026, con la misma inflación prevista que el gasto.')+'</div></section>';
}

// ---------- Áreas y programas: explorador por área, programa y partida ----------
const exploreModes={area:'Por área',partida:'Por qué se paga'};
let indexCache;
async function indexData(){
  if(indexCache)return indexCache;
  const idx=await load('index');
  const by=kind=>idx.entries.filter(e=>e.kind===kind);
  indexCache={idx,areas:by('area'),units:by('unit'),programs:by('program'),principals:by('principal'),byId:new Map(idx.entries.map(e=>[e.id,e]))};
  return indexCache;
}
const realVs2026=(e,deflator)=>e.comparisonStatus==='continues'&&e.current2026>0?100*(e.project2027/deflator/e.current2026-1):NaN;
// ---------- Informes por área (resumen de los informes sobre el Presupuesto 2027) ----------
const mill=x=>x*1e6;
const histLabel=(h,stage27)=>h.year===2027?stage27:h.year+' · '+({gastado:'gastado',vigente:'vigente a septiembre',proyecto:'proyecto'}[h.realBasis]||'');
function informeCards(list){
  return '<section class="section" id="informes"><h2 class="h3" id="informes-titulo" tabindex="-1">Informes por área</h2><p class="small unit">Resumen de cada informe: presupuesto 2027 y variación real frente al vigente 2026. Tocá una tarjeta para ver el detalle.</p>'+
    '<ul class="informe-cards">'+list.map(r=>'<li><a class="panel informe-card" href="'+route('presupuesto',{vista:'areas',informe:r.id})+'" data-informe="'+esc(r.id)+'"><span class="eyebrow">'+esc(r.title)+'</span><strong>'+compactMoney(mill(r.budget2027))+'</strong>'+
      (Number.isFinite(r.realVsCurrent2026)?'<span class="'+tone(r.realVsCurrent2026)+'">'+signedPct(r.realVsCurrent2026)+' real frente al vigente 2026</span>':'')+
      (Number.isFinite(r.shareOfCity)?'<small>'+formatShare(r.shareOfCity)+' del gasto de la Ciudad</small>':'')+'</a></li>').join('')+'</ul></section>';
}
function informeView(doc,r,areas){
  const h26=r.history.find(h=>h.year===2026)||{}, hist=r.history.filter(h=>Number.isFinite(h.real2026));
  // El importe del informe se rotula «2027 sancionado» sólo si coincide con la ley para sus jurisdicciones (tolerancia de redondeo: 5 millones).
  const lawTotal=r.codes.reduce((v,c)=>v+(areas.find(x=>x.areaCode===c)?.project2027||0),0)/1e6, sanctioned=lawTotal>0&&Math.abs(lawTotal-r.budget2027)<=5;
  const stage27=sanctioned?'2027 sancionado':'2027 · proyecto';
  const maxH=Math.max(...hist.map(h=>h.real2026),1);
  const nominal=h=>[h.sanctioned?'Sancionado '+compactMoney(mill(h.sanctioned)):'',h.current&&h.year!==2026?'vigente '+compactMoney(mill(h.current)):'',h.executed?'gastado '+compactMoney(mill(h.executed))+(h.executedCut?' a '+h.executedCut:''):'',h.project?(sanctioned?'sancionado ':'proyecto ')+compactMoney(mill(h.project)):'' ].filter(Boolean).join(' · ').replace(/^./,c=>c.toUpperCase())+' (pesos corrientes)';
  const th=r.themes||[], thMax=Math.max(...th.map(t=>t.project2027),1), thSum=th.reduce((v,t)=>v+t.project2027,0);
  const metric=(label,value,note,cls)=>card(label,value,note,cls);
  const fmtN=x=>Number.isFinite(x)?formatNumber(x):'—';
  const targets=(r.targets||[]).filter(t=>t.indicator||t.note).slice(0,12);
  const links=r.codes.map(c=>{const a=areas.find(x=>x.areaCode===c);return a?'<a class="button" href="'+route('presupuesto',{vista:'areas',nodo:c})+'">Programas de '+esc(pretty(a.name))+'</a>':'';}).join('');
  return '<nav class="crumbs" aria-label="Ubicación"><a href="'+route('presupuesto',{vista:'areas',seccion:'informes',desde:r.id})+'">Informes por área</a> › <span>'+esc(r.title)+'</span></nav>'+
    '<h2 class="h3">'+esc(r.title)+': '+compactMoney(mill(r.budget2027))+' en 2027</h2><p class="small unit">'+esc(r.jurisdictionNames.join(' · '))+'</p>'+
    '<div class="metrics'+(Number.isFinite(r.realVsSanctioned2026)&&Number.isFinite(h26.executedShareOfCurrentPct)?' four':'')+'">'+metric(sanctioned?'2027 sancionado':'Proyecto 2027',compactMoney(mill(r.budget2027)),Number.isFinite(r.shareOfCity)?formatShare(r.shareOfCity)+' del gasto de la Ciudad':'Pesos corrientes')+
      (Number.isFinite(r.realVsCurrent2026)?metric('Frente al vigente 2026',signedPct(r.realVsCurrent2026),'Variación real, descontada la inflación estimada',tone(r.realVsCurrent2026)):'')+
      (Number.isFinite(r.realVsSanctioned2026)?metric('Frente a lo sancionado 2026',signedPct(r.realVsSanctioned2026),'Variación real, descontada la inflación estimada',tone(r.realVsSanctioned2026)):'')+
      (Number.isFinite(h26.executedShareOfCurrentPct)?metric('Ejecutado 2026',formatShare(h26.executedShareOfCurrentPct),'Del vigente, a septiembre'):'')+'</div>'+
    (sanctioned?'':'<p class="small">El importe del informe ('+compactMoney(mill(r.budget2027))+') no coincide con el de la ley para estas jurisdicciones ('+compactMoney(mill(lawTotal))+'): abarca otro universo, por eso conserva el rótulo del proyecto.</p>')+
    (r.scope?'<p>'+esc(r.scope)+'</p>':'')+
    '<section class="comparison"><h3>Lo principal</h3><ul class="highlights">'+r.highlights.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>'+
    (hist.length?'<section class="comparison" id="informe-historia"><h3>Sancionado, gastado y propuesto, a precios constantes</h3><p class="small unit">Millones de pesos de 2026</p>'+
      bars(hist.map(h=>[histLabel(h,stage27),mill(h.real2026),mill(maxH),h.year===2027?'':'muted-fill',esc(nominal(h))]))+
      ((r.historyNotes||[]).length?'<ul class="highlights small">'+r.historyNotes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</section>':'')+
    (th.length?'<section class="comparison" id="informe-temas"><h3>Dónde está la plata en 2027</h3><p class="small unit">Presupuesto 2027 por programa o subjurisdicción; variación real frente al vigente 2026</p>'+
      bars(th.map(t=>[t.name,mill(t.project2027),mill(thMax),'',(Number.isFinite(t.realVsCurrentPct)?signedPct(t.realVsCurrentPct)+' real':'')+(t.current2026?' · vigente 2026 '+compactMoney(mill(t.current2026)):'')]))+
      (thSum<r.budget2027*0.97?'<p class="small">Selección de programas: suman '+compactMoney(mill(thSum))+' de '+compactMoney(mill(r.budget2027))+'.</p>':'')+'</section>':'')+
    (targets.length?'<section class="comparison" id="informe-metas"><h3>Metas físicas</h3><ul class="metas">'+targets.map(t=>'<li><strong>'+esc(t.program)+'</strong>'+(t.indicator?'<span>'+esc(t.indicator)+': '+fmtN(t.value2026)+' en 2026 → '+fmtN(t.value2027)+' en 2027'+(Number.isFinite(t.changePct)?' ('+signedPct(t.changePct)+')':'')+'</span>':'')+
      (t.progress2026?'<small>'+esc(t.progress2026)+'</small>':'')+(t.note?'<small>'+esc(t.note)+'</small>':'')+'</li>').join('')+'</ul></section>':'')+
    ((r.sections||[]).length?'<section class="comparison"><h3>Más información</h3>'+r.sections.map(s=>'<details class="howto"><summary>'+esc(s.title)+'</summary><ul class="highlights">'+s.bullets.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul></details>').join('')+'</section>':'')+
    controls(links,'<button type="button" class="button" data-area="'+esc(r.codes[0])+'">Ficha del área</button>')+
    howto(doc.basis+' '+doc.units+' Las variaciones reales son las informadas en cada informe.',source('law','Presupuesto 2027 · planillas')+' · '+source('contaduria','Ejecución 2026'),'Fuentes y criterios');
}
async function areasView(q){
  const {idx,areas,programs,principals}=await indexData();
  if(q.get('informe')){
    const doc=await load('informes'), r=doc.reports.find(x=>x.id===q.get('informe'));
    if(r)return '<section class="section" id="explorador">'+head('Presupuesto 2027','Áreas y programas')+'<div class="panel informe">'+informeView(doc,r,areas)+'</div></section>';
  }
  const mode=pick(q,'por',exploreModes,'area'), code=q.get('nodo'), area=areas.find(a=>a.areaCode===code);
  const total=areas.reduce((v,a)=>v+a.project2027,0);
  let body, informes='';
  if(mode==='partida'){
    const rows=principals.filter(p=>p.project2027>0);
    body='<h2 class="h3">Qué se paga con el presupuesto</h2><p class="small unit">Partidas principales del gasto 2027</p>'+
      treemap(rows.map(p=>({id:p.id,label:sentence(p.name),value:p.project2027})),{total:rows.reduce((v,p)=>v+p.project2027,0),format:money,label:'Gasto 2027 por partida principal',height:narrow()?440:480,kind:'principal'});
  }else if(area){
    const list=programs.filter(p=>p.areaCode===code&&p.project2027>0);
    body='<nav class="crumbs" aria-label="Ubicación"><a href="'+route('presupuesto',{vista:'areas'})+'">Todas las áreas</a> › <span>'+esc(pretty(area.name))+'</span></nav>'+
      '<h2 class="h3">'+esc(pretty(area.name))+': '+money(area.project2027)+'</h2><p class="small unit">'+list.length+' programas · '+share(area.project2027,total)+' del gasto de la Ciudad</p>'+
      treemap(list.map(p=>({id:p.id,label:p.name,value:p.project2027})),{total:area.project2027,format:money,label:'Programas de '+pretty(area.name),height:narrow()?440:480,kind:'program'})+
      '<p class="compact"><button type="button" class="button" data-area="'+esc(code)+'">Ver la ficha del área</button></p>';
  }else{
    body='<h2 class="h3">Las 22 áreas del presupuesto</h2><p class="small unit">Gasto 2027 · tocá un área para ver sus programas</p>'+
      treemap(areas.map(a=>({id:a.areaCode,label:pretty(a.name),value:a.project2027})),{total,format:money,label:'Gasto 2027 por área',height:narrow()?460:480,kind:'explore'});
    informes=informeCards((await load('informes')).reports);
  }
  return '<section class="section" id="explorador">'+head('Presupuesto 2027','Áreas y programas')+
    '<div class="panel">'+body+
    controls(toggles('explore-mode',exploreModes,mode,'Cómo explorar'),'<a class="button" href="'+route('buscar')+'">Buscar un programa</a>')+
    howto('Cada rectángulo es proporcional a su presupuesto 2027. Al abrir un programa se ve en qué gasta, sus metas para 2027 y cuánto ejecutó en 2026. La comparación con 2026 descuenta la inflación proyectada de '+formatNumber((idx.deflator-1)*100,1)+'% (Presupuesto Nacional 2027) y sólo se muestra cuando el programa continúa con las mismas funciones.',source('law','Ley 2027 · planillas por jurisdicción')+' · '+source('contaduria','Ejecución 2026'))+'</div></section>'+informes;
}
async function openArea(code){
  const [a,h,map]=await Promise.all([load('areas'),load('highlights'),load('map')]);
  const r=a.areas.find(x=>x.code===String(code));
  if(!r)return;
  const total=map.totals.expense, exec=100*r.executed2026/r.current2026;
  const notes=h.entries.filter(e=>String(e.area)===r.code).sort((x,y)=>x.order-y.order).slice(0,4);
  const objects=r.objects.filter(o=>o.project2027>0).sort((x,y)=>y.project2027-x.project2027).slice(0,5);
  content.innerHTML='<p class="eyebrow">Presupuesto 2027 · '+esc(r.institutionType)+'</p><h2 id="detail-title">'+esc(pretty(r.name))+'</h2><p class="metric">'+money(r.project2027)+'</p>'+
    '<p class="muted">'+share(r.project2027,total)+' del gasto de la Ciudad · <strong class="'+tone(r.realVariationPct)+'">'+signedPct(r.realVariationPct)+' real</strong> frente a 2026.</p>'+
    (notes.length?'<section class="comparison"><h3>Destacados</h3><ul class="highlights">'+notes.map(n=>'<li><strong>'+esc(n.title)+'</strong> '+esc(n.text)+'</li>').join('')+'</ul></section>':'')+
    '<section class="comparison"><h3>Ejecución 2026 a septiembre</h3>'+progressList([{label:'Gastado sobre lo vigente',pct:exec,note:money(r.executed2026)+' de '+money(r.current2026)}],{label:'Ejecución 2026 del área'})+'<p class="small">La marca indica el 75% del año transcurrido.</p></section>'+
    '<section class="comparison"><h3>Qué paga</h3>'+bars(objects.map(o=>[o.name,o.project2027,objects[0].project2027,'',signedPct(o.realVariationPct)+' real frente a 2026']))+'</section>'+
    '<section class="comparison" id="area-programs"><h3>Programas principales</h3><p class="small muted">Cargando programas…</p></section>'+
    '<p class="small">'+source('law','Ley 2027 · planillas por jurisdicción')+'</p>';
  if(!dialog.open)dialog.showModal();
  const {programs}=await indexData(), box=document.querySelector('#area-programs');
  if(!box)return;
  const list=programs.filter(p=>p.areaCode===r.code&&p.project2027>0).sort((x,y)=>y.project2027-x.project2027);
  box.innerHTML='<h3>Programas principales</h3>'+(list.length?'<ul class="work-list result-list">'+list.slice(0,6).map(p=>'<li><button type="button" class="result" data-program="'+esc(p.id)+'"><span><strong>'+esc(p.name)+'</strong><small>'+esc(pretty(p.unitName||''))+'</small></span><strong class="amt">'+money(p.project2027)+'</strong></button></li>').join('')+'</ul>'+
    '<p class="small compact no-bottom"><a href="'+route('presupuesto',{vista:'areas',nodo:r.code})+'">Ver los '+list.length+' programas →</a></p>':'<p class="small">Sin apertura por programa para esta jurisdicción.</p>');
}
const targetText=t=>{const s=String(t).replace(/^META\s+/i,'').trim(), m=s.match(/^(.*\D)\s+(\d{1,3}(?:\.\d{3})*(?:,\d+)?)$/);return m?sentence(m[1])+': '+m[2]:sentence(s);};
async function openProgram(id){
  const [{byId,areas},comparison]=await Promise.all([indexData(),load('comparison')]);
  const p=byId.get(id);
  if(!p)return;
  const area=areas.find(a=>a.areaCode===p.areaCode), real=realVs2026(p,comparison.deflator.factor), exec=p.current2026>0?100*p.executed2026/p.current2026:NaN;
  const princ=(p.principals||[]).filter(x=>x.value>0).sort((a,b)=>b.value-a.value).slice(0,8);
  const targets=(p.targets||[]).slice(0,6);
  content.innerHTML='<p class="eyebrow">Programa · '+esc(pretty(p.areaName))+'</p><h2 id="detail-title">'+esc(p.name)+'</h2><p class="metric">'+money(p.project2027)+'</p>'+
    '<p class="muted">'+(p.unitName?esc(pretty(p.unitName))+' · ':'')+(area?share(p.project2027,area.project2027)+' del área':'')+'</p>'+
    (Number.isFinite(real)||Number.isFinite(exec)?'<div class="metrics two">'+(Number.isFinite(real)?card('Frente a 2026','<span class="'+tone(real)+'">'+signedPct(real)+'</span>','Real, contra el vigente '+money(p.current2026)):'')+(Number.isFinite(exec)?card('Ejecutado 2026',formatShare(exec),money(p.executed2026)+' a septiembre'):'')+'</div>':'')+
    (princ.length?'<section class="comparison"><h3>En qué gasta</h3>'+bars(princ.map(x=>[sentence(x.name),x.value,princ[0].value]))+'</section>':'')+
    (targets.length?'<section class="comparison"><h3>Metas 2027</h3><ul class="highlights">'+targets.map(t=>'<li>'+esc(targetText(t.officialText))+'</li>').join('')+'</ul></section>':'')+
    (p.description?'<details class="howto"><summary>Qué hace este programa</summary><p>'+esc(p.description)+'</p></details>':'')+
    '<p class="small">'+source('law','Ley 2027 · planilla de '+pretty(p.areaName)+(p.pages?.length?', página '+p.pages[0]:''))+'</p>';
  if(!dialog.open)dialog.showModal();
}
async function openPrincipal(id){
  const [{byId,programs,areas},comparison]=await Promise.all([indexData(),load('comparison')]);
  const p=byId.get(id);
  if(!p)return;
  const sums=new Map();
  for(const g of programs)for(const x of g.principals||[])if(x.id===id&&x.value>0)sums.set(g.areaCode,(sums.get(g.areaCode)||0)+x.value);
  const rows=[...sums].map(([code,value])=>({name:pretty(areas.find(a=>a.areaCode===code)?.name||code),value})).sort((a,b)=>b.value-a.value);
  const real=realVs2026(p,comparison.deflator.factor);
  content.innerHTML='<p class="eyebrow">Qué se paga · partida principal</p><h2 id="detail-title">'+esc(sentence(p.name))+'</h2><p class="metric">'+money(p.project2027)+'</p>'+
    (Number.isFinite(real)?'<p class="muted"><strong class="'+tone(real)+'">'+signedPct(real)+' real</strong> frente a los '+money(p.current2026)+' vigentes en 2026.</p>':'')+
    (rows.length?'<section class="comparison"><h3>Qué áreas la usan</h3>'+bars(rows.slice(0,8).map(r=>[r.name,r.value,rows[0].value]))+(rows.length>8?'<p class="small">Y otras '+(rows.length-8)+' áreas.</p>':'')+'</section>':'')+
    '<p class="small">'+source('law','Ley 2027 · planillas por jurisdicción')+'</p>';
  if(!dialog.open)dialog.showModal();
}

// ---------- Obras 2027 ----------
async function worksView(q){
  const inv=await load('investments');
  const jur=q.get('jur')||'', all=q.get('todas')==='1';
  const live=inv.projects.filter(p=>p.amounts[0]>0);
  const groups=new Map();for(const p of live)groups.set(p.jurisdiction,(groups.get(p.jurisdiction)||0)+p.amounts[0]);
  const tiles=[...groups].map(([name,value])=>({id:name,label:pretty(name),value}));
  const list=live.filter(p=>!jur||p.jurisdiction===jur).sort((a,b)=>b.amounts[0]-a.amounts[0]);
  const shown=all?list:list.slice(0,12), three=inv.totals.reduce((a,b)=>a+b,0);
  return '<section class="section">'+head('Presupuesto 2027','Las obras de 2027')+
    '<div class="metrics">'+card('Inversión prevista 2027',money(inv.totals[0]),'Plan de inversiones de la Ciudad')+card('Proyectos',formatNumber(live.length),'Con fondos asignados en 2027')+card('2027–2029',money(three),'Lo previsto para los tres años')+'</div>'+
    '<div class="panel section-tight"><h2 class="h3">Qué área invierte más</h2>'+
    treemap(tiles,{total:inv.totals[0],format:money,label:'Inversión 2027 por jurisdicción',height:narrow()?380:400,kind:'jur',selected:jur})+
    howto('Cada rectángulo es proporcional a la inversión prevista para 2027. Tocá un área para ver sus obras. Son previsiones del plan plurianual: no son ejecución ni garantizan que la obra se termine.',source('law','Ley 2027 · Plan Plurianual de Inversiones 2027–2029'))+'</div>'+
    '<div class="panel section" id="obras-lista"><h2 class="h3">'+(jur?'Obras de '+esc(pretty(jur)):'Las obras más grandes de 2027')+'</h2>'+
    '<ul class="work-list result-list">'+shown.map(p=>'<li><button type="button" class="result" data-obra="'+esc(p.id)+'"><span><strong>'+esc(p.displayName||sentence(p.name))+'</strong><small>'+esc(pretty(p.jurisdiction))+'</small></span><strong class="amt">'+money(p.amounts[0])+'</strong></button></li>').join('')+'</ul>'+
    controls((list.length>12?'<a class="button" href="'+esc(route('presupuesto',{vista:'obras',...(jur?{jur}:{}),...(all?{}:{todas:'1'})}))+'">'+(all?'Ver sólo las 12 primeras':'Ver las '+list.length+' obras')+'</a>':''),(jur?'<a class="button" href="'+route('presupuesto',{vista:'obras'})+'">Ver todas las áreas</a>':''))+'</div></section>';
}
async function openWork(id){
  const inv=await load('investments');
  const p=inv.projects.find(x=>x.id===id);
  if(!p)return;
  const yrs=inv.years.map(String);
  content.innerHTML='<p class="eyebrow">Obra · '+esc(pretty(p.jurisdiction))+'</p><h2 id="detail-title">'+esc(p.displayName||sentence(p.name))+'</h2><p class="metric">'+money(p.amounts[0])+'</p><p class="muted">Previsto para 2027 · programa '+esc(pretty(p.program))+'</p>'+
    '<section class="comparison"><h3>2027–2029</h3>'+columns(yrs.map((y,i)=>({label:y,value:p.amounts[i]})),{format:compactMoney,label:'Inversión prevista 2027–2029',highlight:'2027',narrow:true,width:340,height:200})+'</section>'+
    ((p.components||[]).length>1?'<section class="comparison"><h3>Qué incluye</h3><ul class="highlights">'+p.components.filter(c=>c.amounts[0]>0).map(c=>'<li>'+esc(sentence(c.name))+' · '+money(c.amounts[0])+'</li>').join('')+'</ul></section>':'')+
    '<p class="small">'+source('law','Plan Plurianual de Inversiones · página '+p.pdfPage)+'</p>';
  if(!dialog.open)dialog.showModal();
}

// ---------- Cuentas 2026 ----------
function prices(ex){
  const ipc=ex.ipcba, at=(y,m)=>ipc[y+'-'+String(m).padStart(2,'0')];
  const avg=(y,from,to)=>{let s=0;for(let m=from;m<=to;m++)s+=at(y,m);return s/(to-from+1);};
  const base=avg(2026,7,9);
  return {base,ytd:y=>base/avg(y,1,9),q3:y=>base/avg(y,7,9),cum:(y,q)=>base/avg(y,1,3*q)};
}
const years=['2023','2024','2025','2026'];
function accRows(ex,group){return ex.rows.filter(r=>r.group===group);}
async function accounts(q){
  const view=pick(q,'vista',accountViews,'resumen');
  const [ex,q3]=await Promise.all([load('execution'),load('q3')]);
  const body=await ({resumen:()=>accountsSummary(ex,q3,q),gastos:()=>accountsSpending(ex,q),ingresos:()=>accountsRevenue(ex,q),programas:()=>accountsPrograms(q)}[view]());
  return intro('Cuentas 2026','Cómo se ejecutó 2026','Lo que la Ciudad gastó y recaudó hasta el 30 de septiembre, frente a los mismos meses de años anteriores.')+
    subnav('cuentas',accountViews,view,'Secciones de las cuentas 2026')+body;
}
const caifOptions={ene26:'Ene–sep 2026',ene25:'Ene–sep 2025',anio25:'Año 2025'};
async function accountsSummary(ex,q3,q){
  const [project,caif]=await Promise.all([load('project'),load('caif')]);
  const P=prices(ex), total=ex.rows.find(r=>r.group==='Total'), rec=ex.rows.find(r=>r.group==='Recurso'&&r.code==='total');
  const ytd=years.map(y=>({label:y,value:total.sep[y]*P.ytd(+y)}));
  const q3s=years.map(y=>({label:y,value:(total.sep[y]-total.jun[y])*P.q3(+y)}));
  const v=(a,b)=>100*(a/b-1);
  const g26=ytd[3].value, vs23=v(g26,ytd[0].value), vs25=v(g26,ytd[2].value), q3v=v(q3s[3].value,q3s[2].value);
  // Saldo financiero acumulado a cada trimestre, en pesos de hoy.
  const qLabels=['Marzo','Junio','Septiembre','Diciembre'];
  const saldo=ex.financialResult.map((r,i)=>({name:String(r.year),values:Object.fromEntries(['q1','q2','q3','q4'].map((k,j)=>[qLabels[j],r.year===2026&&j===3?NaN:r[k]*P.cum(r.year,j+1)])),color:chartPalette([5,6,2,0][i])}));
  const s26=saldo[3].values.Septiembre, s25=saldo[2].values.Septiembre;
  // Recursos: aporte de cada rubro al cambio real de julio–septiembre.
  const recRow=code=>ex.rows.find(r=>r.group==='Recurso'&&r.code===code);
  const q3r=r=>(r.sep['2026']-r.jun['2026'])-(r.sep['2025']-r.jun['2025'])*P.q3(2025);
  const parts=[['1.12','Ingresos no tributarios','Diferencia de cambio: '+(q3r(recRow('1.12.9.1.11'))>0?'+':'')+compactMoney(q3r(recRow('1.12.9.1.11')))],['1.17','Transferencias corrientes',''],['1.14','Venta de bienes y servicios',''],['2','Recursos de capital',''],['1.16','Rentas de la propiedad',''],['1.11','Ingresos tributarios','Ingresos Brutos: '+compactMoney(q3r(recRow('1.11.3.6')))]].map(([code,label,note])=>({id:code,label,value:q3r(recRow(code)),note}));
  const recQ3=v(rec.sep['2026']-rec.jun['2026'],(rec.sep['2025']-rec.jun['2025'])*P.q3(2025)), recYtd=v(rec.sep['2026']*P.ytd(2026),rec.sep['2025']*P.ytd(2025));
  const taxQ3=v(recRow('1.11').sep['2026']-recRow('1.11').jun['2026'],(recRow('1.11').sep['2025']-recRow('1.11').jun['2025'])*P.q3(2025));
  // Composición del gasto de julio–septiembre por inciso.
  const compKey=pick(q,'comp',compOptions,'tipo'), compGroup={tipo:'Inciso',area:'Jurisdicción',funcion:'Función'}[compKey];
  const incisos=accRows(ex,compGroup).map(r=>({id:r.code,label:pretty(r.name),value:r.sep['2026']-r.jun['2026']})).filter(r=>r.value>0).sort((a,b)=>b.value-a.value);
  const q3Total=incisos.reduce((s,r)=>s+r.value,0), top=incisos[0];
  const compTitle={tipo:'Los sueldos fueron el '+share(top.value,q3Total)+' del gasto de julio–septiembre',area:top.label+' y '+incisos[1].label+' sumaron el '+share(top.value+incisos[1].value,q3Total)+' del gasto de julio–septiembre',funcion:top.label+' fue el '+share(top.value,q3Total)+' del gasto de julio–septiembre'}[compKey];
  // Ejecución frente al vigente, por área o por función.
  const all=q.get('todas')==='1', ejKey=pick(q,'ejec',ejecOptions,'area');
  const jur=accRows(ex,ejKey==='area'?'Jurisdicción':'Función').filter(r=>r.current2026>0).map(r=>({label:pretty(r.name),pct:100*r.sep['2026']/r.current2026,note:money(r.sep['2026'])+' de '+money(r.current2026)})).sort((a,b)=>b.pct-a.pct);
  const execTotal=100*total.sep['2026']/total.current2026;
  // Corriente y capital.
  const eco=accRows(ex,'Carácter económico'), sum=(pre,k)=>eco.filter(r=>r.code.startsWith(pre)).reduce((s,r)=>s+(k==='cur'?r.current2026:r.sep['2026']),0);
  const cur=100*sum('21','sep')/sum('21','cur'), cap=100*sum('22','sep')/sum('22','cur');
  // Deuda.
  const debt=ex.debt.map(d=>({label:d.label,value:d.amount*P.base/d.ipc}));
  const usd=q3.debt, debtReal=v(debt.at(-1).value,debt[0].value), usdChg=v(usd.at(-1).directUSD,usd[0].directUSD);
  // Cuenta ahorro–inversión.
  const caifKey=pick(q,'caif',caifOptions,'ene26'), cp=caifPeriods(project,q3,ex,caif)[caifKey];
  const lines=[
    'El gasto real de enero a septiembre fue '+formatShare(Math.abs(vs23))+(vs23<0?' menor':' mayor')+' que en 2023 y casi igual al de 2025 ('+signedPct(vs25)+').',
    'Los recursos crecieron '+signedPct(recQ3)+' real en julio–septiembre por la diferencia de cambio; los impuestos cayeron '+formatShare(Math.abs(taxQ3))+'.',
    'A septiembre se ejecutó el '+formatShare(execTotal)+' del presupuesto: las obras ('+formatShare(cap)+') van más lentas que el gasto corriente ('+formatShare(cur)+').',
    'La deuda bajó '+formatShare(Math.abs(debtReal))+' real en el año, aunque en dólares subió '+formatShare(usdChg)+'.'
  ];
  const unitQ='Billones de pesos de julio–septiembre de 2026';
  return '<section class="section panel minute"><p class="eyebrow">Lo principal en un minuto</p><ul>'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ul></section>'+
    '<div class="placas">'+
    placa({over:'Gasto · enero a septiembre',title:'El gasto real quedó '+formatShare(Math.abs(vs23))+' debajo de 2023 y en el nivel de 2025',unit:unitQ,chart:columns(ytd,{format:x=>trillions(x),label:'Gasto acumulado enero–septiembre 2023–2026 en pesos de hoy',highlight:'2026',narrow:narrow(),width:narrow()?340:520,height:230}),note:'Desde diciembre de 2023 gobierna Jorge Macri: 2024–2026 son años de su gestión.'})+
    placa({over:'Gasto · julio a septiembre',title:'En el tercer trimestre se gastó '+signedPct(q3v)+' real frente a 2025',unit:unitQ,chart:columns(q3s,{format:x=>trillions(x),label:'Gasto de julio–septiembre 2023–2026 en pesos de hoy',highlight:'2026',narrow:narrow(),width:narrow()?340:520,height:230})})+
    placa({over:'Saldo · acumulado en el año',title:'A septiembre, el superávit es de '+money(s26)+', menor que en 2025',unit:'Resultado acumulado a cada fin de trimestre, en pesos de julio–septiembre de 2026',chart:lineChart({years:qLabels,series:saldo,format:money,axisFormat:x=>trillions(x,1),label:'Resultado financiero acumulado por trimestre, 2023–2026',narrow:narrow(),width:narrow()?340:520,height:240}),note:'En 2025 era de '+money(s25)+'. El último trimestre suele cerrar en rojo por el aguinaldo y las obras.'})+
    placa({over:'Recursos · julio a septiembre',title:'Los recursos crecieron '+signedPct(recQ3)+' real gracias a la diferencia de cambio',unit:'Aporte de cada rubro al cambio real frente a julio–septiembre de 2025',chart:diverging(parts,{format:x=>(x>0?'+':'')+compactMoney(x),label:'Aporte de cada rubro al cambio real de los recursos'}),note:'De enero a septiembre los recursos cayeron '+formatShare(Math.abs(recYtd))+' real.'})+
    placa({id:'composicion',over:'Gasto · en qué se usó',title:compTitle,unit:'Gasto de julio–septiembre de 2026 por '+compOptions[compKey].toLowerCase(),chart:treemap(incisos,{total:q3Total,format:money,label:'Composición del gasto de julio–septiembre 2026',height:300})+controls(toggles('comp',compOptions,compKey,'Composición'))})+
    placa({over:'Ejecución · corriente y capital',title:'Las obras van más lentas que el funcionamiento',unit:'Gastado a septiembre sobre presupuesto vigente',chart:progressList([{label:'Gasto corriente',pct:cur,note:money(sum('21','sep'))+' de '+money(sum('21','cur'))},{label:'Gasto de capital',pct:cap,note:money(sum('22','sep'))+' de '+money(sum('22','cur'))},{label:'Total',pct:execTotal,note:money(total.sep['2026'])+' de '+money(total.current2026)}],{label:'Ejecución corriente y de capital'}),note:'La marca indica el 75% del año transcurrido.'})+
    placa({over:'Deuda · stock',title:'La deuda bajó '+formatShare(Math.abs(debtReal))+' real en 2026',unit:'Billones de pesos de julio–septiembre de 2026',chart:columns(debt,{format:x=>trillions(x),label:'Stock de deuda en pesos de hoy',highlight:debt.at(-1).label,narrow:narrow(),width:narrow()?340:520,height:220}),note:'En dólares pasó de US$ '+formatNumber(usd[0].directUSD/1e6)+' millones a US$ '+formatNumber(usd.at(-1).directUSD/1e6)+' millones (dato provisorio).'})+
    '</div>'+
    howto('Las comparaciones entre años llevan cada período a precios promedio de julio–septiembre de 2026 con el índice de precios de la Ciudad (IPCBA). El tercer trimestre se obtiene restando lo acumulado a junio de lo acumulado a septiembre. Las cifras de 2026 son provisorias.',source('contaduria','Contaduría · ejecución trimestral')+' · '+source('ipcba'),'Cómo se calcula y fuentes')+
    '<section class="section panel" id="caif"><p class="eyebrow">Ahorro e inversión · '+esc(cp.label)+'</p><h2 class="h3">'+caifTitle(cp)+': de cada $100 que ingresaron '+(cp.result>=0?'quedaron':'faltaron')+' $'+formatNumber(Math.abs(100*cp.result/(cp.currentIncome+cp.capitalIncome)),1)+'</h2><p class="small unit">Pesos de cada período</p>'+
    caifChart(cp,'Cuenta ahorro–inversión: '+cp.label)+
    controls(toggles('caif',caifOptions,caifKey,'Período de la cuenta'))+
    howto(caifHow,source('contaduria','Contaduría · ejecución trimestral'))+'</section>'+
    '<section class="section" id="ejecucion-areas">'+head('Ejecución · '+(ejKey==='area'?'por área':'por función'),'¿Cuánto de lo presupuestado ya se gastó?')+
    '<div class="panel">'+progressList(all?jur:jur.slice(0,12),{label:'Ejecución 2026 por '+(ejKey==='area'?'jurisdicción':'función')})+
    controls(toggles('ejec',ejecOptions,ejKey,'Ver ejecución'),(jur.length>12?'<a class="button" href="'+esc(route('cuentas',{...(ejKey==='area'?{}:{ejec:ejKey}),...(all?{}:{todas:'1'})}))+'">'+(all?'Ver sólo las 12 primeras':'Ver las '+jur.length)+'</a>':''))+
    howto('Gastado a septiembre sobre el presupuesto vigente; la marca indica el 75% del año. Servicio de la deuda y Obligaciones del Tesoro se ejecutan según vencimientos: su ritmo no sigue el calendario.',source('contaduria','Contaduría · Expediente 3561/2026'))+'</div></section>';
}
const compOptions={tipo:'Tipo de gasto',area:'Área',funcion:'Función'}, ejecOptions={area:'Por área',funcion:'Por función'};
// ---------- Cuentas 2026 · por programa (anexo de ejecución desagregada) ----------
const bn=x=>x*1e9, signedBn=x=>(x>0?'+':'')+compactMoney(bn(x));
const pctNote=r=>[Number.isFinite(r.ytd)?signedPct(r.ytd)+' real':'',Number.isFinite(r.exec)?'ejecutado '+formatShare(r.exec):''].filter(Boolean).join(' · ');
const deltaRows=(rows,note=pctNote)=>rows.map((r,i)=>({id:String(i),label:r.label,value:bn(r.delta),note:note(r)}));
async function accountsPrograms(q){
  const a=await load('anexo');
  const areaOpts=Object.fromEntries(a.areas.map(x=>[x.id,x.name])), key=pick(q,'ambito',areaOpts,a.areas[0].id), ar=a.areas.find(x=>x.id===key);
  const topicOpts={personal:'Personal',ayudas:'Ayudas y subsidios',contratos:'Contratos y servicios',trimestre:'Julio–septiembre'}, topic=pick(q,'tema',topicOpts,'personal');
  const t={personal:a.personnel,ayudas:a.transfers,contratos:a.contracts,trimestre:a.q3Items}[topic];
  const c=a.construction, fmtD=x=>(x>0?'+':'')+compactMoney(x);
  const topicExtra=topic==='personal'?'<h4 class="sub">Mayores subas de la planta, por área</h4>'+diverging(a.personnel.byArea.map((r,i)=>({id:String(i),label:r.label,value:bn(r.permanent+r.transitory),note:'Permanente '+signedBn(r.permanent)+' ('+signedPct(r.permanentPct)+') · transitoria '+signedBn(r.transitory)+' ('+signedPct(r.transitoryPct)+')'})),{format:fmtD,label:'Suba de la planta por área'})+'<ul class="highlights">'+a.personnel.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>'
    :topic==='ayudas'?'<h4 class="sub">'+esc(t.operators.title)+'</h4><p class="small">$ '+formatNumber(t.operators.total)+' millones para '+t.operators.lines+' líneas. '+esc(t.operators.note)+'</p>'+bars(t.operators.rows.map(r=>[r.label,r.value*1e6,t.operators.rows[0].value*1e6,'',formatShare(r.share)+' de lo aprobado']))
    :topic==='contratos'?'<p class="small">'+esc(t.total.label)+': '+signedBn(t.total.delta)+' ('+signedPct(t.total.ytd)+' real).</p>':'';
  return '<section class="section panel minute"><p class="eyebrow">Lo principal · enero a septiembre de 2026</p><ul>'+a.summary.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></section>'+
    '<div class="placas">'+
    placa({over:'Gasto · enero a septiembre',title:'La suba de '+compactMoney(bn(a.bridge.total))+' se explica por anticipos y ayudas a privados',unit:'Cambio real frente a 2025, en pesos de julio–septiembre de 2026',chart:diverging(deltaRows(a.bridge.rows,()=>''),{format:fmtD,label:a.bridge.title}),note:a.bridge.note})+
    placa({over:'Programas · enero a septiembre',title:'Los programas que más cambiaron',unit:'Cambio real frente a 2025, en pesos de julio–septiembre de 2026',chart:diverging(deltaRows(a.programChanges.rows),{format:fmtD,label:a.programChanges.title}),note:a.programChanges.note})+
    placa({over:'Obras · partida Construcciones',title:'Construcciones: '+signedPct(100*(c.ytd[3]/c.ytd[2]-1))+' real frente a 2025',unit:'Enero–septiembre de cada año, billones de pesos de julio–septiembre de 2026',chart:columns(c.years.map((y,i)=>({label:y,value:bn(c.ytd[i])})),{format:x=>trillions(x),label:'Construcciones enero–septiembre 2023–2026',highlight:'2026',narrow:narrow(),width:narrow()?340:520,height:220}),note:c.lead})+
    placa({over:'Obras · por función',title:'Bajaron las obras de seguridad y vivienda; subieron las de educación y salud',unit:'Cambio real de la partida Construcciones, enero–septiembre',chart:diverging(deltaRows(c.byFunction),{format:fmtD,label:'Construcciones por función'})})+
    placa({over:'Obras y equipamiento',title:'Gasto registrado en las principales obras',unit:'Ejecutado a septiembre sobre el vigente 2026',chart:progressList(a.works.rows.map(r=>({label:r.label,pct:r.exec,note:'$ '+formatNumber(r.executed)+'.000 millones'+(r.budget?' de $ '+formatNumber(r.budget)+'.000 millones':'')})),{label:a.works.title}),note:a.works.note})+
    placa({over:'Ejecución',title:a.lagging.title,unit:'Ejecutado a septiembre sobre el vigente 2026',chart:progressList(a.lagging.rows.map(r=>({label:r.label,pct:r.exec})),{label:a.lagging.title}),note:'La marca indica el 75% del año transcurrido.'})+
    '</div>'+
    '<section class="section panel" id="por-area"><p class="eyebrow">'+esc(ar.name)+' · enero a septiembre</p><h2 class="h3">'+esc(ar.lead)+'</h2>'+
    '<div class="metrics">'+card('Gastado a septiembre',compactMoney(bn(ar.total)),'Pesos de julio–septiembre de 2026')+card('Frente a 2025',signedPct(ar.real)+' real','Mismo período',ar.real<0?'red':'')+card('Ejecutado',formatShare(ar.exec),'Del vigente 2026')+'</div>'+
    '<p class="small unit">Programas seleccionados: cambio real frente a 2025</p>'+diverging(deltaRows(ar.rows),{format:fmtD,label:'Programas de '+ar.name})+
    (ar.extra?'<h4 class="sub">'+esc(ar.extraTitle)+'</h4><p class="small">'+esc(ar.extraNote)+'</p>'+diverging(deltaRows(ar.extra),{format:fmtD,label:ar.extraTitle}):'')+
    (ar.note?'<p class="small">'+esc(ar.note)+'</p>':'')+
    controls(toggles('ambito',areaOpts,key,'Área'))+'</section>'+
    '<section class="section panel" id="por-tema"><p class="eyebrow">'+esc(t.title)+'</p><h2 class="h3">'+esc(t.lead)+'</h2><p class="small unit">Cambio real frente a 2025, en pesos de julio–septiembre de 2026</p>'+
    diverging(deltaRows(t.rows),{format:fmtD,label:t.title})+(t.note?'<p class="small">'+esc(t.note)+'</p>':'')+topicExtra+
    controls(toggles('tema',topicOpts,topic,'Tema'))+'</section>'+
    howto('Gasto devengado de enero a septiembre, llevado a pesos de julio–septiembre de 2026 con el IPCBA y comparado con el mismo período de 2025. «Ejecutado» es lo registrado al 30/09 sobre el presupuesto vigente: no mide avance de obra. Las cifras de 2026 son provisorias.',source('contaduria','Contaduría · bases de ejecución')+' · '+source('ipcba','IPCBA'),'Cómo se calcula y fuentes');
}
const accGroups={'Finalidad':'Finalidad','Función':'Función','Jurisdicción':'Área','Inciso':'Qué se paga','Partida principal':'Detalle'}, accPeriods={ytd:'Enero–septiembre',q3:'Julio–septiembre'};
function accountsSpending(ex,q){
  const P=prices(ex), group=pick(q,'agrupar',accGroups,'Función'), period=pick(q,'periodo',accPeriods,'ytd');
  const val=(r,y)=>period==='ytd'?r.sep[y]*P.ytd(+y):(r.sep[y]-r.jun[y])*P.q3(+y);
  let base=accRows(ex,group).filter(r=>r.sep['2025']>0&&r.sep['2026']>0);
  // Detalle: las 14 partidas más grandes de 2026; el resto queda fuera del gráfico.
  if(group==='Partida principal')base=base.sort((a,b)=>val(b,'2026')-val(a,'2026')).slice(0,14);
  const rows=base.map(r=>({id:r.code,label:sentence(r.name),value:100*(val(r,'2026')/val(r,'2025')-1),note:money(val(r,'2026'))+' en 2026'})).sort((a,b)=>b.value-a.value);
  const total=ex.rows.find(r=>r.group==='Total');
  // Jefatura de Gabinete y Espacio Público se reparten la higiene urbana de forma distinta en 2026: se lee mejor el conjunto.
  const pairJ=['21','35'].map(c=>accRows(ex,'Jurisdicción').find(r=>r.code===c)), joint=y=>pairJ.reduce((s,r)=>s+val(r,y),0);
  const jointNote=group==='Jurisdicción'?'<p class="callout compact">Jefatura de Gabinete y Espacio Público e Higiene se repartieron de otra manera los programas de higiene urbana en 2026. Juntas cambiaron '+signedPct(100*(joint('2026')/joint('2025')-1))+' real.</p>':'';
  const series=accRows(ex,'Finalidad').map((r,i)=>({name:pretty(r.name),values:Object.fromEntries(years.map(y=>[y,val(r,y)])),color:chartPalette(i)}));
  return '<section class="section">'+head('Gastos 2026','¿Qué gastos subieron y cuáles bajaron?')+
    '<div class="metrics">'+card('Gasto '+accPeriods[period].toLowerCase(),money(val(total,'2026')),signedPct(100*(val(total,'2026')/val(total,'2025')-1))+' real frente a 2025')+card('Frente a 2024',signedPct(100*(val(total,'2026')/val(total,'2024')-1))+' real','Mismo período')+card('Frente a 2023',signedPct(100*(val(total,'2026')/val(total,'2023')-1))+' real','Mismo período')+'</div>'+
    '<div class="panel section-tight"><p class="small unit">Variación real frente al mismo período de 2025</p>'+
    diverging(rows,{format:signedPct,label:'Variación real del gasto 2026 frente a 2025 por '+accGroups[group].toLowerCase(),max:group==='Finalidad'||group==='Función'?undefined:Math.max(...rows.map(r=>Math.abs(r.value)).filter(x=>x<150),30)})+jointNote+
    controls(toggles('acc-group',accGroups,group,'Agrupar por'),toggles('acc-period',accPeriods,period,'Período'))+
    howto('Cada período se lleva a pesos de julio–septiembre de 2026 con el IPCBA antes de comparar. «Detalle» muestra las 14 partidas más grandes de 2026. Las barras de las subas muy grandes (por ejemplo, activos financieros o reasignaciones entre áreas) se recortan para que el resto se lea.',source('contaduria','Contaduría · ejecución por finalidad, función e inciso')+' · '+source('ipcba','IPCBA'))+'</div>'+
    '<div class="panel section"><h3>Gasto por finalidad, 2023–2026</h3><p class="small unit">'+accPeriods[period]+' de cada año, en pesos de julio–septiembre de 2026</p>'+lineChart({years,series,format:money,axisFormat:x=>trillions(x,1),label:'Gasto por finalidad 2023–2026',narrow:narrow()})+'</div></section>';
}
function accountsRevenue(ex,q){
  const P=prices(ex), period=pick(q,'periodo',accPeriods,'ytd');
  const val=(r,y)=>period==='ytd'?r.sep[y]*P.ytd(+y):(r.sep[y]-r.jun[y])*P.q3(+y);
  const rec=ex.rows.filter(r=>r.group==='Recurso'&&r.code!=='total'&&r.sep['2025']>0);
  const total=ex.rows.find(r=>r.group==='Recurso'&&r.code==='total');
  const inside={'1.11.3.6':' · dentro de los tributarios','1.12.9.1.11':' · dentro de los no tributarios'};
  const rows=rec.map(r=>({id:r.code,label:r.name,value:100*(val(r,'2026')/val(r,'2025')-1),note:money(val(r,'2026'))+' en 2026'+(inside[r.code]||'')})).sort((a,b)=>b.value-a.value);
  // La diferencia de cambio multiplica su valor: se recorta su barra para que el resto se lea.
  const scale=Math.max(...rows.filter(r=>r.id!=='1.12.9.1.11').map(r=>Math.abs(r.value)));
  const iibb=rec.find(r=>r.code==='1.11.3.6');
  // De dónde vino cada peso de julio–septiembre.
  const q3v=code=>{const r=ex.rows.find(x=>x.group==='Recurso'&&x.code===code);return r.sep['2026']-r.jun['2026'];};
  const q3Tot=q3v('total'), mixParts=[['iibb','Ingresos Brutos',q3v('1.11.3.6')],['trib','Otros impuestos y coparticipación',q3v('1.11')-q3v('1.11.3.6')],['notrib','Ingresos no tributarios',q3v('1.12')],['transf','Transferencias corrientes',q3v('1.17')]];
  mixParts.push(['otros','Otros recursos',q3Tot-mixParts.reduce((s,p)=>s+p[2],0)]);
  const mix=mixParts.map(([id,label,value])=>({id,label,value}));
  const ytdSeries=[{name:'Recursos realizados',values:Object.fromEntries(['2024','2025','2026'].map(y=>[y,total.sep[y]*P.ytd(+y)])),color:chartPalette(1)},{name:'Ingresos Brutos',values:Object.fromEntries(['2024','2025','2026'].map(y=>[y,iibb.sep[y]*P.ytd(+y)])),color:chartPalette(0)}];
  return '<section class="section">'+head('Recursos 2026','¿Cómo vino la recaudación?')+
    '<div class="metrics">'+card('Recursos '+accPeriods[period].toLowerCase(),money(val(total,'2026')),signedPct(100*(val(total,'2026')/val(total,'2025')-1))+' real frente a 2025')+card('Ingresos Brutos',money(val(iibb,'2026')),signedPct(100*(val(iibb,'2026')/val(iibb,'2025')-1))+' real',val(iibb,'2026')<val(iibb,'2025')?'red':'')+card('Recaudado sobre lo previsto',formatShare(100*total.sep['2026']/total.current2026),'De '+money(total.current2026)+' estimados para 2026')+'</div>'+
    '<div class="panel section-tight"><p class="small unit">Variación real frente al mismo período de 2025</p>'+
    diverging(rows,{format:signedPct,label:'Variación real de los recursos 2026 frente a 2025',max:scale})+
    controls(toggles('acc-period',accPeriods,period,'Período'))+
    howto('La diferencia de cambio es la ganancia contable por la suba del dólar sobre activos en moneda extranjera: no es recaudación. Su barra se recorta para que el resto se lea. Pesos de julio–septiembre de 2026.',source('contaduria','Contaduría · recursos por rubro'))+'</div>'+
    '<div class="panel section"><p class="eyebrow">Julio a septiembre de 2026</p><h3>Ingresos Brutos aportó '+share(mix[0].value,q3Tot)+' de los recursos</h3><p class="small unit">Recursos realizados de julio–septiembre de 2026: '+money(q3Tot)+'</p>'+
    treemap(mix,{total:q3Tot,format:money,label:'Composición de los recursos de julio–septiembre 2026',height:300})+
    howto('Otros impuestos incluye ABL, Sellos, Patentes y la coparticipación federal. Los ingresos no tributarios incluyen la diferencia de cambio.',source('contaduria','Contaduría · recursos por rubro'))+'</div>'+
    '<div class="panel section"><h3>Enero a septiembre, 2024–2026</h3><p class="small unit">Pesos de julio–septiembre de 2026</p>'+lineChart({years:['2024','2025','2026'],series:ytdSeries,format:money,axisFormat:x=>trillions(x,0),label:'Recursos e Ingresos Brutos enero–septiembre 2024–2026',narrow:narrow()})+'</div></section>';
}

// ---------- Historia y comparación ----------
async function historyPage(q){
  const view=pick(q,'vista',historyViews,'evolucion');
  const body=await (view==='evolucion'?evolution(q):provincesView(q));
  return intro('Historia y comparación',view==='evolucion'?'Treinta años de gasto':'La Ciudad frente a las provincias',view==='evolucion'?'El gasto de la Ciudad desde 1997, llevado a pesos y dólares de hoy para poder comparar.':'Indicadores fiscales de las 24 jurisdicciones con la misma fuente nacional.')+
    subnav('historia',historyViews,view,'Secciones de historia y comparación')+body;
}
async function evolution(q){
  const [e,ex,project]=await Promise.all([load('history'),load('execution'),load('project')]);
  const options={total:'Gasto total'};
  for(const [k,s] of Object.entries(e.series||{}))if(k!=='total'&&s.rows)options[k]=sentence(s.label);
  options.pbg='Sobre el PBG'; options.usd='En dólares';
  const key=pick(q,'serie',options,'total');
  const sanctioned27=Math.abs(e.rows.at(-1).nominal-summaryValues(project).fiscalExpense)<1, stage27=sanctioned27?'2027 sancionado':'proyecto 2027';
  if(key==='pbg')return historyPbg(e,options,stage27);
  if(key==='usd')return historyUsd(options);
  // La serie viene en pesos de abril–junio de 2026; se pasa a julio–septiembre como el resto del sitio.
  const rebase=prices(ex).base/e.priceAdjustment.baseIndex;
  const rows=(key==='total'?e.rows:e.series[key].rows).map(r=>({...r,real:r.real*rebase}));
  const yrs=rows.map(r=>String(r.year)), values=Object.fromEntries(rows.map(r=>[String(r.year),r.real]));
  const observed=rows.filter(r=>r.kind==='executed'||r.kind==='legacy'), peak=observed.reduce((a,b)=>b.real>a.real?b:a);
  const first=rows[0], last=rows.at(-1);
  // Etapa de cada dato: 1997 con otro criterio, ejecución 1998–2025 (2025 provisorio) y autorizaciones 2026–2027.
  const kindOf=new Map(e.rows.map(r=>[String(r.year),r]));
  const stage=yr=>{const r=kindOf.get(yr);if(!r)return '';if(r.kind==='legacy')return 'registro histórico con criterio distinto';if(r.kind==='executed')return /provisorio/i.test(r.status)?'gasto ejecutado (provisorio)':'gasto ejecutado';if(r.kind==='budget')return 'autorización: vigente al 30/09/2026';if(r.kind==='project')return sanctioned27?'autorización: 2027 sancionado':'autorización: proyecto 2027';return '';};
  const legacyYears=e.rows.filter(r=>r.kind==='legacy').map(r=>r.year), executed=e.rows.filter(r=>r.kind==='executed'), provisional=executed.filter(r=>/provisorio/i.test(r.status)).map(r=>r.year);
  const stageKey='<ul class="stage-key small">'+(legacyYears.length?'<li><strong>'+legacyYears.join(', ')+'</strong> Registro histórico con criterio distinto (punto hueco): no es estrictamente comparable con los años siguientes.</li>':'')+
    '<li><strong>'+executed[0].year+'–'+executed.at(-1).year+'</strong> Gasto ejecutado'+(provisional.length?'; '+provisional.join(', ')+' provisorio':'')+'.</li>'+
    '<li><strong>2026 y 2027</strong> Autorizaciones, no ejecución: ○ 2026 vigente al 30/09/2026 (tramo discontinuo) y ◆ '+stage27+' (tramo punteado). Pasá el cursor o tocá el gráfico para ver cada año.</li></ul>';
  return historyPanel(options,key,
    esc(options[key])+': '+formatNumber(last.real/first.real,1).replace(',0','')+' veces el nivel de '+first.year,
    'Billones de pesos de julio–septiembre de 2026 · '+executed[0].year+'–'+executed.at(-1).year+' ejecutado; 2026 y 2027, autorizaciones',
    lineChart({years:yrs,series:[{name:options[key],values,dashedFrom:'2026',legacyTo:legacyYears.length?String(Math.max(...legacyYears)):'',stage,marks:{'2026':{label:'2026 vigente',tone:'current',key:'2026 vigente al 30/09 (autorización)'},'2027':{label:stage27.replace(/^p/,'P'),tone:'law',key:stage27.replace(/^p/,'P')+(sanctioned27?' (ley)':' (autorización)')}}}],format:money,axisFormat:x=>trillions(x,0),label:options[key]+' 1997–2027 en pesos de hoy',active:String(peak.year),narrow:narrow()})+stageKey,
    'El máximo ejecutado fue en '+peak.year+' ('+money(peak.real)+'). '+(sanctioned27?'El 2027 sancionado':'El proyecto 2027')+' autoriza '+money(last.real)+'.',
    howto('1997 conserva la etapa definitiva de la convención anterior; desde 1998 la serie es gasto devengado (corriente y de capital, con intereses) y 2025 es provisorio en el cuadro oficial. Se lleva a pesos de hoy con el IPCBA desde 2013 y con índices provinciales empalmados antes. 2026 (vigente al 30/09) y 2027 ('+(sanctioned27?'sancionado, igual al proyecto':'proyecto')+') son autorizaciones de gasto; 2027 se ajusta con la inflación promedio anual de '+formatNumber(e.priceAdjustment.assumptions['2027']*100,1)+'% proyectada en el Presupuesto Nacional 2027.',source('idecba')+' · '+source('ipcba'))+
    ((e.events||[]).length?'<details class="howto"><summary>Qué pasó en esos años</summary><div class="grid-two section-tight">'+e.events.map(ev=>'<article class="mini event"><span>'+esc(ev.label||ev.year)+'</span><strong>'+esc(ev.name)+'</strong><small>'+esc(ev.description)+'</small></article>').join('')+'</div></details>':''));
}
function historyPanel(options,key,title,unit,chart,note,extra){
  return '<section class="section panel"><h2 class="h3">'+title+'</h2><p class="small unit">'+unit+'</p>'+chart+
    (note?'<p class="callout compact">'+note+'</p>':'')+controls(toggles('hist-series',options,key,'Serie'))+(extra||'')+'</section>';
}
async function historyPbg(e,options,stage27){
  const pbg=await load('pbg');
  const byYear=new Map(pbg.rows.map(r=>[r.year,r]));
  const rows=e.series.currentPrimary.rows.filter(r=>byYear.get(r.year)?.pbgNominal>0).map(r=>({year:r.year,pct:100*r.nominal/byYear.get(r.year).pbgNominal,estimated:byYear.get(r.year).status==='estimado'}));
  const values=Object.fromEntries(rows.map(r=>[String(r.year),r.pct])), last=rows.filter(r=>!r.estimated).at(-1), peak=rows.filter(r=>!r.estimated).reduce((a,b)=>b.pct>a.pct?b:a);
  const firstEst=rows.find(r=>r.estimated);
  return historyPanel(options,'pbg',
    'El gasto corriente equivale al '+formatShare(last.pct)+' de la economía porteña ('+last.year+')',
    'Gasto corriente sin intereses sobre el Producto Bruto Geográfico, en %'+(firstEst?' · PBG estimado desde '+firstEst.year:'')+' · 2026 y 2027: gasto autorizado',
    lineChart({years:rows.map(r=>String(r.year)),series:[{name:'Gasto corriente / PBG',values,dashedFrom:firstEst?String(firstEst.year):undefined,legendNote:firstEst?'punteado: '+firstEst.year+' en adelante, PBG estimado':'',stage:yr=>(yr==='2026'?'gasto vigente al 30/09/2026 · ':yr==='2027'?'gasto '+stage27+' · ':'')+(firstEst&&+yr>=firstEst.year?'PBG estimado':''),marks:Object.fromEntries([['2026',{label:'2026 vigente',tone:'current',key:'2026: gasto vigente al 30/09'}],['2027',{label:stage27.replace(/^p/,'P'),tone:'law',key:'2027: gasto '+stage27}]].filter(([y])=>Number.isFinite(values[y])))}],format:x=>formatShare(x),axisFormat:x=>formatNumber(x,0)+'%',label:'Gasto corriente sin intereses sobre el PBG',active:String(peak.year),narrow:narrow()}),
    'El máximo fue en '+peak.year+' ('+formatShare(peak.pct)+').',
    howto('Mide el tamaño del gasto corriente (sueldos, insumos, servicios y transferencias, sin intereses) frente a todo lo que produce la economía de la Ciudad en el año. Ambos en pesos de cada año. El PBG de los últimos años es provisorio o estimado.',source('pbg')+' · '+source('idecba')));
}
async function historyUsd(options){
  const u=await load('usd');
  const rows=u.rows, values=Object.fromEntries(rows.map(r=>[String(r.year),r.usd])), peak=rows.reduce((a,b)=>b.usd>a.usd?b:a), low=rows.reduce((a,b)=>b.usd<a.usd?b:a), last=rows.at(-1);
  return historyPanel(options,'usd',
    'En dólares, el presupuesto 2026 es de '+usdMoney(last.usd),
    'Millones de dólares de julio–septiembre de 2026 · presupuesto de cada año',
    lineChart({years:rows.map(r=>String(r.year)),series:[{name:'Presupuesto en dólares',values,color:chartPalette(1),dashedFrom:String(last.year),stage:yr=>+yr===last.year?'presupuesto vigente al 30/09/2026':'',marks:{[String(last.year)]:{label:last.year+' vigente',tone:'current',key:last.year+' vigente al 30/09 (autorización)'}}}],format:usdMoney,axisFormat:x=>formatNumber(x/1e9,0)+' mil M',label:'Presupuesto de la Ciudad en dólares 2005–2026',active:String(peak.year),narrow:narrow()}),
    'El máximo fue en '+peak.year+' ('+usdMoney(peak.usd)+') y el mínimo en '+low.year+' ('+usdMoney(low.usd)+').',
    howto('Cada presupuesto se convierte al dólar oficial promedio de su año (BCRA, Comunicación A3500) y se ajusta por la inflación de Estados Unidos hasta julio–septiembre de 2026. 2026 usa el presupuesto vigente y el dólar del 30/09/2026. Depende del tipo de cambio de cada momento: no mide cantidad de servicios.',source('bcra')+' · '+source('bls')));
}
const cmpIndicators=['expensePc','revenuePc','ownTaxPc','localTax','nationalTax','personnel','capital','balance','healthPc','educationPc','securityPc','employeesRate'];
const pairIndicators=['expensePc','revenuePc','ownTaxPc','personnel','capital','balance','healthPc','educationPc','securityPc'];
function cmpValue(ind,row){
  const den=ind.denominator==='population'?row.population:ind.denominator==='areaKm2'?row.areaKm2:row.values?.[ind.denominator], num=row.values?.[ind.numerator];
  return Number.isFinite(num)&&Number.isFinite(den)&&den!==0?num/den*ind.multiplier:NaN;
}
function cmpFormat(ind){
  if(/Pesos/.test(ind.unit))return x=>formatMoney(x);
  if(ind.unit==='%')return x=>formatPercent(x);
  return x=>formatNumber(x,1);
}
async function provincesView(q){
  const [c,paths]=await Promise.all([load('provinces'),load('paths')]);
  const list=c.indicators.filter(i=>cmpIndicators.includes(i.id));
  const ind=list.find(i=>i.id===q.get('indicador'))||list[0];
  // Un solo corte por año: el acumulado más reciente reemplaza a los anteriores (enero–junio deja atrás a enero–marzo).
  const latest=id=>{const [y,qq]=id.split('-');return !ind.availablePeriods.some(o=>{const [y2,q2]=o.split('-');return y2===y&&+q2>+qq&&c.periods.find(p=>p.id===o)?.kind!=='budget';});};
  const periods=ind.availablePeriods.filter(id=>c.periods.find(p=>p.id===id)?.kind!=='budget'&&latest(id)), period=periods.includes(q.get('periodo'))?q.get('periodo'):periods[0];
  const per=c.periods.find(p=>p.id===period), fmt=cmpFormat(ind);
  const rows=per.rows.map(r=>({id:r.id,name:r.name,value:cmpValue(ind,r)})).filter(r=>Number.isFinite(r.value)).sort((a,b)=>b.value-a.value);
  const pos=rows.findIndex(r=>r.id==='02')+1, caba=rows.find(r=>r.id==='02');
  const max=Math.max(...rows.map(r=>Math.abs(r.value)));
  const sorted=rows.map(r=>r.value).sort((a,b)=>a-b), cls=v=>Math.min(4,Math.floor(5*sorted.indexOf(v)/sorted.length));
  const byId=new Map(rows.map(r=>[r.id,r]));
  const map='<svg class="map" viewBox="'+paths.viewBox+'" role="img" aria-label="Mapa de las provincias según '+esc(ind.name)+'">'+paths.features.map(f=>{const r=byId.get(f.id);return '<path d="'+f.path+'" class="'+(r?'m'+cls(r.value):'m0')+(f.id==='02'?' selected':'')+'"><title>'+esc(f.name+(r?' · '+fmt(r.value):' · sin dato'))+'</title></path>';}).join('')+
    // Lupa: la Ciudad es demasiado chica para verse en el mapa; un círculo la señala con su color.
    (caba?'<path class="inset-line" d="M256 222L298 222L298 210"/><g class="caba-inset"><title>'+esc('CABA · '+fmt(caba.value))+'</title><circle cx="298" cy="190" r="19" class="m'+cls(caba.value)+'"/><text x="298" y="164" text-anchor="middle">CABA</text></g>':'')+'</svg>';
  // CABA frente a otra provincia, mismo período.
  const pairPeriod=per;
  const others=pairPeriod.rows.filter(r=>r.id!=='02'&&Number.isFinite(r.values?.totalExpense)).sort((a,b)=>a.name.localeCompare(b.name,'es'));
  const vs=others.find(r=>r.id===q.get('vs'))||others.find(r=>r.id==='06')||others[0], cabaRow=pairPeriod.rows.find(r=>r.id==='02');
  const pairRows=pairIndicators.map(id=>c.indicators.find(i=>i.id===id)).filter(i=>i&&i.availablePeriods.includes(pairPeriod.id)).map(i=>({label:i.name,a:cmpValue(i,cabaRow),b:cmpValue(i,vs),format:cmpFormat(i)}));
  return '<section class="section">'+head(per.label,caba?'CABA ocupa el puesto '+pos+' de '+rows.length+' en '+esc(ind.name.charAt(0).toLocaleLowerCase('es-AR')+ind.name.slice(1)):'CABA entre las provincias')+
    '<div class="map-grid"><article class="panel map-panel">'+map+'<div class="map-legend"><small>Menor</small><span></span><span></span><span></span><span></span><span></span><small>Mayor</small></div></article>'+
    '<article class="panel"><p class="small unit">'+esc(ind.unit)+'</p><ol class="ranking compact-rank">'+rows.map((r,i)=>'<li class="'+(r.id==='02'?'selected':'')+'"><span>'+(i+1)+'. '+esc(r.name)+'</span><span class="rk-track" aria-hidden="true"><span class="rk-bar'+(r.value<0?' neg':'')+'" style="width:'+(100*Math.abs(r.value)/max).toFixed(2)+'%"></span></span><strong>'+fmt(r.value)+'</strong></li>').join('')+'</ol></article></div>'+
    '<div class="panel section-tight">'+controls('<label class="field grow">Indicador<select id="cmp-indicator">'+list.map(i=>'<option value="'+i.id+'"'+(i.id===ind.id?' selected':'')+'>'+esc(i.name)+'</option>').join('')+'</select></label>','<label class="field">Período<select id="cmp-period">'+periods.map(p=>'<option value="'+p+'"'+(p===period?' selected':'')+'>'+esc(c.periods.find(x=>x.id===p)?.label||p)+'</option>').join('')+'</select></label>')+
    howto(esc(ind.definition||'')+' Los importes son pesos de cada período, sin ajustar. Las cifras del último período son provisorias y no incluyen a La Pampa cuando la provincia no informó su ejecución.',source('provinces')+' · '+source('ign','Mapa: IGN'))+'</div></section>'+
    '<section class="section" id="frente-a">'+head(pairPeriod.label,'CABA frente a '+esc(vs.name))+
    '<div class="panel">'+pairs(pairRows,{a:'CABA',b:vs.name,label:'CABA frente a '+vs.name})+
    controls('<label class="field grow">Comparar con<select id="pair-province">'+others.map(r=>'<option value="'+r.id+'"'+(r.id===vs.id?' selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select></label>')+
    howto('Cada fila tiene su propia escala: la barra más larga es la mayor de las dos jurisdicciones. Mismo período y misma fuente para ambas.',source('provinces'))+'</div></section>';
}

// ---------- Gobierno ----------
async function government(q){
  const [counts,dir]=await Promise.all([load('counts'),load('directory')]);
  const id=Number(q.get('nodo')||0), node=dir.nodes[id]||dir.nodes[0];
  const kids=node.children.map(i=>dir.nodes[i]).filter(n=>n.count>0);
  const trail=[];for(let n=node;n;n=n.parent===null?null:dir.nodes[n.parent])trail.unshift(n);
  const nodeName=node.id===0?'Autoridades y funcionarios':node.name;
  return intro('Estructura del Gobierno','Autoridades y funcionarios','Cuántos cargos jerárquicos tiene el Gobierno de la Ciudad y en qué áreas están. No incluye al resto de los trabajadores.')+
    '<div class="conduction">'+counts.levels.map(l=>'<article class="panel metric-card"><strong>'+esc(l.name)+'</strong><span class="metric">'+formatNumber(l.count)+'</span></article>').join('')+'</div>'+
    '<section class="section panel" id="dependencias"><p class="eyebrow">Padrón de autoridades y funcionarios · '+formatNumber(dir.count)+' cargos</p><h2 class="h3">'+esc(nodeName)+': '+formatNumber(node.count)+' cargos jerárquicos</h2>'+
    '<nav class="crumbs" aria-label="Ubicación">'+trail.map((n,i)=>{const name=n.id===0?'Autoridades y funcionarios':n.name;return i<trail.length-1?'<a href="'+route('gobierno',n.id?{nodo:n.id}:{})+'#dependencias">'+esc(name)+'</a> › ':'<span>'+esc(name)+'</span>';}).join('')+'</nav>'+
    (kids.length?treemap(kids.map(n=>({id:String(n.id),label:n.name,value:n.count})),{format:x=>formatNumber(x)+(x===1?' cargo':' cargos'),label:'Cargos jerárquicos por dependencia',height:narrow()?420:440,kind:'gov'}):'<p class="muted">Esta dependencia no tiene otras por debajo en el padrón.</p>')+
    howto('Cada rectángulo es una dependencia, proporcional a su cantidad de autoridades y funcionarios (desde ministros hasta subgerentes y cargos equivalentes); tocá una para abrirla. El padrón no incluye al personal de planta ni a los contratados. Los cargos de conducción corresponden al padrón del '+dateText(counts.cut)+'. '+esc(counts.note),source('officials')+' · '+source('organigram'))+'</section>';
}

// ---------- Fuentes ----------
async function methodology(){
  const [config,comparison,ex]=await Promise.all([load('config'),load('comparison'),load('execution')]);
  const P=prices(ex);
  const list=[
    ['Presupuesto 2027','law','Ley aprobada por la Legislatura el 03/12/2026. Gasto, recursos, programas, metas y plan de inversiones.'],
    ['Ejecución 2023–2026','contaduria','Informes trimestrales de la Dirección General de Contaduría. Gasto devengado y recursos realizados, sin figurativos.'],
    ['Bases de ejecución','open','Bases abiertas de presupuesto ejecutado por jurisdicción, programa e inciso.'],
    ['Precios de la Ciudad','ipcba','Índice de precios al consumidor de la Ciudad (IDECBA), nivel general.'],
    ['Serie histórica','idecba','Gasto total 1997–2025 del cuadro SP_Fi_AX01 de IDECBA.'],
    ['Producto Bruto Geográfico','pbg','PBG de la Ciudad a precios corrientes; los últimos años son provisorios o estimados.'],
    ['Dólar','bcra','Tipo de cambio de referencia del BCRA (A3500): promedio anual y 30/09/2026.'],
    ['Inflación de Estados Unidos','bls','CPI-U, promedio julio–septiembre de 2026.'],
    ['Provincias','provinces','Ejecución provincial de la Secretaría de Hacienda de la Nación, a junio de 2026 (provisoria). Mismo criterio para las 24 jurisdicciones.'],
    ['Estructura del Gobierno','officials','Padrón de autoridades superiores y funcionarios de Buenos Aires Data.']
  ];
  return intro('Transparencia','Fuentes y metodología','Cada cifra sale de un documento público y se verificó contra su fuente. Las expresiones se simplifican para que se entiendan; los cálculos no.')+
    '<div class="grid-two"><article class="panel comparison"><h2 class="h3">Datos exactos, lectura simple</h2><p>Los importes se guardan completos, al peso, tal como figuran en cada documento oficial. Sólo se redondean al mostrarlos: «$ 24,09 billones» resume $ '+formatNumber(24094340599263)+'. Los totales se concilian con su fuente antes de publicarse.</p></article>'+
    '<article class="panel comparison"><h2 class="h3">2027 frente a 2026</h2><p>El presupuesto 2027 se divide por '+formatNumber(comparison.deflator.factor,3)+' para expresarlo en pesos de 2026. El '+formatNumber(comparison.deflator.percentage,1)+'% es la inflación promedio anual proyectada por el Gobierno Nacional para 2027 en el Presupuesto Nacional 2027: una proyección, no inflación observada. Se compara con el presupuesto vigente al 30/09/2026.</p></article>'+
    '<article class="panel comparison"><h2 class="h3">Pesos de hoy</h2><p>Las comparaciones entre años llevan cada importe a precios promedio de julio–septiembre de 2026 con el IPCBA. Por ejemplo, $ 100 de enero–septiembre de 2025 equivalen a $ '+formatNumber(100*P.ytd(2025),0)+' de hoy.</p></article>'+
    '<article class="panel comparison"><h2 class="h3">Qué no muestra este sitio</h2><p>El resultado no es el saldo de caja: no incluye el pago de deuda ni otras operaciones financieras. Los universos de cada fuente son distintos y no se suman entre sí.</p></article></div>'+
    '<section class="section"><h2>Glosario</h2><dl class="glossary panel"><dt>Devengado</dt><dd>Gasto ya comprometido y reconocido, aunque todavía no se haya pagado.</dd><dt>Presupuesto vigente</dt><dd>El aprobado al inicio del año más las modificaciones posteriores.</dd><dt>Ahorro corriente</dt><dd>Ingresos corrientes menos gastos corrientes: lo que queda para obras.</dd><dt>Resultado financiero</dt><dd>Todos los recursos menos todos los gastos, incluidos los intereses.</dd><dt>Coparticipación</dt><dd>Parte de los impuestos nacionales que se distribuye a las provincias y a la Ciudad.</dd><dt>Valor real</dt><dd>Importe llevado a pesos de un mismo momento, descontando la inflación.</dd></dl></section>'+
    '<section class="section"><h2>Documentos de origen</h2><ul class="source-list panel work-list">'+list.map(([t,k,txt])=>'<li><h3>'+esc(t)+'</h3><p class="small no-bottom">'+source(k)+'<br>'+esc(txt)+'</p></li>').join('')+'</ul></section>'+
    '<p class="small">Última revisión de datos: '+dateText(config.lastReviewed)+'. El código y los datos del sitio están en <a href="https://github.com/LFalcinelli/Presupuesto-CABA" target="_blank" rel="noopener">GitHub ↗</a>.</p>';
}

// ---------- Buscador ----------
async function searchPage(q){
  return intro('Buscador','Buscá en el presupuesto','Áreas, programas, tipos de gasto y obras del Presupuesto 2027.')+
    '<form class="search-box" role="search" data-search-form><input id="site-q" name="q" type="search" value="'+esc(q.get('q')||'')+'" aria-label="Buscar en el presupuesto" placeholder="Por ejemplo: hospitales, subte, becas o publicidad" autocomplete="off"><button class="button primary" type="submit">Buscar</button></form>'+
    '<p class="results" id="search-count" aria-live="polite"></p><div id="search-results"></div>';
}
const resultKinds={area:'Áreas',topic:'Temas',program:'Programas',unit:'Unidades',principal:'Tipos de gasto',obra:'Obras'};
async function updateSearch(){
  const input=document.querySelector('#site-q'), out=document.querySelector('#search-results'), count=document.querySelector('#search-count');
  if(!input)return;
  const term=normal(input.value), terms=term.split(' ').filter(t=>t.length>1);
  if(!terms.length){count.textContent='';out.innerHTML='<p class="muted">Escribí al menos dos letras.</p>';return;}
  count.textContent='Buscando…';
  const [{areas,units,programs,principals},inv,topics]=await Promise.all([indexData(),load('investments'),load('topics')]);
  if(normal(input.value)!==term)return;
  const hit=(...texts)=>{const t=normal(texts.filter(Boolean).join(' '));return terms.every(w=>t.includes(w));};
  const score=(name,amount)=>(normal(name).startsWith(terms[0])?2e15:0)+amount;
  const found={area:[],topic:[],program:[],unit:[],principal:[],obra:[]};
  for(const a of areas)if(hit(a.name))found.area.push({id:a.areaCode,name:pretty(a.name),note:'Área de gobierno',value:a.project2027,action:'area'});
  for(const t of topics.topics){
    if(!terms.every(w=>normal(t.label+' '+t.keywords.join(' ')).includes(w)))continue;
    const re=(t.namePatterns||[]).map(p=>new RegExp(p));
    const ids=new Set(t.entryIds||[]);
    const matches=programs.filter(p=>ids.has(p.id)||re.some(r=>r.test(normal(p.name))));
    for(const p of matches)found.program.push({id:p.id,name:p.name,note:pretty(p.areaName)+' · tema: '+t.label,value:p.project2027,action:'program',boost:1});
    for(const n of t.principalNames||[]){const p=principals.find(x=>normal(x.name)===normal(n));if(p)found.principal.push({id:p.id,name:sentence(p.name),note:'Tipo de gasto · tema: '+t.label,value:p.project2027,action:'principal',boost:1});}
  }
  for(const p of programs)if(p.project2027>0&&hit(p.name,(p.aliases||[]).join(' '))&&!found.program.some(x=>x.id===p.id))found.program.push({id:p.id,name:p.name,note:pretty(p.areaName),value:p.project2027,action:'program'});
  for(const u of units)if(u.project2027>0&&hit(u.name,(u.aliases||[]).join(' ')))found.unit.push({id:u.areaCode,name:pretty(u.name),note:pretty(u.areaName),value:u.project2027,action:'explore'});
  for(const p of principals)if(p.project2027>0&&hit(p.name)&&!found.principal.some(x=>x.id===p.id))found.principal.push({id:p.id,name:sentence(p.name),note:'Tipo de gasto',value:p.project2027,action:'principal'});
  for(const o of inv.projects)if(o.amounts[0]>0&&hit(o.displayName,o.name,(o.components||[]).map(c=>c.name).join(' ')))found.obra.push({id:o.id,name:o.displayName||sentence(o.name),note:pretty(o.jurisdiction),value:o.amounts[0],action:'obra'});
  const total=Object.values(found).reduce((v,l)=>v+l.length,0);
  count.textContent=total?total+(total===1?' resultado':' resultados'):'Sin resultados';
  out.innerHTML=total?Object.entries(found).filter(([,l])=>l.length).map(([kind,l])=>{
    l.sort((a,b)=>(b.boost||0)-(a.boost||0)||score(b.name,b.value)-score(a.name,a.value));
    return '<section class="panel result-group"><h2 class="h3">'+resultKinds[kind]+' <span class="small">'+l.length+'</span></h2><ul class="work-list result-list">'+l.slice(0,10).map(r=>'<li><button type="button" class="result" data-result="'+r.action+'" data-id="'+esc(r.id)+'"><span><strong>'+esc(r.name)+'</strong><small>'+esc(r.note)+'</small></span><strong class="amt">'+money(r.value)+'</strong></button></li>').join('')+'</ul>'+(l.length>10?'<p class="small compact no-bottom">Y '+(l.length-10)+' más: agregá otra palabra para afinar.</p>':'')+'</section>';
  }).join(''):'<p class="muted">No encontramos coincidencias. Probá con otra palabra, por ejemplo «escuelas», «hospital» o «subte».</p>';
}

// ---------- Ruteo y eventos ----------
function howto(text,src,summary='Cómo se lee'){return '<details class="howto"><summary>'+summary+'</summary><p>'+text+'</p>'+(src?'<p class="small no-bottom">Fuente: '+src+'</p>':'')+'</details>';}
let renderToken=0;
async function render({keepScroll=false}={}){
  const {id,q}=readRoute(), token=++renderToken;
  if(dialog.open)dialog.close();
  document.querySelectorAll('.nav-inner a').forEach(a=>{if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.querySelector('.search-link')?.toggleAttribute('aria-current',id==='buscar');
  main.setAttribute('aria-busy','true');
  let html;
  try{html=await ({inicio:home,presupuesto:budget,cuentas:accounts,historia:historyPage,gobierno:government,fuentes:methodology,buscar:searchPage}[id])(q);}
  catch(err){console.error(err);html='<p class="callout">No pudimos cargar esta sección. Probá de nuevo en unos minutos.</p>';}
  if(token!==renderToken)return;
  main.innerHTML=html;
  main.setAttribute('aria-busy','false');
  document.title=sections[id]+' · Gasto Público CABA';
  mountFlow();
  if(id==='buscar'){await updateSearch();if(!keepScroll)document.querySelector('#site-q')?.focus();}
  if(id==='presupuesto'&&q.get('area'))openArea(q.get('area'));
  if(!keepScroll)window.scrollTo({top:0,behavior:'instant'});
  if(!keepScroll&&q.get('todas')==='1')document.querySelector(q.get('vista')==='obras'?'#obras-lista':'#ejecucion-areas')?.scrollIntoView();
  if(!keepScroll&&q.get('nodo'))document.querySelector('#dependencias,#explorador')?.scrollIntoView();
  if(!keepScroll&&q.get('jur'))document.querySelector('#obras-lista')?.scrollIntoView();
  // Regreso desde una ficha de informe: listado de informes y foco en la tarjeta de origen.
  if(!keepScroll&&id==='presupuesto'&&q.get('seccion')==='informes'){const list=document.querySelector('#informes');if(list){list.scrollIntoView();const from=q.get('desde');(from&&list.querySelector('[data-informe="'+CSS.escape(from)+'"]')||list.querySelector('#informes-titulo'))?.focus({preventScroll:true});}}
}
async function rerender(section,params,focusSelector){
  choose(section,params);await render({keepScroll:true});
  if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});
}
const currentQuery=()=>Object.fromEntries(readRoute().q);
window.addEventListener('hashchange',()=>render());
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
const themeButton=document.querySelector('button.theme');
function setTheme(theme){document.documentElement.dataset.theme=theme;themeButton.setAttribute('aria-pressed',String(theme==='dark'));}
themeButton.addEventListener('click',()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(t);try{localStorage.setItem('caba-theme',t);}catch{}});
setTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
let searchTimer;
main.addEventListener('input',e=>{
  if(e.target.id==='site-q'){clearTimeout(searchTimer);searchTimer=setTimeout(()=>{choose('buscar',e.target.value.trim()?{q:e.target.value.trim()}:{});updateSearch();},160);}
});
main.addEventListener('submit',e=>{
  const form=e.target.closest('[data-search-form]');
  if(!form)return;
  e.preventDefault();
  const value=form.querySelector('input').value.trim();
  if(readRoute().id==='buscar'){choose('buscar',value?{q:value}:{});updateSearch();}
  else location.hash=route('buscar',value?{q:value}:{});
});
main.addEventListener('change',e=>{
  const q=currentQuery(), id=e.target.id;
  if(id==='cmp-indicator'){delete q.periodo;rerender('historia',{...q,vista:'provincias',indicador:e.target.value},'#cmp-indicator');}
  if(id==='cmp-period')rerender('historia',{...q,vista:'provincias',periodo:e.target.value},'#cmp-period');
  if(id==='pair-province')rerender('historia',{...q,vista:'provincias',vs:e.target.value},'#pair-province');
});
function onResult(action,id){
  if(action==='area')openArea(id);
  if(action==='program')openProgram(id);
  if(action==='principal')openPrincipal(id);
  if(action==='obra')openWork(id);
  if(action==='explore')location.hash=route('presupuesto',{vista:'areas',nodo:id});
}
function clickHandler(e){
  if(e.currentTarget===main)flowClick(e);
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset, q=currentQuery();
  if(d.spendView)rerender('presupuesto',{...q,vista:'gasto',composicion:d.spendView},'[data-spend-view="'+d.spendView+'"]');
  if(d.changeGroup)rerender('presupuesto',{...q,vista:'cambios',agrupar:d.changeGroup},'[data-change-group="'+d.changeGroup+'"]');
  if(d.changeMetric)rerender('presupuesto',{...q,vista:'cambios',medida:d.changeMetric},'[data-change-metric="'+d.changeMetric+'"]');
  if(d.exploreMode){const {nodo,...rest}=q;rerender('presupuesto',{...rest,vista:'areas',por:d.exploreMode},'[data-explore-mode="'+d.exploreMode+'"]');}
  if(d.explore){location.hash=route('presupuesto',{vista:'areas',nodo:d.explore});}
  if(d.jur){location.hash=route('presupuesto',{vista:'obras',jur:d.jur});}
  if(d.accGroup)rerender('cuentas',{...q,agrupar:d.accGroup},'[data-acc-group="'+d.accGroup+'"]');
  if(d.accPeriod)rerender('cuentas',{...q,periodo:d.accPeriod},'[data-acc-period="'+d.accPeriod+'"]');
  if(d.caif)rerender('cuentas',{...q,caif:d.caif},'[data-caif="'+d.caif+'"]');
  if(d.ambito)rerender('cuentas',{...q,vista:'programas',ambito:d.ambito},'[data-ambito="'+d.ambito+'"]');
  if(d.tema)rerender('cuentas',{...q,vista:'programas',tema:d.tema},'[data-tema="'+d.tema+'"]');
  if(d.comp)rerender('cuentas',{...q,comp:d.comp},'[data-comp="'+d.comp+'"]');
  if(d.ejec){const {todas,...rest}=q;rerender('cuentas',{...rest,ejec:d.ejec},'[data-ejec="'+d.ejec+'"]');}
  if(d.histSeries)rerender('historia',{...q,vista:'evolucion',serie:d.histSeries},'[data-hist-series="'+d.histSeries+'"]');
  if(d.gov){location.hash=route('gobierno',{nodo:d.gov});}
  if(d.area){if(readRoute().id==='presupuesto')choose('presupuesto',{...q,area:d.area});openArea(d.area);}
  if(d.program)openProgram(d.program);
  if(d.principal)openPrincipal(d.principal);
  if(d.obra)openWork(d.obra);
  if(d.result)onResult(d.result,d.id);
}
main.addEventListener('click',clickHandler);
dialog.addEventListener('click',e=>{if(e.target===dialog){dialog.close();return;}clickHandler(e);});
dialog.addEventListener('close',()=>{const {id,q}=readRoute();if(id==='presupuesto'&&q.has('area')){q.delete('area');choose(id,Object.fromEntries(q));}});
render();
