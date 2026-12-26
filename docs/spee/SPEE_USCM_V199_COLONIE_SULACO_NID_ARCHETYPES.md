# V199 — Colonie meublée, Conestoga, nid, archétypes et castes

Aucune fiche n'est déclarée `VERIFIED_1TO1` : cette mention demande une signature humaine. Le tableau dit d'où vient chaque forme et ce qui en diffère encore.

| Lot | Référence | Écarts connus |
| --- | --- | --- |
| Tricycle (`hh_trike`) | Photo de l'accessoire de tournage, harryharris.com/miscprop.htm | Une seule vue disponible : dessous, arrière et dos du siège sont interprétés |
| Panneau de Hadley's Hope (`hh_sign`) | Nom, population 158 et salut de l'édition spéciale | Cadre, police et proportions interprétés, aucune photo exploitable trouvée |
| Nid (`hive_wall_a/b`, `hive_arch`, `hive_roof`, `hive_floor`) | Photos de plateau, monsterlegacy.net/2015/02/22/starbeast-aliens/ | Panneaux répétés tous les 2,5 m ; pas encore de colons pris dans la résine |
| USS Sulaco, salles et équipements (`uss_sulaco`, `sulaco_*`) | Sources citées en tête de `build_ships.py` et `build_sulaco_rooms.py` | VESTA-6 est un autre Conestoga : même matériel, plan de ponts du jeu |
| Archives du Nostromo et du Sulaco (`authoredShip` dans `site.mjs`, `nostromo_*`, `uscss_nostromo`, `narcissus`) | Images de film et maquettes, sources en tête de `build_ships.py` et `build_sulaco_rooms.py` | Enchaînement des pièces adapté au jeu ; portes communes à la colonie ; plafonds du Nostromo encore génériques ; console de passerelle, casiers, douche, armurerie interprétés faute d'image nette |
| UD-4L, poste de pilotage et soute (`ud4l_cockpit`, `ud4l_hold`) | Sources citées en tête de `build_ud4l_interior.py` | Écrans fixes ; la soute n'est pas encore visitable à pied |
| Marines : 15 emplacements, 14 archétypes (`marine-kit.mjs`) | Fiches V142 et V161, photos citées dans `human_field.py` | Tissus sans plis animés |
| Big Chap, néomorphe, crusher, prédalien | Planches avpcentral.com et monsterlegacy.net | Squelette commun aux autres castes ; néomorphe simplifié |
| Mobilier courant (`build_hadley_props.py`), processeur (`build_processor.py`) | Aucune : créations originales, style utilitaire de la colonie | Ne pas les présenter comme des objets vus dans le film |
| 13 véhicules (`build_vehicles_*.py`) | Aucune : créations originales | Même remarque ; employés dans les colonies et avant-postes de la Marche d'Ophir |

## Fonctionnement

- `site.mjs` : `FEATURES` place un équipement au milieu de chaque mur sans porte ; `fit` impose une liste à une pièce ; `tall` relève le plafond d'une pièce (sous-sol du processeur, nid : 5,3 m).
- `models.mjs` : le titre n'attend que les modèles de base. Mobilier, engins, vaisseaux et nid se chargent ensuite ; chaque changement de scène attend leur fin.
- Les sauvegardes gagnent un champ facultatif `parts` dans la tenue ; une ancienne sauvegarde se relit sans changement.

## Reste à faire

Reine avec ovipositeur et squelette propre ; Yautja sculpté ; castes propres à chaque archive ; véhicules des films et jeux encore absents ; colons pris dans la résine ; soute de l'UD-4L à pied ; 65 structures `CB-*` à relier une à une à un modèle propre ; mesures sur carte graphique réelle et téléphone.
