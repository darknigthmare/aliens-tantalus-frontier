# V81 — Inventaire physique et matrice des manquants
Snapshot Git a4a2a508c834d5b00bfd18a4c78966448d91a348, arbre récursif truncated=false. 14136 fichiers Git visibles. Comptage par extension, pas inspection binaire ni certification.
| Indicateur | Nombre |
|---|---:|
| Fichiers sous src/spee | 34 |
| Scripts verify-spee | 32 |
| Modèles 3D extensions glb/gltf/fbx/obj/blend/dae/stl | 0 |
| Images extensions png/jpg/jpeg/webp/svg/gif/avif/ktx2/dds | 4535 |
| Audio extensions wav/ogg/mp3/flac/m4a/aac | 105 |

## Fichiers SPEE observés
- `src/spee/core/atlas.mjs`
- `src/spee/core/atmosphere.mjs`
- `src/spee/core/catalog.mjs`
- `src/spee/core/collision.mjs`
- `src/spee/core/combat.mjs`
- `src/spee/core/compartments.mjs`
- `src/spee/core/construction.mjs`
- `src/spee/core/economy.mjs`
- `src/spee/core/entities.mjs`
- `src/spee/core/flight.mjs`
- `src/spee/core/galaxy.mjs`
- `src/spee/core/hive.mjs`
- `src/spee/core/inventory.mjs`
- `src/spee/core/ledger-storage.mjs`
- `src/spee/core/marine.mjs`
- `src/spee/core/missions.mjs`
- `src/spee/core/navigation.mjs`
- `src/spee/core/operation-save.mjs`
- `src/spee/core/operation.mjs`
- `src/spee/core/scenario.mjs`
- `src/spee/core/spatial.mjs`
- `src/spee/core/squad.mjs`
- `src/spee/core/state.mjs`
- `src/spee/core/streaming.mjs`
- `src/spee/core/terrain.mjs`
- `src/spee/core/vehicles.mjs`
- `src/spee/core/visibility.mjs`
- `src/spee/core/vitals.mjs`
- `src/spee/core/world-clock.mjs`
- `src/spee/core/xeno-ai.mjs`
- `src/spee/rendering/colony-session.mjs`
- `src/spee/rendering/deck-session.mjs`
- `src/spee/rendering/deck-view.mjs`
- `src/spee/rendering/renderer.mjs`

## Matrice de qualification
Pour chaque identité Base autorisée: ID, variante, source, chemin asset 2D, chemin asset 3D, hash, animation, audio, binding runtime, scène, test, droits, état. Aucun rapprochement par nom seul. Absence d'extension ne prouve pas absence de géométrie procédurale ou ressource externe. Vérifier archives, LFS, manifests, génération et dépendances.

## Prompt V81-AUDIT
Lire A01/H01, V18, V56, V57, V78–80. Comparer snapshot Git, catalogue privé et manifests; inspecter fichiers et bindings, exécuter tests dans environnement autorisé, produire diff par identité et variante. Classer MISSING_CONFIRMED uniquement après vérification de toutes sources runtime pertinentes. Prioriser vertical slice, réutilisation, puis couverture transmedia. Aucun export privé, merge ni déploiement.

## Limites
Inventaire physique statique; aucune identité individuelle rapprochée, aucun manquant individuel confirmé, aucun test exécuté. Arbre non tronqué selon API.
