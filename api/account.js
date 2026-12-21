/* Studio IA — contrat serveur d'accès. Aucun fournisseur d'identité ni stockage actif.
   Les dépendances de confiance doivent être raccordées et validées avant ouverture. */
'use strict';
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

