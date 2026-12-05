# QA — Alien Resurrection V95

## Suites de gameplay

- V92 : **11/11**.
- V93 : **22/22**.
- V94 : **22/22**.
- V95 : **27/27**.
- Total cumulatif : **82/82**.

## Couverture V95

Les tests V95 couvrent notamment :

- non-régression des contrats V92–V94 ;
- données V95 et 20 objectifs secondaires ;
- sanitization du schéma V95 ;
- présence physique d’un secondaire dans chacun des 20 chapitres ;
- validation d’un secondaire et bonus de synchronisation ;
- secondaire manqué sans blocage du chapitre ;
- choix de route exclusif et persistant ;
- consommation d’oxygène réellement différente entre les deux routes aquatiques ;
- recharge d’air ;
- stabilisation de Purvis ;
- trois balises physiques distinctes dans la ruche ;
- enregistreur final ;
- calcul de tension ;
- renfort directeur non suivi par les IDs obligatoires ;
- interdiction de renfort dans la finale Newborn ;
- tirs de couverture Johner/Christie ;
- scan Call ;
- ravitaillement Vriess ;
- baisse de cohésion après les pertes historiques ;
- cloison du Betty ralentissant réellement le Newborn ;
- calcul d’une reconstruction S complète ;
- calcul d’une reconstruction D pauvre sans blocage ;
- sauvegarde/reprise V95 ;
- migration V94 → V95 ;
- stress sweep structurel des 20 chapitres ;
- isolement des missions non-DLC.

## QA installateur

`verify-installer-v95.mjs` valide :

1. installation propre V95 ;
2. seconde installation V95 sans doublon ;
3. présence du rollback copié dans le projet cible ;
4. exécution V92/V93/V94/V95 dans la fixture ;
5. V95 → main exact ;
6. V92 → V95 → V92 → main ;
7. V93 → V95 → V93 → main ;
8. V94 → V95 → V94 → main.

Résultat : **PASS**.

## Compatibilité avec le main vérifié

Les marqueurs attendus restent ceux du main actuel :

- `src/content.js` cible 440 campagnes ;
- `src/special-operations-v67.js` valide 19 directives ;
- MIRE Archive 004 n’est pas présent sur le main propre ;
- `src/game-production-runtime.js` possède la chaîne V70 → V86 ;
- `index.html` affiche 440 campagnes / 19 directives.

Les SHA précédemment vérifiés du main sont conservés dans le rapport V94. V95 repose sur les mêmes marqueurs et ajoute la compatibilité d’upgrade V94.

## Limites connues

- Les slots sprites/audio restent des hooks optionnels et utilisent les fallbacks existants en leur absence.
- Le stress sweep valide la structure et les états de runtime ; il ne remplace pas un test visuel humain avec les futurs sprites définitifs.
- Aucun push GitHub/Vercel n’est inclus, la création de branche restant bloquée par l’intégration GitHub 403 constatée précédemment.
