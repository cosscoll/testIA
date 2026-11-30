# Modèle commercial — référence, non déployé

Le fichier `reference-schema.sql` est un modèle relationnel de travail testé avec SQLite en mémoire. Il ne s’agit pas d’une migration Supabase/PostgreSQL ni d’une base de production. Aucun compte, fichier privé, prix réel, paiement ou secret n’y figure.

- Identité : identifiant opaque provenant d’un fournisseur d’identité vérifié côté serveur.
- Commandes : référence de paiement unique, montant en unités mineures EUR, lignes liées aux produits. Prix et statuts ne doivent jamais provenir du navigateur.
- Droits : une ligne d’achat et son propriétaire sont exigés par des clés étrangères composites. Une commande peut contenir plusieurs produits ; un droit est unique par ligne.
- Ressources : métadonnées versionnées et clé de stockage privée. La vue interne écarte les comptes désactivés, droits révoqués, commandes non payées, incohérences de montant et ressources non publiées. Le serveur doit également filtrer par identité vérifiée, identifiant de ressource et expiration, avec paramètres liés.
- Vérification : `python tests/commerce-schema.py` (32 cas hors réseau).

## Avant tout raccordement
Créer ou sélectionner un projet dédié autorisé, adapter la migration au moteur réel, isoler tables et vue dans un schéma non exposé, révoquer les accès publics, mettre en place les règles RLS adaptées si exposition, tester les rôles et l'isolation en base réelle. La vue ne doit jamais être accessible directement au navigateur. Mettre en place les confirmations de paiement authentifiées et idempotentes, transactions atomiques, gestion des événements désordonnés et des remboursements, stockage privé et liens courts après contrôle d'accès. Une référence de paiement en base ne prouve pas à elle seule un paiement. Les clés de stockage ne doivent pas être renvoyées par l'API publique. Les règles de conservation des commandes et de retrait des contenus restent à valider.

L'API actuelle reste fermée (503) ; ce modèle n'est pas branché. Aucun changement sur les projets Supabase existants.

## Rapprochement des paiements — 30 novembre 2026
Le module `payment-contract.cjs` décide à partir d'une commande de référence et d'un résultat de paiement canonique vérifié par un futur adaptateur de confiance. Une notification répétée ne doit pas produire un second droit. Les états annulé, remboursé et contesté sont bloquants ; une réouverture éventuelle nécessite une procédure distincte et auditée. Les remboursements partiels sont volontairement bloquants jusqu'à définition d'une politique commerciale.

Le registre `commerce_payment_events` est une structure de référence. L'adaptateur transactionnel réel doit verrouiller la commande, vérifier l'unicité de l'événement, effectuer les changements et enregistrer l'événement dans la même transaction ; une erreur doit annuler toutes les écritures. Seuls les résultats effectivement rapprochés (grant, revoke, no_change, terminal) sont mémorisés. Les autres résultats doivent être traités selon une stratégie d'erreur, de reprise et de rapprochement, sans accorder de droits. L'état canonique doit être suffisamment récent pour traiter les événements concurrents et désordonnés ; aucun stockage ni téléchargement ne doit être ouvert tant que ces garanties ne sont pas validées.

Tests : `node tests/payment-contract.cjs`, avec adaptateurs fictifs, inclus dans la recette manuelle `node scripts/verify-release.cjs`. Pas de vérification cryptographique Stripe, ni transaction réelle, ni paiement, ni création de droits en production. Le projet reste fermé.

## Livraison privée — contrat de référence
Le module `delivery-contract.cjs` n'est pas un endpoint public. Il vérifie une identité fournie par un adaptateur de confiance, puis exige une autorisation active sur la ressource exacte et une clé de stockage résolue côté serveur. Il limite la durée du lien à 60 secondes et à la durée restante du droit, refuse les origines inattendues, les URL non HTTPS et les résultats de signature expirés ou incohérents. Aucun lien n'est émis si un adaptateur manque. Les tests `node tests/delivery-contract.cjs` ont été exécutés sous Node.js 22 avec le parseur URL natif et des adaptateurs fictifs.

Avant raccordement : utiliser un stockage réellement privé et une identité validée par le fournisseur ; faire appliquer les conditions du modèle relationnel et l'expiration par la requête serveur ; vérifier l'appartenance de la ressource et la liaison cryptographique de la signature à l'objet exact ; contrôler le chemin et les redirections autorisées par le prestataire ; éviter toute journalisation du lien ou des jetons. Les liens signés sont des capacités transférables jusqu'à expiration, pas des liens à usage unique. Si la révocation immédiate est indispensable, préférer un téléchargement via un proxy authentifié avec revalidation à chaque demande. Limiter les abus, journaliser sans secret et effectuer une recette réelle avec deux comptes distincts, une révocation et un stockage de test. Ne jamais publier de fichier premium dans GitHub ou dans le dossier statique. Aucune API de téléchargement n'est ouverte.
