'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../univers/formations/ressources'),core=require(path.join(dir,'projet-pratique.js'));
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
check(core.tracks.length===4,'4 projets');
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
