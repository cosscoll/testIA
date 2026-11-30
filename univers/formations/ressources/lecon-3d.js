/* IAgile — initiation CSS 3D, pas un moteur WebGL. Aucun réseau. */
(()=>{
'use strict';
function evaluate(v){
 const valid=Number.isInteger(v.perspective)&&v.perspective>=200&&v.perspective<=1500&&Number.isInteger(v.angle)&&v.angle>=-80&&v.angle<=80;
 if(!valid)return null;
 const checks=[
 {ok:v.perspective>=600&&v.perspective<=1000,label:'Perspective entre 600 et 1 000 px'},
 {ok:Math.abs(v.angle)>=15&&Math.abs(v.angle)<=35,label:'Inclinaison lisible : 15 à 35°'},
 {ok:v.fallback,label:'Alternative sans transformation 3D activée'}
 ];
 return {checks,passed:checks.filter(c=>c.ok).length};
}
function codeFor(v){
 return ['<!doctype html>','<html lang="fr"><head><meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">','<title>Exercice IAgile — carte CSS 3D</title>','<style>','body{font:system-ui; font-family:system-ui,sans-serif;margin:2rem;background:#fff5ee;color:#283140}', '.scene{perspective:'+v.perspective+'px;max-width:360px;margin:3rem auto}', '.carte{background:#ff6a3d;padding:2rem;border-radius:18px;transform:rotateY('+v.angle+'deg);box-shadow:0 12px 25px #0002}', v.fallback?'@media(prefers-reduced-motion:reduce),(max-width:480px){.carte{transform:none}}':'/* Exercice : ajouter le mode sans transformation. */','</style></head><body>','<main><div class="scene"><article class="carte"><h1>Un portfolio lisible</h1><p>La forme sert le contenu, pas l’inverse.</p></article></div><p><a href="#projet">Découvrir le projet</a></p><section id="projet"><h2>Le projet</h2><p>Le contenu reste accessible sans animation.</p></section></main>','</body></html>'].join('\n');
}
const $=id=>document.getElementById(id);
const root=$('lesson3d');if(!root)return;
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const fields=['perspective','angle','fallback','flat'];
function state(){return {perspective:Number($('lesson-perspective').value),angle:Number($('lesson-angle').value),fallback:$('lesson-fallback').checked,flat:$('lesson-flat').checked};}
function render(){
 const v=state(),r=evaluate(v);if(!r)return;
 $('lesson-perspective-value').textContent=v.perspective+' px';
 $('lesson-angle-value').textContent=v.angle+'°';
 $('lesson-scene').style.perspective=v.perspective+'px';
 const flat=v.flat||motion.matches||(v.fallback&&window.innerWidth<=480);
 $('lesson-card').style.transform=flat?'none':'rotateY('+v.angle+'deg)';
 $('lesson-mode').textContent=flat?'Mode sans transformation 3D':'Vue CSS 3D';
 const list=$('lesson-checks');list.replaceChildren();
 for(const c of r.checks){const li=document.createElement('li');li.textContent=(c.ok?'Validé : ':'À corriger : ')+c.label;list.append(li);}
 $('lesson-score').textContent=r.passed+' / 3 critères';
 $('lesson-code').value=codeFor(v);
 $('lesson-result').textContent=r.passed===3?'Exercice réussi selon les critères proposés. Testez aussi le clavier, le mobile et le mode sans 3D.':'Ajustez les paramètres puis comparez avec le corrigé.';
}
for(const k of fields)$('lesson-'+k).addEventListener('input',render);
$('lesson-solution').addEventListener('click',()=>{$('lesson-perspective').value='800';$('lesson-angle').value='25';$('lesson-fallback').checked=true;$('lesson-flat').checked=false;render();});
$('lesson-reset').addEventListener('click',()=>{$('lesson-perspective').value='300';$('lesson-angle').value='65';$('lesson-fallback').checked=false;$('lesson-flat').checked=false;render();});
$('lesson-download').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([$('lesson-code').value],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='iagile-exercice-carte-3d.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('lesson-feedback').textContent='Exercice HTML téléchargé localement. Aucun envoi.';
});
window.addEventListener('resize',render,{passive:true});
motion.addEventListener?.('change',render);
render();
})();