/* Contrat de rapprochement commercial, hors production.
 * Le fournisseur de confiance doit vérifier la signature et relire l'état
 * canonique du paiement. L'adaptateur de transaction doit verrouiller la
 * commande et garantir l'unicité de l'événement en base.
 * Aucun appel Stripe, aucune clé, aucun paiement réel.
 */
'use strict';
const isId=v=>typeof v==='string'&&v.length>0&&v.length<=200&&v.trim()===v;
const PRODUCTS=new Set(['conciergerie','redaction','visuels','web','video','automatisation','analyse','formation-3d','formation-agents','formation-auto','formation-quotidien']);
const money=v=>Number.isSafeInteger(v)&&v>0;
const statuses=new Set(['pending','paid','cancelled','refunded','disputed']);
const terminal=new Set(['cancelled','refunded','disputed']);
function reconcile(order,evidence){
 if(!order||!evidence||evidence.verified!==true)return {code:'unverified'};
 if(!isId(evidence.eventId)||!isId(evidence.paymentRef)||!isId(order.id)||!isId(order.customerId)||!isId(order.paymentRef)||!statuses.has(order.status)||!statuses.has(evidence.status))return {code:'invalid'};
 if(evidence.orderId!==order.id||evidence.paymentRef!==order.paymentRef)return {code:'mismatch'};
 if(order.currency!=='EUR'||evidence.currency!==order.currency||!money(order.totalMinor)||evidence.expectedMinor!==order.totalMinor)return {code:'mismatch'};
 if(!Array.isArray(order.items)||!order.items.length||order.items.length>PRODUCTS.size||!order.items.every(i=>i&&PRODUCTS.has(i.productId)&&money(i.amountMinor))||new Set(order.items.map(i=>i.productId)).size!==order.items.length||order.items.reduce((s,i)=>s+i.amountMinor,0)!==order.totalMinor)return {code:'invalid_order'};
 if(terminal.has(order.status))return {code:'terminal',status:order.status};
 if(evidence.status==='pending')return {code:'no_change',status:order.status};
 if(terminal.has(evidence.status))return {code:'revoke',status:evidence.status,orderId:order.id};
 if(evidence.status==='paid'){
  if(evidence.receivedMinor!==order.totalMinor||evidence.refundedMinor!==0||evidence.disputed!==false)return {code:'mismatch'};
  if(order.status==='paid')return {code:'no_change',status:'paid'};
  return {code:'grant',status:'paid',orderId:order.id,grants:order.items.map(i=>({customerId:order.customerId,productId:i.productId,orderId:order.id}))};
 }
 return {code:'invalid'};
}
// rawBody is opaque. The adapter is responsible for signature verification,
// expected provider account/mode, canonical lookup and linking the original order.
async function processEvent({rawBody,signature,verifyAndRead,transaction}){
 if(typeof signature!=='string'||!signature.trim()||typeof verifyAndRead!=='function'||typeof transaction!=='function')return {code:'unavailable'};
 try{
  const e=await verifyAndRead(rawBody,signature);
  if(!e||e.verified!==true||!isId(e.eventId)||!isId(e.orderId))return {code:'unverified'};
  // Must be one database transaction, including event uniqueness and grants.
  return await transaction(e.eventId,e.orderId,order=>reconcile(order,e),e);
 }catch{return {code:'retry_required'};}
}
module.exports={reconcile,processEvent};
