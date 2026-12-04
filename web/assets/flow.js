'use strict';
// Flujo fiscal del Presupuesto 2027: de dónde vienen los recursos y a dónde va el gasto.
// Lee data/budget/2027/fiscal-map.json. Cada lado llega a la caja común: no asigna un impuesto a un servicio.
const flowViews={purpose:'Para qué',who:'Quién',object:'Qué se paga',economic:'Corriente y capital'};
const flowHead={purpose:'Para qué se usa',who:'Qué áreas lo administran',object:'Qué se paga',economic:'Cómo se compone'};
let flowState, flowObserver, flowMap;
const stackedFlow=matchMedia('(max-width: 680px)');

function flowNodes(parent,view){
  return flowMap.nodes.filter(n=>n.parent===parent&&(!view||n.view===view||n.view==='all')).sort((a,b)=>b.value-a.value);
}
function flowData(view){
  const from=flowNodes('rec_total').filter(n=>n.value>0);
  const to=flowNodes('gasto_total',view).filter(n=>n.value>0);
  return {from,to};
}
function flowValue(amount,base,unit){
  if(unit!=='hundred')return money(amount);
  const n=100*amount/base;
  return n>0&&n<.01?'Menos de $ 0,01':'$ '+formatNumber(n,2);
}
function flowRow(row,side,state){
  const base=side==='from'?flowMap.totals.revenue:flowMap.totals.expense, active=state[side]===row.id;
  return '<button type="button" class="flow-node" data-flow-node="'+row.id+'" data-flow-side="'+side+'" data-amount="'+row.value+'" aria-expanded="'+active+'" aria-controls="flow-'+side+'-detail">'+
    '<span class="flow-node-copy"><span>'+esc(row.label)+'</span><strong>'+flowValue(row.value,base,state.unit)+'</strong></span><span class="flow-symbol" aria-hidden="true">'+(active?'−':'+')+'</span>'+
    '<span class="flow-weight" aria-hidden="true" style="--weight:'+Math.min(100,100*row.value/base).toFixed(4)+'%"></span></button>';
}
function flowDetails(row,side,state){
  const id='flow-'+side+'-detail';
  if(!row)return '<div id="'+id+'" class="flow-detail"><p class="small no-bottom">'+(side==='from'?'Elegí un recurso para ver qué incluye.':'Elegí un destino para ver su detalle.')+'</p></div>';
  const base=side==='from'?flowMap.totals.revenue:flowMap.totals.expense;
  let kids=flowNodes(row.id);
  // Un nivel más cuando el hijo único se abre (por ejemplo, transferencias nacionales).
  const lines=kids.filter(k=>k.value>0).map(k=>'<li><span>'+esc(k.label)+'</span><strong>'+flowValue(k.value,base,state.unit)+'</strong></li>').join('');
  const link=side==='to'&&state.view==='who'?'<p class="small no-bottom"><a href="'+route('presupuesto',{vista:'areas',q:row.label})+'">Abrir la ficha del área →</a></p>':'';
  return '<div id="'+id+'" class="flow-detail"><p class="eyebrow">'+(side==='from'?'Recursos 2027':'Gasto 2027')+'</p><h3>'+esc(row.label)+'</h3><p><strong>'+exactMoney(row.value)+'</strong> · '+share(row.value,base)+' '+(side==='from'?'de los recursos':'del gasto')+'.</p>'+
    (lines?'<ul class="flow-detail-list">'+lines+'</ul>':'')+link+'</div>';
}
function flowMarkup(state){
  const {from,to}=flowData(state.view), selFrom=from.find(x=>x.id===state.from), selTo=to.find(x=>x.id===state.to);
  const t=flowMap.totals;
  const toolbar=(list,action,selected,aria)=>'<div class="flow-toggles" role="group" aria-label="'+aria+'">'+Object.entries(list).map(([k,v])=>'<button type="button" data-flow-'+action+'="'+k+'" aria-pressed="'+(selected===k)+'">'+v+'</button>').join('')+'</div>';
  return '<section id="flujo-fiscal" class="section panel fiscal-flow" aria-labelledby="flow-title"><div class="flow-head"><div><p class="eyebrow">PRESUPUESTO 2027 · CIUDAD DE BUENOS AIRES</p><h2 id="flow-title">De dónde viene y a dónde va el dinero</h2><p class="muted">Tocá un recurso o un destino para abrir su detalle.</p></div></div>'+
    '<div class="flow-toolbar">'+toolbar(flowViews,'view',state.view,'Cómo mirar el gasto')+toolbar({amount:'Importes',hundred:'Cada $100'},'unit',state.unit,'Unidad de lectura')+'</div>'+
    '<p class="small flow-guidance">'+(state.unit==='hundred'?'Izquierda: de cada $100 de recursos. Derecha: de cada $100 de gasto.':'El grosor indica el monto. Todo entra a una caja común: el gráfico no asigna un impuesto a un servicio concreto.')+'</p>'+
    '<div class="flow-body"><svg class="flow-ribbons" aria-hidden="true" focusable="false"></svg><div class="flow-column flow-in"><h3>De dónde viene</h3>'+from.map(r=>flowRow(r,'from',state)).join('')+'</div>'+
    '<div class="flow-middle"><div class="flow-pool"><p class="eyebrow">CAJA DE LA CIUDAD</p><div class="pool-amount"><strong>'+money(t.revenue)+'</strong><span>Recursos</span></div><div class="pool-amount"><strong>'+money(t.expense)+'</strong><span>Gasto</span></div><p class="flow-balance"><strong>'+signedMoney(t.financialResult)+'</strong><span>Resultado financiero: equilibrio</span></p></div></div>'+
    '<div class="flow-column flow-out"><h3>'+flowHead[state.view]+'</h3>'+to.map(r=>flowRow(r,'to',state)).join('')+'</div></div>'+
    '<div class="flow-details" aria-live="polite">'+flowDetails(selFrom,'from',state)+flowDetails(selTo,'to',state)+'</div></section>';
}
function drawFlowRibbons(){
  const container=document.querySelector('.flow-body');
  if(!container||!flowState)return;
  const svg=container.querySelector('.flow-ribbons'), outer=container.getBoundingClientRect(), pool=container.querySelector('.flow-pool').getBoundingClientRect();
  if(outer.width===0||getComputedStyle(svg).display==='none'){svg.innerHTML='';return;}
  svg.setAttribute('viewBox','0 0 '+outer.width+' '+outer.height);
  const toPath=(bx,px,sy,ey,h)=>{const bx1=bx+(px-bx)*.52,px1=bx+(px-bx)*.58;
    return 'M'+bx+','+(sy-h/2)+' C'+bx1+','+(sy-h/2)+' '+px1+','+(ey-h/2)+' '+px+','+(ey-h/2)+' L'+px+','+(ey+h/2)+' C'+px1+','+(ey+h/2)+' '+bx1+','+(sy+h/2)+' '+bx+','+(sy+h/2)+' Z';
  };
  const t=flowMap.totals;
  const group=side=>{
    const incoming=side==='from', denominator=flowState.unit==='hundred'?(incoming?t.revenue:t.expense):Math.max(t.expense,t.revenue);
    const px=(incoming?pool.left:pool.right)-outer.left, room=110;
    let edge=(pool.top-outer.top)+pool.height/2-room/2;
    return [...container.querySelectorAll('[data-flow-side="'+side+'"]')].map(btn=>{
      const b=btn.getBoundingClientRect(), bx=(incoming?b.right:b.left)-outer.left, sy=b.top-outer.top+b.height/2;
      const height=Math.max(.8,room*Number(btn.dataset.amount)/denominator), ey=edge+height/2;
      edge+=height;
      return '<path class="ribbon-'+side+'" d="'+toPath(bx,px,sy,ey,height)+'"/>';
    }).join('');
  };
  svg.innerHTML=group('from')+group('to');
}
function mountFlow(){
  flowObserver?.disconnect();
  const section=document.querySelector('.flow-body');
  if(!section)return;
  const details=document.querySelector('.flow-details');
  for(const side of ['from','to']){
    const detail=document.getElementById('flow-'+side+'-detail');
    const node=section.querySelector('[data-flow-side="'+side+'"][aria-expanded=true]');
    if(stackedFlow.matches&&node)node.after(detail);
    else details.append(detail);
  }
  flowObserver=new ResizeObserver(drawFlowRibbons);
  flowObserver.observe(section);
  drawFlowRibbons();
}
stackedFlow.addEventListener('change',mountFlow);
function homeFlow(map,q){
  flowMap=map;
  const view=Object.hasOwn(flowViews,q?.get('flujo'))?q.get('flujo'):'purpose';
  flowState={view,unit:q?.get('lectura')==='100'?'hundred':'amount',from:q?.get('origen')||'',to:q?.get('destino')||''};
  const {from,to}=flowData(view);
  if(!from.some(x=>x.id===flowState.from))flowState.from='';
  if(!to.some(x=>x.id===flowState.to))flowState.to='';
  return flowMarkup(flowState);
}
function flowQuery(){
  const f=flowState;
  return {flujo:f.view,lectura:f.unit==='hundred'?'100':'pesos',...(f.from?{origen:f.from}:{}),...(f.to?{destino:f.to}:{})};
}
function flowClick(e){
  const b=e.target.closest('button');
  if(!b||!b.closest('.fiscal-flow'))return;
  let attr,value;
  if(b.dataset.flowView){attr='view';value=b.dataset.flowView;flowState.view=value;flowState.to='';}
  if(b.dataset.flowUnit){attr='unit';value=b.dataset.flowUnit;flowState.unit=value;}
  if(b.dataset.flowNode){attr='node';value=b.dataset.flowNode;const side=b.dataset.flowSide;flowState[side]=flowState[side]===value?'':value;}
  if(!attr)return;
  const previousTop=b.getBoundingClientRect().top;
  document.querySelector('.fiscal-flow').outerHTML=flowMarkup(flowState);
  choose('inicio',flowQuery());
  mountFlow();
  const target=document.querySelector('[data-flow-'+attr+'="'+value+'"]');
  target.focus({preventScroll:true});
  window.scrollBy({top:target.getBoundingClientRect().top-previousTop,behavior:'instant'});
}
