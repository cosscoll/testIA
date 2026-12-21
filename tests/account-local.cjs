'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const events={},window={addEventListener:(k,fn)=>events[k]=fn};
vm.runInNewContext(read('assets/data.js'),{window});
const element=()=>({children:[],append(a){this.children.push(a)},replaceChildren(){this.children=[]},setAttribute(k,v){this[k]=v}});
const list=element(),status=element();
let data=null;
const document={getElementById:k=>k==='local-list'?list:status,createElement:element};
vm.runInNewContext(read('assets/account-local.js'),{window,document,localStorage:{getItem(k){assert.equal(k,'studio-ia-selection-v1');if(data===false)throw Error();return data;}}});
assert.match(status.textContent,/vide/);
const ids=window.TESTIA_PRODUCTS.map(p=>p.id);
data=JSON.stringify([...ids,'__proto__','web',null,'<a>']);events.pageshow();
assert.equal(list.children.length,11);
list.children.forEach(({children:[title,workshop,product]},i)=>{
 assert.equal(title.textContent,window.TESTIA_PRODUCTS[i].title);
 assert.equal(workshop.href,'./atelier-produit.html?id='+ids[i]);
 assert.equal(product.href,'./produit.html?id='+ids[i]+'&vue=simple');
});
for(data of ['{','{}',false]){events.storage({key:null});assert.equal(list.children.length,0);assert.match(status.textContent,/indisponible/);}
data='["web"]';events.storage({key:'studio-ia-selection-v1'});assert.equal(list.children.length,1);
assert.ok(read('compte.html').includes('./atelier-produit.html?reprise=1'));
console.log('Sélection du compte OK — 11 offres, stockage, doublons et synchronisation');
