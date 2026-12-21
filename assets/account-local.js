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
   list.append(item);
  }
  const n=list.children.length;
  status.textContent=n===0?'Votre sélection est vide sur ce navigateur.':n===1?'1 offre sélectionnée sur ce navigateur.':n+' offres sélectionnées sur ce navigateur.';
 }
 window.addEventListener('pageshow',render);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)render();});
 render();
})();
