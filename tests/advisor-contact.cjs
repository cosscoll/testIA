/* Recette UI simulée, aucun réseau ni fournisseur réel. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
class El{
 constructor(){this.children=[];this.events={};this.dataset={};this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.textContent='';this.classList={add(){}};}
 addEventListener(k,fn){this.events[k]=fn;}appendChild(x){this.children.push(x);x.parent=this;return x;}replaceChildren(){this.children=[];}
 querySelectorAll(){return this.children;}setAttribute(){}focus(){}select(){}contains(){return false;}reportValidity(){return true;}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.removed=true;}after(x){this.manual=x;}
}
async function run(){
 const browser={};vm.runInNewContext(read('assets/data.js'),{window:browser});
 const ids={},requests=[],body=new El();let chatRoot;
 const src=read('assets/unified-advisor.js');
 const doc={body,currentScript:{src:'https://testia-unifie.vercel.app/assets/unified-advisor.js'},createElement(){const e=new El();if(!chatRoot){chatRoot=e;e.querySelector=k=>ids[k.slice(1)];Object.defineProperty(e,'innerHTML',{set(h){for(const [,id] of h.matchAll(/id="([^"]+)"/g))ids[id]=new El();ids.productGuidePanel.hidden=true;}});}return e;},addEventListener(){},querySelectorAll(){return[];}};
 const loc={href:'https://testia-unifie.vercel.app/produit.html?id=web',pathname:'/produit.html',search:'?id=web'};
 const fetch=(_url,opts)=>new Promise(resolve=>requests.push({opts,resolve}));
 vm.runInNewContext(src,{document:doc,window:browser,location:loc,URL,URLSearchParams,AbortController,fetch,setTimeout:()=>0,clearTimeout(){}},{timeout:2000});
 const $=id=>ids['productGuide'+id],click=id=>$(id).events.click(),consent=v=>{$('Consent').checked=v;$('Consent').events.change();};
 const drain=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
 const health=async req=>{req.resolve({ok:true,json:async()=>({ready:true,freeModelOnly:true})});await drain();};
 const send=txt=>{$('Input').value=txt;$('Form').events.submit({preventDefault(){}});};
 click('Toggle');check(requests.length===0&&$('Send').disabled,'aucun réseau avant accord');
 check(!$('Picker').hidden&&$('Form').hidden,'choix sans IA avant consentement');
 const options=$('Offer').children.flatMap(g=>g.children);
 check(options.length===11,'onze ateliers');
 for(const opt of options){
  $('Offer').value=opt.value;$('Offer').events.change();
  check(!$('Trial').hidden&&$('Trial').href==='https://testia-unifie.vercel.app/atelier-produit.html?id='+opt.value&&$('Summary').textContent,'atelier '+opt.value);
 }
 $('Offer').value='constructor';$('Offer').events.change();
 check($('Trial').hidden&&requests.length===0,'identifiant rejeté sans réseau');
 const search=text=>{$('Filter').value=text;$('Filter').events.input();};
 for(const [i,term] of ['ménage','rédiger une RELANCE','affiche','vitrine','vidéo','outils workflow','sources','site 3d','chatbot','formation automatiser','débutant'].entries()){
  search(term);check($('Offer').value===options[i].value&&!$('Trial').hidden,'recherche '+term);
 }
 search('workflow');check($('Trial').hidden&&$('Count').textContent.startsWith('2 '),'plusieurs ateliers');
 check(!$('Compare').hidden&&$('Compare').children.length===2,'deux fiches comparables');
 check($('Compare').children.every(link=>link.href.includes('atelier-produit.html?id=')&&link.children[1].textContent),'liens décrits');
 for(const [text,id] of [['automatiser mes relances','automatisation'],['apprendre à automatiser une tâche','formation-auto'],['écrire un e-mail','redaction'],['me former au workflow','formation-auto'],['apprendre à créer un site web','formation-3d']]){
  search(text);check($('Offer').value===id&&$('Compare').hidden&&$('Compare').children.length===0,text);
 }
 search('astronomie');check($('Offer').hidden&&$('Trial').hidden,'aucune offre');
 search('');check(!$('Offer').hidden&&$('Count').textContent.startsWith('11 ')&&!requests.length,'réinitialisation sans réseau');
 consent(true);check(requests.length===1&&requests[0].opts.method==='GET','accord déclenche vérification');
 consent(false);check(requests[0].opts.signal.aborted,'retrait annule vérification');await health(requests[0]);check($('Send').disabled,'ancien health ignoré');
 consent(true);await health(requests[1]);check(!$('Send').disabled,'nouvelle vérification');
 send('Ancienne question');const old=requests[2];check(JSON.parse(old.opts.body).consent===true,'accord explicite au POST');
 click('Reset');check(old.opts.signal.aborted,'reset annule POST');send('Nouvelle question');const recent=requests[3];
 old.resolve({ok:true,json:async()=>({reply:'ANCIENNE REPONSE',products:[]})});await drain();check(!$('Messages').children.some(e=>e.textContent==='ANCIENNE REPONSE')&&$('Send').disabled,'ancien résultat ignoré, nouveau encore en cours');
 recent.resolve({ok:true,json:async()=>({reply:'NOUVELLE REPONSE',products:[{id:'constructor'},{id:'web'}]})});await drain();
 check($('Messages').children.some(e=>e.textContent==='NOUVELLE REPONSE')&&!$('Send').disabled,'réponse nouvelle');
 check($('Messages').children.filter(e=>e.className==='product-guide-result').length===1,'identifiants de cartes filtrés');
 send('Autre question');const closing=requests[4];click('Close');check(closing.opts.signal.aborted&&$('Panel').hidden,'fermeture annule');
 click('Toggle');await health(requests[5]);closing.resolve({ok:true,json:async()=>({reply:'REPONSE FERMEE'})});await drain();check(!$('Messages').children.some(e=>e.textContent==='REPONSE FERMEE'),'réponse fermée ignorée');
 send('Question à effacer');const withdrawing=requests[6];consent(false);check(withdrawing.opts.signal.aborted&&$('Input').value===''&&$('Messages').children.length===1,'retrait efface local');
 withdrawing.resolve({ok:true,json:async()=>({reply:'REPONSE RETIREE'})});await drain();check($('Send').disabled&&$('Messages').children.length===1,'retrait durable');
 consent(true);
 requests[7].resolve({ok:true,json:async()=>({ready:false,reason:'free_model_unavailable',diagnostic:'model_missing'})});await drain();
 check(!$('Picker').hidden&&!$('Alternative').hidden&&$('Send').disabled,'modèle absent');
 click('Recheck');await health(requests[8]);check($('Picker').hidden&&!$('Send').disabled,'rétablissement');
 send('Brouillon');requests[9].resolve({ok:false,status:503,json:async()=>({error:'free_model_unavailable'})});await drain();
 check($('Input').value==='Brouillon'&&!$('Picker').hidden&&$('Send').disabled,'arrêt après POST refusé');
 // Contact : pas de soumission et copie manuelle obsolète retirée.
 const cids=Object.fromEntries(['contactForm','contactCopy','contactCopyStatus','contactSubject','contactMessage'].map(id=>[id,new El()]));
 let ready;const calls=[];const cdoc={getElementById:id=>cids[id],createElement:()=>new El(),addEventListener(k,fn){ready=fn;}};
 vm.runInNewContext(read('assets/contact-draft.js'),{document:cdoc,window:browser,location:{search:'?produit=web'},URLSearchParams,navigator:{clipboard:{writeText:text=>new Promise((resolve,reject)=>calls.push({text,resolve,reject}))}}},{timeout:2000});
 ready();const copy=cids.contactCopy,form=cids.contactForm,feedback=cids.contactCopyStatus;
 check(!copy.disabled&&cids.contactSubject.value.includes('Sites web'),'préremplissage');
 let prevented=false;form.events.submit({preventDefault(){prevented=true}});check(prevented,'soumission neutralisée');
 const p=copy.events.click();cids.contactMessage.value='Une nouvelle suggestion fictive.';form.events.input();calls[0].reject(Error('refus'));await p;
 check(!feedback.manual&&feedback.textContent.includes('modifié'),'fallback tardif ignoré');
 const q=copy.events.click();calls[1].reject(Error('refus'));await q;check(feedback.manual?.value.includes('nouvelle suggestion'),'copie manuelle actuelle');
 cids.contactMessage.value='Une autre suggestion fictive.';form.events.input();check(feedback.manual.removed,'ancienne copie manuelle retirée');
 check(!/<(?:input|textarea)\b[^>]*\bname="(?:title|body)"/.test(read('contact.html')),'pas de champs soumis');
 console.log('OK — '+n+' contrôles UI simulés : Yahya, consentement, annulations, réponses tardives et contact local.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
