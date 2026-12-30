/* Lecture seule de la sélection publique, indépendante des droits privés. */
(()=>{
 'use strict';
 const list=document.getElementById('local-list'),status=document.getElementById('local-count');
 const key='studio-ia-selection-v1';
 if(!list||!status)return;
 const prefix='studio-ia-exercise-v1:';
 const progress=document.getElementById('exercise-progress'),total=document.getElementById('exercise-total'),
  meter=document.getElementById('exercise-meter'),next=document.getElementById('exercise-next'),
  warning=document.getElementById('exercise-warning');
 const temporary=new Map();
 let rows=[];
 function sync(){
  progress.hidden=!rows.length;
  if(!rows.length)return;
  let unavailable=false;
  for(const row of rows){
   if(temporary.has(row.key))row.box.checked=temporary.get(row.key);
   else try{row.box.checked=localStorage.getItem(row.key)==='1';}
   catch{unavailable=true;row.box.checked=false;}
  }
  warning.textContent=unavailable||temporary.size?'Stockage indisponible. Certaines modifications ne sont conservées que sur cette page.':'';
  const remaining=rows.filter(r=>!r.box.checked);
  const completed=rows.length-remaining.length;
  meter.max=rows.length;meter.value=completed;
  total.textContent=remaining.length?completed+' / '+rows.length+' exercices terminés':'Tout est terminé dans vos favoris ('+completed+'/'+rows.length+')';
  next.hidden=!remaining.length;
  if(next.hidden){next.removeAttribute('href');next.textContent='';}
  else{
   const first=remaining[0];
   next.href=first.href;
   next.textContent='À suivre · '+first.label+' — '+first.title+' →';
  }
  for(const row of rows){
   const group=row.group;
   row.caption.textContent='Exercices gratuits ('+group.filter(r=>r.box.checked).length+'/'+group.length+')';
  }
 }
 function render(){
  rows=[];progress.hidden=true;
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
    const group=[];
    for(const [href,label] of resources){
     const link=document.createElement('a');
     link.href=href;link.textContent=label;link.className='selection-link';
     link.setAttribute('aria-label',label+' — '+product.title);details.append(link);
     const check=document.createElement('label'),box=document.createElement('input'),text=document.createElement('span');
     check.className='exercise-check';box.type='checkbox';box.autocomplete='off';
     box.setAttribute('aria-label','Terminé · '+label+' — '+product.title);
     text.textContent='Exercice terminé';check.append(box);check.append(text);details.append(check);
     const row={key:prefix+href,box,caption,group,href,label,title:product.title};
     group.push(row);rows.push(row);
     box.addEventListener('change',()=>{
      try{
       if(box.checked)localStorage.setItem(row.key,'1');else localStorage.removeItem(row.key);
       temporary.delete(row.key);
      }catch{temporary.set(row.key,box.checked);}
      sync();
     });
    }
    item.append(details);
   }
   list.append(item);
  }
  sync();
  const n=list.children.length;
  status.textContent=n===0?'Votre sélection est vide sur ce navigateur.':n===1?'1 offre sélectionnée sur ce navigateur.':n+' offres sélectionnées sur ce navigateur.';
 }
 window.addEventListener('pageshow',render);
 window.addEventListener('storage',e=>{if(e.key===null)temporary.clear();if(e.key===key||e.key===null)render();else if(e.key.startsWith(prefix)){temporary.delete(e.key);sync();}});
 render();
})();
