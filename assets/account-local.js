/* Lecture seule de la sélection publique, indépendante des droits privés. */
(()=>{
 'use strict';
 const list=document.getElementById('local-list'),status=document.getElementById('local-count');
 const key='studio-ia-selection-v1';
 if(!list||!status)return;
 function render(){
  list.replaceChildren();
  let ids;
  try{
   const stored=localStorage.getItem(key);
   ids=stored===null?[]:JSON.parse(stored);
   if(!Array.isArray(ids))throw Error();
  }catch{
   status.textContent='Sélection locale indisponible. Vous pouvez toujours ouvrir un brouillon ou consulter le catalogue.';
   return;
  }
  const products=new Map((window.TESTIA_PRODUCTS||[]).map(item=>[item.id,item]));
  for(const id of new Set(ids)){
   const product=products.get(id);
   if(!product)continue;
   const item=document.createElement('li'),heading=document.createElement('h3');
   heading.textContent=product.title;item.append(heading);
   for(const [path,label] of [['atelier-produit.html','Ouvrir l’atelier'],['produit.html','Lire la fiche']]){
    const link=document.createElement('a');
    link.className='selection-link';
    link.href='./'+path+'?id='+encodeURIComponent(id)+(path==='produit.html'?'&vue=simple':'');
    link.textContent=label;
    link.setAttribute('aria-label',label+' — '+product.title);
    item.append(link);
   }
   const deep=window.TESTIA_DEEP?.[id];
   const resources=[];
   for(const kind of ['demo','secondary','practice']){
    const href=deep?.[kind],label=deep?.[kind+'Label'];
    if(typeof label!=='string'||typeof href!=='string'||!/^\.\/univers\/[a-z0-9/-]+\.html(?:#[a-z0-9-]+)?$/.test(href))continue;
    resources.push([href,label]);
   }
   if(product.type==='formations'&&deep?.practice&&resources.some(([href])=>href===deep.practice)){
    const section=deep.practice.split('#')[1];
    if(section)resources.push(['./univers/formations/ressources/evaluation-transfert.html#'+section,'Tester mes acquis']);
   }
   if(resources.length){
    const details=document.createElement('details'),caption=document.createElement('summary');
    caption.textContent='Exercices gratuits ('+resources.length+')';
    details.append(caption);
    const description=document.createElement('p');
    description.textContent=product.short;details.append(description);
    for(const [href,label] of resources){
     const link=document.createElement('a');
     link.href=href;link.textContent=label;link.className='selection-link';
     link.setAttribute('aria-label',label+' — '+product.title);details.append(link);
    }
    item.append(details);
   }
   list.append(item);
  }
  const n=list.children.length;
  status.textContent=n===0?'Votre sélection est vide sur ce navigateur.':n===1?'1 offre sélectionnée sur ce navigateur.':n+' offres sélectionnées sur ce navigateur.';
 }
 window.addEventListener('pageshow',render);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)render();});
 render();
})();
