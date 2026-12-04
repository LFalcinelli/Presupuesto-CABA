'use strict';
// Gasto Público CABA · relanzamiento 2027. Sitio estático: lee los JSON verificados de data/ y dibuja
// gráficos propios (charts.js, flow.js). Las cifras no se redondean en origen: sólo al mostrarlas.

const main=document.querySelector('main'), dialog=document.querySelector('#detail'), content=document.querySelector('#detail-content');
const sections={inicio:'Inicio',presupuesto:'Presupuesto 2027',cuentas:'Cuentas 2026',historia:'Historia y comparación',gobierno:'Gobierno',fuentes:'Fuentes'};
const budgetViews={resumen:'Resumen',gasto:'En qué se gasta',cambios:'Qué cambia',recursos:'De dónde sale',areas:'Áreas'};
const accountViews={resumen:'Resumen',gastos:'Gastos',ingresos:'Ingresos'};
const historyViews={evolucion:'Treinta años de gasto',provincias:'Frente a las provincias'};
const files={
  config:'config/site.json', map:'data/budget/2027/fiscal-map.json', project:'data/budget/2027/project.json',
  comparison:'data/budget/2027/comparison-2026.json', areas:'data/budget/2027/area-reports.json', highlights:'data/budget/2027/area-highlights.json',
  execution:'data/execution/ejecucion-3t-2026.json', q3:'data/budget/2026/2026-3.json', history:'data/history/execution-history.json',
  provinces:'data/provinces/comparisons-argentina.json', paths:'data/provinces/province-paths.json',
  counts:'data/government/conduction-counts.json', directory:'data/government/government-directory.json'
};
const sources={
  law:['Legislatura porteña · Expediente 3083-J-2026','https://parlamentaria.legislatura.gob.ar/pages/expediente.aspx?id=142695'],
  bonds:['Boletín Oficial · Ley 7.008 (bonos para proveedores)','https://boletinoficial.buenosaires.gob.ar/normativaba/norma/886197'],
  contaduria:['DG Contaduría · Ejecuciones presupuestarias','https://buenosaires.gob.ar/gcaba_historico/haciendayfinanzas/direccion-general-contaduria/informacion-contable/ejecuciones-presupuestarias'],
  open:['Buenos Aires Data · Presupuesto ejecutado','https://data.buenosaires.gob.ar/dataset/presupuesto-ejecutado'],
  ipcba:['IDECBA · Series empalmadas (IPCBA)','https://www.estadisticaciudad.gob.ar/eyc/categoria-banco-datos/series-empalmadas/'],
  idecba:['IDECBA · Banco de datos de finanzas públicas','https://www.estadisticaciudad.gob.ar/eyc/categoria-banco-datos/series-empalmadas/'],
  provinces:['Ministerio de Economía · Ejecución presupuestaria provincial','https://www.argentina.gob.ar/economia/sechacienda/coordinacion-fiscal-provincial/ejecucion-presupuestaria-provincial/presupuestos'],
  ign:['IGN · División política','https://www.ign.gob.ar/nuestrasactividades/geografia/datosargentina/divisionpolitica'],
  officials:['Buenos Aires Data · Autoridades superiores y funcionarios','https://data.buenosaires.gob.ar/dataset/autoridades-superiores-funcionarios'],
  organigram:['GCBA · Organigrama 2026','https://cdn2.buenosaires.gob.ar/organigrama/Organigrama_GCBA_2026.pdf']
};

// ---------- Utilidades ----------
const cache={};
const load=key=>cache[key]||(cache[key]=fetch('./'+files[key]).then(r=>{if(!r.ok)throw Error(files[key]);return r.json();}));
const loadArea=code=>cache['area-'+code]||(cache['area-'+code]=fetch('./data/budget/2027/areas/'+encodeURIComponent(code)+'.json').then(r=>r.ok?r.json():null).catch(()=>null));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normal=x=>String(x).normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\w ]/g,' ').toLowerCase().trim();
const money=x=>formatMoney(x,{style:'short'});
const exactMoney=x=>formatMoney(x);
const signedMoney=x=>(x>0?'+':'')+money(x);
// Etiquetas cortas para gráficos: billones con dos decimales o miles de millones.
const compactMoney=x=>{const a=Math.abs(x),s=x<0?'−':'';return s+'$\u00a0'+(a>=1e12?formatNumber(a/1e12,2)+'\u00a0billones':a>=1e10?formatNumber(a/1e9,0)+'\u00a0mil\u00a0M':formatNumber(a/1e6,0)+'\u00a0M');};
const signedPct=x=>formatPercent(x,{signed:true});
const share=(x,base)=>formatShare(100*x/base);
const trillions=(x,d=2)=>formatNumber(x/1e12,d);
const narrow=()=>matchMedia('(max-width: 560px)').matches;
const route=(section,params={})=>'#'+section+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
const source=(key,text)=>'<a href="'+esc(sources[key][1])+'" target="_blank" rel="noopener">'+esc(text||sources[key][0])+' ↗</a>';
const intro=(over,title,text)=>'<div class="section-head"><p class="eyebrow">'+over+'</p><h1>'+title+'</h1><p class="lead">'+text+'</p></div>';
const brief=(over,title,text)=>'<div class="section-head"><p class="eyebrow">'+over+'</p><h2>'+title+'</h2>'+(text?'<p class="muted">'+text+'</p>':'')+'</div>';
const card=(label,value,note,cls='')=>'<article class="panel metric-card"><strong>'+label+'</strong><span class="metric '+cls+'">'+value+'</span><p class="small">'+note+'</p></article>';
const toggles=(name,options,current,aria)=>'<div class="flow-toggles" role="group" aria-label="'+esc(aria)+'">'+Object.entries(options).map(([k,v])=>'<button type="button" data-'+name+'="'+k+'" aria-pressed="'+(k===current)+'">'+esc(v)+'</button>').join('')+'</div>';
const subnav=(section,views,current,aria)=>'<nav class="subnav" aria-label="'+aria+'">'+Object.entries(views).map(([v,label])=>'<a class="button" '+(v===current?'aria-current="page" ':'')+'href="'+route(section,{vista:v})+'">'+label+'</a>').join('')+'</nav>';
const pick=(q,key,options,fallback)=>Object.hasOwn(options,q.get(key))?q.get(key):fallback;
const tone=x=>x<0?'red':'green';
const summaryValues=project=>Object.fromEntries(Object.entries(project.summary).map(([k,v])=>[k,v&&typeof v==='object'?v.value:v]));
const dateText=iso=>{const [y,m,d]=iso.split('-');return d+'/'+m+'/'+y;};
const bars=rows=>'<div class="chart-list">'+rows.map(([name,value,base,cls,note])=>'<div><div class="bar-meta"><strong>'+esc(name)+'</strong><strong>'+money(value)+'</strong></div><div class="track" aria-hidden="true"><div class="fill '+(cls||'')+'" style="width:'+Math.max(0,Math.min(100,100*Math.abs(value)/base)).toFixed(3)+'%"></div></div>'+(note?'<p class="small no-bottom">'+note+'</p>':'')+'</div>').join('')+'</div>';
// Panel de lectura: hallazgo como título, unidad, un gráfico y una frase.
const placa=({over,title,unit,chart,note,src,id})=>'<article class="panel placa"'+(id?' id="'+id+'"':'')+'><p class="eyebrow">'+over+'</p><h3>'+title+'</h3>'+(unit?'<p class="small unit">'+unit+'</p>':'')+chart+(note?'<p class="callout compact">'+note+'</p>':'')+(src?'<p class="small compact no-bottom">'+src+'</p>':'')+'</article>';

