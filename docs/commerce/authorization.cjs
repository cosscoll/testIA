'use strict';
const PRODUCTS=new Set(['conciergerie','redaction','visuels','web','video','automatisation','analyse','formation-3d','formation-agents','formation-auto','formation-quotidien']);
async function authorize({product,token,verifyIdentity,findGrant,now=Date.now()}){
 if(!Number.isSafeInteger(now)||now<=0)return {status:503,code:'service_unavailable'};
 if(!PRODUCTS.has(product))return {status:400,code:'invalid_product'};
 if(typeof token!=='string'||!token.trim()||token.length>8192)return {status:401,code:'authentication_required'};
 if(typeof verifyIdentity!=='function'||typeof findGrant!=='function')return {status:503,code:'service_unavailable'};
 try{
  const identity=await verifyIdentity(token);
  if(!identity||typeof identity.id!=='string'||!identity.id.trim()||identity.anonymous!==false)return {status:401,code:'authentication_required'};
  const grant=await findGrant(identity.id,product);
  if(!grant||grant.userId!==identity.id||grant.productId!==product||grant.status!=='active')return {status:403,code:'access_denied'};
  if(grant.expiresAt!==null&&(!Number.isSafeInteger(grant.expiresAt)||grant.expiresAt<=now))return {status:403,code:'access_denied'};
  return {status:200,code:'access_verified'};
 }catch{return {status:503,code:'service_unavailable'};}
}
module.exports={authorize,isProduct:id=>PRODUCTS.has(id)};
