/* Bibliothèque progressive : recherche locale et navigation sans rechargement. */
(() => {
 'use strict';
 const resources=window.STUDIO_RESOURCES||[];
 const types={
  procedures:{name:'Packs procédures',title:'Des méthodes.<br><em>À explorer.</em>',description:'Des exemples métiers et le laboratoire de la clé 3D issus du projet Pack Procédures Pro.',label:'01 / RESSOURCES MÉTIER'},
  outils:{name:'Banques d’outils IA',title:'Des outils.<br><em>Et des idées.</em>',description:'Six ateliers spécialisés, des méthodes de choix et des démonstrations web interactives.',label:'02 / EXPLORATION DES OUTILS'},
  formations:{name:'Formations IA',title:'Apprendre.<br><em>En essayant.</em>',description:'Des exercices publics pour découvrir les quatre parcours IAgile, sans accès aux cours privés.',label:'03 / DÉCOUVERTES PÉDAGOGIQUES'}
 };
 const $=id=>document.getElementById(id);
 const el=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
 const valid=type=>Object.prototype.hasOwnProperty.call(types,type);
 function matches(r,q){const terms=normalize(q).split(' ').filter(Boolean),hay=normalize([r.name,r.description,r.kind,r.origin].join(' '));return terms.every(term=>hay.includes(term));}
 function init(){
  const choice=$('resourceChoice'),collection=$('resourceCollection');if(!choice||!collection)return;
  const total=$('resource-total');if(total)total.textContent=String(resources.length);
  document.querySelectorAll('[data-resource-count]').forEach(e=>{const n=resources.filter(r=>r.type===e.dataset.resourceCount).length;e.textContent=n+' '+(n===1?'RESSOURCE PUBLIQUE':'RESSOURCES PUBLIQUES');});
  const search=$('resourceSearch'),host=$('resourceGrid'),count=$('resourceCount'),empty=$('resourceEmpty'),clear=$('resourceClear');
  let type=null;
  function show(){
   if(!valid(type))return;
   const found=resources.filter(r=>r.type===type&&matches(r,search.value));host.replaceChildren();
   for(const r of found){
    const a=el('a','resource-item');a.href=r.url;a.setAttribute('aria-label','Ouvrir : '+r.name);
    const top=el('div','resource-item__top');top.append(el('span','resource-item__kind',r.kind),el('b',null,'↗'));
    const foot=el('div','resource-item__end');foot.append(el('span',null,r.origin),el('span',null,'OUVRIR ↗'));
    a.append(top,el('h3',null,r.name),el('p',null,r.description),foot);host.append(a);
   }
   count.textContent=found.length+' '+(found.length===1?'ressource':'ressources')+' sur '+resources.filter(r=>r.type===type).length;
   empty.hidden=found.length!==0;if(clear)clear.disabled=!search.value;
  }
  function render(next,focus=false){
   type=valid(next)?next:null;search.value='';host.replaceChildren();
   choice.hidden=Boolean(type);collection.hidden=!type;
   document.querySelectorAll('[data-resource-type]').forEach(a=>{if(a.dataset.resourceType===type)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
   if(!type){document.title='Ressources & démonstrations — Studio IA';if(focus)$('categoryTitle')?.focus();return;}
   const t=types[type];document.title='Ressources : '+t.name+' — Studio IA';
   $('resourceBreadcrumb').textContent=t.name;$('resourceKicker').textContent=t.label;$('resourceTitle').innerHTML=t.title;$('resourceDescription').textContent=t.description;
   $('resourceProducts').href='./catalogue.html?type='+encodeURIComponent(type);show();if(focus)$('resourceTitle').focus();
  }
  search.addEventListener('input',show);
  if(clear)clear.addEventListener('click',()=>{search.value='';show();search.focus();});
  // Preserve native navigation (including modifier keys), and the URL as the source of truth.
  document.querySelectorAll('[data-resource-nav]').forEach(a=>a.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   const next=a.dataset.resourceNav||null;
   if(next!==null&&!valid(next))return;
   try{history.pushState(null,'',a.getAttribute('href'));}catch{return;}
   e.preventDefault();render(next,true);
  }));
  if(typeof window.addEventListener==='function')window.addEventListener('popstate',()=>render(new URLSearchParams(location.search).get('type'),true));
  render(new URLSearchParams(location.search).get('type'));
 }
 document.addEventListener('DOMContentLoaded',init);
})();
