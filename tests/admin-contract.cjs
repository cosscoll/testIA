'use strict';
const assert=require('node:assert/strict');
const {administer}=require('../docs/commerce/admin-contract.cjs');
(async()=>{
const request={action:'revoke_grant',targetId:'G1',requestId:'Q1',expectedVersion:0,reason:'Révocation de test',confirm:true};
let target={id:'G1',kind:'grant',status:'active',version:0},writes=0,logs=[],seen=new Map();
const transaction=async(c,decide)=>{
 const fingerprint=JSON.stringify(c);
 if(seen.has(c.requestId))return seen.get(c.requestId)===fingerprint?{status:200,code:'duplicate'}:{status:409,code:'request_conflict'};
 const r=decide(target);
 if(r.code==='approved'){target={...target,...r.change};writes++;logs.push(r.audit);seen.set(c.requestId,fingerprint);}
 return r;
};
const base={token:'fixture',request,verifyIdentity:async()=>({subject:'admin-A',anonymous:false}),readPermissions:async()=>['access:revoke'],transaction,clock:()=>1000};
const cases=[
 [{token:''},401],[{token:'x'.repeat(8193)},401],[{transaction:null},503],[{verifyIdentity:async()=>null},401],[{verifyIdentity:async()=>({subject:'admin-A',anonymous:true})},401],[{readPermissions:async()=>[]},403],[{readPermissions:async()=>['catalogue:withdraw']},403],[{readPermissions:async()=>{throw Error('offline')}},503],[{request:{...request,action:'mark_paid'}},400],[{request:{...request,action:'grant_access'}},400],[{request:{...request,confirm:false}},400],[{request:{...request,reason:'short'}},400],[{request:{...request,targetId:'../G1'}},400],[{request:{...request,expectedVersion:-1}},400],[{request:{...request,expectedVersion:Number.MAX_SAFE_INTEGER}},400],[{request:{...request,expectedVersion:1}},409],[{request:{...request,targetId:'G2'}},404],[{clock:()=>NaN},503]
];
for(const [patch,status] of cases)assert.equal((await administer({...base,...patch})).status,status);
assert.equal(writes,0);
assert.equal((await administer(base)).code,'approved');
assert.equal(target.status,'revoked');assert.equal(target.version,1);assert.equal(logs.length,1);
assert.equal(logs[0].actor,'admin-A');assert.equal(logs[0].previous,'active');assert.equal(logs[0].next,'revoked');
assert.equal((await administer(base)).code,'duplicate');assert.equal(writes,1);
assert.equal((await administer({...base,request:{...request,reason:'Autre raison de test'}})).code,'request_conflict');
assert.equal((await administer({...base,request:{...request,requestId:'Q2'}})).code,'stale_version');
assert.equal((await administer({...base,request:{...request,requestId:'Q3',expectedVersion:1}})).code,'invalid_transition');
for(const [action,kind,permission,from,to] of [['withdraw_product','product','catalogue:withdraw','ready','withdrawn'],['disable_customer','customer','customer:disable','active','disabled']]){
 target={id:'X1',kind,status:from,version:0};
 const r=await administer({...base,readPermissions:async()=>[permission],request:{...request,action,targetId:'X1',requestId:action}});
 assert.equal(r.code,'approved');assert.equal(target.status,to);
}
assert.equal((await administer({...base,transaction:async()=>{throw Error('rollback')}})).status,503);
console.log('OK — administration : permissions, transitions, versions et audit simulés.');
})().catch(e=>{console.error(e);process.exitCode=1});
