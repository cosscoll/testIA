'use strict';
const assert=require('node:assert/strict');
const {mkdtempSync,rmSync,readFileSync}=require('node:fs');
const {join}=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {openStore}=require('../docs/commerce/order-store.cjs');
const {createLibrary}=require('../docs/commerce/customer-library.cjs');
const dir=mkdtempSync(join(require('node:os').tmpdir(),'studio-orders-'));
const path=join(dir,'fixture.sqlite');
const win={};
require('node:vm').runInNewContext(readFileSync(require.resolve('../assets/data.js'),'utf8'),{window:win});
const ids=Array.from(win.TESTIA_PRODUCTS,p=>p.id);
let now=1000;
const options={path,clock:()=>now,verifyAndRead:async(e,s)=>s==='fixture'?e:null};
let store,observer,db;
async function run(){
 store=openStore(options);observer=openStore(options);db=new DatabaseSync(path);
 const order={id:'O1',customerId:'A',currency:'EUR',paymentRef:'P1',items:ids.map(productId=>({productId,amountMinor:100}))};
 const evidence={verified:true,eventId:'E1',orderId:'O1',status:'paid',currency:'EUR',paymentRef:'P1',expectedMinor:1100,
  receivedMinor:1100,refundedMinor:0,disputed:false,ignored:'never-persist-this'};
 const send=(patch={},target=store)=>target.receive({...evidence,...patch},'fixture');
 const count=table=>db.prepare('SELECT count(*) n FROM '+table).get().n;
 assert.equal(ids.length,11);
 assert.throws(()=>store.createOrder({...order,items:order.items.concat(order.items)}));
 assert.throws(()=>store.createOrder({...order,items:[{productId:'bad',amountMinor:1}]}));
 assert.equal(store.createOrder(order).totalMinor,1100);
 assert.throws(()=>store.createOrder({...order,id:'other'}));
 assert.equal(count('orders'),1);
 for(const productId of ids)store.putResource({id:'guide',productId,title:'Guide',version:'v1',objectKey:'private/'+productId+'.zip',active:true});
 assert.throws(()=>store.putResource({id:'guide',productId:'web',title:'Guide',version:'v1',objectKey:'private/../public',active:true}));
 assert.equal(observer.readPurchase('A','web'),null);
 assert.equal((await store.receive(evidence,'invalid')).code,'unverified');
 assert.equal((await send({receivedMinor:10})).code,'mismatch');
 assert.equal((await send({orderId:'missing'})).code,'retry_required');
 assert.equal(count('events'),0);
 db.exec("CREATE TRIGGER interrupt BEFORE INSERT ON grants WHEN NEW.productId='web' BEGIN SELECT RAISE(ABORT,'fixture');END");
 assert.equal((await send()).code,'retry_required');
 for(const table of ['events','grants'])assert.equal(count(table),0);
 assert.equal(db.prepare('SELECT status FROM orders').get().status,'pending');
 db.exec('DROP TRIGGER interrupt');
 const results=await Promise.all(Array.from({length:16},(_,i)=>send({},i%2?store:observer)));
 assert.equal(results.filter(r=>r.code==='grant').length,1);
 assert.equal(results.filter(r=>r.code==='duplicate').length,15);
 assert.equal(count('grants'),11);assert.equal(count('events'),1);
 assert.ok(!db.prepare('SELECT evidence FROM orders').get().evidence.includes('never-persist'));
 store.close();store=openStore(options);
 assert.equal((await send()).code,'duplicate');
 assert.equal((await send({orderId:'O2'})).code,'mismatch');
 let onSign=async()=>{};
 const library=createLibrary({verifyIdentity:async subject=>({subject,anonymous:false}),readPurchase:observer.readPurchase,
  storageOrigin:'https://files.example.invalid',clock:()=>1000,
  signPrivate:async meta=>{await onSign();return {...meta,expiresAt:61000,url:'https://files.example.invalid/file?fake=1'};}});
 for(const product of ids){
  const req={product,resourceId:'guide',token:'A'};
  assert.equal((await library.list(req)).status,200);
  assert.equal((await library.download(req)).status,200);
  assert.equal((await library.download({...req,token:'B'})).status,403);
 }
 let reads=0,hook=()=>{},identity='A';
 const build=source=>createLibrary({verifyIdentity:async token=>({subject:token==='A'?identity:token,anonymous:false}),
  readPurchase:source.readPurchase,tickets:source.tickets,clock:()=>now,
  readPrivate:async meta=>{reads++;await hook();return Buffer.from('fixture');}});
 const client=build(store),second=build(observer);
 const prepare=async(product='web')=>{

  const result=await client.prepare({token:'A',product,resourceId:'guide'});
  assert.deepEqual(Object.keys(result).sort(),['deadline','status','ticket']);
  assert.equal(result.status,200);assert.equal(result.deadline,now+60000);
  return {token:'A',ticket:result.ticket};
 };
 for(const product of ids){
  const key=await prepare(product);
  assert.equal((await second.redeem({...key,token:'B'})).status,403);
  const responses=await Promise.all([client.redeem(key),second.redeem(key)]);
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,403]);
  assert.equal(responses.find(r=>r.status===200).bytes.toString(),'fixture');
 }
 assert.equal(reads,11);
 const expired=await prepare();now+=60000;
 assert.equal((await client.redeem(expired)).status,403);assert.equal(reads,11);
 const changed=await prepare();
 store.putResource({id:'guide',productId:'web',title:'Guide',version:'v2',objectKey:'private/web.zip',active:true});
 assert.equal((await second.redeem(changed)).status,403);assert.equal(reads,11);
 hook=()=>{identity='B';};
 assert.equal((await client.redeem(await prepare())).status,403);identity='A';
 hook=()=>{throw Error('private');};
 const failed=await prepare();
 assert.deepEqual(await client.redeem(failed),{status:503,code:'service_unavailable'});
 assert.equal((await client.redeem(failed)).status,403);
 hook=()=>{now+=60000;};
 assert.equal((await client.redeem(await prepare())).status,403);
 // Une lecture interrompue ne livre jamais de contenu partiel.
 let streamClosed=false,aborted=false;
 async function tryStream(chunks,patch={},size=4){
  streamClosed=false;aborted=false;
  const delivery=createLibrary({verifyIdentity:async subject=>({subject,anonymous:false}),
   readPurchase:observer.readPurchase,tickets:observer.tickets,clock:()=>now,
   readPrivate:async ({objectKey,version,signal,maxBytes})=>{
    assert.equal(maxBytes,8388608);signal.addEventListener('abort',()=>{aborted=true;});
    return {objectKey,version,size,stream:(async function*(){
     try{for(const chunk of chunks){if(chunk instanceof Error)throw chunk;yield chunk;}}
     finally{streamClosed=true;}
    })(),...patch};
   }});
  const key=await prepare();
  const result=await delivery.redeem(key);
  assert.ok(aborted);
  assert.equal((await delivery.redeem(key)).status,403);
  return result;
 }
 const part=Buffer.from('ab');
 assert.deepEqual(await tryStream([part,part]),{status:200,bytes:Buffer.from('abab')});
 for(const chunks of [[part],[part,Buffer.alloc(3)],[part,new Error('private')],['text'],[Buffer.alloc(0)]]){
  assert.deepEqual(await tryStream(chunks),{status:503,code:'service_unavailable'});
  assert.ok(streamClosed);
 }
 for(const patch of [{size:0},{size:8388609},{version:'v3'},{objectKey:'private/other.zip'}]){
  assert.equal((await tryStream([part,part],patch)).status,503);assert.equal(streamClosed,false);
 }
 const limit=Buffer.alloc(8388608,1);
 assert.equal((await tryStream([limit],{},limit.length)).bytes.length,limit.length);
 const hanging=await prepare();
 now+=59950;
 let interrupted=false;
 const slow=createLibrary({verifyIdentity:async subject=>({subject,anonymous:false}),
  readPurchase:observer.readPurchase,tickets:observer.tickets,clock:()=>now,
  readPrivate:({signal})=>new Promise(resolve=>signal.addEventListener('abort',()=>{
   interrupted=true;resolve(Buffer.from('late'));
  }))});
 assert.equal((await slow.redeem(hanging)).status,503);
 assert.equal(interrupted,true);
 assert.equal((await slow.redeem(hanging)).status,403);
 const outstanding=await prepare();
 onSign=async()=>{assert.equal((await send({eventId:'R1',status:'refunded',refundedMinor:1100})).code,'revoke');};
 const revoked=await library.download({product:'web',resourceId:'guide',token:'A'});
 assert.equal(revoked.status,403);assert.equal(revoked.url,undefined);
 const priorReads=reads;
 assert.equal((await second.redeem(outstanding)).status,403);assert.equal(reads,priorReads);
 assert.equal((await send({eventId:'late'})).code,'terminal');
 for(const product of ids)assert.equal(observer.readPurchase('A',product),null);
 for(const key of ['O2','O3']){
  store.createOrder({...order,id:key,paymentRef:key});
  assert.equal((await send({eventId:key,orderId:key,paymentRef:key})).code,'grant');
 }
 assert.equal((await send({orderId:'O2',paymentRef:'O2',eventId:'D2',status:'disputed'})).code,'revoke');
 assert.equal(observer.readPurchase('A','web').order.id,'O3');
 assert.equal((await send({orderId:'O3',paymentRef:'wrong',eventId:'P3',refundedMinor:1})).code,'mismatch');
 assert.equal(observer.readPurchase('A','web').order.id,'O3');
 hook=async()=>assert.equal((await send({orderId:'O3',paymentRef:'O3',eventId:'P3',refundedMinor:1})).code,'revoke');
 assert.deepEqual(await client.redeem(await prepare()),{status:403,code:'access_denied'});
 assert.equal(observer.readPurchase('A','web'),null);
 assert.equal((await send({orderId:'O3',paymentRef:'O3',eventId:'late3'})).code,'terminal');
 console.log('SQLite OK — 11 produits, 2 connexions, 16 appels, rollback, réouverture, remboursement pendant livraison et achat indépendant et retraits uniques sur les onze offres.');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{db?.close();observer?.close();store?.close();rmSync(dir,{recursive:true,force:true});});
