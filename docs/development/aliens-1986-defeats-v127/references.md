# Sources et comparaison — V127

Les images de référence ont été inspectées avant génération. Ce sont les **sources primaires locales de l’apparence actuellement rendue**, pas des captures primaires du film ni des photographies attestant ces postures de défaite.

| Identité | Référence locale inchangée | SHA-256 |
| --- | --- | --- |
| Hicks | `assets/dlc/aliens-1986/v116/characters/hicks-idle-right.png` | `3965ef085ed611ea1dba999f683b797f54824495437367e7b2abfa0acd795870` |
| Hudson | `assets/dlc/aliens-1986/v115/characters/hudson-idle-right.png` | `92d170aaad4804412ebe41a222ea62fc93e21e7a20dd1ca03a3dd4d1c6025725` |

Les deux éditions `image_gen` ont été copiées sans recadrage, redimensionnement, compression ou réencodage. Le prompt intégral figure dans [prompts.json](prompts.json). La galerie conserve les références debout près des résultats afin de comparer casque, visage, camouflage, armure, équipement, proportions et marquages. Les détails viennent de ces productions locales antérieures ; aucune nouvelle validation artistique du film n’est revendiquée.

| Nouveau PNG | Dimensions natives | Boîte alpha >=128 | Pivot au sol | SHA-256 |
| --- | --- | --- | --- | --- |
| `hicks-defeated-right` | 1983×793 | [32,93,1967,738] | [999.5,738] | `91b4b24a805cfa013b74a23eba32ab9c5d663f1ac408047556e16d3daccceb67` |
| `hudson-defeated-right` | 2172×724 | [24,8,2156,713] | [1090,713] | `043d365ea0dc9aacaf16ea718bbe951fc247e98f8033f67e7dfe5de24da2474d` |

L’alpha de chaque PNG varie de 0 à 255. Les mesures sont effectuées en lecture seule. La longueur couchée est calibrée sur la hauteur utile de la référence debout décodée et sur les dimensions natives respectives ; l’échelle reste isotrope. Les silhouettes allongées ne deviennent pas des corps hauts de 101 pixels.

Contexte documentaire hérité : [20th Century Studios — Aliens](https://www.20thcenturystudios.com/movies/aliens) et la référence secondaire sous licence [NECA — Aliens Series 1](https://store.necaonline.com/blogs/news/first-look-aliens-series-1-action-figures-in-packaging). Ces liens ne prouvent pas ces poses. Hicks ne reçoit aucune mort historique ajoutée ; Hudson ne reçoit pas une reconstitution de sa disparition filmée. Il s’agit du seul état de défaite de l’opération du jeu.
