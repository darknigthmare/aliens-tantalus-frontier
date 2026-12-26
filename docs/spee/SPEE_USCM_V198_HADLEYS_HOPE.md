# V198 — Hadley's Hope et mobilier du Sulaco

Le lieu de mémoire `homage-hadley` n'est plus tiré au sort : il a son plan, ses bâtiments et ses couloirs. Il reste hors de la campagne principale (règle de territoire de la bible).

## Le parcours [PROPOSÉ]

1. Aire d'atterrissage, puis la rue sous la pluie : murs coupe-vent, garage, baraquements, tracteur Daihotai, tour. Le processeur atmosphérique est à l'horizon.
2. Sas du centre des opérations.
3. Couloirs à huit pans (sol de 2,3 m) vers les opérations, le réfectoire, l'habitat, l'infirmerie, les réserves et l'énergie. Deux boucles relient les ailes.
4. Le passage du fond mène au processeur, puis au nid.

Les quatre objectifs et leurs identifiants n'ont pas changé.

## Modèles

Vingt objets dans `tools/spee-assets/models/`, fabriqués par `build_colony.py` et `build_interiors.py`.

| Objet | Appui | Part d'interprétation |
| --- | --- | --- |
| Centre des opérations | dessin coté de Ron Cobb (roncobb.net/21-AlienS.html) | profondeur réduite à 10,5 m, sas central, toit et arrière |
| Garage, mur coupe-vent | dessin de Ron Cobb | hangar, contreforts, angle du mur |
| Processeur atmosphérique | photos de la maquette (domusweb.it, thepropgallery.com) | échelle absolue, face cachée |
| Tracteur Daihotai | dessin à quatre vues de Ron Cobb | le véhicule du film est à peine visible |
| Baraquements | section hexagonale des opérations | portes, fenêtres, pignons |
| Tour | image sombre du film | hauteur, paraboles, dôme, cabine |
| Couloir, porte | photos de plateau, dessin de sas | porte à deux battants de 2,4 m pour les ouvertures du jeu |
| Table lumineuse, console, casier, cuve, capsule, table de mess, râtelier | images du film (avpcentral.com, cinephiliabeyond.org) | parties non visibles à l'image |
| Lit superposé, caisse, baril | aucune image nette trouvée | entière |

Le mobilier remplace aussi les anciennes formes dans les autres intérieurs et à bord du VESTA-6. L'armurerie du pont C reçoit des râteliers de M41A.

## Écarts connus

- Peu de câbles, de rouille et de marquages ; les rues du film sont plus encombrées.
- La rue du jeu mesure 10 m de large et ne se parcourt qu'entre le garage et les opérations.
- Les pièces gardent le format de 10 m du jeu, avec leurs murs communs.
- Le processeur est dessiné à 42 % de sa taille, plus près, pour tenir dans le ciel du jeu.

Ce n'est pas une copie certifiée 1:1.

## Limites

Aucune mesure de fluidité sur une vraie carte graphique ni sur téléphone.

## Vérification

`node --test scripts/verify-spee-hadley-v198.mjs`
