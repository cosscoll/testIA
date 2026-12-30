# Studio IA — sessions longues avec livraison visible sur le site
Mise à jour : 30 décembre 2026
Source de vérité : https://github.com/cosscoll/testIA/issues/9

## Règle de livraison

Une session de développement ne se termine pas par une idée, un document ou des fichiers non publiés. Chaque session doit produire une **fonctionnalité, un exemple d'utilisation, un contenu public substantiel ou une correction vérifiable sur un parcours réellement consultable** sur https://testia-unifie.vercel.app/.

Les étapes privées (production de packs, de prompts premium et de contenus payants) restent privées. Elles doivent être accompagnées d'un **aperçu gratuit utile, d'une démonstration autonome ou d'une amélioration du site**, sans publier la propriété intellectuelle commerciale.

### Contrat de sortie de chaque session

1. **Besoin couvert** : lien avec l'un des besoins du cahier des charges ou une issue existante.
2. **Livrable accessible** : URL exacte publique sur la version test, fonctionnement déterminé et limite de commercialisation clairement affichée.
3. **Modification réelle** : fichiers concernés, commit GitHub et absence de modification des trois dépôts sources.
4. **Tests** : tests statiques et fonctionnels pertinents ; confirmation de la synchronisation du commit GitHub avec un déploiement Vercel en état READY ; un déploiement READY n'est pas un test navigateur.
5. **Compte rendu** : capture et test manuel réels si un navigateur est disponible, résultat des tests, anomalies connues, prochain lot, commentaire dans l'issue de référence.
6. **Échec de publication** : déclarer la session *non livrée*, documenter l'obstacle, ne pas présenter un travail en local ou dans GitHub seul comme visible sur le site. Reprendre la livraison avant d'ouvrir un autre chantier.

## Ordre prioritaire par lots visibles

| Lot | Issue | Besoin du cahier des charges | Ce que le visiteur doit réellement constater |
| --- | --- | --- | --- |
| LIV-01 | #3 | Accès simple et direct à l'essai des 11 offres | Catalogue : bouton **Essayer l'atelier gratuit** indépendant sur chaque offre, utilisable après filtres et recherche. Publié en premier. |
| LIV-02 | #3 | Banque Rédaction pratique | **LIVRÉ :** 4 formats (e-mail, relance, publication et texte web), 3 exemples, 3 tons, 5 repères de relecture, édition, copie, export .txt et prompt IA facultatif. [Ouvrir l’atelier](../univers/outils/outils/assistant-messages.html). |
| LIV-03 | #3 | Banque Automatisation pratique | **LIVRÉ :** 3 scénarios métiers, étapes personnalisables, quatre simulations (complet, incomplet, doublon, autorisation), validation humaine fictive et exports JSON désactivé + TXT. [Ouvrir l’atelier](../univers/outils/outils/atelier-automatisation.html). Aucune automatisation réelle. |
| LIV-04 | #3 | Visuels, Web, Vidéo et Recherche | **A livré :** [Atelier Visuels](../univers/outils/outils/atelier-visuels.html) ; **B livré :** [constructeur web](../univers/outils/outils/atelier-sites-web.html) ; **C développé et testé sur GitHub, publication bloquée :** [storyboard Vidéo & audio](../univers/outils/outils/atelier-video.html) avec scènes éditables et exports CSV/SRT/TXT/JSON. Vercel : limite gratuite 100 déploiements API/jour (HTTP 402), SHA production non synchronisé. **D développé et testé dans GitHub, publication Vercel à confirmer :** [matrice Recherche & analyse](../univers/outils/outils/atelier-recherche.html), sources contradictoires et synthèses MD/CSV/JSON. |
| LIV-05 | #4 | Formation Sites 3D + Agents IA | Une vraie leçon publique par formation, avec exercice, corrigé/critères et fichiers non commerciaux. |
| LIV-06 | #4 | Formation Automatiser + IA au quotidien | Deux nouvelles leçons interactives complètes, évaluation simple et liens depuis les pages formation. |
| LIV-07 | #2 | Démontrer le pack Conciergerie v0.2 sans dévoiler le pack privé | Démonstration réelle d'un registre fictif de rotation, contrôles, export CSV d'essai, lien depuis la page Conciergerie. |
| LIV-08 | #5 | Parcours d'achat clair et expérience 3D fiable | Correctifs vérifiés sur mobile du catalogue et du coffre, CTA et fallback accessible, avant/après réellement contrôlé ; cinq étiquettes et clé/coffre conservés. |
| LIV-09 | #6 | Chatbot conseiller et contact utiles | Matrice de scénarios IA testés et repli local amélioré, puis contact privé seulement si destinataire/système configurés ; une amélioration visible même si l'IA externe est indisponible. |
| LIV-10 | #7 | SEO, accessibilité et performance | Métadonnées des fiches, structure et vitesse du site mesurées ; correctifs accessibles aux visiteurs ; pas de décompte arbitraire. |
| LIV-11 | #8 | Convertir en achat avec livraison | **Conditionnel** : uniquement lorsqu'un premier produit, le cadre juridique, la livraison privée et un prestataire de paiement sont validés. Ne jamais inventer de prix ni simuler une vente réelle. |

