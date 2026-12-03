'use strict';
const assert=require('node:assert/strict');
const {issueDelivery}=require('../docs/commerce/delivery-contract.cjs');
(async()=>{
 const now=100000,origin='https://private.example.invalid';
 const access={subject:'A',resourceId:'R',active:true,objectKey:'private/file.zip',expiresAt:null};
 const identity={subject:'A',anonymous:false};
 let calls=[];
 const sign=async x=>{calls.push(x);return {...x,url:origin+'/download?token=fixture',expiresAt:now+x.ttlSeconds*1000};};
 const base={token:'fixture',resourceId:'R',verifyIdentity:async()=>identity,findAccess:async()=>access,signPrivate:sign,storageOrigin:origin,clock:()=>now};
 const run=patch=>issueDelivery({...base,...patch});
 const cases=[
 [{},200],[{resourceId:'../R'},400],[{resourceId:'R%2f'},400],[{token:''},401],[{token:'x'.repeat(8193)},401],[{verifyIdentity:async()=>null},401],[{verifyIdentity:async()=>({...identity,anonymous:true})},401],[{findAccess:async()=>null},403],[{findAccess:async()=>({...access,subject:'B'})},403],[{findAccess:async()=>({...access,resourceId:'X'})},403],[{findAccess:async()=>({...access,active:false})},403],[{findAccess:async()=>({...access,expiresAt:now})},403],[{findAccess:async()=>({...access,expiresAt:now+999})},403],[{findAccess:async()=>({...access,expiresAt:now+5500})},200],[{findAccess:async()=>({...access,expiresAt:'999999'})},403],[{findAccess:async()=>({...access,objectKey:''})},503],[{storageOrigin:'http://private.example.invalid'},503],[{signPrivate:null},503],[{signPrivate:async()=>{throw Error('private');}},503]
 ];
 let count=0;
 for(const [patch,want] of cases){const before=calls.length;const r=await run(patch);assert.equal(r.status,want);count++;if(want===200){assert.equal(calls.at(-1).objectKey,access.objectKey);assert.equal(calls.at(-1).ttlSeconds,patch.findAccess?5:60);assert.equal(Object.hasOwn(r,'objectKey'),false);count+=3;}else{assert.equal(calls.length,before);assert.equal(Object.hasOwn(r,'url'),false);count+=2;}}
 const result={resourceId:'R',objectKey:access.objectKey,expiresAt:now+60000,url:origin+'/download?token=fixture'};
 for(const patch of [{url:'https://evil.example.invalid/download?token=x'},{url:'https://private.example.invalid.evil.example.invalid/download?token=x'},{url:'https://evil@private.example.invalid/download?token=x'},{url:'http://private.example.invalid/download?token=x'},{url:origin+'/download'},{url:origin+'/download?token=x#fragment'},{url:'not a URL'},{expiresAt:now+60001},{expiresAt:now},{resourceId:'X'},{objectKey:'another.zip'}]){const r=await run({signPrivate:async()=>({...result,...patch})});assert.equal(r.status,503);assert.equal(Object.hasOwn(r,'url'),false);count+=2;}
 let tick=0;assert.equal((await run({clock:()=>tick++?now+60000:now})).status,503);count++;
 assert.equal((await run({clock:()=>0})).status,503);count++;
 for(const change of [null,{...access,active:false},{...access,subject:'B'},{...access,resourceId:'X'},{...access,objectKey:'private/new.zip'},{...access,expiresAt:now+59999}]){
  let reads=0;const r=await run({findAccess:async()=>++reads===1?access:change});
  assert.equal(r.status,403);assert.equal(Object.hasOwn(r,'url'),false);assert.equal(reads,2);count+=3;
 }
 let reads=0;const expired=await run({clock:(()=>{let i=0;return()=>i++<2?now:now+60000})(),findAccess:async()=>{reads++;return access;}});
 assert.equal(expired.status,503);assert.equal(Object.hasOwn(expired,'url'),false);assert.equal(reads,2);count+=3;
 const stable=await run({findAccess:async()=>access});assert.equal(stable.status,200);count++;
 console.log('OK — '+count+' assertions de livraison privée (adaptateurs fictifs, analyse URL Node réelle).');
})().catch(e=>{console.error(e);process.exitCode=1;});
