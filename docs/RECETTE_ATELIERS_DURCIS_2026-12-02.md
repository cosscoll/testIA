# Six ateliers publics — reprise et durcissement du site unifié

Date : 02/12/2026. Dépôt cible exclusif : cosscoll/testIA. Référence initiale : 269a5d61a7c3b1e39c4a899b3230b9d44082414d. Les améliorations sont intégrées aux ateliers historiques, sans remplacer la charte orange/crème, le catalogue, les cinq étiquettes ni la scène clé/coffre. Les kits privés ne sont pas publiés.

| Atelier | Correction de ce lot | Vérification simulée |
|---|---|---|
| Rédaction | Brief modifié : exports et prompt bloqués jusqu'à actualisation ; brouillon conservé ; formulaire sans noms de champs et CSP form-action none | OK : 73 vérifications LIV-02, 4 formats × 3 tons, copie, export et relecture. |
| Automatisation | Panne bloquante, refus humain, rejet des valeurs non prévues, aucune action réelle | OK — 93 contrôles LIV-03 : trois exemples, cinq cas, refus humain, garde-fous, validation et deux exports, sans réseau. |
| Création visuelle | Blocage des exports d'images avec texte tronqué, conservation du brief ; annulation PNG obsolète et conversion concurrente | 117 |
| Sites web | Ancres about:srcdoc confinées à l'aperçu ; mailto neutralisé dans l'aperçu, conservé dans l'export ; contenu obligatoire contrôlé ; protection contre mots longs | 289 |
| Vidéo | Import JSON tardif ignoré ; sous-titres sans balises ; repère de longueur du texte à l'écran selon la durée | 89 |
| Recherche | Validation de dates calendaires et rattachements ; réinitialisation de la déclaration de consultation lors d'une modification, lien synchronisé ; texte Markdown encodé ; import JSON concurrent ignoré | 76 |

## Protocole et limites
Les six scripts de recette correspondants ont été exécutés à partir de leur contenu exact, avec DOM simulé, adaptateur read-only fs/vm dans V8, URL de test limitée pour Recherche (pas le parseur natif). Les tests n'exécutent pas de navigateur réel, de décodage PNG réel, d'intégration Vercel complète ni d'appels réseau. Le banc Node natif et la recette visuelle Chromium/Firefox/Safari, appareils physiques et lecteurs d'écran restent à faire. Les 18 observations humaines sur les six banques privées ne sont pas réalisées. Aucun paiement, compte apprenant, publication premium ni dépense volontaire.

## Correspondance des lots
Travaux liés à LIV-02/LIV-03/LIV-04A-D. Les six ateliers restent des essais gratuits ; aucune certification des fichiers commerciaux ni des résultats de l'IA. Les corrections de Recherche/Vidéo sont au commit f9e0347 ; Visuels/Web au commit 8a05eee ; ce lot complète Rédaction/Automatisation. Les progrès du dépôt source Banque-Outils-IA ne sont pas automatiquement considérés comme intégrés. Prochain chantier : vérification réelle du rendu, enrichissement de la pédagogie IAgile et du pack Conciergerie, sans écrasement des améliorations déjà présentes.
