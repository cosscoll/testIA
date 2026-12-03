'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../univers/procedures'),read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const core=require(path.join(dir,'assets/incident-studio.js')),rotation=require(path.join(dir,'assets/rotation-demo.js'));
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
const flow=['block','escalate','resolve','proof','check','release'];
check(core.cases.length===6,'six cas');
for(const c of core.cases){
 const s=core.create(c.id);
 check(!core.status(s).eligible,'initial non prêt');
 for(let i=0;i<flow.length;i++){
  for(const a of flow.slice(i+1)){const prior=s.phase;check(!core.step(s,a),'saut refusé '+a);check(s.phase===prior&&!core.status(s).eligible,'phase inchangée');}
  check(core.step(s,flow[i]),'transition '+flow[i]);
  check(core.status(s).eligible===(i===5),'admissibilité stricte');
 }
 check(core.report(s).includes('Aucune décision ou autorisation réelle'),'limite');
 check(core.step(s,'reopen'),'réouverture');
 const r=core.status(s);check(!r.eligible&&!r.resolved&&!r.proof&&!r.checked&&r.cycle===2,'preuves révoquées');
 check(!core.step(s,'release'),'pas de remise après réouverture');
 for(const a of ['escalate','resolve','proof'])check(core.step(s,a),'reprise');
 check(core.step(s,'fail'),'contrôle refusé');
 check(!core.status(s).eligible&&!core.status(s).resolved&&s.cycle===3,'échec invalide preuves');
 for(const a of ['escalate','resolve','proof','check','release'])check(core.step(s,a),'seconde reprise');
 check(core.status(s).eligible,'nouvelle décision après contrôles');
 check(s.log.every((e,i)=>e.seq===i+1),'journal ordonné');
 check(!core.step(s,'constructor')&&!core.step(s,'__proto__'),'actions inconnues');
}
for(const x of ['','__proto__','constructor',null])check(core.create(x)===null,'cas invalide');
const cap=core.create('retard');for(let i=0;i<250;i++)core.step(cap,'release');check(cap.log.length===200&&!core.status(cap).eligible,'limite journal');
const full=core.create('retard');for(const a of flow)core.step(full,a);check(core.status(full).eligible,'fin avant limite');while(full.log.length<200)core.step(full,'release');check(!core.status(full).eligible&&!core.status(full).proof,'limite invalide une décision finale');check(core.report(full).includes('Limite du journal atteinte'),'limite tracée');
const normal={depart:'10:00',arrival:'16:00',duration:180,buffer:45,confirmed:true,done:true,checked:true,incident:false};
const r=rotation.evaluateRotation(normal);check(r.status==='Validable'&&r.available===360&&r.remaining===135,'rotation normale');
for(const x of [{confirmed:false},{done:false},{checked:'true'},{arrival:'09:00'},{duration:''}]){const s={...normal,...x};const v=rotation.evaluateRotation(s);check(v.status==='Invalide'&&rotation.csvRow(s,v)==='','rotation incohérente');}
check(rotation.evaluateRotation({...normal,incident:true}).status==='Bloquée','incident bloque');check(rotation.evaluateRotation({...normal,arrival:'12:30'}).status==='Bloquée','créneau insuffisant');
const html=read('atelier-incidents.html'),src=read('assets/incident-studio.js');
check(html.includes("connect-src 'none'")&&html.includes("form-action 'none'"),'CSP');check(!/<form\b|<input\b|<textarea\b/.test(html),'aucune donnée personnelle');check(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|innerHTML/.test(src),'aucune collecte');
for(const p of ['pack-conciergerie.html','exemple-procedure.html','atelier-decisions.html'])check(read(p).includes('atelier-incidents.html'),'lien '+p);
class El{constructor(){this.value='';this.textContent='';this.children=[];this.events={};this.dataset={};this.disabled=false;}addEventListener(k,fn){this.events[k]=fn;}replaceChildren(){this.children=[];}append(x){this.children.push(x);}focus(){this.focused=true;}click(){}remove(){}}
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]),nodes=Object.fromEntries(ids.map(id=>[id,new El()]));
const buttons=core.actions.map(([a])=>{const e=new El();e.dataset.incAction=a;return e});let allow=false,blobs=[],urls=0,revoked=0;
vm.runInNewContext(src,{document:{getElementById:id=>nodes[id],querySelectorAll:()=>buttons,createElement:()=>new El(),body:new El()},window:{confirm:()=>allow},URL:{createObjectURL(){urls++;return'blob:demo'},revokeObjectURL(){revoked++}},Blob:class{constructor(p){blobs.push(p[0])}},setTimeout:fn=>fn()},{timeout:2000});
const click=a=>buttons.find(b=>b.dataset.incAction===a).events.click();
check(nodes['inc-export'].disabled,'export initial');click('release');check(nodes['inc-refused'].textContent==='1'&&nodes['inc-status'].dataset.eligible==='false','refus UI');
for(const a of flow)click(a);check(nodes['inc-status'].dataset.eligible==='true','fin UI');nodes['inc-export'].events.click();check(blobs.length===1&&urls===revoked&&blobs[0].includes('REFUSÉ'),'rapport UI');
click('reopen');check(nodes['inc-status'].dataset.eligible==='false'&&nodes['inc-proof'].textContent==='Manquant','réouverture UI');
nodes['inc-case'].value='acces';nodes['inc-case'].events.change();nodes['inc-load'].events.click();check(nodes['inc-title'].textContent===core.cases[0].title,'annulation conserve');
allow=true;nodes['inc-case'].value='acces';nodes['inc-case'].events.change();nodes['inc-load'].events.click();check(nodes['inc-title'].textContent===core.cases[2].title&&nodes['inc-export'].disabled,'changement confirmé');
console.log('OK — '+n+' contrôles conciergerie : états, preuves, incidents, rotations, liens et DOM simulé.');

