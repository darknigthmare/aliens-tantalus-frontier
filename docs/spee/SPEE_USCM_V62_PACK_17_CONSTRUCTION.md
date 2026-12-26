# Pack 17 — Construction et terraformage
Appliquer prompt maître et norme V57; A01 préalable. Tous critères ouverts.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| BLD-01 | Registre modules et droits de construction | H01 | Provenance, coûts, compatibilité |
| BLD-02 | Placement, fondations et terrain | PLN-06 | Collision, support et refus |
| BLD-03 | Parois, étages, portes et sas | BLD-02 | Assemblage et circulation |
| BLD-04 | Réseaux énergie, eau et oxygène | COL-06 | Graphe, isolation et pannes |
| BLD-05 | Hangars, ateliers et défenses fictives | BLD-03 | Accès, capacité et état |
| BLD-06 | Bases orbitales et sous-marines | OCN-07,D01 | Pression et amarrage |
| BLD-07 | Terraformage et agriculture | ATM-08 | Évolution bornée et ressources |
| BLD-08 | Plans, démontage et réparation | H02,BLD-04 | Conservation et reprise |
| BLD-09 | Streaming et HLOD des constructions | GPU-04 | Budgets et preuve navigateur |
## Prompt d'exécution
Réutiliser construction.mjs, economy.mjs, atmosphere.mjs, compartments.mjs et terrain.mjs. Développer une construction libre modulaire avec prévisualisation, validation de support, droits par faction, coûts atomiques, chantier progressif, réseaux et maintenance. Les processeurs atmosphériques agissent sur des paramètres fictifs bornés, pas instantanément. Distinguer sites historiques protégés et bases originales. Tester chevauchements, panne en cascade, démontage, sauvegarde et retour après absence.
Exécuter un ticket à la fois après validation des dépendances. Livrer SHA, diff, tests ciblés et historiques, preuves navigateur, mesures, limites et rollback. Aucun merge ni déploiement sans autorisation.