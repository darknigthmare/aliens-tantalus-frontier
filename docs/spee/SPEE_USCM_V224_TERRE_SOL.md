# SPEE USCM V224 — La Terre au sol

Se poser en un point réel de la Terre et y marcher : relief, rues, eau et bâtiments viennent des cartes ouvertes ; l'habillage d'un siècle plus tard est inventé.

## Appel

`enterEarthZone({lat,lon,name,bloc,back?})` dans `tools/spee-preview/game-main.mjs` (aussi sur `__SPEE_QA`). `bloc` : `wy`, `prodigy`, `threshold`, `lynch`, `dynamic` ou `null`. Renvoie `{ok:true,zone}` ou `{ok:false,reason}` : `offline`, `water`, `packed`, `busy`, `moved`. En cas de refus, le joueur reste où il est et entend une phrase courte. On repart en maintenant la commande de rampe de l'appareil ; `back` remplace le retour à bord par défaut. `date` et `weather` servent aux essais.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/spee/earth/tiles.mjs`, `shapes.mjs` | lecture des tuiles et géométrie, repris de « Triarche : Ciel rouge » (même auteur) |
| `src/spee/earth/sources.mjs` | adresses, attribution, cache, assemblage des tuiles |
| `src/spee/earth/zone.mjs` | construction du lieu en mètres, place d'atterrissage |
| `src/spee/earth/walk.mjs`, `sun.mjs` | collisions, ponts, habitants, gardes ; soleil selon la longitude et la saison |
| `src/spee/rendering/earth-maps.mjs`, `earth-view.mjs` | matières et rendu |

Cercle parcouru : 320 m autour de l'appareil. Décor bâti : 1,7 km. Montagnes : environ 20 km.

## Sources et licences

- Plan : © contributeurs OpenStreetMap, ODbL 1.0 ; schéma OpenMapTiles ; tuiles OpenFreeMap (niveau 14).
- Relief : Terrarium, Mapzen et AWS Open Data (niveaux 14 et 10), licences propres à chaque relevé.

L'attribution est affichée à l'écran au sol et dans les crédits. Les tuiles ne sont demandées qu'à l'atterrissage, puis gardées dans IndexedDB `uscm.spee.earth` (260 au plus). Les requêtes ne portent qu'un numéro de tuile : ni position de l'appareil du joueur, ni cookie, ni référent. Le serveur voit donc quel lieu du jeu est visité, et l'adresse IP comme pour toute requête. Un lieu déjà visité se rouvre hors ligne tant que ses tuiles sont en cache.

## Relevé ou estimé

| Relevé | Estimé ou inventé |
|---|---|
| contours des bâtiments, rues, rails, eau, parcs, noms de rue | façades, toits, enseignes, usure, balcons, antennes |
| hauteur quand la carte la donne (`known`) | hauteur sinon (`known:false`), tirée du voisinage et de la surface |
| altitude du terrain | largeur des rues selon leur classe, passages piétons, réverbères, arbres un par un, véhicules garés |
| position du soleil | météo, habitants, gardes, points de contrôle des blocs |

## Limites

- La carte est celle d'aujourd'hui, pas une projection de 2180.
- Pas d'intérieurs, pas de circulation. Les petits cours d'eau sans surface ne sont pas dessinés ; les jetées se voient mais ne se parcourent pas ; un pont n'a qu'un niveau.
- Le nombre de bâtiments est plafonné selon la qualité (2 600, 5 000 ou 7 000, les plus proches d'abord).
- Hauteurs connues très inégales : 57 sur 4 643 à Chamonix, 4 927 sur 5 000 à New York.
- Coût : 800 à 940 objets et 2,6 à 3,5 millions de triangles dans la scène, avant élimination hors champ. Non mesuré sur une vraie carte graphique ; en rendu logiciel, la première image demande 20 à 40 s de compilation.
- Les marques des blocs sont des dessins originaux ; aucun logo de film.

## Contrôle

`node --test scripts/verify-spee-earth-ground-v224.mjs` : tuiles fabriquées à la main, sans réseau ni données OSM enregistrées.

Valeurs : [PROPOSÉ].

## Raccordement au voyage

- Le point choisi sur le globe (V223) mène à la descente ; la carte du lieu se charge pendant qu'on descend, puis on sort de l'appareil au sol. Le nom de la ville proche, ou du pays, suit jusqu'à la rue. Les cinq zones ont les mêmes couleurs sur le globe et au sol.
- Si le relevé est refusé (pas de liaison, eau, aucune place dégagée), l'appareil rentre au hangar et la raison reste affichée.
- Un petit bâtiment isolé de hauteur inconnue est un pavillon d'un niveau.
- Contrôlé dans le navigateur, de la carrière au levier de retour : Marseille (tuiles sur disque) et Lyon (téléchargement réel), rendu logiciel.
