/* Studio IA — contrat serveur d'accès. Aucun fournisseur d'identité ni stockage actif.
   Les dépendances de confiance doivent être raccordées et validées avant ouverture. */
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
function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.setHeader('Allow','GET');res.statusCode=405;return res.end(JSON.stringify({error:'method_not_allowed'}));}
 // Ne jamais déduire un droit de la sélection locale, d'un paramètre URL ou du navigateur.
 // Aucun adaptateur de confiance n'est installé : le service est explicitement fermé.
 res.statusCode=503;
 return res.end(JSON.stringify({status:'unavailable',authentication:false,library:false,checkout:false}));
}
module.exports=handler;
module.exports._test={authorize};
