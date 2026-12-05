# QA — Alien Resurrection V94

## Suites de gameplay

- V92 : **11/11**.
- V93 : **22/22**.
- V94 : **22/22**.
- Total cumulatif : **55/55**.

## Couverture V94

Les tests V94 couvrent :

- contrat V92/V93 sans régression ;
- schéma V94 et sanitization ;
- scène physique du laboratoire génétique ;
- équipage complet du Betty au dock ;
- Purvis coconné puis suiveur ;
- rôles IA pressure/flanker/stalker ;
- saut + grapple des Facehuggers ;
- poursuite verticale sous l’eau ;
- activation Xeno-Instinct de Ripley ;
- riposte de sang acide ;
- rupture acide temporisée ;
- disparition physique de Perez ;
- révélation synthétique de Call ;
- capture temporaire de Ripley ;
- mort de Distephano dans le Betty ;
- trois entailles obligatoires du hublot ;
- final complet jusqu’à la récompense V94 ;
- sauvegarde / reprise V94 ;
- migration d’une sauvegarde V93 sans payload V94 ;
- calcul des maîtrises ;
- isolement des missions non-DLC.

## QA installateur

`verify-installer-v94.mjs` valide :

1. installation propre V94 ;
2. seconde installation V94 sans doublon ;
3. exécution des QA V92/V93/V94 dans la fixture ;
4. retour V94 → main exact ;
5. installation V92 → upgrade V94 ;
6. retour V94 → V92 exact ;
7. retour V92 → main exact ;
8. installation V93 → upgrade V94 ;
9. retour V94 → V93 exact ;
10. retour V93 → main exact.

Résultat : **PASS**.

## Vérification du dépôt actuel

Le `main` vérifié au moment de la livraison est encore compatible avec l’installateur :

- `src/content.js` cible 440 campagnes ;
- `src/special-operations-v67.js` valide 19 directives ;
- MIRE Archive 004 n’est pas déjà présent ;
- `game-production-runtime.js` contient toujours la chaîne propre V70 → V86 ;
- `index.html` affiche toujours 440 campagnes / 19 directives.

Les SHA lus sur le `main` :

- `src/content.js` : `8cd7d03bfad66a61536cc300a76d41b4f4fef845`
- `src/special-operations-v67.js` : `4539900e7cf0ca8539482af9f46479c79a9c4256`
- `src/game-production-runtime.js` : `4341a87d8fb770713b257fb92a6ea783f6dbba6b`
- `index.html` : `e0c33c7e04e29985b22be23e6eee5f2260a6c546`

## Limites connues

- Les nouveaux slots de sprites / audio sont des hooks, pas des médias fournis dans cette archive.
- Le fallback vectoriel reste actif tant que les assets dédiés ne sont pas ajoutés.
- La QA est automatisée sur le runtime et les installateurs ; elle ne remplace pas un test visuel humain de tous les sprites futurs.
- Aucun push GitHub/Vercel n’est inclus dans cette livraison.
