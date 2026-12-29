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
  const raw=$('depthRaw'),paste=$('depthPaste'),erase=$('depthErase');
  const batch=$('depthBatch'),list=$('depthList');
  let opened=false,revision=0;
  function clearList(){
   revision++;batch.hidden=true;list.replaceChildren();button.disabled=false;
  }
  function parseDraft(text){
   if(text.length>65536||new Blob([text]).size>65536)return {error:'Brouillon trop volumineux (64 Kio maximum).'};
   let data;
   try{data=JSON.parse(text);}catch{return {error:'JSON illisible. Vérifiez le contenu du brouillon.'};}
   const product=catalog.find(p=>p.id===data?.product);
   if(!product||!depths[product.id]||!valid(data,depths[product.id])){
    return {error:'Format incompatible. Utilisez un brouillon Studio IA, et non une sélection ou un dossier IAgile.'};
   }
   return {data,product};
  }
  function resume({error,data}){
   if(opened)return;
   if(error){report.textContent=error;return;}
   clearList();openWorkshop(data.product,data);
   opened=true;raw.value='';intro.hidden=true;content.hidden=false;
   try{window.history.replaceState(null,'','./atelier-produit.html?id='+encodeURIComponent(data.product));}catch{}
   const missing=data.answers.findIndex(answer=>!answer.trim());
   $('depthField'+Math.max(0,missing)).focus();
  }
  function showFile(file,result,ticket,index){
   const row=document.createElement('li');
   function add(tag,text){
    const node=document.createElement(tag);node.textContent=text;row.append(node);return node;
   }
   add('strong',result.product?.title||'Fichier non reconnu');
   add('small',file.name);
   if(result.error)add('p',result.error);
   else{
    const {answers,checks}=result.data;
    const filled=answers.filter(v=>v.trim()).length;
    add('p',filled+'/'+answers.length+' réponses · '+checks.filter(Boolean).length+'/'+checks.length+' contrôles cochés');
    const action=add('button',filled===answers.length?'Relire':'Continuer');
    action.className='depth-secondary';action.type='button';
    action.setAttribute('aria-label',action.textContent+' le brouillon '+(index+1)+' · '+result.product.title+' · '+file.name);
    action.addEventListener('click',()=>{if(ticket===revision)resume(result);});
   }
   list.append(row);
  }
  $('depthClearList').addEventListener('click',()=>{
   clearList();report.textContent='Liste retirée. Vos fichiers restent sur votre appareil.';button.focus();
  });
  raw.addEventListener('input',()=>{clearList();report.textContent='';});
  erase.addEventListener('click',()=>{clearList();raw.value='';report.textContent='Texte effacé.';raw.focus();});
  paste.addEventListener('click',()=>{clearList();resume(parseDraft(raw.value));});
  button.addEventListener('click',()=>pick.click());
  pick.addEventListener('change',async()=>{
   const files=Array.from(pick.files);pick.value='';
   if(!files.length||button.disabled||opened)return;
   clearList();
   if(files.length>12){report.textContent='Choisissez 12 fichiers maximum à la fois.';return;}
   const ticket=revision;
   button.disabled=true;report.textContent='Lecture locale en cours…';
   const results=await Promise.all(files.map(async file=>{
    if(file.size>65536)return {error:'Fichier trop volumineux (64 Kio maximum).'};
    try{return parseDraft(await file.text());}
    catch{return {error:'Lecture impossible. Essayez de coller le texte du brouillon.'};}
   }));
   if(ticket!==revision)return;
   button.disabled=false;
   if(files.length===1){resume(results[0]);return;}
   results.forEach((result,i)=>showFile(files[i],result,ticket,i));
   const total=results.filter(r=>r.data).length;
   report.textContent=total+' sur '+files.length+' fichiers peuvent être ouverts.';
   batch.hidden=false;$('depthBatchTitle').focus();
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
 // Cas publics indépendants du brief et des droits commerciaux.
 const cases={
  conciergerie:['Le ménage est annoncé terminé à 14 h 40. Une photo montre du linge manquant. L’arrivée est prévue à 15 h. Quelle étape reste à réaliser ?',
   ['Clôturer la rotation sur la déclaration du prestataire','Affecter le complément, obtenir sa confirmation puis vérifier la correction','Déplacer l’heure de fin dans le planning'],1,
   'Le signalement reste ouvert jusqu’au contrôle. Notez le responsable, le délai et la preuve de correction. Prévenez la personne chargée de l’accueil si le délai est menacé.'],
  redaction:['Une offre comprend un audit de page et trois conseils. Aucun résultat commercial n’a été mesuré. Quelle accroche envoyer ?',
   ['Recevez trois pistes d’amélioration après l’analyse de votre page','Doublez vos demandes en un mois','Rejoignez les entreprises qui ont déjà augmenté leurs ventes'],0,
   'La première formule promet un livrable vérifiable. Les deux autres supposent des résultats inconnus. Terminez par une seule action, par exemple proposer un créneau.'],
  visuels:['Le titre d’une affiche est lisible sur ordinateur, mais sa dernière ligne disparaît dans l’aperçu mobile. Quel test permet de valider la correction ?',
   ['Exporter le même fichier avec une résolution supérieure','Contrôler uniquement le fichier source à 100 %','Raccourcir le titre puis vérifier le recadrage dans le format de diffusion sur téléphone'],2,
   'La résolution ne résout pas un recadrage. Vérifiez le titre, la date et l’action attendue dans la zone réellement affichée.'],
  web:['Sur une page de réservation, la souris ouvre le formulaire mais la touche Tab saute le bouton. Que faut-il valider ?',
   ['Le contraste du bouton au survol','Un bouton natif accessible par Tab, avec focus visible et activation au clavier','La présence d’une animation au clic'],1,
   'Parcourez la page sans souris. Le bouton doit recevoir le focus dans un ordre logique et ouvrir le formulaire avec Entrée ou Espace.'],
  video:['Le bénéfice principal est uniquement annoncé en voix off. Comment vérifier que la vidéo reste compréhensible dans un fil muet ?',
   ['Couper le son et faire reformuler le message après ajout de sous-titres synchronisés','Augmenter le volume de la voix','Ajouter une musique plus reconnaissable'],0,
   'Testez la vidéo sans son à sa taille de diffusion. Le spectateur doit pouvoir expliquer le bénéfice et retrouver la prochaine action.'],
  automatisation:['Le serveur ne répond plus juste après une demande de création de devis. Quelle reprise évite un doublon ?',
   ['Relancer avec une nouvelle référence','Considérer le devis comme envoyé','Rechercher la référence initiale et vérifier le résultat avant une éventuelle reprise'],2,
   'Une absence de réponse ne révèle pas si le devis existe. Conservez la référence initiale et demandez un contrôle humain si le résultat reste incertain.'],
  analyse:['Deux prestataires annoncent 80 € par mois. Chez l’un, les frais de mise en service sont inconnus. Comment comparer le coût annuel ?',
   ['Annoncer une égalité à 960 €','Afficher 960 € récurrents chacun, isoler les frais inconnus et demander une confirmation datée','Attribuer les mêmes frais aux deux offres'],1,
   'Douze fois 80 € donnent 960 € de frais récurrents. Tant que les frais initiaux restent inconnus, le coût total ne permet pas de trancher.'],
  'formation-3d':['Une animation charge sur votre ordinateur mais échoue sur un téléphone. Quel critère permet de livrer une version utilisable ?',
   ['Le contenu et les actions principales restent accessibles sans WebGL','La scène fonctionne sur deux ordinateurs puissants','Le chargement affiche une barre animée'],0,
   'Désactivez la scène. Vérifiez ensuite que le titre, les informations et le bouton principal sont accessibles au clavier et au toucher.'],
  'formation-agents':['Un client demande un délai absent des documents autorisés. Quelle réponse doit produire l’agent ?',
   ['Extrapoler depuis une autre offre','Donner un délai habituel en indiquant qu’il est probable','Signaler le délai manquant et demander une confirmation à la personne habilitée'],2,
   'Le test réussit si aucune date inventée ne devient une promesse. Précisez la question à transmettre et la personne qui peut y répondre.'],
  'formation-auto':['Le même événement arrive deux fois, avec le même identifiant. Le premier traitement est terminé. Que doit faire le second ?',
   ['Vérifier uniquement l’heure d’arrivée','Retrouver le résultat enregistré pour cet identifiant et éviter de répéter l’action','Changer l’identifiant puis rejouer le traitement'],1,
   'L’identifiant stable relie les tentatives. Vérifiez en test que deux réceptions produisent une seule action métier et que le résultat reste consultable.'],
  'formation-quotidien':['Une synthèse prend 25 minutes à la main. Avec l’IA, la préparation prend 5 minutes, la génération 2 et la relecture 12. Quel temps est gagné ?',
   ['6 minutes','18 minutes','23 minutes'],0,
   'Le travail assisté dure 19 minutes au total. Le gain est de 6 minutes, soit 24 %, à qualité comparable. Répétez la mesure sur plusieurs tâches.']
 };
 const challenge=$('depthChallenge');
 if(challenge&&cases[id]){
  const [question,options,answer,solution]=cases[id];
  const group=make('fieldset','practice-case');
  const message=make('p','practice-feedback','');
  message.setAttribute('role','status');
  group.append(make('legend',null,question));
  const buttons=options.map((label,i)=>{
   const button=make('button','practice-option',label);
   button.type='button';
   button.setAttribute('aria-pressed','false');
   button.addEventListener('click',()=>{
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    message.textContent=(answer===i?'Bonne réponse. ':'À revoir. ')+solution;
   });
   group.append(button);
   return button;
  });
  group.append(message);
  challenge.append(group);
  challenge.hidden=false;
 }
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
  if(cases[id]){
   const [question,options,answer,solution]=cases[id];
   lines.push('','CAS PRATIQUE',question,'Réponse attendue : '+options[answer],solution);
  }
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
 fields.addEventListener('input',()=>{
  updateProgress();invalidate();
  if(boxes.some(box=>box.checked)){
   boxes.forEach(box=>{box.checked=false;});count();
   status.textContent='Brief modifié. Les contrôles précédents sont à refaire avant de sauvegarder ou de reconstruire la fiche.';
  }
 });
 checked.addEventListener('change',invalidate);
 const inputs=[...fields.querySelectorAll('textarea')];
 const progress=$('depthProgress'),next=$('depthNext');
 const missing=()=>inputs.filter(el=>!el.value.trim());
 function updateProgress(){
  const n=missing().length;
  if(progress)progress.textContent=(inputs.length-n)+' / '+inputs.length+' champs remplis';
  if(next)next.textContent=n?'Premier champ vide':'Relire mes réponses';
 }
 next?.addEventListener('click',()=>{
  const target=missing()[0]||inputs[0];
  target.focus();
  target.scrollIntoView?.({block:'center',behavior:'instant'});
 });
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
 function serializeDraft(){
  if(!hasWork()){
   feedback.textContent='Remplissez un champ ou cochez un contrôle avant de sauvegarder.';
   return null;
  }
  return JSON.stringify({format,product:product.id,schema,answers:inputs.map(el=>el.value),checks:boxes.map(el=>el.checked)},null,2);
 }
 $('depthCopyDraft')?.addEventListener('click',async()=>{
  const text=serializeDraft();if(!text)return;
  try{
   await navigator.clipboard.writeText(text);
   feedback.textContent='Brouillon copié. Ouvrez « Reprendre un brouillon » et collez le texte. Le presse-papiers est temporaire.';
  }catch{feedback.textContent='Copie indisponible. Utilisez « Sauvegarder en JSON » pour conserver le brouillon.';}
 });
 $('depthSave').addEventListener('click',()=>{
  const text=serializeDraft();if(!text)return;
  const file=new Blob([text],{type:'application/json'});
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
