/* Studio IA — ateliers publics. Tout reste dans ce navigateur ; aucune API. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const catalog=window.TESTIA_PRODUCTS||[];
 const deep=window.TESTIA_DEEP||{};
 const families=window.TESTIA_TYPES||{};
 const depths=window.STUDIO_PRODUCT_DEPTH||{};
 const params=new URLSearchParams(location.search);
 const format='studio-ia/atelier/1';
 const signature=info=>JSON.stringify([info.sample.fields.map(field=>field.label),info.criteria]);
 function valid(data,info){
  return data?.format===format&&data.schema===signature(info)&&
   Array.isArray(data.answers)&&data.answers.length===info.sample.fields.length&&
   data.answers.every(v=>typeof v==='string'&&v.length<=450)&&
   Array.isArray(data.checks)&&data.checks.length===info.criteria.length&&
   data.checks.every(v=>typeof v==='boolean');
 }
 if(params.get('reprise')==='1'&&!params.has('id')){
  const intro=$('depthResume'),content=$('depthContent'),pick=$('depthPick'),button=$('depthChoose'),report=$('depthReadStatus');
  intro.hidden=false;content.hidden=true;document.title='Reprendre un brouillon — Studio IA';
  button.addEventListener('click',()=>pick.click());
  pick.addEventListener('change',async()=>{
   const file=pick.files[0];pick.value='';
   if(!file||button.disabled)return;
   button.disabled=true;
   try{
    if(file.size>65536){report.textContent='Fichier trop volumineux (64 Kio maximum).';return;}
    const data=JSON.parse(await file.text());
    if(!catalog.some(p=>p.id===data?.product)||!valid(data,depths[data.product]))throw Error();
    openWorkshop(data.product,data);
    intro.hidden=true;content.hidden=false;
    try{window.history.replaceState(null,'','./atelier-produit.html?id='+encodeURIComponent(data.product));}catch{}
    $('depthField0').focus();
   }catch{report.textContent='Fichier incompatible. Choisissez un brouillon JSON exporté depuis un atelier Studio IA.';}
   finally{button.disabled=false;}
  });
 }else openWorkshop(params.get('id'));
 function openWorkshop(id,draft){
 const product=catalog.find(p=>p.id===id);
 const info=Object.prototype.hasOwnProperty.call(depths,id)?depths[id]:null;
 const make=(tag,cls,text)=>{
  const element=document.createElement(tag);
  if(cls)element.className=cls;
  if(text!==undefined)element.textContent=String(text);
  return element;
 };
 const appendText=(parent,tag,cls,text)=>{const el=make(tag,cls,text);parent.append(el);return el;};
 const assign=(id,value)=>{$(id).textContent=value;};
 const setLink=(id,href,label)=>{
  const el=$(id);el.href=href;el.textContent=label;
 };
 if(!product||!info){
  assign('depthTitle','Atelier introuvable.');
  assign('depthFocus','Choisissez un produit du catalogue pour découvrir son atelier.');
  $('depthPageLink').href='./catalogue.html';
  $('depthSourceLink').hidden=true;
  for(const section of ['depthInventory','depthForm','depthExample','depthCopy','depthDownload','depthDemo'])$(section).hidden=true;
  return;
 }
 document.title='Atelier '+product.title+' — Studio IA';
 const beta=$('depthBeta');
 if(beta){
  beta.href='./beta.html?offre='+encodeURIComponent(product.id);
  beta.hidden=false;
 }
 const family=families[product.type]||{};
 const original=deep[product.id]||{};
 assign('depthFamily',(family.singular||'PRODUIT').toUpperCase()+' / '+product.number+' / ATELIER PUBLIC');
 assign('depthTitle',product.title);
 assign('depthFocus',info.focus);
 assign('depthStatus',info.status);
 assign('depthBefore',info.before);
 assign('depthAfter',info.after);
 setLink('depthPageLink','./produit.html?id='+encodeURIComponent(product.id),'Voir la présentation 3D ↗');
 setLink('depthSourceLink',original.page||'./catalogue.html',original.pageLabel?original.pageLabel+' ↗':'Voir les produits ↗');
 assign('depthExerciseTitle',info.sample.title);
 assign('depthExerciseContext',info.sample.context);
 assign('depthClosing',info.status+' Aucun prix ni achat n’est disponible depuis cet atelier.');
 setLink('depthBack','./catalogue.html?type='+encodeURIComponent(product.type),'Comparer cette famille ↗');
 setLink('depthDemo',original.demo||original.page||'./ressources.html',original.demo?original.demoLabel+' ↗':original.page?'Consulter la présentation détaillée ↗':'Voir les ressources gratuites ↗');
 const steps=$('depthSteps');
 info.phases.forEach(phase=>{
  const item=make('li','depth-step');
  const header=make('div','depth-step-head');
  appendText(header,'h3',null,phase.name);
  item.append(header);
  appendText(item,'p',null,phase.what);
  appendText(item,'small',null,'À obtenir : '+phase.proof);
  steps.append(item);
 });
 if(info.inventory){
  $('depthInventory').hidden=false;
  const pro=$('depthProcedures'),reg=$('depthRegisters');
  info.inventory.procedures.forEach(value=>appendText(pro,'li',null,value));
  info.inventory.registers.forEach(value=>appendText(reg,'li',null,value));
 }
 const fields=$('depthFields');
 info.sample.fields.forEach((field,index)=>{
  const group=make('div','depth-field');
  const fieldId='depthField'+index;
  const label=appendText(group,'label',null,field.label);
  label.htmlFor=fieldId;
  const control=make('textarea');
  control.id=fieldId;control.name=fieldId;control.rows=2;control.maxLength=450;
  control.placeholder=field.hint||'Décrivez votre situation sans donnée sensible.';
  control.setAttribute('aria-describedby',fieldId+'Hint');
  group.append(control);
  const hint=appendText(group,'small',null,field.hint||'Exemple fictif conseillé.');
  hint.id=fieldId+'Hint';
  fields.append(group);
 });
 const checked=$('depthChecks');
 info.criteria.forEach((rule,index)=>{
  const row=make('label','depth-check');
  const box=make('input');
  box.type='checkbox';box.name='depthQuality'+index;
  row.append(box,make('span',null,rule));
  checked.append(row);
 });
 const boxes=[...checked.querySelectorAll('input[type="checkbox"]')];
 const count=()=>{
  const amount=boxes.filter(item=>item.checked).length;
  assign('depthCheckCount',amount+' contrôle'+(amount>1?'s':'')+' validé'+(amount>1?'s':'')+' sur '+boxes.length+'.');
 };
 boxes.forEach(box=>box.addEventListener('change',count));
 count();
 const output=$('depthOutput'),copy=$('depthCopy'),download=$('depthDownload');
 const status=$('depthMessage');
 const form=$('depthForm');
 function createDraft(){
  const lines=[
   'STUDIO IA / FICHE D\'ESSAI',
   'Produit : '+product.title,
   'Collection : '+(family.singular||product.type),
   'Atelier : '+info.sample.title,
   '',
   'OBJECTIF',
   info.focus,
   '',
   'SITUATION / CHAMPS À VÉRIFIER'
  ];
  info.sample.fields.forEach((field,index)=>{
   const value=$('depthField'+index).value.trim();
   lines.push((index+1)+'. '+field.label+' : '+(value||'[À renseigner]'));
  });
  lines.push('','CHEMIN DE TRAVAIL');
  info.phases.forEach(phase=>{
   lines.push(phase.name+' — '+phase.what);
   lines.push('Livrable à vérifier : '+phase.proof);
  });
  lines.push('','CONTRÔLES QUALITÉ');
  info.criteria.forEach((rule,index)=>lines.push((boxes[index].checked?'[x] ':'[ ] ')+rule));
  lines.push('','À NE PAS OUBLIER',info.sample.end,
   '','Ce document est un canevas d\'essai généré localement : aucune donnée transmise, aucun achat, aucune garantie de conformité.',
   'Ne pas saisir de secrets, de coordonnées réelles ou de données personnelles.');
  return lines.join('\n');
 }
 form.addEventListener('submit',event=>{
  event.preventDefault();
  output.value=createDraft();
  copy.disabled=false;
  download.disabled=false;
  const blanks=missing().length;
  status.textContent='Fiche préparée localement. '+(blanks
   ? (blanks===1?'Un champ reste à compléter.':blanks+' champs restent à compléter.')+' Vous pouvez exporter cette version partielle.'
   :'Vous pouvez la relire, la copier ou l’exporter.');
 });
 form.addEventListener('reset',event=>{
  if(!allowReplace('La réinitialisation')){event.preventDefault();return;}
  inputs.forEach(el=>{el.value='';});updateProgress();
  feedback.textContent='';
  boxes.forEach(box=>{box.checked=false;});count();
  output.value='';copy.disabled=true;download.disabled=true;
  status.textContent='Le formulaire a été réinitialisé, sans sauvegarde.';
 });
 const invalidate=()=>{
  if(!output.value)return;
  output.value='';copy.disabled=true;download.disabled=true;
  status.textContent='Le brief a changé. Reconstruisez la fiche pour inclure vos modifications.';
 };
 fields.addEventListener('input',()=>{updateProgress();invalidate();});
 checked.addEventListener('change',invalidate);
 const inputs=[...fields.querySelectorAll('textarea')];
 const progress=$('depthProgress'),next=$('depthNext');
 const missing=()=>inputs.filter(el=>!el.value.trim());
 function updateProgress(){
  const n=missing().length;
  if(progress)progress.textContent=(inputs.length-n)+' / '+inputs.length+' champs remplis';
  if(next)next.disabled=n===0;
 }
 next?.addEventListener('click',()=>missing()[0]?.focus());
 updateProgress();
 const hasWork=()=>inputs.some(el=>el.value!=='')||boxes.some(el=>el.checked);
 const allowReplace=action=>!hasWork()||window.confirm(action+' remplacera vos réponses et vos contrôles. Continuer ?');
 const picker=$('depthFile'),restore=$('depthRestore'),feedback=$('depthDraftStatus');
 const schema=signature(info);
 function populate(data){
  inputs.forEach((el,i)=>{el.value=data.answers[i];});
  boxes.forEach((el,i)=>{el.checked=data.checks[i];});
  count();updateProgress();invalidate();status.textContent='';
  feedback.textContent='Brouillon chargé. Vérifiez vos réponses et reconstruisez votre fiche.';
 }
 if(draft)populate(draft);
 $('depthSave').addEventListener('click',()=>{
  if(!hasWork()){
   feedback.textContent='Remplissez un champ ou cochez un contrôle avant de sauvegarder.';
   return;
  }
  const data={format,product:product.id,schema,answers:inputs.map(el=>el.value),checks:boxes.map(el=>el.checked)};
  const file=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const link=make('a');
  link.href=URL.createObjectURL(file);
  link.download='brouillon-'+product.id+'.json';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  feedback.textContent='Téléchargement lancé. Conservez ce fichier privé pour reprendre votre travail.';
 });
 restore.addEventListener('click',()=>picker.click());
 picker.addEventListener('change',async()=>{
  const file=picker.files[0];
  picker.value='';
  if(!file||restore.disabled)return;
  restore.disabled=true;
  try{
   if(file.size>65536){feedback.textContent='Fichier trop volumineux (64 Kio maximum).';return;}
   const data=JSON.parse(await file.text());
   if(data?.format!==format)throw new Error();
   if(data.product!==product.id){
    feedback.textContent='Ce fichier appartient à un autre atelier. Ouvrez l’atelier d’origine.';
    return;
   }
   if(!valid(data,info))throw new Error();
   if(!allowReplace('La reprise du brouillon')){
    feedback.textContent='Reprise annulée. Vos saisies sont conservées.';return;
   }
   populate(data);
  }catch{
   feedback.textContent='Fichier illisible ou incompatible. Choisissez un brouillon JSON de cet atelier.';
  }finally{restore.disabled=false;}
 });
 const example=$('depthExample');
 if(example){
  example.addEventListener('click',event=>{
   if(!allowReplace('Le chargement de l’exemple'))return;
   feedback.textContent='';
   info.sample.exampleAnswers.forEach((answer,index)=>{$('depthField'+index).value=answer;});
   boxes.forEach(box=>{box.checked=false;});
   count();updateProgress();invalidate();
   status.textContent='Exemple fictif chargé. Adaptez les champs puis construisez votre fiche.';
   if(event?.detail===0)$('depthField0')?.focus();
  });
 }
 copy.addEventListener('click',async()=>{
  if(!output.value)return;
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Presse-papiers non accessible');
   await navigator.clipboard.writeText(output.value);
   status.textContent='Fiche copiée dans le presse-papiers.';
  }catch{
   output.focus();output.select();
   status.textContent='Le presse-papiers est indisponible. Le texte est sélectionné : copiez-le manuellement.';
  }
 });
 download.addEventListener('click',()=>{
  if(!output.value)return;
  const blob=new Blob(['\uFEFF'+output.value],{type:'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=make('a');link.href=url;
  link.download='atelier-studio-ia-'+product.id+'.txt';
  document.body.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  status.textContent='Export local lancé. Aucun fichier n’est enregistré sur le site.';
 });
 }
})();
