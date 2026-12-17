/* Tests manuels sans réseau : node tests/beta-offers.cjs */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'assets/beta-offers.js'),'utf8'),html=fs.readFileSync(path.join(root,'beta.html'),'utf8');
const {CASES,lookup}=require('../assets/beta-offers.js');
let count=0;const check=(condition,label)=>{assert.ok(condition,label);count++};
check(Object.keys(CASES).length===11,'11 offres');
for(const [id,c] of Object.entries(CASES)){check(lookup(id)===c,'lookup '+id);check(fs.existsSync(path.join(root,c.href.slice(2))),'atelier '+id);check(c.product==='./produit.html?id='+id,'fiche '+id);check(html.includes('value="'+id+'"'),'option '+id);}
for(const invalid of ['constructor','__proto__','',null,'https://example.invalid'])check(lookup(invalid)===null,'rejet valeur forgée');
check(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML/.test(source),'aucune collecte');
class El{constructor(){this.value='';this.textContent='';this.dataset={};this.events={};this.attrs={};this.disabled=false;this.checked=false;}addEventListener(k,f){this.events[k]=f;}setAttribute(k,v){this.attrs[k]=v;}querySelector(){return this.result;}querySelectorAll(){return this.fields||[];}dispatchEvent(e){this.changed=(this.changed||0)+1;}}
const els=Object.fromEntries(['beta-offer','beta-offer-load','beta-form','beta-offer-active','beta-offer-status','beta-search-task','beta-trial-task','beta-trial-link','beta-product-link'].map(k=>[k,new El()]));
const tasks=Array.from({length:5},()=>{const t=new El();t.result=new El();return t;});const form=els['beta-form'];form.fields=[new El()];form.reset=()=>form.fields.forEach(e=>{e.value='';e.checked=false});
let consent=false,confirmations=0;
vm.runInNewContext(source,{document:{getElementById:k=>els[k],querySelectorAll:()=>tasks},window:{confirm(){confirmations++;return consent;}},Event:class{constructor(type){this.type=type;}}},{timeout:2000});
const change=id=>{els['beta-offer'].value=id;els['beta-offer'].events.change();els['beta-offer-load'].events.click();};
check(els['beta-offer'].value==='redaction','défaut rédaction');check(els['beta-offer-load'].disabled,'pas de changement initial');
change('video');check(els['beta-trial-link'].attrs.href===CASES.video.href,'route vidéo');check(els['beta-product-link'].attrs.href===CASES.video.product,'fiche vidéo');check(els['beta-offer-active'].textContent===CASES.video.title,'titre actif');check(form.changed===1,'rapport recalculé');
tasks[0].result.value='Bloquée';change('formation-agents');check(confirmations===1,'confirmation nécessaire');check(els['beta-offer'].value==='video'&&tasks[0].result.value==='Bloquée','annulation conserve retour');
consent=true;change('formation-agents');check(els['beta-offer-active'].textContent===CASES['formation-agents'].title,'nouveau parcours');check(tasks.every(t=>!t.result.value),'résultats effacés seulement après accord');check(form.changed===2,'rapport actualisé');
for(const id of Object.keys(CASES))if(id!=='formation-agents'){change(id);check(els['beta-trial-link'].attrs.href===CASES[id].href,'route dynamique '+id);check(els['beta-product-link'].attrs.href===CASES[id].product,'fiche dynamique '+id);}
const old=els['beta-offer-active'].textContent;change('__proto__');check(els['beta-offer-active'].textContent===old&&els['beta-offer-load'].disabled,'refus injection');
console.log('OK — '+count+' contrôles des parcours bêta.');
for(const id of [...Object.keys(CASES),'constructor','__proto__','bad&offre=video']){
 const location=new URL('https://example.org/beta.html?offre='+id);
 const history={replaceState(_,title,url){location.href=url.href;}};
 tasks.forEach(t=>t.result.value='');form.reset();
 els['beta-offer-active'].textContent=CASES.redaction.title;
 els['beta-product-link'].attrs.href=CASES.redaction.product;
 vm.runInNewContext(source,{document:{getElementById:k=>els[k],querySelectorAll:()=>tasks},window:{location,history,confirm:()=>false},Event:class{},URLSearchParams,URL});
 const expected=lookup(id)||CASES.redaction;
 assert.equal(els['beta-offer'].value,expected.id);
 assert.equal(els['beta-offer-active'].textContent,expected.title);
 assert.equal(els['beta-product-link'].attrs.href,expected.product);
 const next=expected.id==='web'?'video':'web';
 change(next);
 assert.equal(location.searchParams.get('offre'),next);
}
console.log('Liens directs OK — 11 offres et 3 entrées invalides');
