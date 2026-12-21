'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {createLibrary}=require('../docs/commerce/customer-library.cjs');
const window={};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/data.js'),'utf8'),{window});
const now=1000000,origin='https://storage.example.invalid';
const account={subject:'clientA',anonymous:false};
async function run(product){
 const request={token:'fixture',product,resourceId:'file1',objectKey:'ignored',selected:true};
 const base={
  order:{id:'order1',customerId:'clientA',paymentRef:'fake',status:'paid',currency:'EUR',totalMinor:100,items:[{productId:product,amountMinor:100}]},
  evidence:{verified:true,eventId:'fake-event',paymentRef:'fake',orderId:'order1',status:'paid',currency:'EUR',expectedMinor:100,receivedMinor:100,refundedMinor:0,disputed:false},
  grant:{userId:'clientA',productId:product,orderId:'order1',status:'active',expiresAt:now+12100},
  resources:[{productId:product,id:'file1',title:'Exercice',version:'v1',objectKey:'private/example.zip',active:true,expiresAt:now+5900}]
 };
 let row,identity,after,calls;
 function reset(){row=structuredClone(base);identity=account;after=()=>{};calls=0;}
 const service=createLibrary({clock:()=>now,storageOrigin:origin,verifyIdentity:async()=>identity,
  readPurchase:async()=>row,signPrivate:async meta=>{
   calls++;assert.equal(meta.objectKey,'private/example.zip');assert.equal(meta.ttlSeconds,5);after();
   return {...meta,url:origin+'/file?token=fixture',expiresAt:now+5000};
  }});
 reset();
 const listing=await service.list(request);
 assert.deepEqual(listing,{status:200,product,files:[{id:'file1',title:'Exercice',version:'v1',expiresAt:now+5900}]});
 assert.equal(calls,0);
 assert.equal((await service.download(request)).status,200);
 for(const mutate of [
  ()=>row.order.status='refunded',()=>row.evidence.status='disputed',()=>row.evidence.status='pending',
  ()=>row.evidence.receivedMinor=10,()=>row.evidence.refundedMinor=1,()=>row.evidence.verified=false,
  ()=>row.grant.status='revoked',()=>row.grant.expiresAt=now,()=>row.grant.orderId='other',
  ()=>row.order.customerId='other',()=>row.resources[0].active=false,()=>row.resources[0].productId='other',
  ()=>row.resources.push({...row.resources[0]}),()=>row.resources[0].expiresAt=now,
  ()=>identity=null,()=>identity={...account,subject:'other'},()=>row=null
 ]){
  reset();mutate();
  assert.notEqual((await service.list(request)).status,200);
  assert.notEqual((await service.download(request)).status,200);assert.equal(calls,0);
  reset();after=mutate;const result=await service.download(request);
  assert.equal(calls,1);assert.notEqual(result.status,200);assert.equal(result.url,undefined);
 }
 for(const change of [()=>row.resources[0].version='v2',()=>row.resources[0].objectKey='private/new.zip',
  ()=>row.resources[0].expiresAt=now+4000,()=>row.order.id=row.grant.orderId=row.evidence.orderId='newOrder']){
  reset();after=change;assert.equal((await service.download(request)).status,403);
 }
 reset();assert.equal((await service.download({...request,resourceId:'other'})).status,403);assert.equal(calls,0);
}
(async()=>{
 assert.equal(window.TESTIA_PRODUCTS.length,11);
 for(const product of window.TESTIA_PRODUCTS)await run(product.id);
 console.log('11 produits — liste, livraison, 17 refus avant et après signature et 4 changements en cours de livraison par offre.');
})().catch(err=>{console.error(err);process.exitCode=1;});
