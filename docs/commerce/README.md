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
