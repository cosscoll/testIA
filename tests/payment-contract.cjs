'use strict';
const assert=require('node:assert/strict');
const {reconcile,processEvent}=require('../docs/commerce/payment-contract.cjs');
(async()=>{
const order={id:'O1',customerId:'C1',paymentRef:'fixture-P1',status:'pending',currency:'EUR',totalMinor:3000,items:[{productId:'redaction',amountMinor:1000},{productId:'web',amountMinor:2000}]};
const evidence={verified:true,eventId:'E1',paymentRef:'fixture-P1',orderId:'O1',status:'paid',currency:'EUR',expectedMinor:3000,receivedMinor:3000,refundedMinor:0,disputed:false};
const cases=[
 [{},{},'grant'],[{}, {verified:false},'unverified'],[{}, {paymentRef:'wrong'},'mismatch'],[{}, {orderId:'O2'},'mismatch'],[{}, {currency:'USD'},'mismatch'],[{}, {expectedMinor:2999},'mismatch'],[{}, {receivedMinor:2999},'mismatch'],[{}, {receivedMinor:3001},'mismatch'],[{}, {refundedMinor:1},'mismatch'],[{}, {disputed:true},'mismatch'],[{}, {status:'pending'},'no_change'],[{status:'paid'}, {},'no_change'],[{status:'paid'}, {status:'refunded'},'revoke'],[{status:'paid'}, {status:'disputed'},'revoke'],[{status:'pending'}, {status:'cancelled'},'revoke'],[{status:'refunded'}, {},'terminal'],[{status:'disputed'}, {},'terminal'],[{status:'cancelled'}, {},'terminal'],[{items:[]}, {},'invalid_order'],[{items:[{productId:'unknown',amountMinor:3000}]}, {},'invalid_order'],[{items:[{productId:'__proto__',amountMinor:3000}]}, {},'invalid_order'],[{items:[{productId:'redaction',amountMinor:2999}]}, {},'invalid_order'],[{items:[{productId:'redaction',amountMinor:1000},{productId:'redaction',amountMinor:2000}]}, {},'invalid_order'],[{}, {eventId:''},'invalid'],[{status:'unknown'}, {},'invalid']
];
for(const [o,e,want] of cases)assert.equal(reconcile({...order,...o},{...evidence,...e}).code,want);
const grant=reconcile(order,evidence);
assert.deepEqual(grant.grants,[{customerId:'C1',productId:'redaction',orderId:'O1'},{customerId:'C1',productId:'web',orderId:'O1'}]);
let current={...order},seen=new Set(),grants=new Set(),fail=false;
const tx=async(eventId,orderId,decide)=>{
 if(fail)throw Error('rollback fixture');
 if(seen.has(eventId))return {code:'duplicate'};
 const r=decide(orderId===current.id?current:null);
 if(r.code==='grant'){current.status=r.status;for(const g of r.grants)grants.add(g.orderId+':'+g.productId);}
 if(r.code==='revoke'){current.status=r.status;grants.clear();}
 seen.add(eventId);return r;
};
const event=(e)=>processEvent({rawBody:e,signature:'fixture-signature',verifyAndRead:async(body,sig)=>sig==='fixture-signature'?body:null,transaction:tx});
assert.equal((await event(evidence)).code,'grant');
assert.equal(grants.size,2);
assert.equal((await event(evidence)).code,'duplicate');
assert.equal((await event({...evidence,eventId:'E2'})).code,'no_change');
assert.equal(grants.size,2);
fail=true;assert.equal((await event({...evidence,eventId:'E3',status:'refunded'})).code,'retry_required');assert.equal(grants.size,2);
fail=false;assert.equal((await event({...evidence,eventId:'E3',status:'refunded'})).code,'revoke');assert.equal(grants.size,0);
assert.equal((await event({...evidence,eventId:'E4'})).code,'terminal');assert.equal(grants.size,0);
assert.equal((await processEvent({rawBody:evidence,signature:'bad',verifyAndRead:async()=>null,transaction:tx})).code,'unverified');
assert.equal((await processEvent({rawBody:evidence,signature:'',verifyAndRead:async()=>evidence,transaction:tx})).code,'unavailable');
console.log('OK — '+cases.length+' scénarios de rapprochement, 14 assertions complémentaires.');
})().catch(e=>{console.error(e);process.exitCode=1;});
