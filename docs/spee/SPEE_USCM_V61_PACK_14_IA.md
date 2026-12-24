# Pack 14 — Intelligence artificielle
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| AI-01 | Perception visuelle, sonore et mémoire | F02 | Occlusion et tests déterministes |
| AI-02 | Navigation humaine et escouades | F01 | Ordres, obstacles, replanning |
| AI-03 | Navigation xénomorphe multisurface | ANI-06 | Sol, murs, plafond, conduits |
| AI-04 | Comportements par caste et rôle | BIO-04 | États et limites documentés |
| AI-05 | Directeur de tension et rencontres | F02 | Budget, répit et difficulté |
| AI-06 | Coordination, fuite et secours humains | AI-02 | Réactions et extraction |
| AI-07 | Simulation LOD et populations hors écran | G01 | Identités et conservation |
| AI-08 | Diagnostics, stress tests et accessibilité | J01 | Mesures CPU, traces et reproductibilité |
## Prompt d'exécution
Réutiliser navigation.mjs, xeno-ai.mjs, squad.mjs, visibility.mjs et world-clock.mjs. Séparer perception, décision, navigation et animation; éviter omniscience et apparition arbitraire. Le culling ne supprime pas la simulation. Utiliser budgets de recherche, navmesh par cellule, perception multisensorielle, utility AI ou behavior trees selon mesures.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.