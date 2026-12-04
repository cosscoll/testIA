# Recette locale Chromium — 04/12/2026

Blocage : résolution DNS du domaine public et de github.com impossible dans le conteneur ; navigation top-level vers une URL de fixture interceptée également bloquée. Aucun clone complet ni rendu Vercel attesté.

Correction : navigation locale entre les trois univers de ressources, compteur filtré/total, bouton d'effacement et focus sur titre ou recherche. URL et historique via pushState/popstate, liens natifs conservés si JavaScript indisponible, clic modifié ou échec de pushState. Aucune requête réseau du moteur.

**Recette réelle locale, périmètre exact** : Chromium installé, Playwright, page.set_content, moteur resource-hub.js exact (blob Git attendu `6ec872784d4c3280bfef0e523470e345bd8fdbc4`, SHA-256 `12697e5e91a9eebfc27fa5d917a100f8f922007b36c57ef5ff58299b7a0e8c4f`). Fixture HTML/CSS synthétique et 45 entrées fictives réparties 7/24/14 ; history.pushState adapté uniquement dans cette fixture pour éviter la navigation interdite. 88 contrôles (22 par largeur 320/390/768/1440) : vrais événements clavier/clic/input, focus, cartes, compteurs, recherche, accents, état vide, effacement, changements de famille, retour, absence d'erreur JS/réseau, débordement de la fixture. Ce n'est pas la recette visuelle CSS réelle du site ni une preuve de l'historique natif sur le domaine public.

Node 22.16.0 : `node --check` sur le moteur ; `node tests/resource-navigation.cjs` exécuté sur copie locale exacte du moteur et test natif (17 assertions, DOM simulé, vrais modules Node et URLSearchParams). Blob du test attendu `dbbdd462fb299d50b23154baa44baf96bf85c051`. Vérifie notamment popstate, clic modifié, repli si pushState échoue, routes invalides. Suite globale et rendu réel restant à faire.

Aucun compte, achat, API payante ou automation activé.