## Règles immuables

- Site unifié `cosscoll/testIA` uniquement, en conservant **cinq étiquettes interactives**, vraie **clé/coffre Three.js** et charte orange/crème validée.
- Aucun matériel commercial intégral sur GitHub public, aucune clé client ou secret dans le frontend.
- Aucune dépense, modèle IA payant ou automatisation horaire/quotas Work/Codex ; **aucun travail en arrière-plan**. Les lots sont réalisés lors de demandes de continuation.
- Les trois projets sources ne sont pas modifiés ; les achats et inscriptions restent désactivés jusqu'à validation des prérequis.
- Chaque nouveau lot possède son URL de recette. Les informations "préparation" ne valent pas livraison commerciale.

## Livraison initiale et validation

LIV-01 : `catalogue.html` charge `assets/catalogue-actions.css` et utilise `assets/site.js`. Les onze cartes exposent deux destinations indépendantes : **fiche 3D** et **atelier gratuit**. Les filtres restent opérationnels.

Contrôles : `node tests/catalogue-actions.cjs` puis `node scripts/verify-release.cjs` sur copie locale, comparaison SHA GitHub/Vercel READY, et contrôle visuel mobile lorsque le navigateur est disponible.

## Bilan LIV-02 — 6 novembre 2026

- **URL publique :** https://testia-unifie.vercel.app/univers/outils/outils/assistant-messages.html
- **Également accessible depuis :** vitrine Rédaction https://testia-unifie.vercel.app/univers/outils/pack-redaction.html et bibliothèque des ressources.
- **Ce qui a changé :** interface du générateur entièrement revue, 4 formats × 3 tons, 3 cas métier, preuve facultative, 5 alertes de qualité, copie, export .txt, prompt IA éditable, conseiller du site préservé. Aucun contenu premium publié.
- **Contrôles de comportement :** 67 validations par simulateur DOM/JS ; tests de l'atelier dans `tests/message-studio.cjs` ; le contrôle global manuel `scripts/verify-release.cjs` inclut désormais ce fichier.
- **Restrictions :** générateur de modèles déterministe, **sans IA générative connectée**, sans compte, sans paiement ni publication automatique ; relecture et exactitude restent à la charge de l'utilisateur. Recette mobile visuelle sur navigateur réel à effectuer.
- **Critère de publication :** comparer la branche `main` et le déploiement Vercel `READY` avant de marquer la livraison finale (à vérifier après ce commit).

## Bilan LIV-03 — 6 novembre 2026

