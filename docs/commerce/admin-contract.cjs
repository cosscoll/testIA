/* Contrat de référence, jamais exposé comme endpoint public. */
'use strict';
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(v);
const rules=new Map([
 ['withdraw_product',{kind:'product',permission:'catalogue:withdraw',from:'ready',to:'withdrawn'}],
 ['revoke_grant',{kind:'grant',permission:'access:revoke',from:'active',to:'revoked'}],
 ['disable_customer',{kind:'customer',permission:'customer:disable',from:'active',to:'disabled'}]
]);
async function administer({token,request,verifyIdentity,readPermissions,transaction,clock=Date.now}){
 if(typeof token!=='string'||!token.trim()||token.length>8192)return {status:401,code:'authentication_required'};
 if(![verifyIdentity,readPermissions,transaction,clock].every(f=>typeof f==='function'))return {status:503,code:'unavailable'};
 try{
  const actor=await verifyIdentity(token);
  if(!actor||!id(actor.subject)||actor.anonymous!==false)return {status:401,code:'authentication_required'};
  const rule=rules.get(request?.action);
  if(!rule||!id(request.targetId)||!id(request.requestId)||!Number.isSafeInteger(request.expectedVersion)||request.expectedVersion<0||request.expectedVersion>=Number.MAX_SAFE_INTEGER||typeof request.reason!=='string'||request.reason.trim().length<10||request.reason.length>500||request.confirm!==true)return {status:400,code:'invalid_request'};
  const permissions=await readPermissions(actor.subject);
  if(!Array.isArray(permissions)||!permissions.includes(rule.permission))return {status:403,code:'forbidden'};
  // The adapter MUST recheck permission and session, lock target, deduplicate request
  // (bound to actor and all parameters), update and append audit atomically.
  const command={actor:actor.subject,requestId:request.requestId,action:request.action,targetId:request.targetId,kind:rule.kind,permission:rule.permission,expectedVersion:request.expectedVersion,reason:request.reason.trim()};
  return await transaction(command,target=>{
   if(!target||target.id!==command.targetId||target.kind!==rule.kind)return {status:404,code:'not_found'};
   if(target.version!==command.expectedVersion)return {status:409,code:'stale_version'};
   if(target.status!==rule.from)return {status:409,code:'invalid_transition'};
   const now=clock();if(!Number.isSafeInteger(now)||now<=0)return {status:503,code:'unavailable'};
   return {status:200,code:'approved',change:{status:rule.to,version:target.version+1},audit:{actor:command.actor,action:command.action,targetId:command.targetId,kind:rule.kind,reason:command.reason,requestId:command.requestId,previous:target.status,next:rule.to,at:now}};
  });
 }catch{return {status:503,code:'unavailable'};}
}
module.exports={administer};
