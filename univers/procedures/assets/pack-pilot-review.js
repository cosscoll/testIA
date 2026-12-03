/* Recette métier publique : aucun réseau, aucun stockage, aucun dossier commercial. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
if(typeof document==='undefined')return;
const root=$('pilot-review');if(!root)return;
const rows=[...root.querySelectorAll('[data-review-case]')];
const choices=['Non testé','Conforme','À adapter','Bloquant'];
const summarize=values=>{
 const counts={tested:0,ok:0,adapt:0,blocked:0};
 for(const v of values){
  if(!choices.includes(v)||v==='Non testé')continue;
  counts.tested++;
  if(v==='Conforme')counts.ok++;
  else if(v==='À adapter')counts.adapt++;
  else counts.blocked++;
 }
 return counts;
};
const report=entries=>{
 const c=summarize(entries.map(e=>e[1]));
 return ['STUDIO IA — RECETTE MÉTIER / CONCIERGERIE','Évaluation des démonstrations publiques — aucune validation professionnelle du pack intégral.','Cas testés : '+c.tested+'/'+entries.length+' ; conformes : '+c.ok+' ; à adapter : '+c.adapt+' ; bloquants : '+c.blocked,'',...entries.map(e=>e[0]+' : '+e[1]),'','À transmettre uniquement au responsable du pilote par le canal privé convenu. Aucun envoi automatique.'].join('\n');
};
const entries=()=>rows.map(row=>[row.dataset.reviewCase,row.querySelector('select').value]);
const update=()=>{
 const c=summarize(entries().map(e=>e[1]));
 $('pilot-count').textContent=c.tested+' / '+rows.length;
 $('pilot-ok').textContent=String(c.ok);
 $('pilot-adapt').textContent=String(c.adapt);
 $('pilot-blocked').textContent=String(c.blocked);
 $('pilot-export').disabled=c.tested===0;
 $('pilot-result').textContent=c.blocked?'Des blocages restent à résoudre.':c.tested<rows.length?'Recette des exemples incomplète.':c.adapt?'Des adaptations sont à discuter.':'Les exemples ont été évalués. Le pack intégral reste à valider.';
};
rows.forEach(row=>row.querySelector('select').addEventListener('change',update));
$('pilot-export').addEventListener('click',()=>{
 const e=entries();if(!summarize(e.map(x=>x[1])).tested)return;
 const url=URL.createObjectURL(new Blob([report(e)],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='studio-ia-recette-conciergerie.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('pilot-feedback').textContent='Compte rendu téléchargé localement. Aucun envoi.';
});
$('pilot-reset').addEventListener('click',()=>{
 if(summarize(entries().map(e=>e[1])).tested&&!window.confirm('Effacer vos évaluations ? Exportez votre compte rendu avant de continuer.'))return;
 rows.forEach(row=>row.querySelector('select').value='Non testé');update();$('pilot-feedback').textContent='Évaluations réinitialisées.';
});
update();
})();