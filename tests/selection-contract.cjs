'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),core=require('../assets/selection.js');
let n=0;const check=(x,m)=>{assert.ok(x,m);n++};
const win={};vm.runInNewContext(read('assets/data.js'),{window:win});
check(core.IDS.length===11&&win.TESTIA_PRODUCTS.every(p=>core.IDS.includes(p.id)),'catalogue');
check(JSON.stringify(core.normalize(['web','web','constructor','redaction',1]))==='["web","redaction"]','normalisation');
check(JSON.stringify(core.importSelection(core.serialize(core.IDS)))===JSON.stringify(core.IDS),'reprise 11');
for(const x of ['{',' '.repeat(4097),'null','{"schema":2,"ids":[]}',JSON.stringify({schema:1,ids:['constructor']}),JSON.stringify({schema:1,ids:['web','web']}),JSON.stringify({schema:1,ids:[1]})]){
 let failed=false;try{core.importSelection(x)}catch{failed=true}check(failed,'import invalide');
}
class El{constructor(){this.value='';this.children=[];this.events={};this.disabled=false;this.hidden=false;this.textContent='';this.files=[];}append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}addEventListener(k,fn){this.events[k]=fn}focus(){}click(){}remove(){}}
async function run(){
 const html=read('selection.html'),nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],new El()]));
 const $=id=>nodes[id],events={},files=[];let stored='[]',fail=false,allow=false,urls=0,revoked=0;
 win.addEventListener=(k,fn)=>events[k]=fn;
 const storage={getItem(){if(fail)throw Error('storage');return stored},setItem(k,v){if(fail)throw Error('storage');stored=v},removeItem(){if(fail)throw Error('storage');stored=null}};
 win.confirm=()=>allow;
 vm.runInNewContext(read('assets/selection.js'),{window:win,document:{getElementById:$,createElement:()=>new El(),body:new El()},location:{search:'?produit=web'},URLSearchParams,localStorage:storage,URL:{createObjectURL(b){files.push(b.text);urls++;return'blob:local'},revokeObjectURL(){revoked++}},Blob:class{constructor(p){this.text=p[0]}},setTimeout:fn=>fn()},{timeout:2000});
 const click=id=>$(id).events.click();
 const pick=id=>{$('selection-choice').value=id;click('selection-add');};
 const load=async text=>{$('selection-import').files=[{size:text.length,text:async()=>text}];await $('selection-import').events.change();};
 check(stored==='[]'&&$('selection-choice').value==='web','URL sans ajout');
 check($('selection-export').disabled&&$('selection-json').disabled,'exports initiaux');
 click('selection-add');check(stored==='["web"]'&&$('selection-count').textContent.startsWith('1 /'),'ajout');
 check($('selection-list').children[0].children.some(x=>x.className==='selection-comparison'),'comparatif');
 stored='["web","video"]';pick('redaction');check(stored==='["web","video","redaction"]','lecture récente avant ajout');
 click('selection-clear');check(stored.includes('web'),'effacement annulé');
 click('selection-export');click('selection-json');check(files.length===2&&urls===revoked&&files[0].includes('Objectif :')&&core.importSelection(files[1]).length===3,'exports');
 await load(core.serialize(['analyse']));check(stored.includes('web')&&$('selection-status').textContent.includes('annulé'),'remplacement annulé');
 allow=true;await load(core.serialize(['analyse']));check(stored==='["analyse"]','import accepté');
 await load('{"schema":1,"ids":["constructor"]}');check(stored==='["analyse"]'&&$('selection-status').textContent.includes('refusé'),'import invalide conserve');
 let finish;$('selection-import').files=[{size:100,text:()=>new Promise(r=>finish=r)}];const old=$('selection-import').events.change();pick('web');finish(core.serialize(['video']));await old;check(stored==='["analyse","web"]','import tardif ignoré');
 stored='["video"]';events.storage({key:'studio-ia-selection-v1'});check($('selection-count').textContent.startsWith('1 /'),'synchronisation');
 fail=true;pick('web');check($('selection-count').textContent.startsWith('2 /')&&$('selection-status').textContent.includes('indisponible'),'stockage refusé');
 events.storage({key:'studio-ia-selection-v1'});check($('selection-count').textContent.startsWith('2 /'),'liste mémoire conservée');
 fail=false;click('selection-json');check(core.importSelection(files.at(-1)).length===2,'export mémoire');
 click('selection-clear');check(stored===null&&$('selection-json').disabled,'effacement confirmé');
 check(!/fetch\s*\(|XMLHttpRequest|sendBeacon/.test(read('assets/selection.js')),'aucun réseau');
 console.log('OK — '+n+' contrôles sélection, reprise, stockage et interactions simulées.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
