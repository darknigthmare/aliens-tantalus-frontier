# V198 — Hadley's Hope et mobilier du Sulaco

Le lieu de mémoire `homage-hadley` n'est plus tiré au sort : il a son plan, ses bâtiments et ses couloirs. Il reste hors de la campagne principale (règle de territoire de la bible).

## Le parcours du runtime

1. Aire d'atterrissage, puis la rue sous la pluie : murs coupe-vent, garage, baraquements, tracteur Daihotai, tour. Le processeur atmosphérique est à l'horizon.
2. Sas du centre des opérations.
3. Couloirs à huit pans (sol de 2,3 m) vers les opérations, le réfectoire, l'habitat, l'infirmerie, les réserves et l'énergie. Deux boucles relient les ailes.
4. Le passage du fond mène au processeur, puis au nid.

Les quatre objectifs et leurs identifiants n'ont pas changé.

## Porte sud des opérations — actualisation du 29 décembre 2026

L'objectif `hh_barricade` est raccordé à la **porte `d3` entre `hub` et `ops`**, à `x = 0`, `z = 45` dans le plan du jeu. Le point d'approche se trouve côté opérations. Le cordon de soudure est attaché aux battants existants, sans piédestal ajouté au passage. Ce repérage décrit le plan adapté du runtime ; il ne constitue pas une cote de plateau ou un identifiant officiel du film.

Le joueur doit s'approcher, regarder la porte et disposer de ses mains ainsi que de combustible de soudeuse. Les battants se ferment avant que la soudure avance. Le travail consomme la ressource de l'outil ; les états incompatibles, notamment le rechargement et le tir, interrompent la progression. La soudure achevée ferme effectivement la porte, bloque le passage physique et met à jour la navigation. Les boucles existantes permettent de continuer vers le laboratoire et le processeur, puis de revenir au point d'extraction. Maintenir la même touche après la fin du travail ne déclenche pas immédiatement une découpe inverse.

Une action ultérieure permet de découper le cordon et de libérer la porte. L'affichage du cordon suit l'état réel de la soudure. Le checkpoint conserve explicitement les deux états, soudé **et** découpé ; reprendre après une découpe ne ressoude pas la porte. Une ancienne reprise après cet objectif, sans état de soudure enregistré, retrouve la barricade fermée. Les états de porte invalides ou dupliqués sont refusés. Un marine affecté à la tâche peut effectuer la soudure avec son propre équipement sans consommer le combustible du joueur.

Le raccordement utilise [`site.mjs`](../../src/spee/game/site.mjs), [`devices.mjs`](../../src/spee/game/devices.mjs), [`field-sim.mjs`](../../src/spee/game/field-sim.mjs) et [`devices-view.mjs`](../../src/spee/rendering/devices-view.mjs). Les durées, portées, coûts de ressource et règles de l'équipement du marine sont des adaptations de gameplay. Cette passe ne ferme pas le chantier du faux-plafond et des accès physiques des xénomorphes au-dessus des opérations.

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

**9/9 tests réussis**, dont cinq cas ajoutés pour la porte sud : raccordement au bon accès, position et orientation, mains et combustible, fermeture avant soudure, collision et détour, maintien de touche, coupe, reprises des deux états, ancienne sauvegarde et tâche confiée au marine. Le parcours de mission avec la barricade fermée utilise une fixture déclarée avec pilote et immortalité ; il ne vaut pas essai d'équilibrage. Le contrôle WebGL de cette passe est distinct de ces assertions Node et est suivi dans la [revue des modèles et de la recette](SPEE_USCM_V195_MODELES_REFERENCES.md).