- **Nouvelle URL** : https://testia-unifie.vercel.app/univers/outils/outils/atelier-automatisation.html
- **Intégrations** : CTA sur la page Banque Automatisation, accès direct depuis les fiches du produit 3D et ajout à la bibliothèque des ressources.
- **Fonctionnalité** : trois modèles (demande de devis, stock, document), étapes éditables (1–5), construction d’un flux comprenant trois contrôles bloquants et une validation humaine, quatre essais fictifs, journal détaillé, export JSON `enabled:false` et guide .txt.
- **Règles** : aucune donnée envoyée à un serveur, aucun cron, pas de compte connecté, ni installation d’automatisation ; tout résultat est purement pédagogique.
- **Test manuel** : `node tests/workflow-studio.cjs` avec moteur, scénarios et interactions ; intégré à `node scripts/verify-release.cjs`. Les validations visuelles mobile restent séparées.
- **Confirmation publication** : vérifier SHA de `main` et le déploiement Vercel `READY` avant de considérer le lot terminé.

## Bilan LIV-04A — Atelier de création visuelle, 6 novembre 2026

- Démonstration publique : https://testia-unifie.vercel.app/univers/outils/outils/atelier-visuels.html
- Depuis la vitrine : https://testia-unifie.vercel.app/univers/outils/pack-visuel.html
- Trois cas métiers fictifs, trois compositions (éditoriale, bicolore, centrée), trois palettes d'affiche, carré et portrait, cinq repères de relecture et contrastes calculés, export SVG/PNG et brief TXT.
- Contenu SVG échappé (aucun texte utilisateur interprété comme balise), contenu construit uniquement sur le navigateur et aucune image externe. Les éléments prêts à diffuser demandent encore une relecture humaine.
- Module et liens intégrés à la banque, au catalogue de produits et aux ressources. Aucun visuel premium ni contenu commercial intégral n'a été publié.
- Tests : `tests/visual-studio.cjs` ; tests manuels globaux dans `scripts/verify-release.cjs`. Vérification du déploiement SHA/Vercel READY à consigner en fin de session.
- **LIV-04 non entièrement achevé** : trois banques à outiller (Web, Vidéo & Audio, Recherche & Analyse). La présente session a pour résultat visible le studio Visuels.

## Bilan LIV-04B — Atelier Sites web & prototypes, 6 novembre 2026

- **Atelier public :** https://testia-unifie.vercel.app/univers/outils/outils/atelier-sites-web.html
- **Page produit :** https://testia-unifie.vercel.app/univers/outils/pack-sites-web.html
- Trois cas métiers (artisan, consultant, studio créatif), trois compositions (éditoriale, services, portfolio), trois palettes, contenu editable, six repères de relecture, aperçu isolé dans une iframe sans script, vue desktop réelle de 1100px et vue mobile de 390px, et exports HTML/TXT.
- Le fichier généré est une page autonome statique comprenant sections Offre, Pour qui et Contact. Le lien email est désactivé lorsque l'adresse est fictive ou invalide ; aucun formulaire ou paiement factice.
- Pas d'API, d'hébergement automatique, d'exécution de scripts générés ni de publication de données sensibles. Le fichier HTML doit être relu avant mise en ligne et complété selon les obligations applicables.
- Liens ajoutés à la banque, aux pages produit et à la bibliothèque de ressources. **LIV-04C/D** restent à réaliser ; le kit premium reste en préparation.
- Recette ciblée : `node tests/web-builder.cjs` et manuel `node scripts/verify-release.cjs` ; contrôle de déploiement GitHub SHA/Vercel READY exigé avant affirmation de mise en ligne.

## Bilan LIV-04C — Atelier Storyboard vidéo & audio (6 novembre 2026)

