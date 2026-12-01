# QA REPORT V105

## Resultat

**V105 : 53/53 PASS**

**Regression cumulative V92-V105 : 540/540 PASS**

## Couverture V105

- 21/21 arènes 2.5D associees a une matrice combat V105 ;
- 63/63 zones lumineuses ;
- 105/105 micro-props ;
- 63/63 noeuds de combat ;
- 105/105 profils d'attaque de ligne ;
- 52 regles du Codex hybride ;
- directions front/back/side pour Ripley, crew, Xeno, Facehugger et Newborn ;
- Facehugger pounce bloque hors ligne ;
- melee hors tolerance de profondeur rejetee ;
- collisions de groupe anti-pile ;
- sauvegarde/reprise V105 ;
- payload de resolution V105 ;
- final 2D protege.

## Installation / rollback

- main propre -> V105 x2 : PASS ;
- V92 -> V105 -> V92 : PASS ;
- V93 -> V105 -> V93 : PASS ;
- V94 -> V105 -> V94 : PASS ;
- V95 -> V105 -> V95 : PASS ;
- V96 -> V105 -> V96 : PASS ;
- V97 -> V105 -> V97 : PASS ;
- V98 -> V105 -> V98 : PASS ;
- V99 -> V105 -> V99 : PASS ;
- V100 -> V105 -> V100 : PASS ;
- V101 -> V105 -> V101 : PASS ;
- V102 -> V105 -> V102 : PASS ;
- V103 -> V105 -> V103 : PASS ;
- V104 -> V105 -> V104 : PASS.

## Statique

- 102/102 fichiers JS/MJS : `node --check` PASS ;
- JSON existants et `visual/v105-scenes.json` : PASS.

## Limitation declaree

Les captures V105 sont issues du renderer QA instrumente, pas du deploiement public Vercel. Les assets directionnels finaux restent optionnels : le runtime utilise les fallbacks lateraux si une pose manque.
