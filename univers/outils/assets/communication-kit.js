/* Aperçu pédagogique multicanal : aucun envoi, stockage ni appel réseau. */
(()=>{
'use strict';
const core=window.STUDIO_MESSAGE_CORE;
const $=id=>document.getElementById(id);
const panel=$('communication-kit');
if(!core||!panel)return;
const fields=['business','audience','offer','benefit','proof','cta','tone'];
const channels=[['email','E-mail de présentation'],['post','Publication réseau social'],['web','Présentation pour site web']];
const read=()=>Object.fromEntries(fields.map(k=>[k,$(k).value.trim()]));
const signature=v=>JSON.stringify(v);
let source=null;
function buildKit(v){
 if(!core.valid({...v,channel:'email'}))return null;
 return channels.map(([channel,label])=>({channel,label,text:core.build({...v,channel})}));
}
function makeReport(items){
 return ['STUDIO IA — KIT MULTICANAL D’ESSAI','Brouillons à relire et adapter. Aucun envoi ni publication automatique.','Vérifiez les faits, les droits, le destinataire et les règles applicables avant diffusion.','',...items.flatMap(item=>['=== '+item.label.toUpperCase()+' ===','',item.text,'']),'FIN DU KIT — aucune validation automatique des faits.'].join('\n');
}
const outputs=channels.map(([id,label])=>({id,label,el:$('kit-'+id)}));
function update(){
 const stale=!source||signature(read())!==source;
 const empty=outputs.some(x=>!x.el.value.trim());
 $('kit-download').disabled=stale||empty;
 $('kit-copy').disabled=stale||empty;
 $('kit-state').textContent=stale?'Le brief a changé : actualisez les trois brouillons avant de les exporter.':empty?'Complétez les trois brouillons avant l’export.':'Trois brouillons prêts à relire. Aucun envoi automatique.';
 for(const item of outputs)$('kit-count-'+item.id).textContent=core.wordCount(item.el.value)+' mots';
}
function generate(){
 const v=read(),items=buildKit(v);
 if(!items){source=null;update();$('kit-state').textContent='Complétez le brief de rédaction ci-dessus avant de créer le kit.';return;}
 source=signature(v);
 for(const item of items)$('kit-'+item.channel).value=item.text;
 update();
}
function getReport(){
 if($('kit-download').disabled)return '';
 return makeReport(outputs.map(x=>({label:x.label,text:x.el.value.trim()})));
}
$('kit-generate').addEventListener('click',generate);
$('messageForm').addEventListener('input',update);
$('messageForm').addEventListener('change',update);
document.querySelectorAll('[data-example],#resetMessage').forEach(el=>el.addEventListener('click',update));
for(const item of outputs)item.el.addEventListener('input',update);
$('kit-copy').addEventListener('click',async()=>{
 const text=getReport();if(!text)return;
 try{await navigator.clipboard.writeText(text);$('kit-feedback').textContent='Kit copié. Aucun envoi.';}
 catch{$('kit-manual').hidden=false;$('kit-manual').value=text;$('kit-manual').focus();$('kit-manual').select();$('kit-feedback').textContent='Texte sélectionné : copiez-le manuellement.';}
});
$('kit-download').addEventListener('click',()=>{
 const text=getReport();if(!text)return;
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='studio-ia-kit-communication.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('kit-feedback').textContent='Kit téléchargé localement. Aucun envoi.';
});
generate();
})();