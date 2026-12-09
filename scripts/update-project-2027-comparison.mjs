import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=path.join(root,'data/budget/2027/comparison-2026.json');
const d=JSON.parse(fs.readFileSync(file,'utf8'));
// Fuente única: la inflación promedio anual 2027/2026 de la serie histórica .
const prices=JSON.parse(fs.readFileSync(path.join(root,'data/history/execution-history.json'),'utf8')).priceAdjustment;
if(prices.assumptionType!=='annualAverage')throw Error('La serie histórica no usa inflación promedio anual');
const rate=prices.assumptions['2027'],factor=1+rate;
if(!Number.isFinite(rate)||factor<=0)throw Error('Deflactor inválido');
if(Math.abs(prices.annualAverage['2027']/prices.annualAverage['2026']-factor)>1e-12)throw Error('El factor no coincide con la serie histórica');
const percent=new Intl.NumberFormat('es-AR',{style:'percent',maximumFractionDigits:1}).format(rate);
const formula='(Proyecto 2027 / Presupuesto 2026 / '+String(factor).replace('.',',')+' − 1) × 100';
d.deflator={indicator:'Inflación promedio anual 2027 proyectada en el Presupuesto Nacional 2027 (Gobierno Nacional), aplicada al promedio del IPCBA 2027 contra 2026',year:2027,percentage:Math.round(rate*1000)/10,rate,factor,
 basis:'annual-average',source:'Presupuesto Nacional 2027 (Gobierno Nacional): inflación promedio anual proyectada para 2027',
 sourceType:'official-projection',verificationStatus:'scenario',reference:'Inflación promedio anual 2027: '+percent,pdfPage:null,
 formula,
 historySource:'data/history/execution-history.json · priceAdjustment.annualAverage 2027/2026',
 limitation:'Proyección oficial nacional de inflación promedio anual, no inflación observada. Se aplica como supuesto al promedio del IPCBA; es el mismo ajuste que usa la serie de Evolución.'};
d.inflationAdjusted=true;d.defaultDisplay='real';
d.adjustedUnit='ARS a precios de 2026 · ajuste con inflación promedio anual estimada';
d.method='Dos autorizaciones anuales del mismo universo fiscal. Proyecto 2027 frente al presupuesto 2026 vigente al '+String(d.referenceDate).split('-').reverse().join('/')+'. Variación real estimada = '+formula+', con inflación promedio anual estimada de '+percent+' para 2027. Se conserva también la lectura nominal. No compara ejecuciones ni utiliza inflación observada.';
d.totals.nominalVariationPct=(d.totals.project/d.totals.reference-1)*100;
d.totals.projectAdjusted=d.totals.project/factor;
d.totals.realDifference=d.totals.projectAdjusted-d.totals.reference;
d.totals.realVariationPct=(d.totals.projectAdjusted/d.totals.reference-1)*100;
for(const rows of Object.values(d.groups))for(const r of rows){
 r.projectAdjusted=r.project/factor;r.realDifference=r.projectAdjusted-r.reference;
 r.realVariationPct=r.reference?(r.projectAdjusted/r.reference-1)*100:null;
}
fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n');
console.log(JSON.stringify({inflation:rate,nominalVariationPct:d.totals.nominalVariationPct,realVariationPct:d.totals.realVariationPct}));
