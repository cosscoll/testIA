/* Banque Outils IA — genuine generative chat. No canned replies, no client-side API secret. */
(()=>{
 'use strict';
 if(typeof document==='undefined'||!document.body)return;
 const siteRoot = new URL('../',document.currentScript?.src||location.href);
 const catalogue = window.TESTIA_PRODUCTS || [];
 const deepLinks = window.TESTIA_DEEP || {};
 const PRODUCTS = Object.fromEntries(catalogue.map(p=>[p.id,{
  title:p.title,
  href:new URL(deepLinks[p.id]?.page || ('produit.html?id='+encodeURIComponent(p.id)),siteRoot).href,
  status:p.status, type:p.type, description:p.short,
  workshop:new URL('atelier-produit.html?id='+encodeURIComponent(p.id),siteRoot).href
 }]));
 const API = new URL('api/chat',siteRoot).href;
 const root=document.createElement('div');
 root.className='product-guide';root.id='productGuide';
 root.innerHTML=[
  '<button class="product-guide-toggle" id="productGuideToggle" type="button" aria-controls="productGuidePanel" aria-expanded="false">',
    '<span class="product-guide-spark" aria-hidden="true">✳</span><span>Yahya · Assistant IA</span></button>',
  '<section class="product-guide-panel" id="productGuidePanel" aria-label="Yahya, assistant IA pour les packs procédures, banques d’outils et formations" hidden>',
  '<div class="product-guide-header"><div><strong>Yahya — Assistant IA</strong><span id="productGuideStatus" role="status">Packs · Banques d’outils · Formations</span></div>',
  '<div class="product-guide-header-actions"><button type="button" id="productGuideReset" aria-label="Recommencer la conversation" title="Recommencer">↺</button>',
  '<button type="button" id="productGuideClose" aria-label="Fermer le guide" title="Fermer">×</button></div></div>',
  '<div class="product-guide-local-picker" id="productGuidePicker" tabindex="-1"><label for="productGuideFilter">Trouver un atelier sans IA</label><input type="search" id="productGuideFilter" placeholder="Ex. relance, affiche, site 3D…" autocomplete="off" spellcheck="false" maxlength="100"><span id="productGuideCount" role="status"></span><div id="productGuideCompare" hidden></div><select id="productGuideOffer" aria-label="Choisir un atelier"></select><p id="productGuideSummary" aria-live="polite"></p><a id="productGuideTrial" hidden>Ouvrir l’atelier gratuit →</a><a id="productGuideResume" href="'+new URL('atelier-produit.html?reprise=1',siteRoot).href+'">Reprendre un brouillon →</a></div>',
  '<div class="product-guide-alternative" id="productGuideAlternative" hidden><button type="button" id="productGuideRecheck">Vérifier à nouveau</button></div>',
  '<div class="product-guide-messages" id="productGuideMessages" role="log" aria-live="polite" aria-relevant="additions"></div>',
  '<div class="product-guide-choices" id="productGuideChoices" role="group" aria-label="Exemples de projets"></div>',
  '<form class="product-guide-form" id="productGuideForm" autocomplete="off">',
  '<label for="productGuideInput">Décrivez votre projet</label>',
  '<div><input id="productGuideInput" type="text" maxlength="400" placeholder="Ex. : Je veux automatiser mes relances…" autocomplete="off" required>',
  '<button type="submit" id="productGuideSend">Envoyer</button></div></form>',
  '<label class="product-guide-consent"><input id="productGuideConsent" type="checkbox"> J’accepte que mes messages soient envoyés au fournisseur d’IA pour obtenir une réponse.</label>',
  '<p class="product-guide-local"><a href="'+new URL('guide.html',siteRoot).href+'">Choisir une offre sans IA ↗</a></p><p class="product-guide-privacy">N’écrivez aucune information personnelle ou confidentielle. Les messages consentis sont transmis à une IA externe et peuvent être traités par ce fournisseur. Retirer l’accord efface le dialogue local, pas les transmissions déjà effectuées. Les réponses peuvent être imparfaites. Les offres sont en préparation ; aucun paiement ou inscription n’est disponible.</p>',
  '</section>'
 ].join('');
 document.body.appendChild(root);
 const $=id=>root.querySelector('#'+id);
 const toggle=$('productGuideToggle'),panel=$('productGuidePanel'),close=$('productGuideClose'),
 reset=$('productGuideReset'),messages=$('productGuideMessages'),choices=$('productGuideChoices'),
 form=$('productGuideForm'),input=$('productGuideInput'),consent=$('productGuideConsent'),
 send=$('productGuideSend'),status=$('productGuideStatus'),
 alternative=$('productGuideAlternative'),recheck=$('productGuideRecheck');
 let history=[],pending=false,active=null,health=null,healthChecked=false,checkedAt=0,canSend=false;
 const make=(tag,cls,text)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
 };
 const bubble=(text,type)=>{
  const el=make('div','product-guide-bubble '+(type==='user'?'from-user':'from-bot'),text);
  messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;
 };
 const setStatus=(value)=>{status.textContent=value;};
 const showPresets=()=>{
  choices.replaceChildren();
  const cases=[
   'Je veux apprendre à créer un agent IA',
   'Je gère une conciergerie et veux organiser mes rotations',
   'Je cherche des outils pour créer un site internet',
   'Je veux automatiser une tâche répétitive'
  ];
  for(const line of cases){
   const button=make('button','product-guide-choice',line);
   button.type='button';button.dataset.prompt=line;choices.appendChild(button);
  }
 };
 const card=product=>{
  const p=Object.hasOwn(PRODUCTS,product?.id)?PRODUCTS[product.id]:null;
  if(!p)return;
  const el=make('div','product-guide-result');
  el.appendChild(make('strong',null,p.title));
  el.appendChild(make('small',null,p.status||'En préparation'));
  const a=make('a',null,'Voir cette offre →');a.href=p.href;el.appendChild(a);
  const trial=make('a',null,'Essayer l’atelier gratuit →');trial.href=p.workshop;el.appendChild(trial);messages.appendChild(el);
 };
 const picker=$('productGuidePicker'),offer=$('productGuideOffer'),trial=$('productGuideTrial'),summary=$('productGuideSummary');
 const filter=$('productGuideFilter'),count=$('productGuideCount'),compare=$('productGuideCompare');
 const synonyms={
  conciergerie:'location saisonnière ménage arrivée départ logement registre procédure airbnb',
  redaction:'écrire rédiger email mail courriel newsletter relance publication texte réseaux sociaux',
  visuels:'photo image affiche graphisme illustration logo design réseaux sociaux',
  web:'internet vitrine html maquette page landing design simple',
  video:'montage scénario storyboard film podcast son musique',
  automatisation:'automatiser flux workflow tâches répétitives rappels',
  analyse:'sources étude marché synthèse veille comparer comparaison',
  'formation-3d':'animation threejs webgl internet',
  'formation-agents':'chatbot bots assistants conversationnels construire',
  'formation-auto':'automatisation workflow scénario incidents tâches répétitives construire contrôler',
  'formation-quotidien':'débuter débutant initiation productivité organisation'
 };
 const words=text=>text.toLowerCase().replace(/e[- ]mails?\b/g,'email').normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]+/g)||[];
 const stop=new Set(words('me former souhaiterais aimerais je veux voudrais cherche pour faire avec mon mes ma une des les sur dans par apprendre comment creer besoin trouver du de la le en un au et'));
 const filterOffers=()=>{
  const query=words(filter.value);
  const training=query.some(w=>['apprendre','former','formation','formations'].includes(w));
  const automation=query.some(w=>w.startsWith('automatis')||w==='workflow');
  const terms=query.filter(w=>w.length>1&&!stop.has(w));
  offer.replaceChildren();
  const placeholder=make('option',null,'Choisir un atelier');placeholder.value='';offer.appendChild(placeholder);
  const hits=[];
  compare.replaceChildren();
  for(const [type,title] of [['procedures','Procédures'],['outils','Outils'],['formations','Formations']]){
   const group=make('optgroup');group.label=title;
   for(const [id,p] of Object.entries(PRODUCTS)){
    if(p.type!==type)continue;
    const tokens=words([title,p.title,p.description,synonyms[id],automation&&id==='automatisation'?'relances emails mails courriels':''].join(' '));
    if(!terms.every(term=>tokens.some(token=>token.startsWith(term.replace(/s$/,'')))))continue;
    const option=make('option',null,p.title);option.value=id;group.appendChild(option);hits.push(id);
   }
   if(group.children.length)offer.appendChild(group);
  }
  const courses=hits.filter(id=>PRODUCTS[id].type==='formations');
  if(training&&courses.length&&courses.length<hits.length){
   // La liste native reste cohérente avec les destinations proposées.
   hits.splice(0,hits.length,...courses);
   offer.replaceChildren(placeholder);
   for(const id of courses){
    const option=make('option',null,PRODUCTS[id].title);option.value=id;offer.appendChild(option);
   }
  }
  const paired=hits.length===2;
  compare.hidden=!paired;
  if(paired){
   for(const id of hits){
    const p=PRODUCTS[id],link=make('a','guide-match');
    link.href=p.workshop;
    const label={formations:'Formation',outils:'Outils',procedures:'Procédures'}[p.type];
    link.appendChild(make('strong',null,label+' · '+p.title+' →'));
    link.appendChild(make('span',null,p.description));
    compare.appendChild(link);
   }
  }
  offer.hidden=!hits.length||paired;
  offer.value=hits.length===1?hits[0]:'';
  count.textContent=!hits.length?'Aucun atelier trouvé. Essayez un autre mot ou effacez la recherche.':hits.length===1?'1 atelier trouvé':paired?'2 ateliers · Choisissez votre objectif':hits.length+' ateliers disponibles';
  selectTrial();
 };
 const selectTrial=()=>{
  const p=Object.hasOwn(PRODUCTS,offer.value)?PRODUCTS[offer.value]:null;
  summary.textContent=p?.description||'';
  trial.hidden=!p;
  if(p)trial.href=p.workshop;
  else trial.removeAttribute?.('href');
 };
 offer.addEventListener('change',selectTrial);
 filter.addEventListener('input',filterOffers);
 const syncControls=()=>{
  const disabled=pending||!canSend||!consent.checked;
  picker.hidden=canSend||!catalogue.length;
  choices.hidden=!canSend;
  form.hidden=!canSend&&!input.value;
  messages.hidden=!canSend&&!history.length&&messages.children.length<=1;
  send.disabled=disabled;input.disabled=disabled;
  choices.querySelectorAll('button').forEach(x=>x.disabled=disabled);
  alternative.hidden=!consent.checked||canSend||!healthChecked;
  recheck.disabled=Boolean(health)||!consent.checked;
 };
 const setBusy=value=>{pending=value;syncControls();};
 const cancelMessage=()=>{
  const r=active;active=null;
  if(r){r.controller.abort();r.indicator?.remove();r.user?.remove();}
  setBusy(false);
 };
 const cancelHealth=()=>{
  const r=health;health=null;if(r)r.abort();
  healthChecked=false;checkedAt=0;canSend=false;syncControls();
 };
 const getAvailable=async(force=false)=>{
  if(!consent.checked||panel.hidden||pending||health)return;
  if(!force&&healthChecked&&Date.now()-checkedAt<120000){syncControls();return;}
  const request=new AbortController();health=request;healthChecked=false;canSend=false;
  setStatus('Vérification du modèle gratuit…');syncControls();
  const timer=setTimeout(()=>request.abort(),8000);
  try{
   const r=await fetch(API,{method:'GET',mode:'cors',cache:'no-store',signal:request.signal});
   const data=await r.json();
   if(health!==request||!consent.checked||panel.hidden)return;
   canSend=Boolean(r.ok&&data?.ready===true&&data?.freeModelOnly===true);
   setStatus(!canSend&&data?.diagnostic==='model_missing'?'Modèle gratuit absent du catalogue IA':canSend?'IA générative gratuite disponible':data?.reason==='free_model_unavailable'?'Modèle gratuit indisponible actuellement':'Conseiller IA non configuré actuellement');
  }catch{if(health===request)setStatus('Connexion au conseiller IA indisponible');}
  finally{
   clearTimeout(timer);
   if(health===request){health=null;healthChecked=true;checkedAt=Date.now();syncControls();if(canSend&&!panel.hidden)input.focus();}
  }
 };
 const start=()=>{
  cancelMessage();
  history=[];messages.replaceChildren();filter.value='';filterOffers();
  setBusy(false);
  bubble('Bonjour, je suis Yahya. Je peux vous aider à choisir entre un pack de procédures, une banque d’outils IA ou une formation. Quel est votre objectif ?','bot');
  showPresets();syncControls();
 };
 const sendMessage=async text=>{
  const value=String(text||'').trim().slice(0,400);
  if(!value||pending)return;
  if(!consent.checked){setStatus('Cochez l’accord d’envoi à l’IA pour commencer.');consent.focus();return;}
  if(!canSend){setStatus('Modèle gratuit indisponible : utilisez le catalogue ou réessayez.');return;}
  const user=bubble(value,'user');input.value='';
  const payload={consent:true,messages:[...history,{role:'user',content:value}],page:location.pathname+(location.pathname.endsWith('/produit.html')&&catalogue.some(p=>p.id===new URLSearchParams(location.search).get('id'))?'?id='+encodeURIComponent(new URLSearchParams(location.search).get('id')):'')};
  const request={controller:new AbortController(),user,indicator:null};active=request;setBusy(true);
  setStatus('L’IA prépare une réponse…');
  const indicator=bubble('L’IA réfléchit…','bot');indicator.classList.add('product-guide-thinking');request.indicator=indicator;
  try{
   const timer=setTimeout(()=>request.controller.abort(),32000);
   let response,data;
   try{
    response=await fetch(API,{method:'POST',mode:'cors',cache:'no-store',
     headers:{'Content-Type':'application/json'},
     body:JSON.stringify(payload),signal:request.controller.signal});
    data=await response.json();
   }finally{clearTimeout(timer);}
   if(active!==request||!consent.checked)return;
   if(!response.ok||!data||typeof data.reply!=='string'||!data.reply.trim()){
    const code=data?.error||'';
    if(response.status===429)throw new Error('Le modèle reçoit trop de demandes. Réessayez plus tard.');
    if(code==='free_model_unavailable'||code==='not_configured'){canSend=false;healthChecked=true;}
    if(code==='not_configured')throw new Error('Le fournisseur d’IA n’est pas encore configuré.');
    if(code==='not_activated')throw new Error('Le conseiller IA attend l’activation du fournisseur.');
    if(code==='free_model_unavailable')throw new Error('Le modèle gratuit est indisponible. Aucune alternative payante ne sera utilisée.');
    throw new Error('Le modèle d’IA est momentanément indisponible. Réessayez.');
   }
   indicator.remove();
   bubble(data.reply,'bot');
   for(const p of (Array.isArray(data.products)?data.products:[]).slice(0,2))card(p);
   history=[...history,{role:'user',content:value},{role:'assistant',content:data.reply.slice(0,850)}].slice(-6);
   setStatus('Réponse générée par IA');
  }catch(err){
   indicator.remove();
   if(active!==request||!consent.checked)return;
   input.value=value;
   bubble(err?.name==='AbortError'?'La réponse a pris trop de temps. Réessayez.':
    err instanceof Error&&/trop de demandes|n.est pas encore configuré|attend l.activation|momentanément indisponible|modèle gratuit est indisponible/.test(err.message)?err.message:
    'Connexion à l’IA impossible pour le moment. Réessayez.','bot');
   setStatus('IA momentanément indisponible');
  }finally{
   if(active===request){active=null;setBusy(false);if(!panel.hidden)input.focus();messages.scrollTop=messages.scrollHeight;}
  }
 };
 const open=value=>{
  if(!value){cancelMessage();cancelHealth();setStatus('Conversation interrompue. Réouvrez pour reprendre.');}
  panel.hidden=!value;toggle.setAttribute('aria-expanded',String(value));
  if(value){if(consent.checked){getAvailable();if(canSend)input.focus();else close.focus();}else{setStatus('Ateliers accessibles sans envoi de message');if(picker.hidden)consent.focus();else picker.focus();}}else toggle.focus();
 };
 start();
 toggle.addEventListener('click',()=>open(panel.hidden));
 close.addEventListener('click',()=>open(false));
 reset.addEventListener('click',()=>{input.value='';start();if(canSend)input.focus();else consent.focus();setStatus('Nouvelle conversation');});
 consent.addEventListener('change',()=>{if(!consent.checked){cancelHealth();input.value='';start();setStatus('Accord retiré : conversation effacée de cette page.');}else{setStatus('Accord donné. Vérification du modèle gratuit.');getAvailable(true);}});
 recheck.addEventListener('click',()=>getAvailable(true));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();open(false);}});
 document.querySelectorAll('[data-open-product-guide]').forEach(button=>button.addEventListener('click',()=>open(true)));
 form.addEventListener('submit',e=>{e.preventDefault();sendMessage(input.value);});
 choices.addEventListener('click',e=>{
  const target=e.target.closest('button[data-prompt]');
  if(target&&!pending)sendMessage(target.dataset.prompt);
 });
})();
