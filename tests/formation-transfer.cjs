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
