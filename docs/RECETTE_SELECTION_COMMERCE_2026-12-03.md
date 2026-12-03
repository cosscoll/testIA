# Sélection et contrats commerciaux — 03/12/2026

La sélection est une liste d'intérêt, pas un panier ni un droit. Comparaison par format, public, résultat ; export TXT et JSON (identifiants exclusivement), import strict et borné, confirmation de remplacement/effacement, protection contre imports tardifs et conservation en mémoire si stockage indisponible. Lecture du stockage avant ajout/retrait pour limiter les écrasements entre onglets ; aucune garantie transactionnelle entre onglets simultanés. Aucun réseau dans le module.

Compte : contrôle de disponibilité déclenché volontairement, aucun identifiant demandé, service toujours fermé. Contrat de référence : horloge entière positive et échéance entière exigées. Paiement hors production : seuls les onze identifiants du catalogue peuvent produire des droits. Administration hors production : version maximale refusée afin d'éviter un incrément non représentable. Les adaptateurs d'identité, paiement, stockage, transactions et révocation réels ne sont pas configurés. Aucune transaction réelle, aucun compte créé.

Tests ciblés des moteurs et interactions simulées ; pas de validation du navigateur réel, du prestataire ni de sécurité exhaustive. Les preuves de métier et les décisions de lancement restent nécessaires.

Résultats : 127 assertions cumulées (adaptateurs V8, DOM simulé). OK — 27 contrôles sélection, reprise, stockage et interactions simulées. OK — 19 cas de contrôle des accès (simulés). OK — 25 scénarios de rapprochement, 14 assertions complémentaires. OK — administration : permissions, transitions, versions et audit simulés.
