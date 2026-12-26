# SPEE-USCM V196 — Avant-postes et postes du M577

## Avant-postes

- Règles pures : `src/spee/game/outposts.mjs`. Terrain : `missionBase` dans `src/spee/game/site.mjs`. Aucun registre gelé n'est modifié.
- Cinq postes [PROPOSÉ] dans la Marche d'Ophir : Dépôt 6, Fort Cinabre, Relais Nord, Basse-Rade, Carrière 3. Aucun n'est un lieu connu de la franchise.
- Prise : mât radio, dépôt, poste de commandement, puis contre-attaque. Une zone (9 m) avance de 7 % par seconde, plus 2,5 % par équipier présent, et s'arrête tant qu'un ennemi la dispute (11 m) [PROPOSÉ].
- Après la prise : solde quotidienne, garnison de 1 à 3, attaques possibles, sept jours pour intervenir. Un poste laissé seul tient ou tombe selon sa garnison [PROPOSÉ].
- Sauvegarde : champ additif `outposts` de la carrière ; une carrière antérieure démarre sans poste tenu.

## M577

- Trois places, touche B (ou touche de changement d'arme au tactile et à la manette) : tourelle, pilotage, commandement.
- Au pilotage et au commandement, un équipier resté à bord sert la tourelle. Le commandement exige l'arrêt : l'escouade sort et obéit aux ordres habituels.
- Les quatre écrans de casque sont de vrais rendus de la scène. Les tracés vitaux suivent l'état réel de chaque équipier.
- Référence : le poste de commandement du M577 dans *Aliens* (1986), d'où sont suivies les caméras de casque et les signes vitaux. L'agencement intérieur est une adaptation du projet, sans plan coté : il n'est pas certifié identique.

## Contrôle

`node --test scripts/verify-spee-outposts-v196.mjs`
