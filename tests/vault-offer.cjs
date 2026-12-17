/* Tests du module de conversion du coffre, sans navigateur et sans paiement. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const source=read('assets/product-cinema.js');
const base={};vm.runInNewContext(read('assets/data.js'),{window:base});
assert.equal(base.TESTIA_PRODUCTS.length,11);
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.dataset={};this.attributes={};this.hidden=false;this.inert=true;this.offsetHeight=3200;this.textContent='';}
 append(...elements){this.children.push(...elements)}
 replaceChildren(...elements){this.children=elements}
 before(){}
 setAttribute(k,v){this.attributes[k]=String(v)}
 removeAttribute(k){delete this.attributes[k]}
 addEventListener(){}
 getBoundingClientRect(){return{top:0}}
 querySelectorAll(){return[]}
}
function scenario(product,change,mode=''){
 const ids={};
 for(const id of ['cinemaProduct','cinemaVault','world','vaultState','vaultDescription','vaultTitle','vaultPrimary','vaultSecondary','vaultOffer','vaultOfferFamily','vaultOfferTitle','vaultOfferLead','vaultOfferFormat','vaultOfferStatus','vaultOfferFeatures','vaultOfferPrimary','vaultOfferSecondary','vaultOfferNotice','vaultOfferDemo','vaultOfferWorkshop'])
  ids[id]=new Element('div');
 const classes=new Set();classes.contains=classes.has.bind(classes);
 let timeout;
 if(mode==='timeout')ids.world.dataset.engine='loading';
 if(mode==='fallback')ids.world.dataset.engine='fallback';
 const state={open:1},events={},queue=[];
 const p=Object.assign({},product,change||{});
 const win={...base,TESTIA_PRODUCTS:base.TESTIA_PRODUCTS.map(x=>x.id===p.id?p:x),
  scrollY:0,innerWidth:1280,innerHeight:800,
  addEventListener(k,callback){events[k]=callback},
  setTimeout(fn){timeout=fn},matchMedia(){return{matches:mode==='reduce'}},
  rotationScene:{getVaultState(){return state.open===null?undefined:{open:state.open}},setProgress(){},setVaultProgress(){},setChapter(){}}
 };
 ids.cinemaVault.getBoundingClientRect=()=>({top:5000-win.scrollY});
 let ready;
 const doc={getElementById:k=>ids[k],createElement:tag=>new Element(tag),
  querySelector(){return null},querySelectorAll:q=>q==='.cinema-panel[data-pose]'?ids.cinemaProduct.children:[],
  body:{classList:classes},
  addEventListener(k,callback){if(k==='DOMContentLoaded')ready=callback}
 };
 const context={document:doc,window:win,location:{search:'?id='+p.id+(mode==='simple'?'&vue=simple':''),hash:''},URL,URLSearchParams,
  requestAnimationFrame(callback){queue.push(callback)}};
 vm.runInNewContext(source,context,{timeout:1500});ready();
 ids.cinemaProduct.children.forEach((element,i)=>element.getBoundingClientRect=()=>({top:i*1000-win.scrollY}));
 function scroll(fraction,open=1){
  win.scrollY=5000+fraction*2400;
  state.open=open;
  events.scroll();
  const frame=queue.shift();
  if(frame)frame();
  return {visible:ids.vaultOffer.dataset.visible,hidden:ids.vaultOffer.attributes['aria-hidden'],inert:ids.vaultOffer.inert,opacity:Number(ids.vaultOffer.style.opacity),state:ids.vaultState.textContent};
 }
 if(mode==='timeout'){delete win.rotationScene;timeout();}
 if(mode&&queue.length)queue.shift()();
 return{p,ids,scroll,classes};
}
for(const p of base.TESTIA_PRODUCTS){
 const {ids,scroll}=scenario(p);
 assert.equal(ids.cinemaProduct.children.length,5,'Cinq scènes conservées pour '+p.id);
 const firstPanel=ids.cinemaProduct.children[0].children[0];
 const initialActions=firstPanel.children.find(x=>x.className==='cinema-actions');
 assert.ok(initialActions,'Actions du premier écran absentes : '+p.id);
 const directLink=initialActions.children.find(x=>x.textContent?.includes('sans l’animation 3D'));
 assert.ok(directLink,'Un accès sans 3D doit être disponible : '+p.id);
 const practice=base.TESTIA_DEEP[p.id]?.practice;if(practice)assert.ok(initialActions.children.some(a=>a.href===practice),'Projet ou incident accessible avant animation : '+p.id);
 assert.equal(directLink.href,base.TESTIA_DEEP[p.id]?.demo||'./atelier-produit.html?id='+encodeURIComponent(p.id),
  'La destination du lien sans animation doit être accessible : '+p.id);
 assert.equal(ids.vaultOfferTitle.textContent,p.title,'Le bon produit doit sortir du coffre');
 assert.equal(ids.vaultOfferFeatures.children.length,3,'Trois bénéfices présentés');
 assert.equal(ids.vaultOfferStatus.textContent,p.status,'Statut de vente fidèle');
 assert.equal(ids.vaultOffer.dataset.checkout,'unavailable','Aucune vente fictive');
 assert.equal(ids.vaultOfferWorkshop.href,'./atelier-produit.html?id='+encodeURIComponent(p.id),'Lien atelier individuel correct');
 const demo=base.TESTIA_DEEP[p.id]?.demo;
 assert.equal(ids.vaultOfferDemo.hidden,!Boolean(demo),'Démonstration conditionnelle : '+p.id);
 if(demo)assert.equal(ids.vaultOfferDemo.href,demo,'Destination réelle de la démonstration : '+p.id);
 assert.match(ids.vaultOfferPrimary.href,/^\.\/univers\//,'Détails d’origine liés');
 assert.equal(ids.vaultOfferSecondary.href,'./contact.html?produit='+encodeURIComponent(p.id));
 assert.equal(scroll(.70).hidden,'true','Pas de vente avant ouverture du coffre');
 assert.equal(scroll(.94,1).inert,false,'Le module devient interactif quand le coffre est ouvert');
 assert.equal(scroll(.94,0).inert,true,'Le module n’est pas interactif si la serrure reste fermée');
 assert.equal(scroll(.94,null).inert,true,'Scène absente : garder le lien statique');
 assert.equal(scroll(.94,NaN).inert,true,'État WebGL invalide : garder le lien statique');
 assert.match(scroll(.94,0).state,/ATTENTE/,'Ne pas annoncer une ouverture non confirmée');
 assert.equal(scroll(.08,1).hidden,'true','Le module se referme au retour');
}
const valid=scenario(base.TESTIA_PRODUCTS[0],{sellable:true,price:'49 €',checkoutUrl:'https://buy.stripe.com/test-placeholder'});
assert.equal(valid.ids.vaultOffer.dataset.checkout,'ready');
assert.equal(valid.ids.vaultOfferPrimary.href,'https://buy.stripe.com/test-placeholder');
assert.equal(valid.ids.vaultOfferPrimary.target,'_blank');
const invalid=scenario(base.TESTIA_PRODUCTS[0],{sellable:true,price:'49 €',checkoutUrl:'https://evil.example/checkout'});
assert.equal(invalid.ids.vaultOffer.dataset.checkout,'unavailable');
console.log('OK : 11 offres, révélation synchronisée, fermeture et liens de paiement filtrés. Aucune transaction exécutée.');

for(const product of base.TESTIA_PRODUCTS){
 for(const mode of ['simple','fallback','reduce','timeout']){
  const {ids,classes}=scenario(product,null,mode);
  assert.ok(classes.has('cinema-simple'),product.id+' '+mode);
  assert.equal(ids.vaultOffer.inert,false);
  assert.equal(ids.vaultOffer.attributes['aria-hidden'],'false');
  assert.equal(ids.vaultOffer.style.pointerEvents,'auto');
  assert.equal(ids.vaultOfferWorkshop.href,'./atelier-produit.html?id='+product.id);
  assert.equal(ids.vaultOffer.dataset.checkout,'unavailable');
 }
}
console.log('44 parcours simples validés sur DOM simulé');
