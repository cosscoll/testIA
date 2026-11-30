/* Sélection locale de produits : aucun compte, droit d'accès, commande ni paiement. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('selection-root');if(!root)return;
const catalogue=window.TESTIA_PRODUCTS||[],byId=new Map(catalogue.map(p=>[p.id,p]));
const KEY='studio-ia-selection-v1';
const normalize=value=>Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&byId.has(x)))]:[];
let durable=true,selected=[];
try{selected=normalize(JSON.parse(localStorage.getItem(KEY)||'[]'));}catch{durable=false;}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(selected));durable=true;}catch{durable=false;}};
const say=t=>{$('selection-status').textContent=t+(durable?' Sélection conservée dans ce navigateur.':' Stockage indisponible : sélection limitée à cette page.');};
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(href,text)=>{const a=node('a',text,'selection-link');a.href=href;return a;};
const button=(label,fn)=>{const b=node('button',label,'selection-button');b.type='button';b.addEventListener('click',fn);return b;};
function change(id,add){
 if(!byId.has(id))return;
 selected=add?normalize([...selected,id]):selected.filter(x=>x!==id);persist();render();
 say(add?'Offre ajoutée.':'Offre retirée.');$('selection-heading').focus();
}
function render(){
 $('selection-count').textContent=selected.length+' / '+catalogue.length+' offres sélectionnées';
 const list=$('selection-list');list.replaceChildren();
 for(const id of selected){const p=byId.get(id),item=node('article',undefined,'selection-item');
 item.append(node('span',p.number+' · '+p.status,'selection-meta'),node('h3',p.title),node('p',p.short));
 const actions=node('div',undefined,'selection-actions');
 actions.append(link('./produit.html?id='+encodeURIComponent(id),'Voir l’offre ↗'),link('./atelier-produit.html?id='+encodeURIComponent(id),'Atelier gratuit ↗'),button('Retirer',()=>change(id,false)));item.append(actions);list.append(item);}
 $('selection-empty').hidden=selected.length>0;$('selection-export').disabled=selected.length===0;$('selection-clear').disabled=selected.length===0;
 const select=$('selection-choice'),previous=select.value;select.replaceChildren();
 const available=catalogue.filter(p=>!selected.includes(p.id));
 for(const p of available){const o=node('option',p.title);o.value=p.id;select.append(o);}
 if(available.some(p=>p.id===previous))select.value=previous;
 else if(available.length)select.value=available[0].id;
 select.disabled=!available.length;$('selection-add').disabled=!available.length;
}
$('selection-add').addEventListener('click',()=>change($('selection-choice').value,true));
$('selection-clear').addEventListener('click',()=>{selected=[];try{localStorage.removeItem(KEY);durable=true;}catch{durable=false;}render();say('Sélection effacée.');$('selection-heading').focus();});
$('selection-export').addEventListener('click',()=>{
 if(!selected.length)return;
 const report=['STUDIO IA — MA SÉLECTION','Liste personnelle, sans commande, réservation, droit d’accès ni prix garanti.','',...selected.map(id=>{const p=byId.get(id);return p.title+' — '+p.status;}),'','Aucune vente ouverte. Consultez les offres et leurs exemples gratuits.'].join('\n');
 const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='studio-ia-ma-selection.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Liste téléchargée localement.');
});
// Une URL propose une offre, mais ne l'ajoute jamais sans action explicite.
render();
const requested=new URLSearchParams(location.search).get('produit');
if(byId.has(requested)&&!selected.includes(requested))$('selection-choice').value=requested;
say('Aucune commande ni inscription.');
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){try{selected=normalize(JSON.parse(localStorage.getItem(KEY)||'[]'));durable=true;}catch{durable=false;}render();say('Sélection actualisée.');}});
})();