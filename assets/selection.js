/* Sélection locale de produits : aucun compte, droit, commande ni paiement. */
(()=>{
'use strict';
const KEY='studio-ia-selection-v1';
const IDS=['conciergerie','redaction','visuels','web','video','automatisation','analyse','formation-3d','formation-agents','formation-auto','formation-quotidien'];
const normalize=value=>Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&IDS.includes(x)))]:[];
function importSelection(raw){
 if(typeof raw!=='string'||raw.length>4096)throw Error('Fichier trop volumineux.');
 let value;try{value=JSON.parse(raw)}catch{throw Error('JSON invalide.')}
 if(!value||value.schema!==1||!Array.isArray(value.ids)||value.ids.length>IDS.length||value.ids.some(id=>!IDS.includes(id))||new Set(value.ids).size!==value.ids.length)throw Error('Liste invalide : références inconnues ou doublons.');
 return value.ids.slice();
}
const serialize=ids=>JSON.stringify({schema:1,ids:normalize(ids)},null,2);
if(typeof module!=='undefined'&&module.exports)module.exports={IDS,normalize,importSelection,serialize};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),root=$('selection-root');if(!root)return;
const catalogue=window.TESTIA_PRODUCTS||[],byId=new Map(catalogue.map(p=>[p.id,p]));
let durable=true,selected=[],revision=0;
function readStored(){
 const raw=localStorage.getItem(KEY);
 return normalize(JSON.parse(raw||'[]')).filter(id=>byId.has(id));
}
try{selected=readStored();}catch{durable=false;}
function refreshStored(){
 if(!durable)return;
 try{selected=readStored();}catch{durable=false;}
}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(selected));durable=true;}catch{durable=false;}};
const say=t=>{$('selection-status').textContent=t+(durable?' Sélection conservée dans ce navigateur.':' Stockage indisponible : sélection limitée à cette page. Exportez le fichier JSON pour la conserver.');};
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(href,text)=>{const a=node('a',text,'selection-link');a.href=href;return a;};
const button=(label,fn)=>{const b=node('button',label,'selection-button');b.type='button';b.addEventListener('click',fn);return b;};
function change(id,add){
 if(!byId.has(id))return;
 revision++;refreshStored();
 selected=add?normalize([...selected,id]):selected.filter(x=>x!==id);persist();render();
 say(add?'Offre ajoutée.':'Offre retirée.');$('selection-heading').focus();
}
function render(){
 $('selection-count').textContent=selected.length+' / '+catalogue.length+' offres sélectionnées';
 const list=$('selection-list');list.replaceChildren();
 for(const id of selected){const p=byId.get(id),item=node('article',undefined,'selection-item');
 item.append(node('span',p.number+' · '+p.status,'selection-meta'),node('h3',p.title),node('p',p.short));
 const details=node('dl',undefined,'selection-comparison');
 for(const [label,value] of [['Format',p.detail],['Pour qui ?',p.audience],['Résultat attendu',p.result]]){
  const entry=node('div');entry.append(node('dt',label),node('dd',value||'À préciser'));details.append(entry);
 }
 item.append(details);
 const actions=node('div',undefined,'selection-actions');
 actions.append(link('./produit.html?id='+encodeURIComponent(id),'Voir l’offre ↗'),link('./atelier-produit.html?id='+encodeURIComponent(id),'Atelier gratuit ↗'),button('Retirer',()=>change(id,false)));item.append(actions);list.append(item);}
 $('selection-empty').hidden=selected.length>0;
 for(const id of ['selection-export','selection-json','selection-clear'])$(id).disabled=selected.length===0;
 const select=$('selection-choice'),previous=select.value;select.replaceChildren();
 const available=catalogue.filter(p=>!selected.includes(p.id));
 for(const p of available){const o=node('option',p.title);o.value=p.id;select.append(o);}
 if(available.some(p=>p.id===previous))select.value=previous;
 else if(available.length)select.value=available[0].id;
 select.disabled=!available.length;$('selection-add').disabled=!available.length;
}
function download(content,name,type){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('selection-add').addEventListener('click',()=>change($('selection-choice').value,true));
$('selection-clear').addEventListener('click',()=>{
 refreshStored();if(selected.length&&!window.confirm('Effacer toutes les offres de cette sélection locale ?')){render();return;}
 revision++;selected=[];try{localStorage.removeItem(KEY);durable=true;}catch{durable=false;}
 render();say('Sélection effacée.');$('selection-heading').focus();
});
$('selection-export').addEventListener('click',()=>{
 if(!selected.length)return;
 const report=['STUDIO IA — MA SÉLECTION','Liste personnelle, sans commande, réservation, droit d’accès ni prix garanti.','',...selected.flatMap(id=>{const p=byId.get(id);return [p.title+' — '+p.status,'Format : '+p.detail,'Public : '+p.audience,'Objectif : '+p.result,''];}),'Aucune vente ouverte. Consultez les offres et leurs exemples gratuits.'].join('\n');
 download(report,'studio-ia-ma-selection.txt','text/plain;charset=utf-8');say('Liste détaillée téléchargée localement.');
});
$('selection-json').addEventListener('click',()=>{if(selected.length){download(serialize(selected),'studio-ia-ma-selection.json','application/json');say('Fichier de reprise téléchargé localement.');}});
$('selection-import').addEventListener('change',async()=>{
 const input=$('selection-import'),file=input.files?.[0];if(!file)return;
 const ticket=++revision;input.value='';say('Lecture du fichier…');
 try{
  if(file.size>4096)throw Error('Fichier trop volumineux.');
  const raw=await file.text();if(ticket!==revision)return;
  const ids=importSelection(raw);
  if(ids.some(id=>!byId.has(id)))throw Error('Offre absente du catalogue.');
  refreshStored();
  if(selected.length&&!window.confirm('Remplacer la sélection actuelle par les offres du fichier ?')){render();say('Import annulé.');return;}
  selected=ids;persist();render();say('Sélection importée. Aucun droit d’accès créé.');
 }catch(e){if(ticket===revision)say('Import refusé : '+e.message);}
});
$('selection-import').disabled=false;
render();
const requested=new URLSearchParams(location.search).get('produit');
if(byId.has(requested)&&!selected.includes(requested))$('selection-choice').value=requested;
say('Aucune commande ni inscription.');
window.addEventListener('storage',e=>{
 if(e.key!==KEY&&e.key!==null)return;
 revision++;
 // If persistence failed, do not silently discard the only in-memory list.
 if(!durable){say('Une autre page a changé le stockage. Votre liste locale est conservée.');return;}
 refreshStored();render();say('Sélection actualisée.');
});
})();
