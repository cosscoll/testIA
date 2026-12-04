# Cohérence catalogue et bibliothèque — 04/12/2026

Correction des anciens compteurs 6/19/12 vers 7/24/14 (45 ressources). Compteurs calculés depuis les données, recherche multi-termes insensible aux accents et à l'ordre, accès direct statique sans JavaScript à 11 fiches/11 exemples et 45 ressources. Vérification des destinations centrales dans l'arbre Git et des identifiants uniques. Les ateliers eux-mêmes peuvent nécessiter JavaScript. OK — 204 contrôles catalogue, ressources, repli et recherche simulée.

Limite : les contrôles d'interaction utilisent un DOM simulé ; pas de validation du rendu navigateur, des fragments dynamiques ni des liens externes. L'inspection exhaustive de toutes les pages a atteint la limite d'appels du connecteur et reste à poursuivre. Aucun paiement, compte ni fournisseur activé.

## Relevé par lots sur ffaeabf
57 pages HTML inspectées ; 1 620 références locales littérales, aucun fichier cible manquant ni identifiant HTML dupliqué. 192 fragments vérifiés quand la cible appartenait au même lot, dont six sélecteurs dynamiques IAgile. Les fragments entre lots, liens externes et ressources générées restent à examiner.

Accès direct à la pratique approfondie : laboratoire Conciergerie et quatre dossiers IAgile depuis le guide de choix et le premier écran produit, sans devoir parcourir la scène 3D. Les anciennes démonstrations restent disponibles. 335 assertions cumulées guide/coffre sur adaptateurs V8/DOM simulé ; aucun réseau. OK : 11 offres, révélation synchronisée, fermeture et liens de paiement filtrés. Aucune transaction exécutée. OK : 15 interactions, 12 sujets, 11 offres et cas sans pack vérifiés localement.

Contrôle reproductible : `node scripts/audit-local-links.cjs` inspecte les pages locales et rapporte les liens, doublons et fragments non résolus ; `--strict` rend aussi ces derniers bloquants. Moteur vérifié sur 10 fixtures/assertions avec adaptateur de chemin V8 ; exécution globale native non attestée. Les vérifications par lots ci-dessus sont distinctes. Les liens externes, URL CSS, srcset et HTML généré ne sont pas audités par ce script.
