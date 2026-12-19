# Couverture Tantalus V196

Les trois commandes indépendantes passent : **41 captures dans 35 espaces**, **9 contrôles de routes**, **5 contrôles d’actions**. Une **photo CCTV ouest supplémentaire** est une fixture de rendu distincte ; elle ne transforme pas le CLI de 41 vues en 42. Les trois modes et le bonus ferment les mêmes **1105 empreintes**, soit **1104 fichiers produit + un pilote identique**, sans erreur JavaScript, réponse HTTP échouée ou requête perdue.

La base physique est le commit `dae4e560`. L’agrégation V195, avec ses statuts CLI historiques distincts, reste inchangée. Il n’existe pas de mode V196 « all » : les rapports frames/routes/actions sont autonomes et passés. La fixture CCTV déclare son harnais d’observation hors dépôt et sa seule pose initiale x=120.

## Rendu réellement observé

Les cinq nouveaux PNG sont consommés par de vrais appels Canvas : couches de coque aux deux extrémités, charpente et huit chemins de câbles complets, sols arrière dans les 35 espaces, onze boîtiers d’instruments et deux nacelles de survie. Les sols couvrent exactement y566..624, restent avant les acteurs et conservent le cisaillement natif de maintenance. Les 23 faces de cadrans appellent réellement la fonction native par ellipse après le PNG ; le glyphe d’aiguille reste statique comme auparavant.

Les deux nacelles sont des créations originales Tantalus : modèle ouvert au sol 624 et fermé sur console murale à 586. Deux corps source sont peints, sans attente ni omission, avant les acteurs. La console conserve environ 4,03 px de vide au-dessus de la caisse. Aucun collider, E, bord de graphe ou champ de sauvegarde n’est ajouté. L’intérieur fermé n’est pas visible ; son volume est une inférence du modèle ouvert associé. Aucun lancement ni animation d’ouverture n’a été testé.

Les deux installations hangar précédemment omises sont maintenant admises sur le mur supérieur : **100 batchs et 100 enrichissements** sont observés. La plaque et les trois kits utilisent leurs positions passives déclarées. Les autres corps Canvas ne sont pas déclarés tous remplacés : 139 corps de composition demeurent, souvent avec des matériaux raster partiels, en plus des données et glyphes fonctionnels conservés.

## Parcours et accès

Six montées utilisent de vrais W/D ou A depuis les départs déclarés : pieds à 376 (cryo), 370 (véhicules), 328 (réacteur), 376 (support-vie), 316 (observation hangar) et 440 (alcôve). La trappe cryo utilise C+D puis E avec retour au palier.

Au sol (x=1056, y=532), le booth n’est plus sélectionné : la porte d’arrivée garde son contact natif. Après la vraie montée à 316 et la marche, E ouvre le même contrôle de vol ; le retour reste à 316. Un saut depuis ce palier reste dans sa boîte visuelle mais refuse la sélection aérienne. La priorité des PNJ et la profondeur natives ne sont pas désactivées.

Un vrai saut depuis l’observation place le sprite devant le chemin de câbles ; une brève pause native stop(false) fige uniquement la preuve de rendu, puis le jeu reprend. 1389 pixels source opaques recoupent réellement la bande 132..170 ; **0** appartient à une région où le tray peut repeindre. Les inspections APC/UD4L ouvrent catalogue ou dialogue puis reviennent au jeu, sans départ. Le réveil E, le saut sur le matelas 610,768 et la reprise depuis l’ancien canopy passent séparément.

## Les 35 espaces

| Espace | Captures primaires |
| --- | ---: |
| bridge | 2 |
| briefing | 1 |
| combat-information | 1 |
| cryo-bay | 2 |
| crew-quarters | 1 |
| mess | 1 |
| medical | 1 |
| science-lab | 1 |
| quarantine | 1 |
| armory | 1 |
| workshop | 1 |
| vehicle-bay | 1 |
| dropship-hangar | 2 |
| reactor | 1 |
| life-support | 1 |
| sensor-array | 1 |
| arrival-airlock | 2 |
| logistics | 1 |
| mire-archives | 1 |
| synthetic-bay | 1 |
| cctv | 1 |
| proving-ground | 1 |
| morgue | 1 |
| escape-pods | 3 |
| durandal | 1 |
| bioforge | 1 |
| animal-care | 1 |
| frontier-civil-counter | 1 |
| personal-refuge | 1 |
| flight-control-cockpit | 1 |
| galley-service | 1 |
| sanitary-bay | 1 |
| engine-room | 1 |
| water-recycling | 1 |
| maintenance-spine | 1 |

## Preuves et limites

Bundle externe final-aggregate : report.json, source-pins.json, consumer-summary.json, consumer-index.json, semantic-receipts.json, geometry-comparison.json, asset-manifest.json, index.html et contact-sheet-35.png. Les trois reçus sources sont final-frames, final-routes et final-actions ; cctv-west-observation conserve le bonus séparé et son hash de harnais. Les captures/traces restent hors du dépôt et du build public. Le [JSON de couverture](coverage.json) donne les fichiers et métriques par espace.

Les 41 fixtures et la photo bonus ne sont pas 35 parcours complets. Les traces peuvent inclure une pièce voisine ; un rectangle candidat dans le viewport ne prouve pas sa visibilité finale après alpha, clip ou occlusion. Les revues visuelles portent sur les images réellement produites, dont la banque de survie, les deux boîtiers CCTV ouest et les deux paliers hangar.

Les matériaux, boîtiers et nacelles sont des adaptations ou créations du projet, sans certification canonique 1:1. Les suites Node, les gardes Forge/Asphodèle et les contrôles de distribution sont des preuves séparées. Le smoke intermédiaire de route a échoué sur une modification de source pendant l’ajout du gate booth ; il reste séparé des trois reçus finaux passés.