- URL publique prévue : https://testia-unifie.vercel.app/univers/outils/outils/atelier-video.html
- Page produit : https://testia-unifie.vercel.app/univers/outils/pack-video-audio.html
- Trois exemples métiers fictifs, jusqu’à huit scènes, durées totales plafonnées à 90 secondes, textes, descriptions des plans, voix off, indications sonores, réorganisation et navigation plan par plan.
- Exports locaux CSV (plans), SRT (sous-titres dérivés de la narration), TXT (script) et JSON de travail réimportable, avec contrôles de qualité et neutralisation des formules dans les CSV.
- Aucun fichier vidéo ou audio généré, aucune musique, aucun média tiers, aucune tâche périodique ou API utilisée. Contenu payant complet toujours privé et en préparation.
- Test manuel : `node tests/storyboard-studio.cjs` ; intégré à `scripts/verify-release.cjs`. Vérifier le commit GitHub = Vercel production READY avant déclaration de publication.
- LIV-04D reste à créer : banque Recherche & analyse.

## Incident de publication — LIV-04C (6 novembre 2026)

- Code et tests présents sur `cosscoll/testIA`, branche `main`. **85 vérifications de scénario réussies** en JavaScript/DOM simulé.
- **Non livré sur le domaine Vercel** à ce stade : production au SHA `ef59a1895851cd21bc3cce44997d9e3f9ecf686e`, branche GitHub au SHA `8d9f0d77be9760c817b46206cf853ed32926e526` lors du contrôle.
- Tentative de publication explicite via Vercel : erreur `402 payment_required`, code `api-deployments-free-per-day`, limite des 100 déploiements/jour atteinte. Aucun paiement, aucun changement d'offre.
- L'environnement local n'a pas de CLI Vercel et ne peut pas joindre GitHub par réseau pour réaliser une solution de contournement autorisée.
- **Aucune session ne doit être déclarée publiée tant que le SHA de production n'est pas le dernier SHA GitHub en état READY.**
- À la prochaine publication autorisée, déployer une seule version consolidée et vérifier le lien direct ; conserver le site existant et les trois dépôts d'origine inchangés.
- Pour limiter l'épuisement du quota : **préparer, tester et rassembler les fichiers avant de pousser ; un commit atomique par session en priorité**, au lieu de pousser chaque composant au fur et à mesure. Pas de tâches automatiques ou périodiques.

## Bilan LIV-04D — Matrice Recherche & analyse (06/11/2026)

- **Page cible (après déploiement) :** https://testia-unifie.vercel.app/univers/outils/outils/atelier-recherche.html
- Deux à quatre options, jusqu’à douze observations modifiables ; trois jeux d’exemples explicitement fictifs ; arguments favorables/contraires/contexte, dates et URL facultatives, déclaration de consultation.
- Synthèse Markdown, CSV neutralisant les formules, JSON exportable et réimportable. Six contrôles de présence, aucun gagnant calculé.
- Aucune source consultée ni vérifiée automatiquement, aucun compte externe ou API connecté. Ce prototype ne doit pas être décrit comme moteur de recherche ou comparateur de vérité.
- Les liens vers l’atelier sont préparés sur les pages produit 3D, la vitrine Recherche & analyse et la bibliothèque (42 ressources).
- Recette ciblée : `tests/research-studio.cjs` ; inclus dans le lanceur manuel `scripts/verify-release.cjs`.
- **Publication Vercel non confirmée tant que `main` n’est pas le SHA Vercel production READY.** Le quota gratuit a bloqué LIV-04C ; aucune facturation ne doit être lancée pour forcer un déploiement.

## 17 décembre 2026 — LIV-01, continuité des 11 ateliers
- [x] Conserver les réponses et contrôles dans un fichier JSON local, les reprendre dans le même atelier et invalider la fiche précédente.
- [x] Demander confirmation avant de remplacer les saisies par un exemple, une réinitialisation ou un autre brouillon.
- [x] Contrôler les 11 offres avec Node en DOM simulé et comparer les fichiers HTML et JS déployés aux sources.
- [ ] Valider le téléchargement, la reprise et la mise en page sur navigateurs et appareils physiques. Voir tests/atelier-reprise.py.
- [x] LIV-08 et LIV-10 — faciliter le retour au catalogue et l’évaluation de chaque offre depuis son atelier.

