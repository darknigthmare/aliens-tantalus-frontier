# Pack 03 — Rendu AAA next-gen et optimisation
Appliquer norme V57. A01 requis; ARC-03 pour intégration renderer.
| ID | Travail | Dépendance | Acceptation |
|---|---|---|---|
| GPU-01 | Baseline WebGL2/WebGPU, profils matériel | A01 | FPS médian, p95/p99, mémoire, draw calls, temps chargement |
| GPU-02 | Frustum/horizon/backface/occlusion/portal culling | GPU-01 | Tests faux négatifs, preuve visuelle, simulation indépendante |
| GPU-03 | LOD/HLOD/impostors/instancing/batching | GPU-02 | Hystérésis, silhouette préservée, comparaison avant/après |
| GPU-04 | Streaming mapping, quadtree, cache, workers, annulation | GPU-01 | Budgets RAM/GPU, parent fallback, collision prête |
| GPU-05 | PBR/HDR/IBL, GI Lumen-like, ombres adaptatives | GPU-01 | Captures réelles, fallback et coût mesuré |
| GPU-06 | Atmosphère Rayleigh/Mie, météo, volumétriques | GPU-05 | Cohérence orbite/sol, options flash et qualité |
| GPU-07 | Oceanology-like FFT, flottabilité, submersion | GPU-04,GPU-05 | Raccord côtes, vagues, physique et fallback |
| GPU-08 | High-poly proche, meshopt/KTX2, streaming géométrie | GPU-03,GPU-04 | Budget mémoire, qualité et temps décodage |
| GPU-09 | Animation LOD, IK, audio spatial, particules | GPU-03 | Profil CPU/GPU, accessibilité et nettoyage |
| GPU-10 | Robustesse GPU et session longue | GPU-02,GPU-04 | Context/device loss, reprise, absence de fuite mesurée |
Prompt : réutiliser visibility.mjs, streaming.mjs, terrain.mjs, renderer.mjs; auditer avant remplacement. Nanite/Lumen/Oceanology sont références de résultat, pas dépendances web garanties. Ne pas déclarer une technique implémentée sans mesure. Cibles 60 FPS PC/30 mobile expérimentales. Tous critères ouverts.