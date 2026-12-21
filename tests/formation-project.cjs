'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../univers/formations/ressources'),core=require(path.join(dir,'projet-pratique.js'));
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
check(core.tracks.length===4,'4 projets');
check(new Set(Object.values(core.trials).flat()).size===16,'16 exercices distincts');
for(const t of core.tracks){
 const sample=core.create(t.id);
 const destination=target=>check(core.nextAction(sample).target===target,'destination '+t.id+' '+target);
 destination('project-name');sample.title='Exemple';
 for(let i=0;i<4;i++){
  destination('work-'+i);
  core.edit(sample,i,'work','Livrable');destination('proof-'+i);
  core.edit(sample,i,'proof','Preuve');destination('state-'+i);
  core.edit(sample,i,'state','reviewed');
 }
 destination('project-export');
 const txt=core.report(sample);
 check(core.trials[t.id].every(x=>txt.includes(x)),'exercices dans le rapport');
 core.edit(sample,0,'work','Version suivante');
 core.edit(sample,3,'state','blocked');destination('state-3');
 core.edit(sample,3,'state','doing');destination('state-0');
 check(core.report(sample).includes(core.nextAction(sample).label),'prochaine action exportée');
}
for(const t of core.tracks){
 check(t.steps.length===4&&t.steps.every(d=>d.length===6),'livrables');
 check(fs.readFileSync(path.join(dir,'../formations',t.course),'utf8').includes('projet-pratique.html#'+t.id),'lien formation');
 const s=core.create(t.id);check(!core.summarize(s).ready,'initial non prêt');check(!core.edit(s,0,'state','reviewed'),'preuve absente');
 s.title='Projet fictif';
 for(let i=0;i<4;i++){
  check(core.edit(s,i,'work','Livrable fictif '+i),'travail');
  check(!core.edit(s,i,'state','reviewed'),'preuve manquante');
  check(core.edit(s,i,'proof','Référence déclarée '+i),'preuve');
  check(core.edit(s,i,'state','reviewed'),'relecture');
  check(core.summarize(s).ready===(i===3),'bilan strict');
 }
 check(core.report(s).includes('revue externe nécessaire'),'rapport prudent');
 const restored=core.importJson(JSON.stringify(s));check(JSON.stringify(restored)===JSON.stringify(s),'reprise');
 check(core.edit(s,2,'proof','Nouvelle référence'),'modification');
 check(s.steps[2].state==='doing'&&!core.summarize(s).ready,'preuve modifiée invalide relecture');
 check(core.edit(s,2,'state','blocked')&&core.summarize(s).blocked===1,'blocage');
 check(!core.edit(s,2,'work','x'.repeat(1801)),'limite');
 check(!core.edit(s,2,'state','constructor')&&!core.edit(s,-1,'state','todo'),'rejet');
}
for(const raw of [null,{}, {schema:2,id:'3d'}, {...core.create('3d'),id:'__proto__'}, {...core.create('3d'),steps:[]}, {...core.create('3d'),steps:[{work:'',proof:'',state:'reviewed'},...core.create('3d').steps.slice(1)]}]){
 let failed=false;try{core.importJson(JSON.stringify(raw));}catch{failed=true;}check(failed,'import invalide');
}
for(const str of ['{',' '.repeat(40001)]){let failed=false;try{core.importJson(str)}catch{failed=true}check(failed,'format ou taille');}
const html=fs.readFileSync(path.join(dir,'projet-pratique.html'),'utf8'),js=fs.readFileSync(path.join(dir,'projet-pratique.js'),'utf8');
check(html.includes("connect-src 'none'")&&html.includes("form-action 'none'"),'CSP');check(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|innerHTML/.test(js),'aucun réseau');console.log('OK — '+n+' contrôles moteur et intégration des projets IAgile.');

