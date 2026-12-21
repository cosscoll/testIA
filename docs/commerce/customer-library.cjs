/* Contrat serveur hors production. readPurchase doit relire un instantané
   cohérent de la commande, du paiement canonique et des droits du client.
   Aucun de ces objets ne provient du navigateur. */
'use strict';
const {reconcile}=require('./payment-contract.cjs');
const {issueDelivery}=require('./delivery-contract.cjs');
const {authorize,isProduct}=require('./authorization.cjs');
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(s);
const error=(status,code)=>({status,code});
const unavailable=()=>error(503,'service_unavailable');
const denied=()=>error(403,'access_denied');
const invalidDeadline=at=>at!==null&&(!Number.isSafeInteger(at)||at<1);
function createLibrary({verifyIdentity,readPurchase,signPrivate,storageOrigin,clock=Date.now}){
 async function inspect(subject,product,token){
  const row=await readPurchase(subject,product);
  if(!row)return denied();
  const {order,evidence,grant,resources}=row;
  if(!validId(order?.id)||order.customerId!==subject||order.status!=='paid'||
     grant?.orderId!==order.id||!order.items?.some(item=>item.productId===product))return denied();
  const decision=reconcile(order,evidence);
  if(decision.code!=='no_change'||decision.status!=='paid'||evidence.status!=='paid')return denied();
  const access=await authorize({product,token,now:clock(),
   verifyIdentity:async()=>({id:subject,anonymous:false}),findGrant:async()=>grant});
  if(access.status!==200)return access;
  if(!Array.isArray(resources)||!resources.length||resources.length>100)return unavailable();
  const seen=new Set(),files=[];
  for(const entry of resources){
   if(entry?.productId!==product||!validId(entry.id)||seen.has(entry.id))return unavailable();
   seen.add(entry.id);
   if(entry.active!==true)continue;
   if(!validId(entry.version)||typeof entry.title!=='string'||!entry.title.trim()||entry.title.length>180||
      typeof entry.objectKey!=='string'||!entry.objectKey.trim()||entry.objectKey.length>1024||
      invalidDeadline(entry.expiresAt))return unavailable();
   const deadlines=[grant.expiresAt,entry.expiresAt].filter(t=>t!==null);
   const expiresAt=deadlines.length?Math.min(...deadlines):null;
   const now=clock();
   if(!Number.isSafeInteger(now)||now<1)return unavailable();
   if(expiresAt!==null&&expiresAt-now<1000)continue;
   files.push({id:entry.id,title:entry.title,version:entry.version,expiresAt,objectKey:entry.objectKey});
  }
  return files.length?{status:200,files,orderId:order.id}:denied();
 }
 async function list({token,product}){
  if(typeof token!=='string'||!token.trim()||token.length>8192)return error(401,'authentication_required');
  if(!isProduct(product))return error(400,'invalid_product');
  try{
   const user=await verifyIdentity(token);
   if(user?.anonymous!==false||!validId(user.subject))return error(401,'authentication_required');
   const result=await inspect(user.subject,product,token);
   if(result.status!==200)return result;
   return {status:200,product,files:result.files.map(({id,title,version,expiresAt})=>({id,title,version,expiresAt}))};
  }catch{return unavailable();}
 }
 async function download({token,product,resourceId}){
  if(!isProduct(product))return error(400,'invalid_product');
  let first=null;
  return issueDelivery({token,resourceId,storageOrigin,signPrivate,verifyIdentity,clock,
   async findAccess(subject,id){
    if(first){
     const current=await verifyIdentity(token);
     if(current?.anonymous!==false||current.subject!==subject)return null;
    }
    const row=await inspect(subject,product,token);
    if(row.status===503)throw Error('unavailable');
    const file=row.files?.find(f=>f.id===id);
    if(!file)return null;
    if(first){
     if(row.orderId!==first.orderId||
        file.version!==first.version||file.objectKey!==first.objectKey)return null;
    }else first={orderId:row.orderId,version:file.version,objectKey:file.objectKey};
    return {subject,resourceId:id,active:true,objectKey:file.objectKey,expiresAt:file.expiresAt};
   }
  });
 }
 return {list,download};
}
module.exports={createLibrary};
