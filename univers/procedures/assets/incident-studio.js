/* Studio IA / Conciergerie : simulation locale uniquement. Aucun ordre réel. */
(()=>{
'use strict';
const cases=[{"id":"retard","title":"Intervenant non confirmé","label":"Coordination","observation":"La mission de rotation a été proposée. Aucun intervenant n'a confirmé son acceptation.","owner":"Coordinateur habilité","resolution":"Un remplaçant habilité a accepté le créneau ; la prestation est déclarée terminée dans le jeu fictif.","proof":"Acceptation explicite, créneau réévalué et retour de fin de mission.","check":"Contrôleur distinct désigné : état du logement et créneau d'arrivée vérifiés."},{"id":"menage","title":"Contrôle qualité non conforme","label":"Qualité","observation":"Le contrôle de fin de ménage relève une zone non traitée. L'arrivée est annoncée dans deux heures.","owner":"Responsable qualité","resolution":"Une reprise autorisée a été effectuée par l'intervenant désigné.","proof":"Retour de reprise daté et référence fictive de la zone contrôlée.","check":"Nouveau contrôle indépendant de la zone et des critères de préparation."},{"id":"acces","title":"Accès au logement non vérifié","label":"Accès","observation":"Le dispositif d'accès ne fonctionne pas lors du contrôle. Aucun accès alternatif n'a été confirmé.","owner":"Responsable des accès","resolution":"Le responsable habilité déclare une solution d'accès autorisée et contrôlée ; aucun code ou identifiant n'est saisi ici.","proof":"Référence de validation du dispositif, sans conserver de secret d'accès.","check":"Essai du parcours d'accès par une personne habilitée, sans divulgation de code."},{"id":"linge","title":"Linge manquant","label":"Approvisionnement","observation":"Le nombre de jeux de linge disponibles ne permet pas de satisfaire la réservation fictive.","owner":"Coordinateur logistique","resolution":"Le complément a été livré et le stock utile a été recompté.","proof":"Quantité attendue et quantité reçue rapprochées dans le registre fictif.","check":"Contrôle des couchages prévus et des quantités réellement disponibles."},{"id":"technique","title":"Anomalie technique à arbitrer","label":"Sécurité","observation":"Un signalement technique potentiellement dangereux est reçu. La cause et la gravité ne sont pas confirmées.","owner":"Responsable habilité et professionnel compétent","resolution":"Dans cette fiction seulement, le responsable confirme la prise en charge par un professionnel compétent et son avis favorable. Aucun geste technique n'est simulé.","proof":"Référence fictive d'un avis professionnel et décision du responsable ; aucune autorisation réelle.","check":"Vérification que l'avis favorable couvre l'anomalie et qu'aucune restriction ne subsiste. En réalité, suivre les consignes d'urgence du site et les professionnels habilités."},{"id":"horaire","title":"Arrivée avancée","label":"Planning","observation":"L'horaire d'arrivée est avancé après une première planification. La marge disponible doit être recalculée.","owner":"Coordinateur de rotation","resolution":"Un nouveau créneau réalisable et une nouvelle confirmation explicite ont été enregistrés dans le scénario.","proof":"Horaires révisés, marge de sécurité et acceptation de la mission.","check":"Vérifier le logement, le nouvel horaire et la transmission du statut au coordinateur."}];
const actions=[
 ['block','Bloquer la disponibilité'],['escalate','Transmettre au responsable habilité'],['resolve','Enregistrer la résolution fictive'],['proof','Vérifier le justificatif'],['check','Contrôle distinct conforme'],['fail','Contrôle distinct non conforme'],['release','Soumettre à la décision finale fictive'],['reopen','Nouvelle anomalie : rouvrir']
];
const phases=['detected','blocked','escalated','resolved','proven','checked','reviewed'];
const labels={detected:'Incident détecté — non prêt',blocked:'Disponibilité bloquée',escalated:'Incident transmis',resolved:'Résolution déclarée — justificatif manquant',proven:'Justificatif vérifié — contrôle restant',checked:'Contrôle conforme — arbitrage restant',reviewed:'Remise en service admissible dans la fiction'};
const lookup=id=>cases.find(c=>c.id===id)||null;
const create=id=>lookup(id)?{id,phase:'detected',cycle:1,log:[{seq:1,cycle:1,action:'init',accepted:true,detail:'Incident fictif détecté ; logement non prêt.'}],attempts:0,rejected:0}:null;
function step(state,action){
 const c=lookup(state?.id);if(!c||!phases.includes(state.phase)||!actions.some(a=>a[0]===action)||state.log.length>=200)return false;
 const p=state.phase;
 let next=null,detail='';
 if(action==='block'&&p==='detected'){next='blocked';detail='Disponibilité bloquée ; aucune annonce de logement prêt.';}
 if(action==='escalate'&&p==='blocked'){next='escalated';detail='Transmission fictive : '+c.owner+'.';}
 if(action==='resolve'&&p==='escalated'){next='resolved';detail=c.resolution;}
 if(action==='proof'&&p==='resolved'){next='proven';detail=c.proof;}
 if(action==='check'&&p==='proven'){next='checked';detail=c.check;}
 if(action==='fail'&&p==='proven'){next='blocked';detail='Contrôle non conforme : résolution et justificatif invalidés pour cette reprise. Nouvelle escalade nécessaire.';}
 if(action==='release'&&p==='checked'){next='reviewed';detail='Le responsable fictif confirme le dossier admissible. Aucune remise en service réelle.';}
 if(action==='reopen'&&p!=='detected'&&p!=='blocked'){next='blocked';detail='Nouvelle anomalie : résolution, justificatif, contrôle et décision précédents invalidés.';}
 const accepted=next!==null;
 state.attempts++;
 if(!accepted){state.rejected++;detail='Action refusée : '+labels[p]+'. Respectez les étapes et les preuves nécessaires.';}
 if(accepted&&(action==='fail'||action==='reopen'))state.cycle++;
 if(accepted)state.phase=next;
 if(state.log.length===199){state.phase='blocked';state.cycle++;detail+=' Limite du journal atteinte : dossier bloqué, aucune décision finale maintenue.';}
 state.log.push({seq:state.log.length+1,cycle:state.cycle,action,accepted,detail});
 return accepted;
}
function status(s){
 if(!lookup(s?.id)||!phases.includes(s.phase))return null;
 return {label:labels[s.phase],eligible:s.phase==='reviewed',resolved:['resolved','proven','checked','reviewed'].includes(s.phase),proof:['proven','checked','reviewed'].includes(s.phase),checked:['checked','reviewed'].includes(s.phase),cycle:s.cycle,attempts:s.attempts,rejected:s.rejected};
}
function report(s){
 const c=lookup(s?.id),r=status(s);if(!c||!r)return '';
 return ['STUDIO IA — INCIDENT CONCIERGERIE / SIMULATION UNIQUEMENT','Cas : '+c.title,'Observation : '+c.observation,'Responsable prévu : '+c.owner,'Statut pédagogique : '+r.label,'Cycle : '+r.cycle,'Décisions tentées : '+r.attempts+' ; refusées : '+r.rejected,'Résolution : '+(r.resolved?'déclarée':'non confirmée'),'Justificatif : '+(r.proof?'vérifié dans la fiction':'manquant'),'Contrôle distinct : '+(r.checked?'conforme dans la fiction':'non confirmé'),'','JOURNAL FICTIF',...s.log.map(e=>e.seq+' / cycle '+e.cycle+' / '+(e.accepted?'ACCEPTÉ':'REFUSÉ')+' / '+(actions.find(a=>a[0]===e.action)?.[1]||'Détection')+' — '+e.detail),'','Aucune décision ou autorisation réelle. Ne pas utiliser ce rapport comme preuve de disponibilité, de sécurité ou de conformité.'].join('\n');
}
if(typeof module!=='undefined'&&module.exports)module.exports={cases,actions,create,step,status,report};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),root=$('incident-studio');if(!root)return;
const select=$('inc-case'),load=$('inc-load');let state=create('retard');
function el(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function render(){
 const c=lookup(state.id),r=status(state);
 $('inc-title').textContent=c.title;$('inc-observation').textContent=c.observation;$('inc-owner').textContent=c.owner;
 $('inc-status').textContent=r.label;$('inc-status').dataset.eligible=String(r.eligible);
 $('inc-cycle').textContent=String(r.cycle);$('inc-refused').textContent=String(r.rejected);
 $('inc-resolved').textContent=r.resolved?'Confirmée dans le scénario':'Non confirmée';
 $('inc-proof').textContent=r.proof?'Vérifié dans le scénario':'Manquant';
 $('inc-check').textContent=r.checked?'Conforme dans le scénario':'Non confirmé';
 const list=$('inc-log');list.replaceChildren();
 for(const e of state.log){const li=el('li',e.seq+' · Cycle '+e.cycle+' · '+(e.accepted?'Accepté : ':'Refusé : ')+e.detail);li.dataset.accepted=String(e.accepted);list.append(li);}
 $('inc-export').disabled=state.attempts===0;
 $('inc-limit').hidden=state.log.length<200;
 for(const b of document.querySelectorAll('[data-inc-action]'))b.disabled=state.log.length>=200;
 load.disabled=!lookup(select.value)||select.value===state.id;
}
function replace(id){
 if(!lookup(id))return;
 if(state.attempts&&!window.confirm('Effacer le journal de cette simulation ? Exportez-le avant de changer ou réinitialiser.')){select.value=state.id;render();return;}
 state=create(id);select.value=id;$('inc-announcement').textContent='Nouveau journal fictif.';render();$('inc-title').focus();
}
select.disabled=false;select.value=state.id;select.addEventListener('change',()=>{load.disabled=!lookup(select.value)||select.value===state.id;});
load.addEventListener('click',()=>replace(select.value));
for(const b of document.querySelectorAll('[data-inc-action]'))b.addEventListener('click',()=>{if(state.log.length>=200)return;step(state,b.dataset.incAction);render();$('inc-announcement').textContent=state.log.at(-1).detail;});
$('inc-reset').addEventListener('click',()=>replace(state.id));
$('inc-export').addEventListener('click',()=>{if(!state.attempts)return;const u=URL.createObjectURL(new Blob([report(state)],{type:'text/plain;charset=utf-8'}));const a=el('a','');a.href=u;a.download='studio-ia-incident-'+state.id+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);$('inc-announcement').textContent='Journal fictif téléchargé localement.';});
root.hidden=false;render();
})();
