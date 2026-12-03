/* Démonstration publique, données fictives uniquement. Aucun appel réseau. */
(()=>{'use strict';
function evaluateRotation(s){
 const parse=t=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)?Number(t.slice(0,2))*60+Number(t.slice(3)):NaN;
 const depart=parse(s.depart),arrival=parse(s.arrival),duration=Number(s.duration),buffer=Number(s.buffer);
 const errors=[];
 if(['confirmed','done','checked','incident'].some(k=>typeof s[k]!=='boolean'))errors.push('Les états de suivi doivent être explicites.');
 if((s.done&&!s.confirmed)||(s.checked&&!s.done))errors.push('États incompatibles : confirmer la mission, terminer la prestation, puis contrôler.');
 if(!Number.isFinite(depart)||!Number.isFinite(arrival)||arrival<=depart)errors.push('Les heures doivent décrire une rotation sur la même journée, avec arrivée après départ.');
 if(String(s.duration??'').trim()===''||String(s.buffer??'').trim()===''||!Number.isInteger(duration)||duration<15||duration>480||!Number.isInteger(buffer)||buffer<0||buffer>120)errors.push('Durée de prestation : 15 à 480 min ; marge : 0 à 120 min.');
 if(errors.length)return {status:'Invalide',available:null,remaining:null,alerts:errors};
 const available=arrival-depart,remaining=available-duration-buffer;
 if(remaining<0)errors.push('Créneau insuffisant : replanifier avec le coordinateur.');
 if(!s.confirmed)errors.push('Mission non confirmée : obtenir un accord explicite de l’intervenant.');
 if(!s.done)errors.push('Prestation non terminée : attendre le retour de l’intervenant.');
 if(!s.checked)errors.push('Contrôle du logement non validé : demander une vérification distincte.');
 if(s.incident)errors.push('Incident bloquant : transmettre au responsable et attendre sa résolution.');
 const status=s.incident||remaining<0?'Bloquée':!s.confirmed?'À confirmer':!s.done?'À réaliser':!s.checked?'À contrôler':'Validable';
 return {status,available,remaining,alerts:errors};
}
function csvRow(s,r){
 if(r.status==='Invalide')return '';
 const fields=['Logement fictif','Départ','Arrivée','Prestation min','Marge min','Créneau min','Solde min','Mission confirmée','Prestation terminée','Contrôle validé','Incident bloquant','Statut pédagogique'];
 const yes=b=>b?'Oui':'Non';
 const values=['LOGEMENT-DEMO',s.depart,s.arrival,s.duration,s.buffer,r.available,r.remaining,yes(s.confirmed),yes(s.done),yes(s.checked),yes(s.incident),r.status];
 const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 return '\ufeff'+fields.map(quote).join(';')+'\r\n'+values.map(quote).join(';')+'\r\n';
}
if(typeof module!=='undefined'&&module.exports)module.exports={evaluateRotation,csvRow};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const form=$('rotation-demo-form');if(!form)return;
const fields=['depart','arrival','duration','buffer','confirmed','done','checked','incident'];
const initial={"depart":"10:00","arrival":"16:00","duration":180,"buffer":45,"confirmed":true,"done":true,"checked":true,"incident":false};
function state(){return Object.fromEntries(fields.map(k=>[k,typeof initial[k]==='boolean'?$('rot-'+k).checked:$('rot-'+k).value]));}
function apply(s){for(const k of fields){const el=$('rot-'+k);if(typeof s[k]==='boolean')el.checked=s[k];else el.value=s[k];}render();}
function render(){
 const s=state(),r=evaluateRotation(s);
 $('rot-status').textContent=r.status;
 $('rot-window').textContent=r.available===null?'—':r.available+' min';
 $('rot-balance').textContent=r.remaining===null?'—':r.remaining+' min';
 const ul=$('rot-alerts');ul.replaceChildren();
 for(const a of r.alerts.length?r.alerts:['Tous les contrôles pédagogiques sont renseignés. La décision réelle appartient au responsable.']){
  const li=document.createElement('li');li.textContent=a;ul.append(li);
 }
 $('rot-export').disabled=r.status==='Invalide';
 return {s,r};
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',render);form.addEventListener('change',render);
$('rot-normal').addEventListener('click',()=>apply(initial));
$('rot-tight').addEventListener('click',()=>apply({...initial,arrival:'12:30',done:false,checked:false}));
$('rot-incident-case').addEventListener('click',()=>apply({...initial,incident:true,checked:false}));
$('rot-export').addEventListener('click',()=>{
 const {s,r}=render();if(r.status==='Invalide')return;
 const url=URL.createObjectURL(new Blob([csvRow(s,r)],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='studio-ia-rotation-fictive.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('rot-feedback').textContent='CSV fictif téléchargé sur votre appareil. Aucun envoi.';
});
render();
})();