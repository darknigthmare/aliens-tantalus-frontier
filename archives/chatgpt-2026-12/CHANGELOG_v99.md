# ALIENS 1986 DLC — v99 Persistent Local Damage Pass

## Objectif de la passe
La v99 transforme une partie des props décoratifs déjà présents en dégâts locaux réellement persistants pendant une session MIRE, sans augmenter le nombre d'objectifs et sans rendre destructibles les éléments critiques du scénario.

## Nouveautés
- 112 props v90 classés individuellement.
- 27 props réellement destructibles.
- 85 props protégés contre toute destruction v99.
- 8 sources lumineuses cassables, avec assombrissement local après destruction.
- 7 éléments de ruche non critiques brûlables au M240/flamme.
- Verre/tanks secondaires, caisses, barricades, câbles, panneaux et certains éléments métalliques peuvent être endommagés ou détruits.
- Les projectiles joueur/squad peuvent endommager les props ; les sentry automatiques sont exclues pour éviter le gaspillage de munitions et les dégâts collatéraux non désirés.
- Les impacts véhicule peuvent casser les éléments décoratifs légers compatibles.
- Débris déterministes liés au prop détruit, sans physique instable ni nouvelle collision de mission.
- État `intact / damaged / burning / destroyed` par prop.

## Persistance
- Le `resumeState` conserve les dégâts locaux de la session en cours.
- Chaque checkpoint capture un snapshot de destruction local.
- Un restart conserve les dégâts antérieurs au checkpoint et annule les dégâts produits après ce checkpoint.
- Un nouveau replay MIRE recrée toujours un niveau intact : aucun dégât v99 n'est stocké dans la stratégie, la continuité v93 ou le run Acheron.

## Garde-fous
Toujours protégés : stations v96, sas et console de sas, hangar door, P-5000/loader rack, dropships, processeur, consoles/terminaux, power bank, antenne, objectifs et portes narratives.

v99 ne modifie pas les objectifs, la topologie, les états `door.open/locked`, les hazards, la Reine, le sas final ou les récompenses stratégiques.

## Compatibilité
Base directe testée : 98.0.0 -> 99.0.0.
L'installateur reste cumulatif et délègue les bases plus anciennes à la chaîne v98 déjà incluse.
