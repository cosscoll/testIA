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
  '<div class="product-guide-alternative" id="productGuideAlternative" hidden><p>Le modèle IA gratuit n’est pas disponible pour le moment. Aucune réponse simulée ou payante ne sera utilisée.</p><div><a href="'+new URL('guide.html',siteRoot).href+'">Trouver une offre sans IA ↗</a><a href="'+new URL('catalogue.html',siteRoot).href+'">Parcourir les 11 offres ↗</a><button type="button" id="productGuideRecheck">Réessayer la vérification</button></div></div>',
  '<div class="product-guide-messages" id="productGuideMessages" role="log" aria-live="polite" aria-relevant="additions"></div>',
  '<div class="product-guide-choices" id="productGuideChoices" role="group" aria-label="Exemples de projets"></div>',
  '<form class="product-guide-form" id="productGuideForm">',
  '<label for="productGuideInput">Décrivez votre projet</label>',
  '<div><input id="productGuideInput" type="text" maxlength="400" placeholder="Ex. : Je veux automatiser mes relances…" autocomplete="off" required>',
  '<button type="submit" id="productGuideSend">Envoyer</button></div></form>',
  '<label class="product-guide-consent"><input id="productGuideConsent" type="checkbox"> J’accepte que mes messages soient envoyés au fournisseur d’IA pour obtenir une réponse.</label>',
  '<p class="product-guide-privacy">N’écrivez aucune information personnelle ou confidentielle. Les réponses sont générées par une IA externe et peuvent être imparfaites. Les offres sont en préparation ; aucun paiement ou inscription n’est disponible.</p>',
  '</section>'
 ].join('');
 document.body.appendChild(root);
 const $=id=>root.querySelector('#'+id);
 const toggle=$('productGuideToggle'),panel=$('productGuidePanel'),close=$('productGuideClose'),
 reset=$('productGuideReset'),messages=$('productGuideMessages'),choices=$('productGuideChoices'),
 form=$('productGuideForm'),input=$('productGuideInput'),consent=$('productGuideConsent'),
 send=$('productGuideSend'),status=$('productGuideStatus'),
 alternative=$('productGuideAlternative'),recheck=$('productGuideRecheck');
 let history=[],pending=false,controller=null,healthChecked=false,checking=false,checkedAt=0,canSend=false;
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
 const syncControls=()=>{
  const disabled=pending||!canSend;
  send.disabled=disabled;input.disabled=disabled;
  choices.querySelectorAll('button').forEach(x=>x.disabled=disabled);
  alternative.hidden=canSend||!healthChecked;
 };
 const setBusy=value=>{pending=value;syncControls();};
 const getAvailable=async(force=false)=>{
  if(pending||checking)return;
  if(!force&&healthChecked&&Date.now()-checkedAt<120000)return;
  checking=true;healthChecked=true;checkedAt=Date.now();canSend=false;recheck.disabled=true;
  setStatus('Vérification du modèle gratuit…');syncControls();
  try{
   const r=await fetch(API,{method:'GET',mode:'cors',cache:'no-store'});
   const data=await r.json();
   canSend=Boolean(r.ok&&data.ready===true&&data.freeModelOnly===true);
   setStatus(canSend?'IA générative gratuite disponible':data.reason==='free_model_unavailable'?'Modèle gratuit indisponible actuellement':'Conseiller IA non configuré actuellement');
  }catch{setStatus('Connexion au conseiller IA indisponible');}
  finally{checking=false;recheck.disabled=false;}
  const hadFocusInsideFallback=alternative.contains(document.activeElement);
  syncControls();
  if(!panel.hidden && canSend && hadFocusInsideFallback)input.focus();
 };
 const start=()=>{
  if(controller){controller.abort();controller=null;}
  history=[];messages.replaceChildren();
  setBusy(false);
  bubble('Bonjour, je suis Yahya. Je peux vous aider à choisir entre un pack de procédures, une banque d’outils IA ou une formation. Quel est votre objectif ?','bot');
  showPresets();syncControls();
 };
 const sendMessage=async text=>{
  const value=String(text||'').trim().slice(0,400);
  if(!value||pending)return;
  if(!canSend){setStatus('Modèle gratuit indisponible : utilisez le catalogue ou réessayez.');return;}
  if(!consent.checked){setStatus('Cochez l’accord d’envoi à l’IA pour commencer.');consent.focus();return;}
  bubble(value,'user');input.value='';
  const payload={messages:[...history,{role:'user',content:value}],page:location.pathname+(location.pathname.endsWith('/produit.html')&&catalogue.some(p=>p.id===new URLSearchParams(location.search).get('id'))?'?id='+encodeURIComponent(new URLSearchParams(location.search).get('id')):'')};
  const request=new AbortController();controller=request;setBusy(true);
  setStatus('L’IA prépare une réponse…');
  const indicator=bubble('L’IA réfléchit…','bot');indicator.classList.add('product-guide-thinking');
  try{
   const timer=setTimeout(()=>request.abort(),26000);
   let response,data;
   try{
    response=await fetch(API,{method:'POST',mode:'cors',cache:'no-store',
     headers:{'Content-Type':'application/json'},
     body:JSON.stringify(payload),signal:request.signal});
    data=await response.json();
   }finally{clearTimeout(timer);}
   if(controller!==request)return;
   if(!response.ok||!data||typeof data.reply!=='string'||!data.reply.trim()){
    const code=data?.error||'';
    if(response.status===429)throw new Error('Le modèle reçoit trop de demandes. Réessayez plus tard.');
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
   if(controller!==request)return;
   input.value=value;
   bubble(err?.name==='AbortError'?'La réponse a pris trop de temps. Réessayez.':
    err instanceof Error&&/trop de demandes|n.est pas encore configuré|attend l.activation|momentanément indisponible|modèle gratuit est indisponible/.test(err.message)?err.message:
    'Connexion à l’IA impossible pour le moment. Réessayez.','bot');
   setStatus('IA momentanément indisponible');
  }finally{
   if(controller===request){controller=null;setBusy(false);if(!panel.hidden)input.focus();messages.scrollTop=messages.scrollHeight;}
  }
 };
 const open=value=>{
  if(!value&&controller){controller.abort();controller=null;messages.querySelectorAll('.product-guide-thinking').forEach(el=>el.remove());setBusy(false);}
  panel.hidden=!value;toggle.setAttribute('aria-expanded',String(value));
  if(value){getAvailable();if(canSend)input.focus();else recheck.focus();}else toggle.focus();
 };
 start();
 toggle.addEventListener('click',()=>open(panel.hidden));
 close.addEventListener('click',()=>open(false));
 reset.addEventListener('click',()=>{start();if(canSend)input.focus();setStatus('Nouvelle conversation');});
 recheck.addEventListener('click',()=>getAvailable(true));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();open(false);}});
 document.querySelectorAll('[data-open-product-guide]').forEach(button=>button.addEventListener('click',()=>open(true)));
 form.addEventListener('submit',e=>{e.preventDefault();sendMessage(input.value);});
 choices.addEventListener('click',e=>{
  const target=e.target.closest('button[data-prompt]');
  if(target&&!pending)sendMessage(target.dataset.prompt);
 });
})();
