'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'assets/account-status.js'),'utf8');
let n=0;const check=(v,m)=>{assert.ok(v,m);n++;};
async function run(){
 const nodes=Object.fromEntries(['account-check','account-status','account-status-title'].map(id=>[id,{textContent:'',disabled:true,addEventListener(k,fn){this[k]=fn;}}]));
 const calls=[],timers=[];let controller;
 vm.runInNewContext(source,{document:{getElementById:id=>nodes[id]},AbortController:class{constructor(){this.signal={aborted:false};controller=this;}abort(){this.signal.aborted=true;}},fetch:(url,options)=>new Promise((resolve,reject)=>calls.push({url,options,resolve,reject})),setTimeout(fn){timers.push(fn);return timers.length;},clearTimeout(){}},{timeout:2000});
 const b=nodes['account-check'],title=nodes['account-status-title'];
 check(calls.length===0&&!b.disabled,'aucun appel automatique');
 const first=b.click();check(b.disabled&&calls.length===1,'contrôle en cours');
 await b.click();check(calls.length===1,'double clic refusé');
 check(calls[0].url==='./api/account'&&calls[0].options.credentials==='omit'&&calls[0].options.method==='GET','aucun identifiant');
 calls[0].resolve({status:503,json:async()=>({status:'unavailable',authentication:false,library:false,checkout:false})});await first;
 check(title.textContent==='Service fermé'&&!b.disabled,'fermeture confirmée');
 const second=b.click();calls[1].resolve({status:200,json:async()=>({authentication:true,library:true,checkout:true})});await second;
 check(title.textContent==='Service non confirmé'&&!b.disabled,'réponse inattendue ne donne aucun accès');
 const third=b.click();timers.at(-1)();check(controller.signal.aborted,'timeout');
 calls[2].reject(Error('timeout'));await third;check(title.textContent==='Vérification indisponible'&&!b.disabled,'échec contrôlé');
 console.log('OK — '+n+' contrôles UI de disponibilité du compte.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