async function interactions(){
 const vm=require('node:vm'),nodes={};
 class El{
  constructor(){this.value='';this.textContent='';this.children=[];this.events={};this.disabled=false;this.files=[];}
  set id(v){this._id=v;nodes[v]=this;}get id(){return this._id;}
  append(...x){this.children.push(...x);}replaceChildren(){this.children=[];}
  addEventListener(k,fn){this.events[k]=fn;}setAttribute(){}focus(){this.focused=true;}click(){}remove(){}
 }
 for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes[id]=new El();
 const $=id=>nodes[id],body=new El();let allow=false,files=[],urls=0,revoked=0;
 vm.runInNewContext(js,{document:{getElementById:$,createElement:()=>new El(),body},location:{hash:'#agents'},window:{confirm:()=>allow},URL:{createObjectURL(b){files.push(b.content);urls++;return'blob:demo'},revokeObjectURL(){revoked++}},Blob:class{constructor(parts){this.content=parts[0]}},setTimeout:fn=>fn()},{timeout:2000});
 const input=(id,value,event='input')=>{$(id).value=value;return $(id).events[event]();};
 check($('project-active').textContent===core.tracks[1].project,'deep link');
 check($('project-export').disabled&&$('project-json').disabled,'exports initiaux');
 $('project-next').events.click();check($('project-name').focused,'focus nom');
 input('state-0','reviewed','change');check($('state-0').value==='todo','refus étape vide');
 input('project-name','Projet fictif');
 for(let i=0;i<4;i++){input('work-'+i,'Livrable '+i);input('proof-'+i,'Preuve '+i);input('state-'+i,'reviewed','change');}
 check($('project-progress').textContent.startsWith('4 / 4')&&$('project-result').textContent.includes('revue externe'),'quatre étapes relues');
 $('project-next').events.click();check($('project-export').focused,'focus export');
 $('project-export').events.click();$('project-json').events.click();
 check(files.length===2&&urls===revoked&&files[0].includes('déclaré relu'),'exports');
 const saved=files[1];input('proof-1','Preuve modifiée');check($('state-1').value==='doing','modification invalide');
 input('project-name','Autre projet');check($('project-progress').textContent.startsWith('0 / 4'),'renommage invalide');
 input('project-track','auto','change');$('project-load').events.click();check($('project-active').textContent===core.tracks[1].project,'changement annulé');
 $('project-import').files=[{size:saved.length,text:async()=>saved}];await $('project-import').events.change();
 check($('project-name').value==='Autre projet'&&$('project-message').textContent.includes('annulé'),'import annulé');
 allow=true;$('project-import').files=[{size:saved.length,text:async()=>saved}];await $('project-import').events.change();
 check($('project-progress').textContent.startsWith('4 / 4')&&$('project-name').value==='Projet fictif','reprise exacte');
 let finish;$('project-import').files=[{size:saved.length,text:()=>new Promise(r=>finish=r)}];const late=$('project-import').events.change();input('work-0','Modification récente');finish(saved);await late;
 check($('work-0').value==='Modification récente'&&$('state-0').value==='doing','import tardif ignoré');
 $('project-import').files=[{size:40001,text:async()=>saved}];await $('project-import').events.change();check($('project-message').textContent.includes('trop volumineux'),'limite fichier');
 $('project-import').files=[{size:2,text:async()=>'{'}];await $('project-import').events.change();check($('project-message').textContent.includes('Import refusé')&&$('work-0').value==='Modification récente','import invalide conserve');
 allow=false;$('project-reset').events.click();check($('work-0').value==='Modification récente','reset annulé');
 allow=true;$('project-reset').events.click();check($('project-name').value===''&&$('project-json').disabled,'reset confirmé');
 input('project-track','quotidien','change');$('project-load').events.click();check($('project-active').textContent===core.tracks[3].project,'autre parcours');
 console.log('OK — '+n+' contrôles cumulés moteur, intégration et interactions simulées.');
}
interactions().catch(e=>{console.error(e);process.exitCode=1;});
