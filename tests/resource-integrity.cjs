'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),win={};
for(const p of ['assets/data.js','assets/resources-data.js'])vm.runInNewContext(read(p),{window:win});
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
const groups=['procedures','outils','formations'],dest=v=>v.replace(/^\.\//,'').split(/[?#]/)[0],esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const res=read('ressources.html'),cat=read('catalogue.html'),resources=win.STUDIO_RESOURCES,products=win.TESTIA_PRODUCTS;
check(products.length===11,'11 offres');check(resources.length===45,'45 ressources');check(new Set(resources.map(r=>r.id)).size===resources.length,'id ressources uniques');check(new Set(products.map(p=>p.id)).size===products.length,'id offres uniques');
for(const p of products){const d=win.TESTIA_DEEP[p.id];check(!!d,'détail '+p.id);for(const v of [d.page,d.demo,d.secondary,d.practice].filter(Boolean))check(fs.existsSync(path.join(root,dest(v))),v);check(cat.includes('href="'+esc(d.page)+'"'),'repli offre');check(cat.includes('href="'+esc(d.demo)+'"'),'repli démo');}
for(const r of resources){check(fs.existsSync(path.join(root,dest(r.url))),r.url);check(res.includes('href="'+esc(r.url)+'"'),'repli ressource '+r.id);check(groups.includes(r.type),'famille');}
for(const k of groups)check(res.includes('data-resource-count="'+k+'">'+resources.filter(r=>r.type===k).length+' RESSOURCES'),'compteur initial');
class El{constructor(){this.value='';this.children=[];this.events={};this.dataset={};this.hidden=false;this.textContent='';}append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}setAttribute(){}removeAttribute(){}addEventListener(k,f){this.events[k]=f}}
const names=['resourceChoice','resourceCollection','resource-total','resourceBreadcrumb','resourceKicker','resourceTitle','resourceDescription','resourceProducts','resourceSearch','resourceGrid','resourceCount','resourceEmpty'];
const nodes=Object.fromEntries(names.map(k=>[k,new El()])),counters=groups.map(k=>{const e=new El();e.dataset.resourceCount=k;return e;});let ready;
vm.runInNewContext(read('assets/resource-hub.js'),{window:win,document:{getElementById:id=>nodes[id],querySelectorAll:s=>s==='[data-resource-count]'?counters:[],createElement:()=>new El(),addEventListener(k,f){ready=f;}},location:{search:'?type=outils'},URLSearchParams},{timeout:2000});
ready();check(nodes['resource-total'].textContent==='45','total');check(counters.map(e=>e.textContent).join('|')==='7 RESSOURCES PUBLIQUES|24 RESSOURCES PUBLIQUES|14 RESSOURCES PUBLIQUES','compteurs dynamiques');check(nodes.resourceGrid.children.length===24,'collection');
nodes.resourceSearch.value='sources contradictoires';nodes.resourceSearch.events.input();check(nodes.resourceGrid.children.some(e=>e.href.endsWith('atelier-recherche.html')),'recherche');
nodes.resourceSearch.value='contradictoires sources';nodes.resourceSearch.events.input();check(nodes.resourceGrid.children.some(e=>e.href.endsWith('atelier-recherche.html')),'ordre des mots');
nodes.resourceSearch.value='inexistant-zzzz';nodes.resourceSearch.events.input();check(nodes.resourceEmpty.hidden===false&&nodes.resourceGrid.children.length===0,'vide');
console.log('OK — '+n+' contrôles catalogue, ressources, repli et recherche simulée.');
