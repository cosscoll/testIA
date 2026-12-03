/* Reference contract only: not a public endpoint. Never connect a public bucket. */
'use strict';
const {URL}=require('node:url');
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(v);
const deny=(status,code)=>({status,code});
function safeOrigin(raw){
 try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash?u.origin:null;}catch{return null;}
}
async function issueDelivery({token,resourceId,verifyIdentity,findAccess,signPrivate,storageOrigin,clock=Date.now}){
 if(!id(resourceId))return deny(400,'invalid_resource');
 if(typeof token!=='string'||!token.trim()||token.length>8192)return deny(401,'authentication_required');
 const origin=safeOrigin(storageOrigin);
 if(!origin||![verifyIdentity,findAccess,signPrivate,clock].every(f=>typeof f==='function'))return deny(503,'service_unavailable');
 try{
  const identity=await verifyIdentity(token);
  if(!identity||!id(identity.subject)||identity.anonymous!==false)return deny(401,'authentication_required');
  // Query the server-only access view by verified subject and exact resource ID;
  // the adapter must check payment, account, product, resource and grant state.
  const access=await findAccess(identity.subject,resourceId);
  const now=clock();
  if(!Number.isSafeInteger(now)||now<=0)return deny(503,'service_unavailable');
  if(!access||access.subject!==identity.subject||access.resourceId!==resourceId||access.active!==true)return deny(403,'access_denied');
  if(typeof access.objectKey!=='string'||!access.objectKey||access.objectKey.length>1024)return deny(503,'service_unavailable');
  if(access.expiresAt!==null&&(!Number.isSafeInteger(access.expiresAt)||access.expiresAt<=now))return deny(403,'access_denied');
  const seconds=Math.min(60,access.expiresAt===null?60:Math.floor((access.expiresAt-now)/1000));
  if(seconds<1)return deny(403,'access_denied');
  // Only the server-resolved key is supplied, never a path from the browser.
  const result=await signPrivate({objectKey:access.objectKey,resourceId,ttlSeconds:seconds});
  const finished=clock();
  if(!result||result.resourceId!==resourceId||result.objectKey!==access.objectKey||!Number.isSafeInteger(result.expiresAt)||!Number.isSafeInteger(finished)||finished<now||result.expiresAt<=finished||result.expiresAt>now+seconds*1000)return deny(503,'service_unavailable');
  const url=new URL(result.url);
  if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password||url.hash||!url.search||url.pathname==='/')return deny(503,'service_unavailable');
  // Recheck the trusted access view after signing; discard the link if a grant,
  // customer, payment or resource has been withdrawn or changed in the meantime.
  const current=await findAccess(identity.subject,resourceId);
  const checkedAt=clock();
  if(!Number.isSafeInteger(checkedAt)||checkedAt<finished||result.expiresAt<=checkedAt)return deny(503,'service_unavailable');
  if(!current||current.subject!==identity.subject||current.resourceId!==resourceId||current.active!==true||current.objectKey!==access.objectKey)return deny(403,'access_denied');
  if(current.expiresAt!==null&&(!Number.isSafeInteger(current.expiresAt)||current.expiresAt<result.expiresAt))return deny(403,'access_denied');
  return {status:200,code:'delivery_ready',url:url.href,expiresAt:result.expiresAt};
 }catch{return deny(503,'service_unavailable');}
}
module.exports={issueDelivery};
