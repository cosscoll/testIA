# Journal de Studio IA

## 17 décembre 2026 — Ateliers publics

[a6a9a3b](https://github.com/cosscoll/testIA/commit/a6a9a3b60b573659f920ce5ef887e46effbae2ab) déployé en production. HTML et script vérifiés sur le domaine public.

Les 11 ateliers acceptent un brouillon local JSON de 64 Kio maximum. Les réponses et contrôles restent sur l’appareil. Un fichier incompatible ne modifie aucune saisie. L’export texte reste disponible. La reprise demande de reconstruire la fiche pour éviter un export périmé.

Tests Node sur DOM simulé réussis pour les 11 offres. Test Playwright fourni, non exécuté faute de binaire local.

## 17 décembre 2026 — Catalogue et bêta

[6310efa](https://github.com/cosscoll/testIA/commit/6310efaed459b5e3fb4d6dfdfd4298d99cb91767) déployé en production. Les huit fichiers web modifiés ont été comparés aux réponses du domaine public.

- Chaque atelier propose son propre lien d’évaluation dans un autre onglet pour préserver le travail en cours. Seul l’identifiant public de l’offre figure dans le lien. Le fichier texte du retour porte l’identifiant actif.
- Le catalogue conserve la recherche dans l’historique de l’onglet sans l’ajouter à l’URL. Un bouton rétablit les onze offres en cas de recherche infructueuse.
- Sept suites Node ciblées réussies, dont les tests des 11 ateliers et des liens directs. Ajout de deux suites au lanceur de vérification. La suite intégrale reste à exécuter.
- Chrome distant sur le domaine public, essais réussis du cycle de reprise Rédaction, des filtres, de l’historique et du lien Agents personnalisés. Le script Playwright local reste à exécuter.

## 17 décembre 2026 — Fiches sans 3D

[5489e72](https://github.com/cosscoll/testIA/commit/5489e722a799d182ae6574938c0da38ef3a8372a) publié sur Vercel. Le paramètre vue=simple évite le chargement de Three.js. Après huit secondes sans moteur, les liens restent disponibles dans une fiche en lecture continue. Les quatre fichiers web correspondent aux sources. Les 44 scénarios simulés passent. Chrome a validé les onze liens et la génération au clavier sur les onze ateliers. Le clic immédiat après chargement de l’exemple reste à examiner.

## 17 décembre 2026 — Saisie des ateliers

[a2a459b](https://github.com/cosscoll/testIA/commit/a2a459bff1bdfdfff19bebb46dc4f25eed39cf9c) publié sur Vercel. Correction du défilement au clic, progression, premier champ vide et message de fiche partielle. Trois fichiers publics comparés aux sources. Génération et activation de l’export réussies dans Chrome sur les onze offres. Réimportation Visuels non confirmée après expiration du délai de contrôle distant.

## 21 décembre 2026 — Espace local et reprise

[4f76dee](https://github.com/cosscoll/testIA/commit/4f76dee635336a10764a5134d69bba64b449ee11) en production. La page compte lit les favoris du navigateur et permet d’ouvrir un brouillon dans l’atelier correspondant. Seul l’identifiant public de l’offre est inscrit dans l’URL. Les favoris restent indépendants des droits payants. Neuf suites Node ciblées réussies et six fichiers web identiques aux sources. La reprise universelle reste à vérifier en navigateur.

## 21 décembre 2026 — Bibliothèque privée hors production

[9c062a6](https://github.com/cosscoll/testIA/commit/9c062a686640dd9cdcadc9b48dafa1e2aca78814) synchronisé avec GitHub. Le contrat dans docs/commerce/customer-library.cjs compose les contrôles existants. Le stockage, les identités et les paiements des essais sont fictifs. Aucun lien réel émis. Le contrôle final peut empêcher la remise d’un nouveau lien mais ne révoque pas un lien déjà remis.

Dix suites Node ciblées réussies. Sur chaque offre, 17 cas de refus avant et après préparation du lien et quatre changements pendant la livraison ont été testés. Vercel READY, page compte HTTP 200, API compte volontairement fermée HTTP 503. Le contrat et son test répondent HTTP 404 sur le domaine public.

## 21 décembre 2026 — Registre transactionnel local

[820ec88](https://github.com/cosscoll/testIA/commit/820ec88dcd6498ba89f23deef0c6a755ef8491cc). Le test node tests/order-store.cjs utilise une base temporaire, deux connexions et des preuves de paiement fictives. Les 16 appels répétés aboutissent à une attribution et 15 doublons. Un remboursement pendant la livraison empêche la remise du lien. Un achat distinct conserve ses propres droits. Les données de test sont supprimées à la fin. Les onze suites ciblées passent sous Node 24. Le test SQLite exige node:sqlite.

Vercel READY. Compte public HTTP 200, API fermée HTTP 503, adaptateur et test exclus du site HTTP 404. Aucune base distante modifiée. Les clés et prestataires réels restent à raccorder.

## 21 décembre 2026 — Exercices avec corrigés

[1d9bee7](https://github.com/cosscoll/testIA/commit/1d9bee7c80d99e62199a6640350c37be00c96327) déployé. Chrome a affiché une réponse correcte et deux réponses à revoir par atelier, sans débordement à la largeur testée. Sur IA au quotidien, le cas apparaît dans la fiche et une modification remet les contrôles à zéro et désactive l’export périmé. Le brouillon a été téléchargé. La connexion distante s’est arrêtée pendant la réimportation. Aucun test sur téléphone physique.

## 21 décembre 2026 — Reprise par copier-coller

[0c1a9ed](https://github.com/cosscoll/testIA/commit/0c1a9ed3faf74dc4826d961fc81955c62517e248) déployé. Le JSON copié est identique au fichier exporté. La copie nécessite une action explicite et le navigateur peut la refuser. Le téléchargement reste disponible. Les 22 reprises simulées, par fichier et par texte, passent sur les 11 ateliers. Aucun stockage automatique ajouté.

## 21 décembre 2026 — Projets guidés et contrôle des brouillons

[f719fd2](https://github.com/cosscoll/testIA/commit/f719fd2c64e10938e9e773276f9d20b5c78c06b5) déployé. Les quatre projets proposent 16 consignes au total, reprises dans le bilan. « Reprendre ici » donne priorité à une étape bloquée une fois le projet nommé. Les 13 suites ciblées passent. Sur le site public sous Chrome, le projet Agents a ciblé les trois champs attendus et les 11 ateliers ont restauré la bonne offre avec cinq champs remplis par copier-coller natif. Le sélecteur de fichier et le téléphone physique restent à vérifier.

## 22 décembre 2026 — Relecture des onze ateliers

[6e15862](https://github.com/cosscoll/testIA/commit/6e15862cb3418d3e58b4dba3335607111131bc6d) déployé. Le bouton de navigation permet de relire les réponses complètes ou de rejoindre le premier champ vide. La saisie passe à 16 px sur petit écran. Les 13 suites Node et 66 imports dans Chromium local passent avec animations réduites. Six essais supplémentaires passent avec les animations normales sur la première offre. Le test Playwright utilise les fichiers téléchargés et deux largeurs mobiles émulées. Le contrôle en production porte sur les fichiers HTML, CSS et JavaScript. Le téléphone physique reste à tester.

## 23 décembre 2026 — Accès aux ateliers depuis le conseiller

[bdfdf50](https://github.com/cosscoll/testIA/commit/bdfdf5083cd31ee35b38a420cc8a66b12a49a860) déployé. Le panneau de Yahya permet de choisir un atelier par famille et d’en lire le descriptif sans contacter l’IA. En cas de refus du modèle pendant un envoi, le texte est conservé et la vérification peut être relancée.

Les 15 suites Node ciblées passent. Sur la page d’accueil servie localement avec API simulée, Chromium a vérifié les onze liens à 320, 390, 844 et 1 366 px, sans appel au conseiller avant consentement. Les deux fichiers JS et CSS servis correspondent au commit. En production, GET /api/chat confirme model_missing. La génération reste indisponible. Aucun envoi de prompt réel ni changement de modèle.

## 24 décembre 2026 — Recherche locale des ateliers

[4c0f863](https://github.com/cosscoll/testIA/commit/4c0f8637a46e0608e0d82a8ced0dbc1e43139e0f) déployé. Le panneau de Yahya filtre les offres par titre, famille, description et synonymes sans transmettre la recherche. Un résultat unique donne accès à l’atelier. En cas de résultats multiples, la sélection reste manuelle. Une requête sans résultat retire le lien précédent.

Les 15 suites Node ciblées passent. Sur la page d’accueil servie localement, Chromium a validé 11 recherches à 320, 390, 844 et 1 366 px, les cas ambigus ou sans correspondance et la réinitialisation. Aucun appel à /api/chat pendant ces recherches. JS et CSS vérifiés sur le domaine public. Aucun changement de fournisseur.

## 29 décembre 2026 — Comparaison de brouillons

[60c457e](https://github.com/cosscoll/testIA/commit/60c457eeb1780ded57244280a95e8aac4f9fbe16) déployé. La page de reprise ouvre un fichier directement ou présente une liste locale de 2 à 12 fichiers. Les erreurs sont affichées individuellement. Les fichiers sources restent inchangés. Le choix cible la première réponse vide ou le début du formulaire complet. Les 15 suites Node et les essais Chromium locaux sur trois largeurs passent, y compris les versions du même atelier et la limite de fichiers. Les fichiers HTML, CSS et JS de production correspondent au commit.

## 29 décembre 2026 — Comparaison et recherche de Yahya

[fdce90c](https://github.com/cosscoll/testIA/commit/fdce90c831661bacd0072b6de69a3addbb0b599f) déployé. Deux correspondances affichent désormais les descriptions et les accès directs aux ateliers. La recherche distingue rédaction et automatisation de relances, tient compte des demandes de formation et propose un accès aux brouillons. Aucune transmission des mots-clés au fournisseur. Les 15 suites Node ciblées passent, dont 58 contrôles du conseiller et du contact. Vérifications Chromium locales sur quatre largeurs et comparaison des fichiers JS et CSS sur Vercel réussies.

## 30 décembre 2026 — Exercices des favoris et accès privé expérimental

[568dd18](https://github.com/cosscoll/testIA/commit/568dd18f6cdfebc3ecf76a49436c5eb12ffff7e6) déployé. Les favoris de compte.html donnent accès à 21 exercices gratuits. Les 15 pages de destination répondent HTTP 200. Les 11 panneaux et leurs liens ont été contrôlés dans Chromium local sur quatre largeurs. Les 15 suites Node ciblées passent.

Le banc SQLite et la bibliothèque hors production testent un retrait unique sans lien direct de stockage. Deux connexions concurrentes, identité différente, expiration, changement de version, panne de stockage, remboursement avant ou pendant la lecture et rejeu ont été vérifiés avec des données fictives. Le retrait ne peut pas effacer une copie déjà reçue. Aucune transaction commerciale ni livraison privée réelle. GET /api/account reste à 503 et les deux modules de référence à 404.

## 30 décembre 2026 — Reprendre au prochain exercice

[db24297](https://github.com/cosscoll/testIA/commit/db24297b367428aa91cb321453bc176b12eb16ab) déployé. Mes ateliers enregistre uniquement les coches de progression par adresse d’exercice dans le navigateur. Les retirer des favoris ne les efface pas. Le prochain exercice et les compteurs suivent les modifications locales. En cas de refus d’écriture, la page signale le passage en mémoire temporaire.

Les 15 suites Node ciblées passent. tests/account-progress.py valide les 21 exercices, la reprise et les deux onglets à 320, 390, 844 et 1 366 px dans Chromium local. HTML et JS comparés au site. API compte fermée à 503, module de livraison et test navigateur à 404.

Hors production, le retrait accepte un flux de taille déclarée ou le tampon historique. Les essais couvrent un contenu tronqué, une erreur en cours de lecture, un dépassement de taille, une version ou clé différente, la limite de 8 Mio et un stockage sans réponse. Seul un adaptateur respectant le signal d’arrêt et la limite en amont peut garantir la maîtrise de ses propres ressources. Aucun fournisseur réel connecté.
