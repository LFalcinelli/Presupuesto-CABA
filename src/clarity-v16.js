'use strict';
// v16 · Claridad: estado legislativo del Presupuesto 2027 y un solo desplegable de detalle por bloque.
// Sólo reorganiza el marcado ya generado: no cambia importes, fuentes ni cálculos.
function budgetStageDate(date){return date?date.split('-').reverse().slice(0,2).join('/'):'';}
// Lowercases only the first letter, so proper nouns such as «Legislatura» keep their capital.
function budgetStageInline(text){return text.charAt(0).toLowerCase()+text.slice(1);}
function budgetStageSentence(stage){return budgetStageInline(stage.label)+' · '+budgetStageInline(stage.pending);}
function budgetStageStrip(){
 const stage=state.config.budgetStage;if(!stage)return '';
 return `<div class="budget-stage" role="note"><p class="eyebrow">Estado del trámite</p><ol>${stage.steps.map(s=>`<li class="${s.date?'is-done':'is-pending'}"><strong>${s.date?budgetStageDate(s.date):'Pendiente'}</strong><span>${E(s.label)}</span>${s.detail?`<small>${E(s.detail)}</small>`:''}</li>`).join('')}</ol><a href="${E(stage.url)}" target="_blank" rel="noopener">Expediente 3083-J-2026 en la Legislatura ↗</a></div>`;
}
// Moves the content of `source` (without its summary) into `target` and removes `source`.
function mergeDetails(target,source,{prepend=false,summary=null}={}){
 if(!target||!source||target===source)return;
 const parts=[...source.childNodes].filter(n=>!(n.nodeType===1&&n.tagName==='SUMMARY'));
 const anchor=target.querySelector(':scope>summary');
 if(prepend&&anchor)anchor.after(...parts);else target.append(...parts);
 if(source.open)target.open=true;
 source.remove();
 if(summary&&anchor)anchor.textContent=summary;
}
Site.markupPasses.push(function clarityV16Pass(t,view){
 const root=t.content,stage=state.config.budgetStage;
 // 1. Estado legislativo del Presupuesto 2027.
 if(stage){
  const request=root.querySelector('.hero-request');
  const eyebrow=request?.querySelector(':scope>.eyebrow');
  if(eyebrow&&/PENDIENTE DE APROBACI/i.test(eyebrow.textContent)){
   eyebrow.textContent=(stage.label+' · '+stage.pending).toUpperCase();
   const bonds=stage.providerBonds;
   // A div, not a p: the hero keeps a single descriptive paragraph.
   request.querySelector(':scope>p:not(.eyebrow)')?.insertAdjacentHTML('afterend',`<div class="budget-stage-note">La comisión mantuvo los totales del proyecto y sumó la autorización para emitir hasta ${short(bonds.extension)} más en bonos para cancelar deudas con proveedores.</div>`);
  }
  for(const jump of root.querySelectorAll('.home-project-jump>p'))if(/pendiente de aprobaci/i.test(jump.textContent))jump.textContent='Proyecto 2027 · '+budgetStageSentence(stage);
  if(view==='project'){
   const unit=root.querySelector('.project-page .chart-unit');
   if(unit&&/pendiente de aprobaci/i.test(unit.textContent)){
    unit.textContent='Proyecto del Poder Ejecutivo · '+budgetStageSentence(stage);
    if(state.projectTab==='summary'&&!root.querySelector('.budget-stage'))unit.insertAdjacentHTML('afterend',budgetStageStrip());
   }
  }
 }
 // 2. Un solo desplegable de detalle por bloque.
 for(const panel of root.querySelectorAll('.fiscal-flow-panel,section')){
  const steps=panel.querySelector(':scope .fiscal-steps-disclosure'),account=panel.querySelector(':scope .fiscal-account-detail:not(.fiscal-steps-disclosure)');
  if(steps&&account&&steps.closest('section')===account.closest('section')){
   steps.classList.add('fiscal-account-detail');
   mergeDetails(steps,account,{summary:'Ver la cuenta paso a paso e importes completos'});
  }
 }
 for(const map of root.querySelectorAll('.fiscal-map')){
  const method=map.querySelector('.fm-method>details'),table=map.querySelector('.fm-data-table');
  if(method&&table)mergeDetails(table,method,{prepend:true,summary:'Cómo leer el mapa y verlo como tabla'});
 }
 for(const usd of root.querySelectorAll('.usd-history')){
  const values=usd.querySelector('.usd-exact-table');
  const method=[...usd.querySelectorAll('details')].find(d=>d!==values&&/Cómo se hizo la comparación/.test(d.querySelector(':scope>summary')?.textContent||''));
  if(values&&method)mergeDetails(values,method,{summary:'Todos los valores y cómo se hizo la comparación'});
 }
});