## 17 décembre 2026 — LIV-08 et LIV-10, parcours de sélection et d’essai

- [x] Vérifier les 11 destinations des missions pratiques. Les 11 pages publiques répondent en HTTP 200 avec un contenu identique aux fichiers GitHub. Le premier contrôle de P01 a renvoyé 404 pendant la publication, suivi de deux réponses 200.
- [x] Ouvrir le bon parcours depuis chaque atelier et nommer le rapport selon l’offre active. Conserver les réponses si le changement est annulé.
- [x] Restaurer les filtres et la recherche avec les boutons du navigateur. Réinitialiser une recherche vide de résultats et remettre le focus sur le champ.
- [x] Chrome sur le domaine public, version 6310efa. Rédaction avec exemple fictif, génération, téléchargements TXT et JSON, rechargement et reprise JSON réussis. Parcours Agents personnalisés et ses deux liens vérifiés. Recherche « é-mail relance », passage de 1 à 0 résultat puis 11 après réinitialisation. Deux retours successifs rétablissent 0 puis 1 résultat.
- [ ] Étendre ces essais aux dix autres ateliers en navigateur, sur téléphone physique et sur les parcours 3D. Contrôler les retours des testeurs avant ouverture commerciale.

## 17 décembre 2026 — LIV-08, fiches accessibles sans animation

- [x] Proposer une version compacte des 11 fiches, activée à la demande, en cas de panne WebGL, de préférence de mouvement réduit ou après huit secondes sans moteur.
- [x] Vérifier dans Chrome les 11 fiches compactes et leurs destinations. Générer les 11 fiches d’essai au clavier et contrôler la disponibilité du bouton TXT.
- [x] Télécharger TXT et JSON et reconstruire la fiche Conciergerie après réimportation.
- [x] Conserver le focus au clic sur l’exemple et proposer une relecture explicite. Le clavier permet de rejoindre le premier champ.

## 17 décembre 2026 — LIV-01, saisie et génération

- [x] Conserver la position de lecture après un clic sur l’exemple et préserver le raccourci vers le premier champ au clavier.
- [x] Afficher la progression des cinq réponses, accéder au premier champ vide et signaler les fiches partielles sans bloquer leur export.
- [x] Chrome en production, onze parcours successifs à la souris. Chaque compteur passe de 0 à 5, le document est généré et le bouton TXT devient actif. Avertissement de fiche partielle et focus vérifiés sur Conciergerie.
- [x] Vérifier la réimportation JSON des onze offres dans Chromium local.

## 21 décembre 2026 — Espace local
- [x] Accéder depuis la sélection aux favoris du navigateur, aux fiches légères et aux ateliers, sans authentification.
- [x] Reprendre un fichier JSON sans connaître l’offre. Valider sa structure et restaurer les réponses et contrôles sans les transmettre au serveur.
- [x] Vérifier les onze parcours avec DOM simulé et les six fichiers publics sur Vercel.
- [x] Vérifier le sélecteur de fichiers dans Chromium à trois largeurs. Le téléphone physique reste à tester.
- [ ] LIV-11 — intégrer et vérifier la chaîne commande, autorisation et livraison avant ouverture.

## 21 décembre 2026 — LIV-11, bibliothèque privée hors production
- [x] Relier les contrôles de paiement, de commande, de produit, de bénéficiaire et de ressource dans un contrat serveur testé hors production.
- [x] Limiter la liste visible au titre, à l’identifiant, à la version et à la date d’expiration de chaque ressource admissible.
- [x] Revérifier identité et droits après préparation du lien. Vérifier les refus lors des remboursements, révocations et changements de version.
- [ ] Raccorder un fournisseur d’identité, une lecture transactionnelle des commandes et droits, le paiement canonique et le stockage privé. Remplacer la dépendance au point d’entrée de test de l’autorisation par un module serveur partagé avant tout raccordement.
- [ ] Vérifier avec comptes de test distincts la livraison réelle, l’expiration et le traitement des liens déjà remis avant révocation. Maintenir les ventes fermées en attendant la validation produit et commerciale.

