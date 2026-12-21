'use strict';
const assert=require('node:assert/strict');
const handler=require('../api/account.js'),{authorize}=require('../docs/commerce/authorization.cjs');
(async()=>{
 const grant={userId:'A',productId:'redaction',status:'active',expiresAt:null};
 const base={product:'redaction',token:'fixture',verifyIdentity:async()=>({id:'A',anonymous:false}),findGrant:async()=>grant,now:1000};
 const cases=[[{},200],[{product:'__proto__'},400],[{now:NaN},503],[{now:0},503],[{now:Infinity},503],[{findGrant:async()=>({...grant,expiresAt:1001.5})},403],[{findGrant:async()=>({...grant,expiresAt:1001})},200],[{token:''},401],[{verifyIdentity:null},503],[{findGrant:null},503],[{verifyIdentity:async()=>({id:'A',anonymous:true})},401],[{findGrant:async()=>({...grant,userId:'B'})},403],[{findGrant:async()=>({...grant,productId:'web'})},403],[{findGrant:async()=>({...grant,status:'revoked'})},403],[{findGrant:async()=>({...grant,expiresAt:1000})},403],[{findGrant:async()=>{throw Error('private')}},503]];
 for(const [patch,expected] of cases)assert.equal((await authorize({...base,...patch})).status,expected);
 for(const [method,expected] of [['GET',503],['POST',405],['OPTIONS',405]]){
  let headers={},body;const res={setHeader(k,v){headers[k]=v},end(v){body=JSON.parse(v)}};
  handler({method},res);assert.equal(res.statusCode,expected);assert.equal(headers['Cache-Control'],'no-store');assert.notEqual(body.authentication,true);
 }
 console.log('OK — '+(cases.length+3)+' cas de contrôle des accès (simulés).');
})().catch(err=>{console.error(err);process.exitCode=1});