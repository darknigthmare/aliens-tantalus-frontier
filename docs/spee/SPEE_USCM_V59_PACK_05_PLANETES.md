# Pack 05 — Planètes, biomes et géologie
A01, B01 requis. Réutiliser terrain.mjs, spatial.mjs, streaming.mjs, visibility.mjs.
| ID | Travail | Dépendance | Preuve |
|---|---|---|---|
| PLN-01 | Profils d'astres, gravité, dimensions et provenance | GAL-01 | Unités, sources, paramètres estimés signalés |
| PLN-02 | Cube-sphère, relief et tuiles multi-LOD | PLN-01,B01 | Coutures, pôles, précision, normales et UV |
| PLN-03 | Biomes, géologie, cratères et distribution minérale | PLN-02 | Seeds stables, transitions, cohérence altitude/climat |
| PLN-04 | Grottes, sous-sols, ruines et intérieurs | PLN-03 | Accès physique, collisions et reprise |
| PLN-05 | Faune, flore, colonies et sites authored | PLN-03,H01 | Provenance, densités bornées, aucun écrasement historique |
| PLN-06 | Déformation locale, extraction et construction | PLN-02,H02 | Deltas persistants, rollback, collision mise à jour |
| PLN-07 | Streaming stratosphère-sol et déplacement rapide | PLN-02,C01 | Parent fallback, collision avant accès, budgets mesurés |
| PLN-08 | Cartographie et découverte planétaire | PLN-05,GAL-07 | Carte, balises, régions découvertes conservées |
## Prompt d'exécution
Créer des mondes rocheux, désertiques, glaciaires, volcaniques, océaniques, forestiers, toxiques et artificiels selon plausibilité et références. Préserver les sites attestés et leurs variantes; ne pas transformer une estimation en géographie officielle. Pour la Terre, WGS84 et données autorisées, distinction relief mesuré/intérieurs synthétiques. Ne pas imposer de compression spatiale cachée. Générer les zones originales par seed et version, séparer terrain de base et modifications. Prévoir collision et navigation avant accès, LOD/HLOD, instancing, cache, workers et budgets. Tester frontières de tuiles, changements de seed, reprise et trajet orbite-sol. Tous critères ouverts.