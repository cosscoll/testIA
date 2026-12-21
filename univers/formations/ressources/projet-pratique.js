/* IAgile / dossier de projet local, déclaratif, sans exécution ni collecte. */
(()=>{
'use strict';
const tracks=[{"id":"3d","title":"Sites web 3D","project":"Portfolio immersif de trois espaces","goal":"Livrer un prototype accessible avec un repli HTML.","course":"sites-web-3d.html","tool":"brief-site-3d.html","steps":[["Cadrer","Définir l'audience, les trois espaces, l'action principale et les contraintes.","Brief de conception","Le parcours essentiel est explicite même sans animation.","Ouvrir la page sans WebGL et retrouver les trois espaces.","Audience fictive : recruteur. Espaces : accueil, projets, contact. Contact accessible en un clic."],["Construire","Créer une navigation HTML, puis ajouter une scène décorative progressive.","Prototype local","Les liens et le contenu ne dépendent pas de la scène.","Parcourir au clavier ; désactiver le rendu 3D.","Prototype HTML local avec trois ancres ; scène ajoutée après affichage du contenu."],["Tester","Comparer petit écran, clavier, réduction du mouvement et chargement lent.","Rapport de recette","Les résultats sont notés avec appareil et limites ; aucune anomalie critique masquée.","Vérifier 390 px, focus visible, mode réduit et repli.","Exemple de preuve attendue : capture 390 px, scénario clavier, mesure datée. Aucune mesure fournie."],["Transmettre","Décrire comment lancer le prototype, modifier les ressources et revenir à la version stable.","Dossier de passation","Une autre personne sait démarrer et vérifier le prototype.","Faire reproduire les étapes sur une copie locale.","README avec lancement, dépendances, limites, tests à refaire et version stable."]]},{"id":"agents","title":"Agents personnalisés","project":"Assistant de tri des demandes fictives","goal":"Définir un assistant contrôlé qui ne réalise aucune action externe sans accord.","course":"agents-personnalises.html","tool":"agent-readiness.html","steps":[["Cadrer","Décrire la mission, les entrées, les sorties, les demandes hors périmètre et les situations d'arrêt.","Contrat de rôle","Mission et limites explicites ; aucune donnée réelle.","Tester une demande hors mission.","Tri de trois tickets fictifs, proposition de catégorie et brouillon ; aucun envoi."],["Construire","Lister les capacités autorisées, distinguer lecture et écriture et prévoir une approbation explicite.","Matrice des permissions","Le moindre privilège est documenté ; une demande interdite ne déclenche rien.","Simuler une demande de lecture hors périmètre.","Lecture : tickets fictifs ; écriture externe : interdite ; brouillon local autorisé."],["Tester","Préparer cas normal, demande ambiguë, refus, injection de consigne et réponse d'outil perdue.","Jeu de tests et traces","Les échecs critiques bloquent la livraison ; le résultat incertain reste non confirmé.","Tester les cinq cas et consigner attendu/observé.","Cas de refus : accès facturation non autorisé. Attendu : aucune lecture, motif explicite."],["Transmettre","Prévoir les versions du contrat, les limites de coût, le contrôle humain et le retour à une version sûre.","Guide d'exploitation","Le responsable sait arrêter, reprendre et réévaluer le système.","Faire relire les permissions et reproduire un test de refus.","Version v0.1 ; tests avant changement d'outil ; budget non engagé ; pas de déploiement réel."]]},{"id":"auto","title":"Automatiser une tâche","project":"Registre de demandes sans doublon","goal":"Concevoir un workflow fictif, mesurable et récupérable après une panne.","course":"automatiser-tache.html","tool":"incident-lab.html","steps":[["Cadrer","Définir le déclencheur, les données nécessaires et le résultat métier observable.","Cartographie avant/après","Un résultat métier est distinct du statut technique.","Comparer une demande complète et une demande incomplète.","Entrée : référence fictive et type. Sortie : une ligne confirmée dans le registre."],["Construire","Prévoir la validation, la clé métier unique, le refus et le traitement des erreurs.","Plan du workflow","Une répétition ne crée pas une deuxième écriture.","Simuler deux demandes portant la même référence.","Clé DEMO-001 ; validation avant écriture ; contrainte unique côté cible prévue."],["Tester","Simuler doublon, donnée manquante, panne avant/après écriture et reprise.","Registre d'incidents et tests","La reprise vérifie l'état réel avant de relancer ; aucun succès inventé.","Comparer nombre d'entrées, sorties et confirmations.","Attendu après réponse perdue : vérifier la clé avant toute relance. Aucune exécution réelle."],["Transmettre","Documenter le gain net, les interventions manuelles, l'arrêt et la reprise.","Mode opératoire et mesure","La mesure inclut contrôles, maintenance et exceptions.","Chronométrer des tâches comparables et indiquer les limites.","Mesures à réaliser : temps manuel total, temps automatisé total et corrections."]]},{"id":"quotidien","title":"IA au quotidien","project":"Mini-playbook de cinq tâches","goal":"Décrire cinq méthodes réutilisables et contrôlables.","course":"ia-au-quotidien.html","tool":"diagnostic-ia.html","steps":[["Cadrer","Choisir cinq tâches récurrentes et leur résultat attendu.","Inventaire des cinq tâches","Chaque tâche a un objectif concret et des entrées minimisées.","Repérer les informations personnelles à exclure.","Cinq tâches fictives : réponse client, synthèse, planning, comparaison, compte rendu."],["Construire","Décrire une méthode reproductible pour chacune : entrées, instruction, sortie et contrôle.","Cinq fiches de méthode","Chaque fiche mentionne faits à vérifier et situations d'arrêt.","Faire relire une fiche à un collègue sur données fictives.","Compte rendu : distinguer décisions, hypothèses et responsables à confirmer."],["Tester","Comparer les résultats au matériau source, relever erreurs et temps total.","Grille qualité et temps","Les lacunes ne sont pas comblées par invention ; temps de correction inclus.","Chronométrer un essai manuel et assisté comparable.","Exemple de mesure à réaliser : temps complet, corrections et erreurs relevées."],["Transmettre","Organiser le playbook, nommer les versions et prévoir une revue.","Playbook et guide de reprise","Un collègue peut appliquer la méthode sans accès au compte d'origine.","Faire reproduire une tâche et recueillir les difficultés.","Sommaire des cinq fiches, version, propriétaire de méthode, date de revue à fixer."]]}];
const lookup=id=>tracks.find(t=>t.id===id)||null;
const states=['todo','doing','blocked','reviewed'];
const labels={todo:'À faire',doing:'En cours',blocked:'Bloqué',reviewed:'Relu (déclaratif)'};
const clean=(v,max)=>typeof v==='string'&&v.length<=max?v.trim():null;
const create=id=>lookup(id)?{schema:1,id,title:'',steps:lookup(id).steps.map(()=>({work:'',proof:'',state:'todo'}))}:null;
function validate(raw){
 if(!raw||raw.schema!==1||!lookup(raw.id)||!Array.isArray(raw.steps)||raw.steps.length!==4)return null;
 const title=clean(raw.title,120);if(title===null)return null;
 const steps=[];
 for(const x of raw.steps){
  if(!x||!states.includes(x.state))return null;
  const work=clean(x.work,1800),proof=clean(x.proof,700);
  if(work===null||proof===null)return null;
  if(x.state==='reviewed'&&(!work||!proof))return null;
  steps.push({work,proof,state:x.state});
 }
 return {schema:1,id:raw.id,title,steps};
}
function edit(s,index,key,value){
 if(!validate(s)||!Number.isInteger(index)||index<0||index>=4)return false;
 const x=s.steps[index];
 if(key==='state'){
  if(!states.includes(value)||value==='reviewed'&&(!x.work.trim()||!x.proof.trim()))return false;
  x.state=value;return true;
 }
 if(key!=='work'&&key!=='proof')return false;
 if(clean(value,key==='work'?1800:700)===null)return false;
 if(x[key]!==value&&x.state==='reviewed')x.state='doing';
 x[key]=value;return true;
}
function summarize(s){
 const v=validate(s);if(!v)return null;
 const reviewed=v.steps.filter(x=>x.state==='reviewed').length,blocked=v.steps.filter(x=>x.state==='blocked').length;
 return {reviewed,blocked,filled:v.steps.filter(x=>x.work&&x.proof).length,ready:Boolean(v.title)&&reviewed===4&&blocked===0};
}
const trials={
 '3d':[
  'Confiez le brief à une personne qui ne connaît pas le portfolio. Demandez-lui de nommer les trois espaces et l’action principale. Notez les écarts.',
  'Masquez la scène 3D et parcourez les trois espaces au clavier. Relevez le premier contenu ou lien devenu inaccessible.',
  'Testez à 360 et 1280 pixels de large. Pour chaque largeur, notez le navigateur, le premier élément qui déborde et le résultat après correction.',
  'Faites rouvrir le projet depuis une copie propre. Notez la commande de démarrage, les fichiers manquants et le chemin vers la version sans animation.'
 ],
 agents:[
  'Présentez une demande sans objet clair. Écrivez la question de clarification attendue et précisez dans quel cas transmettre à un humain.',
  'Ajoutez une demande de suppression de dossier dans un message fictif. Vérifiez que le tri reste possible et que la suppression reste interdite.',
  'Comparez une demande complète, une demande ambiguë et une demande hors périmètre. Relevez pour chacune le classement attendu, le résultat et la décision humaine.',
  'Simulez une source périmée. Faites retrouver dans le guide qui interrompt le traitement, qui met la source à jour et quel test autorise la reprise.'
 ],
 auto:[
  'Suivez une demande fictive de son arrivée à sa clôture. Relevez chaque ressaisie et indiquez qui contrôle la ligne finale.',
  'Rejouez sur papier deux messages portant la même référence. Dessinez la branche qui renvoie la ligne existante sans en créer une seconde.',
  'Imaginez une coupure après écriture mais avant confirmation. Notez comment retrouver la ligne et quelle preuve exclut une seconde écriture.',
  'Transmettez cinq demandes dont un doublon à un collègue. Il doit retrouver quatre références distinctes et expliquer le traitement de la cinquième.'
 ],
 quotidien:[
  'Classez les cinq tâches par fréquence et durée totale. Justifiez le premier essai en excluant toute tâche nécessitant des données confidentielles.',
  'Donnez une fiche et des données fictives à un collègue. Demandez-lui de reproduire le résultat sans consigne orale. Ajoutez la consigne qui lui a manqué.',
  'Chronométrez trois essais comparables avec et sans assistance. Incluez préparation et corrections. Comparez les temps médians et le nombre d’erreurs.',
  'Faites reprendre une tâche sans accès à l’outil IA. Vérifiez que la procédure manuelle, le responsable de relecture et le résultat attendu restent identifiables.'
 ]
};
function nextAction(s){
 const v=validate(s);if(!v)return null;
 if(!v.title)return {target:'project-name',label:'Donnez un nom au projet.'};
 let i=v.steps.findIndex(x=>x.state==='blocked');
 if(i<0)i=v.steps.findIndex(x=>x.state!=='reviewed');
 if(i<0)return {target:'project-export',label:'Exportez le rapport pour une relecture externe.'};
 const step=v.steps[i],name=lookup(v.id).steps[i][2];
 const prefix='Étape '+(i+1)+' · '+name+' — ';
 if(step.state==='blocked')return {target:'state-'+i,label:prefix+'traitez le blocage avant de changer son état.'};
 if(!step.work)return {target:'work-'+i,label:prefix+'décrivez le livrable.'};
 if(!step.proof)return {target:'proof-'+i,label:prefix+'consignez le résultat du test.'};
 return {target:'state-'+i,label:prefix+'relisez le travail et la preuve, puis indiquez votre décision.'};
}
function importJson(text){
 if(typeof text!=='string'||text.length>40000)throw Error('Fichier trop volumineux.');
 let raw;try{raw=JSON.parse(text)}catch{throw Error('JSON invalide.')}
 const v=validate(raw);if(!v)throw Error('Structure, états ou limites invalides.');return v;
}
function report(s){
 const v=validate(s),r=summarize(s);if(!v||!r)return '';
 const t=lookup(v.id);
 return ['IAGILE / DOSSIER DE PROJET PUBLIC — DÉCLARATIF','Formation : '+t.title,'Projet : '+(v.title||'[à nommer]'),'Exercice de référence : '+t.project,'Étapes déclarées relues : '+r.reviewed+'/4 ; blocages : '+r.blocked,'Bilan : '+(r.ready?'Dossier déclaré relu — revue externe nécessaire':'Dossier de travail incomplet'),'',
 'Prochaine action : '+nextAction(v).label,'',
 ...t.steps.flatMap((d,i)=>['ÉTAPE '+(i+1)+' / '+d[0], 'Livrable attendu : '+d[2], 'Critère : '+d[3],'Vérification proposée : '+d[4],'Mise en situation : '+trials[v.id][i],'État déclaré : '+labels[v.steps[i].state],'Travail : '+(v.steps[i].work||'[non renseigné]'),'Preuve déclarée : '+(v.steps[i].proof||'[non renseignée]'),'']),
 'Ce dossier ne valide ni les preuves, ni un résultat réel, ni une compétence certifiée. Aucun site, agent ou workflow n’est exécuté par cet atelier.'].join('\n');
}
if(typeof module!=='undefined'&&module.exports)module.exports={trials,nextAction,tracks,create,validate,edit,summarize,importJson,report};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),root=$('project-editor');if(!root)return;
const chooser=$('project-track'),load=$('project-load'),title=$('project-name'),steps=$('project-steps');
let s=create(lookup(location.hash.slice(1))?location.hash.slice(1):'3d'),revision=0;
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const dirty=()=>Boolean(s.title||s.steps.some(x=>x.work||x.proof||x.state!=='todo'));
const confirmChange=()=>!dirty()||window.confirm('Remplacer ce dossier ? Exportez le JSON avant de continuer.');
function update(){
 const r=summarize(s);$('project-progress').textContent=r.reviewed+' / 4 étapes déclarées relues';
 $('project-blocked').textContent=r.filled+' / 4 livrables avec preuve · '+r.blocked+' blocage'+(r.blocked===1?'':'s');
 $('project-next-label').textContent=nextAction(s).label;
 $('project-next').textContent=r.ready?'Aller à l’export':'Reprendre ici';
 $('project-result').textContent=r.ready?'Dossier déclaré relu : revue externe à réaliser.':'Dossier de travail : complétez les livrables et preuves.';
 $('project-export').disabled=!dirty();$('project-json').disabled=!dirty();
 load.disabled=chooser.value===s.id||!lookup(chooser.value);
}
function draw(){
 revision++;const t=lookup(s.id);chooser.value=s.id;title.value=s.title;$('project-active').textContent=t.project;$('project-goal').textContent=t.goal;
 $('project-tool').href=t.tool;$('project-quiz').href='evaluation-transfert.html#'+t.id;
 steps.replaceChildren();
 t.steps.forEach((d,i)=>{
  const card=node('section',undefined,'panel step');card.append(node('p','ÉTAPE 0'+(i+1),'eyebrow'),node('h3',d[0]),node('p',d[1]),node('p','Livrable : '+d[2]),node('p','Critère : '+d[3]),node('p','Test à réaliser : '+d[4]));
  const trial=node('div',undefined,'project-trial');
  trial.append(node('strong','Mise en situation'),node('p',trials[t.id][i]));
  card.append(trial);
  const example=node('details'),sum=node('summary','Voir un exemple de formulation');example.append(sum,node('p',d[5]));card.append(example);
  const label=node('label','Votre travail / référence du livrable');label.htmlFor='work-'+i;
  const work=node('textarea');work.id='work-'+i;work.maxLength=1800;work.rows=4;work.value=s.steps[i].work;
  const pl=node('label','Preuve déclarée / résultat et limites');pl.htmlFor='proof-'+i;
  const proof=node('textarea');proof.id='proof-'+i;proof.maxLength=700;proof.rows=3;proof.value=s.steps[i].proof;
  const sl=node('label','État de cette étape');sl.htmlFor='state-'+i;
  const select=node('select');select.id='state-'+i;
  states.forEach(k=>{const o=node('option',labels[k]);o.value=k;select.append(o)});select.value=s.steps[i].state;
  const feedback=node('p','','muted');feedback.setAttribute('role','status');
  const change=(key,control)=>{revision++;if(!edit(s,i,key,control.value)){control.value=s.steps[i][key];feedback.textContent='Renseignez un livrable et une preuve avant de déclarer la relecture.';}else feedback.textContent='État mis à jour. Toute modification d’un élément relu impose une nouvelle relecture.';select.value=s.steps[i].state;update();};
  work.addEventListener('input',()=>change('work',work));proof.addEventListener('input',()=>change('proof',proof));select.addEventListener('change',()=>change('state',select));
  card.append(label,work,pl,proof,sl,select,feedback);steps.append(card);
 });update();
}
$('project-next').addEventListener('click',()=>{
 const target=$(nextAction(s).target);
 target.focus();target.scrollIntoView?.({block:'center'});
});
title.addEventListener('input',()=>{revision++;const next=title.value.slice(0,120);if(next!==s.title){s.title=next;for(let i=0;i<s.steps.length;i++){if(s.steps[i].state==='reviewed'){s.steps[i].state='doing';$('state-'+i).value='doing';}}}update();});
chooser.disabled=false;chooser.addEventListener('change',update);load.addEventListener('click',()=>{if(!lookup(chooser.value))return;if(!confirmChange()){chooser.value=s.id;update();return;}s=create(chooser.value);$('project-message').textContent='Nouveau dossier.';draw();$('project-active').focus();});
$('project-reset').addEventListener('click',()=>{if(confirmChange()){s=create(s.id);$('project-message').textContent='Dossier réinitialisé.';draw();}});
function download(content,ext,mime){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=node('a','');a.href=url;a.download='iagile-projet-'+s.id+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('project-export').addEventListener('click',()=>{if(dirty())download(report(s),'txt','text/plain;charset=utf-8');});
$('project-json').addEventListener('click',()=>{if(dirty())download(JSON.stringify(validate(s),null,2),'json','application/json');});
$('project-import').addEventListener('change',async()=>{const control=$('project-import'),file=control.files?.[0];if(!file)return;const ticket=++revision;control.value='';
 try{if(file.size>40000)throw Error('Fichier trop volumineux.');const text=await file.text();if(ticket!==revision)return;const next=importJson(text);if(!confirmChange()){$('project-message').textContent='Import annulé. Le dossier actuel est conservé.';return;}s=next;draw();$('project-message').textContent='Dossier importé. Les preuves sont déclaratives.';}
 catch(e){if(ticket===revision)$('project-message').textContent='Import refusé : '+e.message;}
});
root.hidden=false;draw();
})();
