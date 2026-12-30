# V138 — Matrice non-régression Tantalus Frontier 2D
Audit statique: package.json b7bc3f1 (extrait), workflows full-release-v143 56fdb5d, non-forge-regression-v163 6a7dee1, forge-regression 58c2181, alien-base-bridge 56b4e91. Aucun résultat 2D présumé. V137: 134/134 SPEE sur 6171810 uniquement.
## Matrice
| Domaine | Contrôle existant | Preuve attendue |
|---|---|---|
| Distribution | npm run check; npm run build; npm run check:built | SHA build=checkout, logs, inventaire |
| Suite générale | npm run test:all | résultats bruts |
| Campagne | qa-campaign-story-v160.py; qa-campaign-convoy-v161.py | parcours et captures |
| Profils | qa-save-profiles-v144.py; test:audit | fixtures isolées, empreintes avant/après |
| Marine | test:player; qa-player-browser-v124.mjs | contrôles, animations, captures |
| Hub | test:tantalus; test:ship; QA V163 | portes, circulation, services |
| Forge | test:forge; test:forge:native; QA navigateur V130–141 | édition, reprise, stockage |
| Xeno Trials | QA V145/147/150/153/154/155/156 | parcours et contrôles |
| Alien_Base | npm run test:alien-base | identité, admission, non fusion |
| PWA | qa-service-worker-v143.py | cache, mise à jour et reprise |
| DLC | workflows dédiés V136 | résultat par DLC et SHA |
| Lanceur futur | 20 alternances 2D/3D | aucune mutation save 2D, teardown |
## Protocole
Comparer baseline et candidat avec même environnement Node22/Chromium Playwright 1.57.0, fixtures synthétiques isolées, aucune donnée utilisateur réelle. Utiliser npm ci --ignore-scripts --no-audit --no-fund selon workflows; lire scripts avant exécution. Ne pas modifier baseline pour faire passer candidat. Conserver logs, captures, hashes, rapports, erreurs et différences. Bloquer régression nouvelle; distinguer échec préexistant, non testé, non applicable justifié. Full release et V163 déclenchés PR/main, forge et bridge filtres: ne pas supposer exécution sur push documentaire. V163 matrice 15 workstreams. Aucun test 2D exécuté ici, aucun runtime modifié, aucun merge/déploiement. A01 ouvert, V122 absent et liens Bible V105+ en attente.