## 21 décembre 2026 — LIV-11, commandes et droits en base locale
- [x] Extraire l’autorisation dans un module commun hors production. Supprimer la dépendance au point d’entrée de test de l’API.
- [x] Stocker commandes, lignes, événements uniques, droits et ressources dans SQLite. Lire un instantané transactionnel pour la livraison.
- [x] Vérifier sur deux connexions la persistance, la répétition de 16 appels, l’annulation intégrale d’une transaction interrompue, la séparation des acheteurs et la révocation par commande.
- [ ] Confirmer la règle commerciale pour les remboursements partiels avant production. En test, la commande concernée est bloquée en entier.
- [ ] Identifier une base dédiée Studio IA et valider les fournisseurs d’identité, paiement et stockage. SQLite est un banc d’essai local.

## 21 décembre 2026 — Cas pratiques et contrôles qualité
- [x] Proposer un exercice à trois choix avec corrigé par atelier, indépendant des quatre contrôles déclaratifs.
- [x] Inclure le cas et son corrigé dans la fiche texte et réinitialiser les contrôles si le brief est modifié.
- [x] Vérifier sous Chrome en production les 33 choix et le retour explicatif des onze ateliers. Vérifier la remise à zéro sur IA au quotidien.
- [x] Réimporter les fichiers téléchargés depuis la page de reprise et depuis chaque atelier dans Chromium local.

## 21 décembre 2026 — Reprise par texte
- [x] Proposer une copie JSON volontaire et une reprise par collage pour les 11 ateliers. Limiter le texte à 64 Kio et ignorer la fin d’une lecture de fichier après une nouvelle saisie.
- [x] Vérifier les deux chemins de reprise en DOM simulé et les trois fichiers web en production.
- [x] Confirmer le collage sous Chrome en production. Les 11 exemples fictifs rouvrent la bonne offre avec cinq champs remplis.

## 21 décembre 2026 — Projets pratiques IAgile
- [x] Ajouter quatre consignes par formation et les intégrer au bilan exporté.
- [x] Guider la reprise vers le nom, les blocages, les éléments manquants, la relecture ou l’export.
- [x] Vérifier les 13 suites ciblées et la concordance des trois fichiers web en production. Sous Chrome, le projet Agents cible le nom puis le premier travail et donne priorité au blocage de la deuxième étape.
- [ ] Vérifier sur téléphone physique la navigation et la reprise.

## 22 décembre 2026 — Relecture et import de fichiers
- [x] Proposer « Relire mes réponses » lorsque les cinq champs sont remplis et cibler le premier champ vide sinon.
- [x] Vérifier la restitution des réponses et du premier contrôle coché pour les onze offres via deux sélecteurs à 320, 390 et 1366 px. Tester aussi le refus d’un fichier incomplet et d’un fichier de plus de 64 Kio.
- [x] Comparer les trois fichiers web servis en production avec la version testée.
- [ ] Confirmer sur téléphone physique la sélection de fichiers, la visibilité du clavier et la relecture.

## 23 décembre 2026 — Orientation sans modèle disponible

- [x] Proposer les onze destinations depuis le panneau de Yahya, sans envoyer de message au fournisseur. Conserver le consentement avant tout appel à l’API du conseiller.
- [x] Distinguer une référence absente, un registre invalide ou inaccessible et une gratuité non vérifiée. Le GET de production indique model_missing pour reflection/beam-free.
- [x] Contrôler les onze liens dans Chromium local à quatre largeurs et comparer JS et CSS au déploiement public.
- [ ] Valider un éventuel changement du modèle exclusif puis tester une vraie réponse consentie. Ne pas basculer automatiquement.

