/* IAgile — laboratoire pédagogique local, aucun CRM ni workflow connecté. */
(()=>{
'use strict';
function run(v){
 const known=['duplicate','timeout-written','timeout-empty','lookup-failed'];
 if(!known.includes(v.scenario))return null;
 const log=['Réception de la demande fictive DEMO-001.'];
 let records=v.scenario==='duplicate'?1:0;
 let attempts=0,status='';
 if(v.scenario==='duplicate'){
  if(v.key){log.push('Clé métier déjà connue : aucune nouvelle écriture.');status='Doublon évité';}
  else{attempts++;records++;log.push('Nouvelle création sans contrôle de clé.');status='Doublon créé';}
 }else{
  attempts++;
  if(v.scenario==='timeout-written'||v.scenario==='lookup-failed')records++;
  log.push('Première tentative : réponse 504. Résultat non confirmé.');
  if(!v.verify){
   attempts++;if(!v.key||records===0)records++;log.push('Relance immédiate sans vérifier le résultat distant.');if(v.key)log.push('La garantie d’unicité simulée empêche un doublon, mais le résultat n’est pas vérifié.');status=records>1?'Doublon créé':'Résultat non vérifié';
  }else if(v.scenario==='lookup-failed'){
   log.push('Lecture distante indisponible : état inconnu.');
   if(v.pause){status='Reprise suspendue';log.push('Aucune relance : transmettre au responsable.');}
   else{attempts++;if(!v.key)records++;status=records>1?'Doublon créé':'Résultat non vérifié';log.push('Relance malgré l’état inconnu.');if(v.key)log.push('Unicité simulée préservée, mais état distant toujours non confirmé.');}
  }else if(records===1){
   status='Écriture retrouvée';log.push('Lecture distante : DEMO-001 existe. Aucune nouvelle création.');
  }else if(!v.key){
   status='Reprise suspendue';log.push('Absence constatée mais aucune clé stable : préparer une reprise contrôlée.');
  }else{
   attempts++;records++;status='Reprise vérifiée';log.push('Absence confirmée dans ce scénario fictif ; reprise avec la même clé.');log.push('Lecture finale : un seul enregistrement confirmé.');
  }
 }
 const safe=['Doublon évité','Écriture retrouvée','Reprise vérifiée','Reprise suspendue'].includes(status);
 return {records,attempts,status,safe,log,passed:Boolean(v.key&&v.verify&&v.pause&&safe)};
}
const $=id=>document.getElementById(id);
const root=$('retry-lesson');if(!root)return;
const fields=['key','verify','pause'];
let last=null;
function read(){return {scenario:$('retry-scenario').value,...Object.fromEntries(fields.map(k=>[k,$('retry-'+k).checked]))}}
function invalidate(){
 last=null;$('retry-status').textContent='Lancez le test';$('retry-records').textContent='—';$('retry-attempts').textContent='—';$('retry-result').textContent='Les réglages ont changé : testez à nouveau.';$('retry-log').replaceChildren();$('retry-export').disabled=true;
}
function render(){
 const v=read(),r=run(v);if(!r){invalidate();return;}
 last={v,r};
 $('retry-status').textContent=r.status;$('retry-records').textContent=String(r.records);$('retry-attempts').textContent=String(r.attempts);
 const ul=$('retry-log');ul.replaceChildren();for(const line of r.log){const li=document.createElement('li');li.textContent=line;ul.append(li);}
 $('retry-result').textContent=r.passed?'Les trois protections sont activées et le scénario respecte le corrigé.':'Comparez la trace avec les trois protections proposées. Un résultat unique ne suffit pas à prouver la fiabilité.';
 $('retry-export').disabled=false;
}
$('retry-scenario').addEventListener('change',invalidate);
for(const k of fields)$('retry-'+k).addEventListener('change',invalidate);
$('retry-run').addEventListener('click',render);
$('retry-solution').addEventListener('click',()=>{for(const k of fields)$('retry-'+k).checked=true;render();});
$('retry-reset').addEventListener('click',()=>{for(const k of fields)$('retry-'+k).checked=false;$('retry-scenario').value='timeout-written';invalidate();});
$('retry-export').addEventListener('click',()=>{
 if(!last)return;
 const {v,r}=last;
 const report=['IAGILE — REPRISE ET DOUBLONS','Simulation pédagogique : aucun système réel connecté.','Scénario : '+v.scenario,'Protections : '+JSON.stringify(v),'Résultat : '+r.status,'Enregistrements fictifs : '+r.records,'Tentatives d’écriture : '+r.attempts,'',...r.log,'','En production : utiliser une garantie d’unicité ou d’idempotence côté système cible, vérifier les accès et les états ambigus ; un simple contrôle préalable ne protège pas contre les écritures concurrentes.'].join('\n');
 const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='iagile-reprise-workflow.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('retry-feedback').textContent='Rapport téléchargé localement.';
});
invalidate();
})();