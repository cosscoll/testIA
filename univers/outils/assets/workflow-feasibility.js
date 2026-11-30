/* Estimation pédagogique locale. Aucun lancement de workflow, aucune donnée envoyée. */
(()=>{
'use strict';
function evaluate(v){
 const limits={runs:[1,10000],manual:[1,1440],review:[0,1440],exceptions:[0,100],rework:[0,1440],maintenance:[0,10080],setup:[0,600]};
 const n={};
 for(const [key,[min,max]] of Object.entries(limits)){
  if(String(v[key]??'').trim()==='')return null;
  const x=Number(v[key]);if(!Number.isFinite(x)||x<min||x>max||((key==='runs'||key==='exceptions')&&!Number.isInteger(x)))return null;
  n[key]=x;
 }
 const before=n.runs*n.manual,after=n.runs*(n.review+n.exceptions/100*n.rework)+n.maintenance;
 const net=before-after;
 const ready=Boolean(v.stable&&v.owner&&v.permissions&&v.rollback);
 return {before,after,net,payback:net>0?n.setup*60/net:null,status:!ready?'À cadrer':net<=0?'Gain non démontré':'Candidat à un pilote',ready};
}
const $=id=>document.getElementById(id);
const form=$('feasibility-form');if(!form)return;
const initial={"runs":20,"manual":15,"review":4,"exceptions":10,"rework":10,"maintenance":30,"setup":4,"stable":true,"owner":true,"permissions":true,"rollback":true};
const keys=Object.keys(initial);
const read=()=>Object.fromEntries(keys.map(k=>[k,typeof initial[k]==='boolean'?$('feas-'+k).checked:$('feas-'+k).value]));
const format=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(n);
function render(){
 const r=evaluate(read());
 $('feas-status').textContent=r?r.status:'Valeurs invalides';
 $('feas-before').textContent=r?format(r.before/60)+' h / semaine':'—';
 $('feas-after').textContent=r?format(r.after/60)+' h / semaine':'—';
 $('feas-net').textContent=r?format(r.net/60)+' h / semaine':'—';
 $('feas-payback').textContent=r?.payback!=null?format(r.payback)+' semaines':'Non estimable';
 $('feas-advice').textContent=!r?'Renseignez tous les champs dans les limites indiquées.':!r.ready?'Complétez les quatre prérequis avant un pilote, même si le gain paraît favorable.':r.net<=0?'Le temps de revue, de reprise et de maintenance annule le gain estimé. Simplifiez le processus avant de l’automatiser.':'Le scénario peut justifier un essai limité, avec mesures réelles et validation humaine. Ce n’est pas une autorisation de déploiement.';
 $('feas-export').disabled=!r;
 return r;
}
function apply(v){for(const k of keys){const e=$('feas-'+k);if(typeof v[k]==='boolean')e.checked=v[k];else e.value=v[k];}render();}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',render);form.addEventListener('change',render);
$('feas-normal').addEventListener('click',()=>apply(initial));
$('feas-low').addEventListener('click',()=>apply({...initial,runs:2,review:12,exceptions:30}));
$('feas-risk').addEventListener('click',()=>apply({...initial,permissions:false,rollback:false}));
$('feas-export').addEventListener('click',()=>{
 const r=render();if(!r)return;
 const v=read();
 const text=['STUDIO IA — ESTIMATION PÉDAGOGIQUE D’AUTOMATISATION','Hypothèses : '+JSON.stringify(v),'Temps manuel : '+format(r.before)+' min/semaine','Temps restant : '+format(r.after)+' min/semaine','Gain net : '+format(r.net)+' min/semaine','Retour sur temps de préparation : '+(r.payback===null?'non estimable':format(r.payback)+' semaines'),'Statut : '+r.status,'Aucune automatisation exécutée. Estimation à valider par mesure réelle ; coûts financiers non inclus.'].join('\n');
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='studio-ia-etude-automatisation.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('feas-feedback').textContent='Étude téléchargée localement. Aucun envoi.';
});
render();
})();