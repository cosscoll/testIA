/* IAgile — leçon locale, notes fictives et corrigés pédagogiques. Aucune IA connectée. */
(()=>{
'use strict';
const cases=[{"id":"a","note":"La réunion a confirmé l’envoi de la présentation vendredi. Lina prépare le fichier.","answer":"decision","why":"L’envoi vendredi et la préparation par Lina sont confirmés. Le responsable de l’envoi, distinct de la préparation, n’est pas précisé."},{"id":"b","note":"Noé propose de publier une nouvelle page lundi ; l’équipe doit encore décider.","answer":"proposal","why":"Une proposition en attente ne doit pas devenir une action validée."},{"id":"c","note":"Le budget du projet est de 800 € dans une note et de 1 200 € dans une autre.","answer":"check","why":"Deux montants contradictoires exigent une vérification, sans choisir arbitrairement."},{"id":"d","note":"Le fichier de présentation contient actuellement six pages.","answer":"fact","why":"C’est un fait indiqué dans les notes, pas une décision ni une tâche."},{"id":"e","note":"L’équipe a décidé de relire le texte avant diffusion. Aucun responsable ni délai n’est indiqué.","answer":"decision","why":"La décision est prise, mais le responsable et l’échéance doivent rester « à confirmer »."},{"id":"f","note":"La date de livraison n’apparaît dans aucun compte rendu.","answer":"check","why":"Une information absente doit être signalée, jamais inventée."}];
const labels={"fact":"Fait rapporté","decision":"Décision confirmée","proposal":"Proposition non validée","check":"Information à vérifier"};
const prompt="À partir des notes fournies, distingue les faits rapportés, décisions confirmées, propositions non validées et informations à vérifier. Pour chaque décision, indique l’action, le responsable et l’échéance uniquement lorsqu’ils sont explicites ; sinon écris « à confirmer ». Signale les contradictions sans les résoudre par supposition. N’invente aucune information. Présente les actions dans un tableau et les questions restantes dans une liste. N’envoie ni ne publie rien. Relis le résultat avec les notes originales.";
const plan="PLAN D’ACTION — CAS FICTIF\n- Envoyer la présentation vendredi : Lina prépare le fichier ; responsable de l’envoi à confirmer.\n- Relire le texte avant diffusion : responsable et échéance à confirmer.\nPROPOSITION NON VALIDÉE\n- Publication d’une nouvelle page lundi : décision attendue.\nFAIT RAPPORTÉ\n- La présentation contient six pages.\nÀ VÉRIFIER\n- Budget : 800 € ou 1 200 €.\n- Date de livraison absente.";
function assess(cases,answers){return cases.map(c=>({id:c.id,answer:answers[c.id]||"",correct:c.answer,ok:answers[c.id]===c.answer}));}
const $=id=>document.getElementById(id);
const root=$('daily-lesson');if(!root)return;
const answers={};
const rows=[...root.querySelectorAll('[data-daily-case]')];
function render(){
 const evaluated=assess(cases,answers),done=evaluated.filter(r=>r.answer).length,score=evaluated.filter(r=>r.ok).length;
 $('daily-score').textContent=score+' / '+cases.length+' classifications correctes';
 $('daily-progress').textContent=done+' / '+cases.length+' notes classées';
 $('daily-download').disabled=done!==cases.length;
 for(const r of evaluated){
 const row=rows.find(e=>e.dataset.dailyCase===r.id);
 row.querySelector('[data-daily-feedback]').textContent=!r.answer?'À classer.':(r.ok?'Correct. ':'À corriger. ')+cases.find(c=>c.id===r.id).why+' Catégorie attendue : '+labels[r.correct]+'.';
 }
}
for(const row of rows){const select=row.querySelector('select');select.addEventListener('change',()=>{answers[row.dataset.dailyCase]=Object.hasOwn(labels,select.value)?select.value:'';render();});}
$('daily-reset').addEventListener('click',()=>{for(const row of rows){row.querySelector('select').value='';delete answers[row.dataset.dailyCase];}render();$('daily-status').textContent='Exercice réinitialisé.';});
$('daily-prompt').value=prompt;$('daily-plan').textContent=plan;
$('daily-download').addEventListener('click',()=>{
 const r=assess(cases,answers);if(r.some(x=>!x.answer))return;
 const report=['IAGILE — NOTES DE RÉUNION ET PLAN D’ACTION','Exercice fictif, aucun traitement IA réel.','Score : '+r.filter(x=>x.ok).length+'/'+cases.length,'',...r.flatMap((x,i)=>[cases[i].note,'Votre catégorie : '+labels[x.answer],'Correction : '+labels[x.correct],cases[i].why,'']),plan,'','PROMPT RÉUTILISABLE',prompt,'','Avant utilisation : anonymiser les notes, vérifier les autorisations et relire chaque action avec les sources.'].join('\n');
 const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='iagile-notes-plan-action.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('daily-status').textContent='Corrigé téléchargé localement.';
});
render();
})();