const accents={auditoria:'Auditoría',defensoria:'Defensoría',publico:'Público',publica:'Pública',procuracion:'Procuración',educacion:'Educación',economico:'Económico',habitat:'Hábitat',gestion:'Gestión',conduccion:'Conducción',administracion:'Administración'};
const keepUpper=/^(caba|gcba|csjn|ausa|abl|iibb|ipcba|sbase|ivc|ii|iii|iv)$/;
function pretty(label){
  let after=true;
  return String(label).replace(/\s+/g,' ').trim().toLocaleLowerCase('es-AR').split(' ').map(s=>{
    const core=s.replace(/^[("¿“]+|[).,:;"”]+$/g,'');
    let out;
    if(keepUpper.test(core))out=s.toLocaleUpperCase('es-AR');
    else if(!after&&/^(de|del|la|las|los|el|y|a|en|e|o|u|con|por|para|al|sobre)$/.test(s))out=s;
    else out=(accents[core]?s.replace(core,accents[core].toLocaleLowerCase('es-AR')):s).replace(/^([("¿“]*)(.)/,(_,a,c)=>a+c.toLocaleUpperCase('es-AR'));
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

// ---------- Etapa del presupuesto ----------
function stageStrip(stage){
  return '<ol class="stage-strip" aria-label="Trámite del Presupuesto 2027">'+stage.steps.map(s=>'<li class="'+(s.date?'done':'')+'"><span class="stage-date">'+(s.date?dateText(s.date):'Pendiente')+'</span><strong>'+esc(s.label)+'</strong>'+(s.detail?'<small>'+esc(s.detail)+'</small>':'')+'</li>').join('')+'</ol>';
}

// ---------- Inicio ----------
function heroTiles(map){
  const purposes=map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='purpose');
  const leaves=purposes.flatMap((p,i)=>map.nodes.filter(n=>n.parent===p.id).map(n=>({...n,group:i})));
  const rects=squarify(leaves.filter(n=>n.value>0).sort((a,b)=>b.value-a.value),0,0,100,100);
  return '<svg class="hero-tiles" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+rects.map(r=>'<rect x="'+(r.x+.4).toFixed(2)+'" y="'+(r.y+.4).toFixed(2)+'" width="'+Math.max(0,r.w-.8).toFixed(2)+'" height="'+Math.max(0,r.h-.8).toFixed(2)+'" rx="1.2" class="t'+r.group+'"/>').join('')+'</svg>';
}
async function home(q){
  const [config,map,project,comparison,ex]=await Promise.all([load('config'),load('map'),load('project'),load('comparison'),load('execution')]);
  const s=summaryValues(project), t=map.totals, stage=config.budgetStage;
  const node=id=>map.nodes.find(n=>n.id===id);
  const iibb=node('tax_iibb').value, educ=node('fun_educ').value+node('fun_salud').value, staff=node('obj_personal').value;
  const total=ex.rows.find(r=>r.group==='Total');
  const execPct=100*total.sep['2026']/total.current2026;
  const keys=[
    ['Ingresos Brutos',share(iibb,t.revenue)+' de los recursos','Es el impuesto que más aporta: '+money(iibb)+' en 2027.',route('presupuesto',{vista:'recursos'})],
    ['Educación y salud',share(educ,t.expense)+' del gasto','Las dos funciones más grandes suman '+money(educ)+'.',route('presupuesto',{vista:'gasto'})],
    ['Sueldos',share(staff,t.expense)+' del gasto','El personal es el mayor rubro de lo que se paga: '+money(staff)+'.',route('presupuesto',{vista:'gasto',composicion:'object'})],
    ['2026 a septiembre',formatShare(execPct)+' ejecutado','Del presupuesto vigente se devengó '+money(total.sep['2026'])+' con el 75% del año transcurrido.',route('cuentas')]
  ];
  return '<section class="hero"><div><span class="tag">'+esc(stage.label)+(stage.date?' · '+dateText(stage.date):'')+'</span><h1>Gasto Público CABA</h1><p>Seguí el presupuesto de la Ciudad de Buenos Aires: de dónde salen los recursos, en qué se gastan y cómo se ejecutó 2026.</p><div class="actions"><a class="button primary" href="'+route('presupuesto')+'">Ver el Presupuesto 2027</a><a class="button secondary" href="'+route('cuentas')+'">Cómo va 2026</a></div></div>'+heroTiles(map)+'</section>'+
    '<div class="metrics four">'+card('Gasto 2027',money(s.fiscalExpense),'Corriente y de capital')+card('Recursos 2027',money(s.fiscalRevenue),'Impuestos, coparticipación y otros')+card('Resultado financiero',signedMoney(s.financialResult),'Equilibrio: recursos y gastos casi iguales')+card('Frente a 2026',signedPct(comparison.totals.realVariationPct)+' real','Contra el presupuesto vigente, con inflación supuesta de '+formatNumber(comparison.deflator.percentage,1)+'%')+'</div>'+
    homeFlow(map,q)+
    '<section class="section">'+brief('Cuatro claves','Lo que hay que saber','Cada dato lleva a su detalle.')+
    '<div class="keys">'+keys.map(([k,v,txt,url])=>'<a class="panel key-card" href="'+esc(url)+'"><span class="eyebrow">'+k+'</span><strong class="metric">'+v+'</strong><p>'+txt+'</p><span class="action">Ver detalle →</span></a>').join('')+'</div></section>'+
    '<section class="section">'+brief('Explorá los datos','Tres formas de mirar las cuentas','')+
    '<div class="paths">'+[
      [route('cuentas'),'01','¿Cómo se ejecutó 2026?','Gasto, recursos, saldo y deuda a septiembre, frente a los años anteriores y en pesos de hoy.','Ver las cuentas'],
      [route('historia'),'02','¿Cómo cambió el gasto?','Treinta años de gasto en pesos de hoy y la Ciudad frente a las 23 provincias.','Ver la historia'],
      [route('gobierno'),'03','¿Cómo se organiza el Gobierno?','Ministerios, secretarías y cargos de conducción según el padrón oficial.','Ver la estructura']
    ].map(([url,no,title,text,go])=>'<a class="panel story-link" href="'+esc(url)+'"><span class="route-no">'+no+'</span><h3>'+title+'</h3><p>'+text+'</p><span class="action">'+go+' →</span></a>').join('')+'</div></section>';
}

// ---------- Presupuesto 2027 ----------
async function budget(q){
  const view=pick(q,'vista',budgetViews,'resumen');
  const config=await load('config');
  const body=await ({resumen:()=>budgetSummary(config),gasto:()=>spendView(q),cambios:()=>changesView(q),recursos:()=>revenueView(),areas:()=>areasView(q)}[view]());
  return intro('PRESUPUESTO 2027',config.budgetStage.code==='law'?'Presupuesto 2027':'Proyecto de Presupuesto 2027','Cuánto gastará la Ciudad en 2027, de dónde saldrá el dinero y qué cambia frente a 2026.')+
    subnav('presupuesto',budgetViews,view,'Secciones del Presupuesto 2027')+body;
}
async function budgetSummary(config){
  const [project,comparison]=await Promise.all([load('project'),load('comparison')]);
  const s=summaryValues(project), stage=config.budgetStage, bonds=stage.providerBonds;
  const steps=[
    {label:'Ahorro corriente antes de intereses',value:s.economicPrimaryResult,kind:'total'},
    {label:'Recursos de capital',value:s.capitalRevenue,kind:'up'},
    {label:'Gasto de capital',value:-s.capitalExpense,kind:'down'},
    {label:'Resultado primario',value:s.primaryResult,kind:'total'},
    {label:'Intereses de la deuda',value:-s.interest,kind:'down'},
    {label:'Resultado financiero',value:s.financialResult,kind:'total'}
  ];
  const tot=comparison.totals, initial=comparison.groups.purposes.reduce((v,r)=>v+(r.initialReference||0),0);
  const moments=[{label:'Sanción 2026',value:initial,muted:true},{label:'Vigente 2026',value:tot.reference,muted:true},{label:'Presupuesto 2027',value:tot.project}];
  return stageStrip(stage)+
    '<div class="metrics">'+card('Gasto total',money(s.fiscalExpense),exactMoney(s.fiscalExpense))+card('Recursos',money(s.fiscalRevenue),exactMoney(s.fiscalRevenue))+card('Resultado financiero',signedMoney(s.financialResult),'Prácticamente en equilibrio','green')+'</div>'+
    '<section class="section panel"><h2>Así se llega al equilibrio</h2><p class="muted">Los ingresos corrientes superan al gasto corriente sin intereses: ese ahorro de '+money(s.economicPrimaryResult)+' paga la inversión y los intereses. Cada barra suma o resta a la anterior.</p>'+
    waterfall(steps,{format:compactMoney,label:'Del ahorro corriente al resultado financiero 2027',narrow:narrow()})+
    '<p class="small compact no-bottom">'+source('law','Ley de Presupuesto 2027 · artículos 1 a 5')+'</p></section>'+
    '<section class="section grid-two">'+placa({over:'Tres momentos',title:'2027 gasta lo mismo que 2026 en términos reales',unit:'Billones de pesos de cada año',chart:columns(moments,{format:v=>trillions(v),label:'Gasto total: sanción 2026, vigente 2026 y presupuesto 2027',highlight:'Presupuesto 2027',narrow:narrow(),width:narrow()?340:520,height:220}),note:'Frente al presupuesto vigente a septiembre de 2026, 2027 crece '+signedPct(tot.realVariationPct)+' real con la inflación promedio supuesta de '+formatNumber(comparison.deflator.percentage,1)+'%.'})+
    '<article class="panel placa"><p class="eyebrow">Qué agregó el debate</p><h3>Más bonos para pagar a proveedores</h3><p>La ley mantiene los totales del proyecto. El artículo 12 permite emitir hasta otros <strong>'+money(bonds.extension)+'</strong> de los bonos creados por la Ley '+esc(bonds.law)+', que ya autorizó '+money(bonds.amount)+'.</p><p class="callout">Los bonos son deuda: se usan para cancelar facturas con proveedores en lugar de pagar en efectivo.</p><p class="small compact no-bottom">'+source('bonds')+' · '+source('law','Expediente legislativo')+'</p></article></section>';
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
  const notes={purpose:'Veinte funciones agrupadas por finalidad: cada color es una finalidad.',who:'Las 22 jurisdicciones. Tocá un rectángulo para abrir la ficha del área.',object:'Lo que se compra o se paga: sueldos, servicios, obras, transferencias y deuda.',economic:'Gasto corriente (funcionamiento) y de capital (obras y equipamiento).'};
  const legend=view==='purpose'?'<ul class="chart-legend multi swatch">'+map.nodes.filter(n=>n.parent==='gasto_total'&&n.view==='purpose').map((p,i)=>'<li style="--dot:'+chartPalette(i)+'">'+esc(p.label)+' · '+share(p.value,total)+'</li>').join('')+'</ul>':'';
  return '<section class="section">'+brief('Presupuesto 2027','¿En qué se gasta?','Cada rectángulo es proporcional a su parte del gasto total de '+money(total)+'.')+
    '<div class="panel">'+toggles('spend-view',spendViews,view,'Composición del gasto')+'<p class="small">'+notes[view]+'</p>'+legend+
    treemap(items,{total,format:money,label:'Composición del gasto 2027: '+spendViews[view],height:narrow()?440:460,kind:view==='who'?'area':'tile'})+
    '<p class="small compact no-bottom">'+source('law','Ley de Presupuesto 2027 · planillas anexas')+'</p></div></section>';
}
const changeGroups={jurisdictions:'Áreas',purposes:'Finalidades',functions:'Funciones',objects:'Qué se paga'}, changeMetrics={pct:'Variación real',amount:'Diferencia en pesos'};
async function changesView(q){
  const c=await load('comparison');
  const group=pick(q,'agrupar',changeGroups,'jurisdictions'), metric=pick(q,'medida',changeMetrics,'pct');
  const rows=c.groups[group].filter(r=>r.reference>0&&r.project>0).map(r=>({id:r.id,label:pretty(r.name),pct:r.realVariationPct,amount:r.realDifference,project:r.project,href:group==='jurisdictions'?route('presupuesto',{vista:'areas',area:r.jurisdictionCode||r.id}):''}));
  rows.sort((a,b)=>b[metric]-a[metric]);
  const obj=name=>c.groups.objects.find(r=>r.name===name);
  return '<section class="section">'+brief('2027 frente a 2026','¿Qué sube y qué baja?','El presupuesto 2027 se pasa a pesos de 2026 con la inflación promedio supuesta de '+formatNumber(c.deflator.percentage,1)+'% y se compara con el presupuesto vigente a septiembre de 2026.')+
    '<div class="metrics four">'+card('Gasto total',signedPct(c.totals.realVariationPct)+' real',money(c.totals.project)+' en 2027')+card('Personal',signedPct(obj('Personal').realVariationPct)+' real','Sueldos y cargas sociales')+card('Bienes de uso',signedPct(obj('Bienes de uso').realVariationPct)+' real','Obras y equipamiento',obj('Bienes de uso').realVariationPct<0?'red':'')+card('Servicio de la deuda',signedPct(obj('Servicio de la deuda').realVariationPct)+' real','Intereses y gastos de la deuda')+'</div>'+
    '<div class="panel section-tight"><div class="flow-toolbar">'+toggles('change-group',changeGroups,group,'Agrupar por')+toggles('change-metric',changeMetrics,metric,'Medida')+'</div>'+
    '<p class="small">'+(metric==='pct'?'Cuánto cambia cada rubro descontando la inflación.':'Cuánto dinero más o menos recibe cada rubro, en pesos de 2026.')+'</p>'+
    diverging(rows.map(r=>({id:r.id,label:r.label,value:r[metric],note:metric==='pct'?money(r.project)+' en 2027':signedPct(r.pct)+' real',href:r.href})),{format:metric==='pct'?signedPct:signedMoney,label:'Variación real 2027 frente a 2026 por '+changeGroups[group].toLowerCase()})+
    '<p class="small compact no-bottom">Variación real = presupuesto 2027 ÷ vigente 2026 ÷ '+formatNumber(c.deflator.factor,3)+' − 1. '+source('law','Ley 2027')+' · '+source('contaduria','Vigente 2026 · Contaduría')+'</p></div></section>';
}
async function revenueView(){
  const [map,c]=await Promise.all([load('map'),load('comparison')]);
  const t=map.totals.revenue, groups=map.nodes.filter(n=>n.parent==='rec_total');
  const leavesOf=(n,color)=>{const k=map.nodes.filter(x=>x.parent===n.id);return k.length?k.flatMap(x=>leavesOf(x,color)):[{id:n.id,label:n.label,value:n.value,color}];};
  const items=groups.flatMap((g,i)=>leavesOf(g,chartPalette(i))).filter(x=>x.value>0);
  const node=id=>map.nodes.find(n=>n.id===id);
  const own=node('rec_tributos_propios').value, nation=node('rec_copart').value+node('tr_nacion').value;
  const rows=c.groups.revenue.filter(r=>r.reference>0).map(r=>({id:r.id,label:pretty(r.name),value:r.realVariationPct,note:money(r.project)+' en 2027'})).sort((a,b)=>b.value-a.value);
  return '<section class="section">'+brief('Presupuesto 2027','¿De dónde sale el dinero?','Los impuestos de la Ciudad financian la mayor parte. Cada color es un tipo de recurso.')+
    '<div class="metrics">'+card('Impuestos propios',share(own,t)+' de los recursos',money(own))+card('Ingresos Brutos',share(node('tax_iibb').value,t),money(node('tax_iibb').value))+card('Desde Nación',share(nation,t),'Coparticipación y acuerdo con la Corte Suprema')+'</div>'+
    '<div class="panel section-tight"><ul class="chart-legend multi swatch">'+groups.map((g,i)=>'<li style="--dot:'+chartPalette(i)+'">'+esc(g.label)+'</li>').join('')+'</ul>'+
    treemap(items,{total:t,format:money,label:'Composición de los recursos 2027',height:narrow()?420:420})+
    '<p class="small compact no-bottom">El acuerdo con la Corte Suprema (CSJN) completa la coparticipación de la Ciudad y figura como transferencia nacional. '+source('law','Ley 2027 · cálculo de recursos')+'</p></div>'+
    '<div class="panel section"><h3>Qué cambia en los recursos</h3><p class="small">Variación real frente al vigente 2026, con la misma inflación supuesta.</p>'+diverging(rows,{format:signedPct,label:'Variación real de los recursos 2027 frente a 2026'})+'</div></section>';
}
const areaTypes={'':'Todas','Ministerio':'Ministerios','Conducción del Ejecutivo':'Conducción','Otros poderes y organismos':'Otros poderes','Partida transversal':'Partidas transversales'};
async function areasView(q){
  const a=await load('areas');
  return '<section class="section">'+brief('Presupuesto 2027','Buscá un área de gobierno','Abrí una ficha para ver cuánto gastará, cómo cambia frente a 2026, cuánto ejecutó este año y sus programas principales.')+
    '<div class="area-controls"><label class="field grow">Nombre del área <input type="search" id="area-query" placeholder="Por ejemplo: Educación, Salud o Seguridad" value="'+esc(q.get('q')||'')+'"></label><label class="field">Tipo<select id="area-type">'+Object.entries(areaTypes).map(([k,v])=>'<option value="'+esc(k)+'"'+((q.get('tipo')||'')===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'+
    '<p class="results" aria-live="polite" id="area-count"></p><div class="area-grid" id="area-list"></div></section>';
}
async function updateAreas(){
  const a=await load('areas'), map=await load('map'), total=map.totals.expense;
  const input=document.querySelector('#area-query'), type=document.querySelector('#area-type');
  if(!input)return;
  const terms=normal(input.value).split(/ +/).filter(Boolean), g=type.value;
  const rows=a.areas.filter(r=>(!g||r.institutionType===g)&&terms.every(t=>normal(pretty(r.name)).includes(t))).sort((x,y)=>y.project2027-x.project2027);
  document.querySelector('#area-count').textContent=rows.length+' de '+a.areas.length+' áreas';
  document.querySelector('#area-list').innerHTML=rows.length?rows.map(r=>'<button type="button" class="area-card" data-area="'+esc(r.code)+'"><span>'+esc(r.institutionType)+'</span><strong>'+esc(pretty(r.name))+'</strong><span class="metric">'+money(r.project2027)+'</span><span class="minor">'+share(r.project2027,total)+' del total · <b class="'+tone(r.realVariationPct)+'">'+signedPct(r.realVariationPct)+' real</b> →</span></button>').join(''):'<p class="muted">No encontramos áreas con esos filtros.</p>';
}
async function openArea(code){
  const [a,h,map]=await Promise.all([load('areas'),load('highlights'),load('map')]);
  const r=a.areas.find(x=>x.code===String(code));
  if(!r)return;
  const total=map.totals.expense, exec=100*r.executed2026/r.current2026;
  const notes=h.entries.filter(e=>String(e.area)===r.code).sort((x,y)=>x.order-y.order).slice(0,4);
  const objects=r.objects.filter(o=>o.project2027>0).sort((x,y)=>y.project2027-x.project2027).slice(0,5);
  content.innerHTML='<p class="eyebrow">PRESUPUESTO 2027 · '+esc(r.institutionType)+'</p><h2 id="detail-title">'+esc(pretty(r.name))+'</h2><p class="metric">'+money(r.project2027)+'</p>'+
    '<p class="muted">'+share(r.project2027,total)+' del gasto de la Ciudad · <strong class="'+tone(r.realVariationPct)+'">'+signedPct(r.realVariationPct)+' real</strong> frente a los '+money(r.current2026)+' vigentes en 2026.</p>'+
    (notes.length?'<section class="comparison"><h3>Destacados</h3><ul class="highlights">'+notes.map(n=>'<li><strong>'+esc(n.title)+'</strong> '+esc(n.text)+'</li>').join('')+'</ul></section>':'')+
    '<section class="comparison"><h3>Ejecución 2026 a septiembre</h3>'+progressList([{label:'Devengado / vigente',pct:exec,note:money(r.executed2026)+' de '+money(r.current2026)}],{label:'Ejecución 2026 del área'})+'<p class="small">La marca indica el 75% del año transcurrido.</p></section>'+
    '<section class="comparison"><h3>Qué paga</h3>'+bars(objects.map(o=>[o.name,o.project2027,objects[0].project2027,'',signedPct(o.realVariationPct)+' real frente a 2026']))+'</section>'+
    '<section class="comparison" id="area-programs"><h3>Programas principales</h3><p class="small muted">Cargando programas…</p></section>'+
    '<p class="small">'+source('law','Ley 2027 · planillas por jurisdicción')+' · '+source('contaduria','Ejecución 2026 · Contaduría')+'</p>';
  if(!dialog.open)dialog.showModal();
  const detail=await loadArea(r.code), box=document.querySelector('#area-programs');
  if(!box)return;
  const programs=(detail?.programs||[]).filter(p=>p.value>0).sort((x,y)=>y.value-x.value).slice(0,6);
  box.innerHTML='<h3>Programas principales</h3>'+(programs.length?'<ul class="work-list">'+programs.map(p=>'<li><div><strong>'+esc(p.name)+'</strong>'+(p.functions?.length?'<small>'+esc(p.functions.join(' · '))+'</small>':'')+'</div><strong class="amt">'+money(p.value)+'</strong></li>').join('')+'</ul>':'<p class="small">Sin apertura por programa para esta jurisdicción.</p>');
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
  const body={resumen:()=>accountsSummary(ex,q3,q),gastos:()=>accountsSpending(ex,q),ingresos:()=>accountsRevenue(ex,q)}[view]();
  return intro('CUENTAS 2026','Cómo se ejecutó 2026','Lo que la Ciudad gastó y recaudó hasta el 30 de septiembre, frente a los mismos meses de años anteriores y en pesos de hoy.')+
    subnav('cuentas',accountViews,view,'Secciones de las cuentas 2026')+body;
}
function accountsSummary(ex,q3,q){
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
  const incisos=accRows(ex,'Inciso').map(r=>({id:r.code,label:pretty(r.name),value:r.sep['2026']-r.jun['2026']})).filter(r=>r.value>0);
  const q3Total=incisos.reduce((s,r)=>s+r.value,0), personal=incisos.find(r=>r.id==='1');
  // Ejecución por jurisdicción frente al vigente.
  const all=q.get('todas')==='1';
  const jur=accRows(ex,'Jurisdicción').filter(r=>r.current2026>0).map(r=>({label:pretty(r.name),pct:100*r.sep['2026']/r.current2026,note:money(r.sep['2026'])+' de '+money(r.current2026)})).sort((a,b)=>b.pct-a.pct);
  const execTotal=100*total.sep['2026']/total.current2026;
  // Corriente y capital.
  const eco=accRows(ex,'Carácter económico'), sum=(pre,k)=>eco.filter(r=>r.code.startsWith(pre)).reduce((s,r)=>s+(k==='cur'?r.current2026:r.sep['2026']),0);
  const cur=100*sum('21','sep')/sum('21','cur'), cap=100*sum('22','sep')/sum('22','cur');
  // Deuda.
  const debt=ex.debt.map(d=>({label:d.label,value:d.amount*P.base/d.ipc}));
  const usd=q3.debt, debtReal=v(debt.at(-1).value,debt[0].value), usdChg=v(usd.at(-1).directUSD,usd[0].directUSD);
  const lines=[
    'El gasto real de enero a septiembre fue '+formatShare(Math.abs(vs23))+(vs23<0?' menor':' mayor')+' que en 2023 y casi igual al de 2025 ('+signedPct(vs25)+').',
    'Los recursos crecieron '+signedPct(recQ3)+' real en julio–septiembre por la diferencia de cambio; los impuestos cayeron '+formatShare(Math.abs(taxQ3))+'.',
    'A septiembre se ejecutó el '+formatShare(execTotal)+' del presupuesto vigente: la inversión ('+formatShare(cap)+') va más lenta que el gasto corriente ('+formatShare(cur)+').',
    'La deuda bajó '+formatShare(Math.abs(debtReal))+' real en el año, aunque en dólares subió '+formatShare(usdChg)+'.'
  ];
  const unitQ='Billones de pesos de julio–septiembre de 2026';
  return '<section class="section panel minute"><p class="eyebrow">Lo principal en un minuto</p><ul>'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ul></section>'+
    '<div class="placas">'+
    placa({over:'Gasto · enero a septiembre',title:'El gasto real quedó '+formatShare(Math.abs(vs23))+' debajo de 2023 y en el nivel de 2025',unit:unitQ,chart:columns(ytd,{format:x=>trillions(x),label:'Gasto acumulado enero–septiembre 2023–2026 en pesos de hoy',highlight:'2026',narrow:narrow(),width:narrow()?340:520,height:230}),note:'Desde diciembre de 2023 gobierna Jorge Macri: 2024–2026 son años de su gestión.',src:source('contaduria','Contaduría · ejecución trimestral')+' · '+source('ipcba','IPCBA')})+
    placa({over:'Gasto · julio a septiembre',title:'En el tercer trimestre se gastó '+signedPct(q3v)+' real frente a 2025',unit:unitQ,chart:columns(q3s,{format:x=>trillions(x),label:'Gasto de julio–septiembre 2023–2026 en pesos de hoy',highlight:'2026',narrow:narrow(),width:narrow()?340:520,height:230}),note:'El trimestre se obtiene restando lo acumulado a junio de lo acumulado a septiembre.'})+
    placa({over:'Saldo · acumulado en el año',title:'A septiembre, el superávit es de '+money(s26)+', menor que en 2025',unit:'Resultado financiero acumulado a cada fin de trimestre, en pesos de julio–septiembre de 2026',chart:lineChart({years:qLabels,series:saldo,format:money,axisFormat:x=>trillions(x,1),label:'Resultado financiero acumulado por trimestre, 2023–2026',narrow:narrow(),width:narrow()?340:520,height:240}),note:'En 2025 el superávit a septiembre era de '+money(s25)+'. El cuarto trimestre suele cerrar con déficit por el aguinaldo y las obras.'})+
    placa({over:'Recursos · julio a septiembre',title:'Los recursos crecieron '+signedPct(recQ3)+' real gracias a la diferencia de cambio',unit:'Aporte de cada rubro al cambio real frente a julio–septiembre de 2025',chart:diverging(parts,{format:x=>(x>0?'+':'')+compactMoney(x),label:'Aporte de cada rubro al cambio real de los recursos'}),note:'En el acumulado enero–septiembre los recursos cayeron '+formatShare(Math.abs(recYtd))+' real.'})+
    placa({over:'Gasto · en qué se usó',title:'Los sueldos fueron el '+share(personal.value,q3Total)+' del gasto de julio–septiembre',unit:'Gasto devengado de julio–septiembre de 2026 por tipo de gasto',chart:treemap(incisos,{total:q3Total,format:money,label:'Composición del gasto de julio–septiembre 2026',height:300})})+
    placa({over:'Ejecución · corriente y capital',title:'La inversión va más lenta que el funcionamiento',unit:'Gasto devengado a septiembre sobre presupuesto vigente',chart:progressList([{label:'Gasto corriente',pct:cur,note:money(sum('21','sep'))+' de '+money(sum('21','cur'))},{label:'Gasto de capital',pct:cap,note:money(sum('22','sep'))+' de '+money(sum('22','cur'))},{label:'Total',pct:execTotal,note:money(total.sep['2026'])+' de '+money(total.current2026)}],{label:'Ejecución corriente y de capital'}),note:'La marca indica el 75% del año transcurrido.'})+
    placa({over:'Deuda · stock',title:'La deuda bajó '+formatShare(Math.abs(debtReal))+' real en 2026',unit:'Billones de pesos de julio–septiembre de 2026',chart:columns(debt,{format:x=>trillions(x),label:'Stock de deuda en pesos de hoy',highlight:debt.at(-1).label,narrow:narrow(),width:narrow()?340:520,height:220}),note:'En dólares, la deuda directa pasó de US$ '+formatNumber(usd[0].directUSD/1e6)+' millones a US$ '+formatNumber(usd.at(-1).directUSD/1e6)+' millones (dato provisorio).',src:source('contaduria','Contaduría · stock de deuda')})+
    '</div>'+
    '<section class="section" id="ejecucion-areas">'+brief('Ejecución · por área','¿Cuánto de lo presupuestado ya se gastó?','Gasto devengado a septiembre sobre el presupuesto vigente de cada jurisdicción. La marca indica el 75% del año.')+
    '<div class="panel">'+progressList(all?jur:jur.slice(0,12),{label:'Ejecución 2026 por jurisdicción'})+
    '<p class="compact"><a class="button" href="'+esc(route('cuentas',all?{}:{todas:'1'}))+(all?'':'#ejecucion-areas')+'">'+(all?'Ver sólo las 12 primeras':'Ver las '+jur.length+' jurisdicciones')+'</a></p>'+
    '<p class="small compact no-bottom">Servicio de la deuda y Obligaciones del Tesoro se ejecutan por vencimientos: su ritmo no sigue el calendario. '+source('contaduria','Contaduría · Expediente 3561/2026')+'</p></div></section>';
}
const accGroups={'Finalidad':'Finalidad','Función':'Función','Inciso':'Qué se paga'}, accPeriods={ytd:'Enero–septiembre',q3:'Julio–septiembre'};
function accountsSpending(ex,q){
  const P=prices(ex), group=pick(q,'agrupar',accGroups,'Función'), period=pick(q,'periodo',accPeriods,'ytd');
  const val=(r,y)=>period==='ytd'?r.sep[y]*P.ytd(+y):(r.sep[y]-r.jun[y])*P.q3(+y);
  const rows=accRows(ex,group).filter(r=>r.sep['2025']>0&&r.sep['2026']>0).map(r=>({id:r.code,label:pretty(r.name),value:100*(val(r,'2026')/val(r,'2025')-1),note:money(val(r,'2026'))+' en 2026'})).sort((a,b)=>b.value-a.value);
  const total=ex.rows.find(r=>r.group==='Total');
  const series=accRows(ex,'Finalidad').map((r,i)=>({name:pretty(r.name),values:Object.fromEntries(years.map(y=>[y,val(r,y)])),color:chartPalette(i)}));
  return '<section class="section">'+brief('Gastos 2026','¿Qué gastos subieron y cuáles bajaron?','Variación real frente al mismo período de 2025, en pesos de julio–septiembre de 2026.')+
    '<div class="metrics">'+card('Gasto '+accPeriods[period].toLowerCase(),money(val(total,'2026')),signedPct(100*(val(total,'2026')/val(total,'2025')-1))+' real frente a 2025')+card('Frente a 2024',signedPct(100*(val(total,'2026')/val(total,'2024')-1))+' real','Mismo período')+card('Frente a 2023',signedPct(100*(val(total,'2026')/val(total,'2023')-1))+' real','Mismo período')+'</div>'+
    '<div class="panel section-tight"><div class="flow-toolbar">'+toggles('acc-group',accGroups,group,'Agrupar por')+toggles('acc-period',accPeriods,period,'Período')+'</div>'+
    diverging(rows,{format:signedPct,label:'Variación real del gasto 2026 frente a 2025 por '+accGroups[group].toLowerCase()})+
    '<p class="small compact no-bottom">'+source('contaduria','Contaduría · ejecución por finalidad, función e inciso')+' · '+source('ipcba','IPCBA')+'</p></div>'+
    '<div class="panel section"><h3>Gasto por finalidad, 2023–2026</h3><p class="small">'+accPeriods[period]+' de cada año, en pesos de julio–septiembre de 2026.</p>'+lineChart({years,series,format:money,axisFormat:x=>trillions(x,1),label:'Gasto por finalidad 2023–2026',narrow:narrow()})+'</div></section>';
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
  const ytdSeries=[{name:'Recursos realizados',values:Object.fromEntries(['2024','2025','2026'].map(y=>[y,total.sep[y]*P.ytd(+y)])),color:chartPalette(1)},{name:'Ingresos Brutos',values:Object.fromEntries(['2024','2025','2026'].map(y=>[y,iibb.sep[y]*P.ytd(+y)])),color:chartPalette(0)}];
  return '<section class="section">'+brief('Recursos 2026','¿Cómo vino la recaudación?','Recursos realizados frente al mismo período de 2025, en pesos de julio–septiembre de 2026.')+
    '<div class="metrics">'+card('Recursos '+accPeriods[period].toLowerCase(),money(val(total,'2026')),signedPct(100*(val(total,'2026')/val(total,'2025')-1))+' real frente a 2025')+card('Ingresos Brutos',money(val(iibb,'2026')),signedPct(100*(val(iibb,'2026')/val(iibb,'2025')-1))+' real',val(iibb,'2026')<val(iibb,'2025')?'red':'')+card('Percibido sobre lo previsto',formatShare(100*total.sep['2026']/total.current2026),'De '+money(total.current2026)+' estimados para 2026')+'</div>'+
    '<div class="panel section-tight">'+toggles('acc-period',accPeriods,period,'Período')+
    diverging(rows,{format:signedPct,label:'Variación real de los recursos 2026 frente a 2025',max:scale})+
    '<p class="small compact no-bottom">La diferencia de cambio es la ganancia contable por la suba del dólar sobre activos en moneda extranjera: no es recaudación. '+source('contaduria','Contaduría · recursos por rubro')+'</p></div>'+
    '<div class="panel section"><h3>Enero a septiembre, 2024–2026</h3><p class="small">Pesos de julio–septiembre de 2026.</p>'+lineChart({years:['2024','2025','2026'],series:ytdSeries,format:money,axisFormat:x=>trillions(x,0),label:'Recursos e Ingresos Brutos enero–septiembre 2024–2026',narrow:narrow()})+'</div></section>';
}

// ---------- Historia y comparación ----------
async function historyPage(q){
  const view=pick(q,'vista',historyViews,'evolucion');
  const body=await (view==='evolucion'?evolution(q):provincesView(q));
  return intro('HISTORIA Y COMPARACIÓN',view==='evolucion'?'Treinta años de gasto':'La Ciudad frente a las provincias',view==='evolucion'?'El gasto de la Ciudad desde 1997, llevado a pesos de hoy para poder comparar.':'Indicadores fiscales de las 24 jurisdicciones con la misma fuente nacional.')+
    subnav('historia',historyViews,view,'Secciones de historia y comparación')+body;
}
async function evolution(q){
  const e=await load('history');
  const options={total:'Gasto total'};
  for(const [k,s] of Object.entries(e.series||{}))if(k!=='total'&&s.rows)options[k]=s.label;
  const key=pick(q,'serie',options,'total'), rows=key==='total'?e.rows:e.series[key].rows;
  const yrs=rows.map(r=>String(r.year)), values=Object.fromEntries(rows.map(r=>[String(r.year),r.real]));
  const observed=rows.filter(r=>r.kind==='executed'||r.kind==='legacy'), peak=observed.reduce((a,b)=>b.real>a.real?b:a);
  const first=rows[0], last=rows.at(-1);
  return '<section class="section panel"><div class="flow-toolbar">'+toggles('hist-series',options,key,'Serie')+'</div>'+
    '<h2 class="h3 compact">'+esc(options[key])+': '+formatNumber(last.real/first.real,1).replace(',0','')+' veces el nivel de '+first.year+'</h2><p class="small unit">Billones de pesos de '+esc((e.base||'').replace(/^Promedio /i,''))+'. Punteado: presupuestos 2026 y 2027.</p>'+
    lineChart({years:yrs,series:[{name:options[key],values,dashedFrom:'2026'}],format:money,axisFormat:x=>trillions(x,0),label:options[key]+' 1997–2027 en pesos de hoy',active:String(peak.year),narrow:narrow()})+
    '<p class="callout compact">El máximo ejecutado fue en '+peak.year+' ('+money(peak.real)+'). El presupuesto 2027 prevé '+money(last.real)+' en pesos de hoy.</p>'+
    '<div class="grid-two section-tight">'+(e.events||[]).map(ev=>'<article class="mini event"><span>'+esc(ev.label||ev.year)+'</span><strong>'+esc(ev.name)+'</strong><small>'+esc(ev.description)+'</small></article>').join('')+'</div>'+
    '<p class="small compact no-bottom">'+source('idecba','IDECBA · cuadro SP_Fi_AX01')+' · '+source('ipcba','IPCBA empalmado')+' · <a href="'+route('fuentes')+'">Cómo se calcula</a></p></section>';
}
const cmpIndicators=['expensePc','revenuePc','ownTaxPc','localTax','nationalTax','personnel','capital','balance','healthPc','educationPc','securityPc','employeesRate'];
function cmpValue(ind,row){
  const den=ind.denominator==='population'?row.population:row.values?.[ind.denominator], num=row.values?.[ind.numerator];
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
  const periods=ind.availablePeriods, period=periods.includes(q.get('periodo'))?q.get('periodo'):(periods.find(p=>p.endsWith('-4'))||periods[0]);
  const per=c.periods.find(p=>p.id===period), fmt=cmpFormat(ind);
  const rows=per.rows.map(r=>({id:r.id,name:r.name,value:cmpValue(ind,r)})).filter(r=>Number.isFinite(r.value)).sort((a,b)=>b.value-a.value);
  const pos=rows.findIndex(r=>r.id==='02')+1, caba=rows.find(r=>r.id==='02');
  const max=Math.max(...rows.map(r=>Math.abs(r.value)));
  const sorted=rows.map(r=>r.value).sort((a,b)=>a-b), cls=v=>Math.min(4,Math.floor(5*sorted.indexOf(v)/sorted.length));
  const byId=new Map(rows.map(r=>[r.id,r]));
  const map='<svg class="map" viewBox="'+paths.viewBox+'" role="img" aria-label="Mapa de las provincias según '+esc(ind.name)+'">'+paths.features.map(f=>{const r=byId.get(f.id);return '<path d="'+f.path+'" class="'+(r?'m'+cls(r.value):'m0')+(f.id==='02'?' selected':'')+'"><title>'+esc(f.name+(r?' · '+fmt(r.value):' · sin dato'))+'</title></path>';}).join('')+'</svg>';
  return '<section class="section"><div class="area-controls"><label class="field grow">Indicador<select id="cmp-indicator">'+list.map(i=>'<option value="'+i.id+'"'+(i.id===ind.id?' selected':'')+'>'+esc(i.name)+'</option>').join('')+'</select></label><label class="field">Período<select id="cmp-period">'+periods.map(p=>'<option value="'+p+'"'+(p===period?' selected':'')+'>'+esc(c.periods.find(x=>x.id===p)?.label||p)+'</option>').join('')+'</select></label></div>'+
    '<div class="map-grid"><article class="panel"><p class="eyebrow">'+esc(per.label)+'</p><h2 class="h3">'+(caba?'CABA ocupa el puesto '+pos+' de '+rows.length:'Sin dato para CABA')+'</h2><p class="small unit">'+esc(ind.name)+' · '+esc(ind.unit)+'</p>'+
    '<ol class="ranking compact-rank">'+rows.map((r,i)=>'<li class="'+(r.id==='02'?'selected':'')+'"><span>'+(i+1)+'. '+esc(r.name)+'</span><span class="rk-track" aria-hidden="true"><span class="rk-bar'+(r.value<0?' neg':'')+'" style="width:'+(100*Math.abs(r.value)/max).toFixed(2)+'%"></span></span><strong>'+fmt(r.value)+'</strong></li>').join('')+'</ol></article>'+
    '<article class="panel map-panel">'+map+'<div class="map-legend"><small>Menor</small><span></span><span></span><span></span><span></span><span></span><small>Mayor</small></div><p class="small">'+esc(ind.definition||'')+'</p><p class="small no-bottom">'+source('provinces')+' · '+source('ign','Mapa: IGN')+'</p></article></div></section>';
}

// ---------- Gobierno ----------
async function government(q){
  const [counts,dir]=await Promise.all([load('counts'),load('directory')]);
  const id=Number(q.get('nodo')||0), node=dir.nodes[id]||dir.nodes[0];
  const kids=node.children.map(i=>dir.nodes[i]).filter(n=>n.count>0);
  const trail=[];for(let n=node;n;n=n.parent===null?null:dir.nodes[n.parent])trail.unshift(n);
  return intro('ESTRUCTURA DEL GOBIERNO','Cómo se organiza el Gobierno','Cuántos cargos de conducción hay y cómo se reparten las personas del padrón oficial de autoridades.')+
    '<div class="conduction">'+counts.levels.map(l=>'<article class="panel metric-card"><strong>'+esc(l.name)+'</strong><span class="metric">'+formatNumber(l.count)+'</span></article>').join('')+'</div>'+
    '<p class="small compact">Padrón al '+dateText(counts.cut)+'. '+esc(counts.note)+'</p>'+
    '<section class="section panel" id="dependencias"><p class="eyebrow">Padrón oficial · '+formatNumber(dir.count)+' personas</p><h2 class="h3">'+esc(node.name)+': '+formatNumber(node.count)+' personas</h2>'+
    '<nav class="crumbs" aria-label="Ubicación">'+trail.map((n,i)=>i<trail.length-1?'<a href="'+route('gobierno',n.id?{nodo:n.id}:{})+'#dependencias">'+esc(n.name)+'</a> › ':'<span>'+esc(n.name)+'</span>').join('')+'</nav>'+
    (kids.length?'<p class="small">Cada rectángulo es una dependencia, proporcional a la cantidad de personas del padrón. Tocá una para abrirla.</p>'+treemap(kids.map(n=>({id:String(n.id),label:n.name,value:n.count})),{format:x=>formatNumber(x)+' personas',label:'Personas del padrón por dependencia',height:narrow()?420:440,kind:'gov'}):'<p class="muted">Esta dependencia no tiene otras por debajo en el padrón.</p>')+
    '<p class="small compact no-bottom">'+source('officials')+' · '+source('organigram')+'</p></section>';
}

// ---------- Fuentes ----------
async function methodology(){
  const [config,comparison,ex]=await Promise.all([load('config'),load('comparison'),load('execution')]);
  const P=prices(ex);
  const list=[
    ['Presupuesto 2027','law','Ley sancionada el 03/12/2026 (Expediente 3083-J-2026). Los importes son los del despacho de la Comisión de Presupuesto, iguales a los del proyecto del Ejecutivo.'],
    ['Bonos para proveedores','bonds','Ley 7.008 y artículo 12 de la Ley de Presupuesto 2027.'],
    ['Ejecución 2023–2026','contaduria','Informes trimestrales de la Dirección General de Contaduría. Gasto devengado y recursos realizados de la Administración Gubernamental, sin figurativos.'],
    ['Bases de ejecución','open','Bases abiertas de presupuesto ejecutado por jurisdicción, programa e inciso.'],
    ['Precios','ipcba','Índice de precios al consumidor de la Ciudad (IDECBA), nivel general.'],
    ['Serie histórica','idecba','Gasto total 1997–2025 del cuadro SP_Fi_AX01 de IDECBA.'],
    ['Provincias','provinces','Ejecución presupuestaria provincial de la Secretaría de Hacienda de la Nación. Mismo criterio para las 24 jurisdicciones.'],
    ['Estructura del Gobierno','officials','Padrón de autoridades superiores y funcionarios de Buenos Aires Data.']
  ];
  return intro('TRANSPARENCIA','Fuentes y metodología','Cada cifra sale de un documento público. Acá podés ver de dónde y cómo se calculó.')+
    '<div class="grid-two"><article class="panel comparison"><h2 class="h3">2027 frente a 2026</h2><p>El presupuesto 2027 se divide por '+formatNumber(comparison.deflator.factor,3)+' para expresarlo en pesos de 2026: es la inflación promedio anual supuesta de '+formatNumber(comparison.deflator.percentage,1)+'%. Se compara con el presupuesto vigente al 30/09/2026.</p></article>'+
    '<article class="panel comparison"><h2 class="h3">Cuentas 2026 en pesos de hoy</h2><p>Cada período se lleva a precios promedio de julio–septiembre de 2026 con el IPCBA. El acumulado enero–septiembre usa el promedio de esos nueve meses; el trimestre, el de julio a septiembre. Por ejemplo, $ 100 de enero–septiembre de 2025 equivalen a $ '+formatNumber(100*P.ytd(2025),0)+' de hoy.</p></article>'+
    '<article class="panel comparison"><h2 class="h3">Treinta años de gasto</h2><p>La serie 1997–2025 es el gasto ejecutado (corriente y de capital, con intereses). Se lleva a pesos de 2026 con el IPCBA desde 2013 y con índices provinciales empalmados antes. 2026 y 2027 son presupuestos.</p></article>'+
    '<article class="panel comparison"><h2 class="h3">Qué no muestra este sitio</h2><p>El resultado financiero no es el saldo de caja: no incluye amortizaciones de deuda ni otras fuentes y aplicaciones financieras. Los universos de cada fuente son distintos: no se suman entre sí.</p></article></div>'+
    '<section class="section"><h2>Glosario</h2><dl class="glossary panel"><dt>Devengado</dt><dd>Gasto ya comprometido y reconocido, aunque todavía no se haya pagado.</dd><dt>Presupuesto vigente</dt><dd>El autorizado al inicio del año más las modificaciones posteriores.</dd><dt>Resultado primario</dt><dd>Recursos menos gastos, antes de pagar los intereses de la deuda.</dd><dt>Resultado financiero</dt><dd>Recursos menos gastos, incluidos los intereses.</dd><dt>Coparticipación</dt><dd>Parte de los impuestos nacionales que se distribuye a las provincias y a la Ciudad.</dd><dt>Valor real</dt><dd>Importe llevado a pesos de un mismo momento, descontando la inflación.</dd></dl></section>'+
    '<section class="section"><h2>Documentos de origen</h2><ul class="source-list panel work-list">'+list.map(([t,k,txt])=>'<li><h3>'+esc(t)+'</h3><p class="small no-bottom">'+source(k)+'<br>'+esc(txt)+'</p></li>').join('')+'</ul></section>'+
    '<p class="small">Última revisión de datos: '+dateText(config.lastReviewed)+'. El código y los datos del sitio están en <a href="https://github.com/LFalcinelli/Presupuesto-CABA" target="_blank" rel="noopener">GitHub ↗</a>.</p>';
}

// ---------- Ruteo y eventos ----------
let renderToken=0;
async function render({keepScroll=false}={}){
  const {id,q}=readRoute(), token=++renderToken;
  if(dialog.open)dialog.close();
  document.querySelectorAll('.nav-inner a').forEach(a=>{if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  main.setAttribute('aria-busy','true');
  let html;
  try{html=await ({inicio:home,presupuesto:budget,cuentas:accounts,historia:historyPage,gobierno:government,fuentes:methodology}[id])(q);}
  catch(err){console.error(err);html='<p class="callout">No pudimos cargar esta sección. Probá de nuevo en unos minutos.</p>';}
  if(token!==renderToken)return;
  main.innerHTML=html;
  main.setAttribute('aria-busy','false');
  document.title=sections[id]+' · Gasto Público CABA';
  mountFlow();
  if(document.querySelector('#area-list'))await updateAreas();
  if(id==='presupuesto'&&q.get('area'))openArea(q.get('area'));
  if(!keepScroll)window.scrollTo({top:0,behavior:'instant'});
  if(!keepScroll&&q.get('todas')==='1')document.querySelector('#ejecucion-areas')?.scrollIntoView();
  if(!keepScroll&&q.get('nodo'))document.querySelector('#dependencias')?.scrollIntoView();
}
async function rerender(section,params,focusSelector){
  choose(section,params);await render({keepScroll:true});
  if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});
}
const currentQuery=()=>Object.fromEntries(readRoute().q);
window.addEventListener('hashchange',()=>render());
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
function setTheme(theme){document.documentElement.dataset.theme=theme;document.querySelector('.theme').setAttribute('aria-pressed',String(theme==='dark'));}
document.querySelector('.theme').addEventListener('click',()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(t);try{localStorage.setItem('caba-theme',t);}catch{}});
setTheme(document.documentElement.dataset.theme==='dark'?'dark':'light');
main.addEventListener('input',e=>{
  if(e.target.id==='area-query'){const q=currentQuery();choose('presupuesto',{...q,vista:'areas',q:e.target.value.trim()});updateAreas();}
});
main.addEventListener('change',e=>{
  const q=currentQuery(), id=e.target.id;
  if(id==='area-type'){choose('presupuesto',{...q,vista:'areas',tipo:e.target.value});updateAreas();}
  if(id==='cmp-indicator'){delete q.periodo;rerender('historia',{...q,vista:'provincias',indicador:e.target.value},'#cmp-indicator');}
  if(id==='cmp-period')rerender('historia',{...q,vista:'provincias',periodo:e.target.value},'#cmp-period');
});
main.addEventListener('click',e=>{
  flowClick(e);
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset, q=currentQuery();
  if(d.spendView)rerender('presupuesto',{...q,vista:'gasto',composicion:d.spendView},'[data-spend-view="'+d.spendView+'"]');
  if(d.changeGroup)rerender('presupuesto',{...q,vista:'cambios',agrupar:d.changeGroup},'[data-change-group="'+d.changeGroup+'"]');
  if(d.changeMetric)rerender('presupuesto',{...q,vista:'cambios',medida:d.changeMetric},'[data-change-metric="'+d.changeMetric+'"]');
  if(d.accGroup)rerender('cuentas',{...q,agrupar:d.accGroup},'[data-acc-group="'+d.accGroup+'"]');
  if(d.accPeriod)rerender('cuentas',{...q,periodo:d.accPeriod},'[data-acc-period="'+d.accPeriod+'"]');
  if(d.histSeries)rerender('historia',{...q,vista:'evolucion',serie:d.histSeries},'[data-hist-series="'+d.histSeries+'"]');
  if(d.gov){location.hash=route('gobierno',{nodo:d.gov});}
  if(d.area){choose('presupuesto',{...q,area:d.area});openArea(d.area);}
});
dialog.addEventListener('close',()=>{const {id,q}=readRoute();if(id==='presupuesto'&&q.has('area')){q.delete('area');choose(id,Object.fromEntries(q));}});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
render();