## 24 décembre 2026 — Recherche par besoin dans le panneau de Yahya

- [x] Filtrer les 11 ateliers avant consentement avec des mots-clés locaux, des synonymes et la prise en charge des accents.
- [x] Tester les correspondances uniques, multiples et absentes, la remise à zéro et le lien vers la formation 3D à quatre largeurs sous Chromium.
- [x] Contrôler les fichiers publics sur Vercel. Le modèle historique reste absent.
- [ ] Décider du choix du fournisseur avant toute transmission à un nouveau modèle. Vérifier la rétention et le texte du consentement.

## 29 décembre 2026 — Reprise de plusieurs brouillons

- [x] Comparer les noms, ateliers, réponses remplies et contrôles cochés pour 12 fichiers maximum de 64 Kio chacun. Aucune sauvegarde automatique.
- [x] Isoler les fichiers invalides et conserver les versions distinctes du même atelier. Retirer la liste à la reprise et rejoindre le premier champ vide.
- [x] Vérifier les 15 suites Node, les 66 imports individuels et la sélection multiple dans Chromium local à 320, 390 et 1 366 px. Comparer les trois fichiers en ligne.
- [ ] Confirmer le sélecteur multiple natif sur appareils physiques.

## 29 décembre 2026 — Orientation et accès aux brouillons

- [x] Proposer deux liens descriptifs lorsque deux ateliers correspondent à la recherche locale. Favoriser les formations correspondantes si la personne demande à apprendre.
- [x] Distinguer « relance » de « automatiser mes relances » et gérer les variantes de « e-mail ».
- [x] Rejoindre la reprise depuis le panneau local. Vérifier les 11 recherches, deux comparaisons, une absence de résultat et le passage à la reprise à 320, 390, 844 et 1 366 px dans Chromium local.
- [x] Contrôler les deux fichiers publics du conseiller. Le choix du fournisseur reste ouvert.

## 30 décembre 2026 — Favoris et retrait à usage unique (LIV-11)

- [x] Proposer 21 liens d’exercice dans les 11 favoris, y compris les quatre projets et les quatre évaluations IAgile. Contrôler les 15 pages distinctes en HTTP et la présentation dans Chromium local à 320, 390, 844 et 1 366 px.
- [x] Tester hors production un retrait lié à la personne, à la commande et à la version du fichier. Consommer la référence une seule fois dans SQLite, pour 60 secondes maximum. Vérifier les droits avant et après lecture et refuser le rejeu, même après une erreur de stockage.
- [x] Conserver la fermeture du compte et vérifier que les deux modules privés restent inaccessibles publiquement.
- [ ] Choisir la stratégie de livraison pour la production. Le prototype prepare/redeem exige un stockage serveur qui borne la lecture à 8 Mio par fichier. Il reste à dimensionner les fichiers réels et à vérifier les échecs avec les prestataires définitifs. Ne pas exposer l’ancien chemin download si la révocation immédiate est requise.

## 30 décembre 2026 — Progression locale et lecture des fichiers

- [x] Cocher ou décocher les 21 exercices, afficher la progression des favoris et proposer le prochain exercice dans l’ordre de sélection. Les coches sont indépendantes des droits privés.
- [x] Tester la reprise après rechargement et la synchronisation entre deux onglets Chromium sur quatre largeurs. Vérifier le refus de stockage en simulation Node.
- [x] Accepter les flux privés de taille déclarée dans le banc de test, vérifier leur version et leur clé, limiter le contenu à 8 Mio, interrompre la lecture à échéance et refuser le rejeu en cas d’échec.
- [ ] Vérifier la progression sur appareils physiques. Tester le fournisseur de stockage réel avec annulation effective et limites de mémoire avant ouverture.
