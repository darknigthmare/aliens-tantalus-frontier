# V197 — Xénomorphes sculptés

Les castes et les jeunes passent de volumes simples à des modèles sculptés, d'une seule peau par créature, animés par les mêmes articulations qu'avant.

| Fichier | Créature | Traits recherchés |
| --- | --- | --- |
| `xeno-drone.glb` | Drone (1979) | dôme lisse, long crâne sans yeux |
| `xeno-warrior.glb` | Guerrier (1986) | crâne nu et strié |
| `xeno-runner.glb` | Runner (1992) | brun, à quatre pattes, sans tubes dorsaux |
| `xeno-praetorian.glb` | Prétorien | crête courte |
| `xeno-queen.glb` | Reine (1986) | grande crête, petits bras de poitrine, six tubes |
| `xeno-facehugger.glb` | Parasite | huit doigts, poches respiratoires, longue queue |
| `xeno-chestburster.glb` | Nouveau-né | corps annelé, petits bras, dents |
| `xeno-ovomorph.glb` | Œuf | quatre lèvres, intérieur rouge, racines |

Traits communs aux adultes : dents de métal sans lèvres, tendons des joues, seconde mâchoire mobile, côtes détachées, taille creusée, tubes dorsaux annelés, mains à six doigts, queue de vertèbres terminée par une lame.

## Statut

Sculpture du projet d'après la description de chaque caste : aucun scan, aucun fichier extrait d'un film ou d'un jeu. Ce n'est pas une copie certifiée 1:1.

Écarts connus :

- pieds et proportions des jambes : communs à toutes les castes, avec un talon relevé ;
- reine : même ossature agrandie, alors que celle du film a des jambes et une taille plus fines ;
- crête du prétorien et de la reine : relief simplifié ;
- dôme du drone : opaque, sans crâne visible dessous ;
- néomorphe : garde sa construction simple.

## Fonctionnement

- `src/spee/rendering/xeno-models.mjs` charge les fichiers et relie la peau aux articulations de `figures.mjs`.
- Une version allégée remplace la peau au-delà de 5 à 6 m, et toujours en qualité basse.
- Un fichier absent ou illisible laisse l'ancienne forme en place.
- Fabrication : `tools/spee-assets/build_xeno.py`, `tools/spee-assets/build_brood.py`, puis `pack.mjs`.

## Limites

Aucune mesure de fluidité sur une vraie carte graphique ni sur téléphone.

## Vérification

`node --test scripts/verify-spee-xenos-v197.mjs`