const res=fs.readFileSync(path.join(dir,'../../assets/resources-data.js'),'utf8'),browser={};
vm.runInNewContext(fs.readFileSync(path.join(dir,'../../assets/data.js'),'utf8'),{window:browser},{timeout:2000});
vm.runInNewContext(res,{window:browser},{timeout:2000});
check(browser.STUDIO_RESOURCES.length===45,'45 ressources');
check(browser.STUDIO_RESOURCES.some(r=>r.id==='p-incidents'&&r.url.endsWith('atelier-incidents.html')),'bibliothèque incidents');
check(browser.STUDIO_RESOURCES.some(r=>r.id==='f-transfert'&&r.url.endsWith('evaluation-transfert.html')),'bibliothèque IAgile');
const pack=read('pack-conciergerie.html');
check((pack.match(/data-review-case=/g)||[]).length===9&&pack.includes('id="pilot-count">0 / 9'),'neuf cas de recette');
const reviewNodes=Object.fromEntries(['pilot-review','pilot-count','pilot-ok','pilot-adapt','pilot-blocked','pilot-result','pilot-export','pilot-reset','pilot-feedback'].map(id=>[id,new El()]));
const rows=Array.from({length:9},(_,i)=>{const row=new El(),select=new El();row.dataset.reviewCase='Cas '+(i+1);select.value='Non testé';row.querySelector=()=>select;return row;});
reviewNodes['pilot-review'].querySelectorAll=()=>rows;let consent=false;
vm.runInNewContext(read('assets/pack-pilot-review.js'),{document:{getElementById:id=>reviewNodes[id]},window:{confirm:()=>consent}},{timeout:2000});
check(reviewNodes['pilot-count'].textContent==='0 / 9'&&reviewNodes['pilot-export'].disabled,'recette initiale');
rows[8].querySelector().value='Bloquant';rows[8].querySelector().events.change();
check(reviewNodes['pilot-count'].textContent==='1 / 9'&&reviewNodes['pilot-blocked'].textContent==='1','neuvième cas bloquant');
reviewNodes['pilot-reset'].events.click();check(rows[8].querySelector().value==='Bloquant','annulation reset');
consent=true;reviewNodes['pilot-reset'].events.click();check(rows.every(row=>row.querySelector().value==='Non testé')&&reviewNodes['pilot-count'].textContent==='0 / 9','reset confirmé');
console.log('OK — '+n+' contrôles cumulés, bibliothèque et grille de recette incluses.');
