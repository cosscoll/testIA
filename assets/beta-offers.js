/* Studio IA: parcours d'essai par offre, état local sans collecte. */
(function(){
'use strict';
const CASES={
  "conciergerie": {
    "id": "conciergerie",
    "title": "Pack Conciergerie",
    "search": "Trouver une procédure pour organiser une rotation de location courte durée.",
    "href": "./univers/procedures/exemple-procedure.html",
    "task": "Parcourez les sept étapes de P01. Identifiez la différence entre intervention proposée, acceptée et contrôlée.",
    "product": "./produit.html?id=conciergerie"
  },
  "redaction": {
    "id": "redaction",
    "title": "Rédaction & communication",
    "search": "Cherchez un outil pour écrire un message professionnel à un client.",
    "href": "./univers/outils/outils/assistant-messages.html",
    "task": "Personnalisez un message fictif, relisez-le et essayez de le télécharger.",
    "product": "./produit.html?id=redaction"
  },
  "visuels": {
    "id": "visuels",
    "title": "Création visuelle",
    "search": "Cherchez un outil pour créer un support de communication.",
    "href": "./univers/outils/outils/atelier-visuels.html",
    "task": "Modifiez un exemple de brief fictif, créez un visuel et exportez un SVG ou un PNG.",
    "product": "./produit.html?id=visuels"
  },
  "web": {
    "id": "web",
    "title": "Sites web & prototypes",
    "search": "Cherchez un outil pour construire une vitrine simple.",
    "href": "./univers/outils/outils/atelier-sites-web.html",
    "task": "Personnalisez un exemple, comparez les aperçus mobile et ordinateur, puis exportez le HTML.",
    "product": "./produit.html?id=web"
  },
  "video": {
    "id": "video",
    "title": "Vidéo & audio",
    "search": "Cherchez un outil pour préparer une courte vidéo.",
    "href": "./univers/outils/outils/atelier-video.html",
    "task": "Modifiez une scène fictive, contrôlez les durées et exportez le storyboard ou les sous-titres.",
    "product": "./produit.html?id=video"
  },
  "automatisation": {
    "id": "automatisation",
    "title": "Automatisation",
    "search": "Cherchez un outil pour organiser une tâche répétitive.",
    "href": "./univers/outils/outils/atelier-automatisation.html",
    "task": "Chargez un scénario fictif et simulez une erreur ou une absence d’autorisation. Exportez le plan documentaire sans action réelle.",
    "product": "./produit.html?id=automatisation"
  },
  "analyse": {
    "id": "analyse",
    "title": "Recherche & analyse",
    "search": "Cherchez un outil pour comparer des options documentées.",
    "href": "./univers/outils/outils/atelier-recherche.html",
    "task": "Comparez des options fictives, identifiez une contradiction ou une information manquante, puis exportez la synthèse.",
    "product": "./produit.html?id=analyse"
  },
  "formation-3d": {
    "id": "formation-3d",
    "title": "Formation — Sites web 3D",
    "search": "Cherchez une formation pour apprendre à créer une expérience web immersive.",
    "href": "./univers/formations/ressources/brief-site-3d.html",
    "task": "Préparez un brief fictif, essayez l’exercice de perspective et exportez le brief.",
    "product": "./produit.html?id=formation-3d"
  },
  "formation-agents": {
    "id": "formation-agents",
    "title": "Formation — Agents personnalisés",
    "search": "Cherchez une formation pour apprendre à concevoir un agent contrôlable.",
    "href": "./univers/formations/ressources/agent-readiness.html",
    "task": "Comparez assistant, automatisation et agent ; relevez une limite et une validation humaine nécessaires.",
    "product": "./produit.html?id=formation-agents"
  },
  "formation-auto": {
    "id": "formation-auto",
    "title": "Formation — Automatiser une tâche",
    "search": "Cherchez une formation pour apprendre à construire et contrôler un workflow.",
    "href": "./univers/formations/ressources/incident-lab.html",
    "task": "Examinez les traces fictives, choisissez une hypothèse et vérifiez la reprise sans doublon.",
    "product": "./produit.html?id=formation-auto"
  },
  "formation-quotidien": {
    "id": "formation-quotidien",
    "title": "Formation — IA au quotidien",
    "search": "Cherchez une formation pour améliorer des tâches professionnelles courantes.",
    "href": "./univers/formations/ressources/diagnostic-10-questions.html",
    "task": "Répondez au diagnostic fictif, examinez les trois pistes et exportez le plan.",
    "product": "./produit.html?id=formation-quotidien"
  }
};
const lookup=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(CASES,id)?CASES[id]:null;
if(typeof module!=='undefined'&&module.exports)module.exports={CASES,lookup};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const chooser=$('beta-offer'),load=$('beta-offer-load'),form=$('beta-form'),activeLabel=$('beta-offer-active'),status=$('beta-offer-status');
const search=$('beta-search-task'),trial=$('beta-trial-task'),trialLink=$('beta-trial-link'),productLink=$('beta-product-link');
if(!chooser||!load||!form||!activeLabel||!status||!search||!trial||!trialLink||!productLink)return;
const tasks=Array.from(document.querySelectorAll('[data-beta-task]')),results=tasks.map(t=>t.querySelector('[data-beta-result]'));
if(tasks.length!==5||results.some(r=>!r))return;
let current='redaction';
function hasDraft(){return results.some(r=>r.value!=='')||Array.from(form.querySelectorAll('select,textarea:not([readonly]),input[type="radio"]')).some(el=>el.type==='radio'?el.checked:Boolean(el.value));}
function sync(){load.disabled=!lookup(chooser.value)||chooser.value===current;}
function apply(next){
 const c=lookup(next);if(!c||next===current)return false;
 if(hasDraft()&&!window.confirm('Changer d’offre effacera toutes vos évaluations et commentaires actuels. Avez-vous exporté votre retour et souhaitez-vous continuer ?')){
  chooser.value=current;sync();status.textContent='Changement annulé. Votre retour est conservé.';return false;
 }
 form.reset();results.forEach(r=>r.value='');current=next;activeLabel.textContent=c.title;search.textContent=c.search;trial.textContent=c.task;trialLink.setAttribute('href',c.href);productLink.setAttribute('href',c.product);
 tasks[1].dataset.betaTask='Recherche de l’offre : '+c.title;tasks[2].dataset.betaTask='Essai pratique : '+c.title;tasks[3].dataset.betaTask='Parcours clé et coffre : '+c.title;
 if(window.location&&window.history){
  try{
   const url=new URL(window.location.href);
   url.searchParams.set('offre',current);
   window.history.replaceState(window.history.state,'',url);
  }catch{ /* Le parcours reste utilisable sans historique. */ }
 }
 form.dispatchEvent(new Event('change',{bubbles:true}));sync();status.textContent='Parcours '+c.title+' chargé. Les cinq missions sont à évaluer.';return true;
}
chooser.disabled=false;chooser.value=current;chooser.addEventListener('change',sync);load.addEventListener('click',()=>apply(chooser.value));sync();
if(window.location){
 const ids=new URLSearchParams(window.location.search).getAll('offre');
 if(ids.length===1&&lookup(ids[0])){
  chooser.value=ids[0];
  if(ids[0]!==current)apply(ids[0]);
 }else if(ids.length){
  status.textContent='Offre inconnue ou ambiguë. Le parcours Rédaction est actif. Choisissez une offre pour en changer.';
 }
}
})();