'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../univers/formations/ressources');
const core=require(path.join(dir,'evaluation-transfert.js'));
let n=0;const check=(x,m)=>{assert.ok(x,m);n++};
check(core.tracks.length===4,'4 formations');
for(const t of core.tracks){
 check(t.cases.length===4,'4 cas');
 check(fs.existsSync(path.join(dir,t.lesson)),'leçon');
 check(fs.readFileSync(path.join(dir,t.lesson),'utf8').includes('evaluation-transfert.html#'+t.id),'lien leçon');
 check(fs.readFileSync(path.join(dir,'../formations',t.course),'utf8').includes('evaluation-transfert.html#'+t.id),'lien formation');
 const s=core.create(t.id);check(core.report(s)==='','rapport incomplet');
 for(let i=0;i<4;i++){s.index=i;const c=t.cases[i];check(c[2].length===3&&c[3]>=0&&c[3]<3&&c[4]&&c[5],'cas complet');check(!core.answer(s,3),'choix invalide');check(core.answer(s,(c[3]+1)%3),'premier essai');check(core.answer(s,c[3]),'correction');check(s.first[i]!==s.latest[i],'première réponse conservée');}
 const a=core.summary(s);check(a.first===0&&a.latest===4&&a.done===4,'scores distincts');check(core.report(s).includes('Première tentative : 0/4')&&core.report(s).includes('Après correction : 4/4'),'rapport fidèle');check(core.report(s).includes('sans certification'),'limite');
 s.index=-1;check(!core.answer(s,0),'index invalide');check(core.create(t.id).first.every(x=>x===null),'reset');
}
for(const bad of ['__proto__','constructor','',null])check(core.create(bad)===null,'id invalide');
const html=fs.readFileSync(path.join(dir,'evaluation-transfert.html'),'utf8'),js=fs.readFileSync(path.join(dir,'evaluation-transfert.js'),'utf8');check(html.includes("connect-src 'none'")&&html.includes("form-action 'none'"),'CSP');check(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|innerHTML/.test(js),'aucune collecte');check(!/<form\b|<input\b|<textarea\b/.test(html),'aucune saisie personnelle');console.log('OK — '+n+' contrôles moteur et intégration des évaluations IAgile.');

const sequences=core.tracks.map(t=>t.cases.map(c=>c[3]).join(','));
check(new Set(sequences).size===4,'ordres distincts');
for(const t of core.tracks)check(new Set(t.cases.map(c=>c[3])).size===3,'positions diversifiées');
const vm=require('node:vm');
class El{constructor(){this.value='';this.textContent='';this.children=[];this.events={};this.attrs={};this.disabled=false;}addEventListener(k,fn){this.events[k]=fn}replaceChildren(){this.children=[]}append(e){this.children.push(e)}setAttribute(k,v){this.attrs[k]=v}focus(){this.focused=true}click(){this.clicked=true}remove(){}}
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]),nodes=Object.fromEntries(ids.map(id=>[id,new El()]));let confirm=false,blobs=[],urls=0,revoked=0;
vm.runInNewContext(js,{document:{getElementById:id=>nodes[id],createElement:()=>new El(),body:new El()},location:{hash:'#agents'},window:{confirm:()=>confirm},URL:{createObjectURL(){urls++;return 'blob:demo'},revokeObjectURL(){revoked++}},Blob:class{constructor(parts){blobs.push(parts[0])}},setTimeout:fn=>fn()},{timeout:2000});
check(nodes['transfer-active'].textContent==='Agents personnalisés','hash');check(nodes['transfer-export'].disabled,'initial');
for(let i=0;i<4;i++){const c=core.tracks[1].cases[i];nodes['transfer-options'].children[(c[3]+1)%3].events.click();nodes['transfer-options'].children[c[3]].events.click();check(nodes['transfer-first'].textContent==='0 / 4','first');check(nodes['transfer-latest'].textContent===(i+1)+' / 4','latest');if(i<3)nodes['transfer-next'].events.click();}
check(!nodes['transfer-export'].disabled,'ready');nodes['transfer-export'].events.click();check(blobs.length===1&&urls===revoked&&blobs[0].includes('Première tentative : 0/4'),'export');
nodes['transfer-track'].value='auto';nodes['transfer-track'].events.change();nodes['transfer-load'].events.click();check(nodes['transfer-active'].textContent==='Agents personnalisés','cancel');
confirm=true;nodes['transfer-track'].value='auto';nodes['transfer-track'].events.change();nodes['transfer-load'].events.click();check(nodes['transfer-active'].textContent==='Automatiser une tâche'&&nodes['transfer-export'].disabled,'change');
check(nodes['transfer-first'].textContent==='0 / 4'&&nodes['transfer-latest'].textContent==='0 / 4','reset');
console.log('OK — '+n+' contrôles cumulés moteur, intégration et DOM simulé.');
