# V226 · Quart de vol du Cheyenne

La circulation en orbite prolonge le [parcours de patrouille](V226_EMBARQUEMENT.md) et les [postes planétaires](V226_POSTES_PLANETAIRES.md). Cette tranche du suivi #99, points 2 à 5 et 8, concerne le passage du poste de pilotage au personnel, à la soute et aux pupitres en vol stabilisé. Les dimensions viennent du modèle du dépôt et du plan V195. L’organisation reprend la bible V188, les intérieurs V199, les postes de patrouille et le [trafic GAL](V226_TRAFIC_ORBITAL.md). Les vues, les écrans et les trajectoires sont des adaptations du projet.

## Essayer le quart

Depuis le poste pilote de la patrouille, fermer la porte et arrimer le M577, ou laisser volontairement le plateau vide. Passer au vol planétaire et ouvrir la cabine avec K, le bouton **Cabine** ou la commande manette LB + croix bas. Le changement de quart fonctionne aussi depuis la vue des instruments. Il reste disponible dans le berceau du Vesta, en formation stabilisée, en maintien devant un contact ou au collier d’amarrage. On peut également l’utiliser depuis le vol libre. Il faut regagner la navette après une visite par le sas GAL.

La passation commence par un trajet du pilote vers le palier. Le joueur se place du côté opposé au passage de la relève. Le premier choix est le copilote apte, puis un pilote du manifeste, un synthétique et enfin un autre Marine. Une personne à terre, sous 35 points de santé ou installée dans le blindé ne peut pas prendre la barre. En l’absence de remplaçant, le maintien automatique reste engagé. L’option **Quart automatique** conserve volontairement tout le monde assis. La relève occupe effectivement le siège 01 et retrouve sa propre place avant le retour du joueur.

| Commande | Fonction dans la cabine | Manette |
| --- | --- | --- |
| K ou P | Revenir aux commandes. K cède aussi le siège lorsque la manœuvre est sûre. | LB + bas ou LB + gauche pour revenir |
| Touches de marche et regard | Marcher sur le palier et les marches, regarder depuis un siège | Deux sticks |
| X | Recentrer le regard | |
| E ou Entrée | Action affichée, guidage du passage, arrêt du guidage ou annulation du travail | Croix haut |
| C | Rejoindre le copilote | LT + bas |
| G | Rejoindre la galerie | Croix bas |
| L | Gagner une place libre. Le panneau permet de choisir le numéro. | LB + droite |
| H | Rejoindre l’atelier tribord, puis réparer | Croix gauche |
| J | Rejoindre la commande bâbord, puis tester les attaches | Croix droite |
| B | Ouvrir ou fermer la caméra de soute | Clic du stick droit |
| F | Éclairage de secours | LT + droite |
| Tab | Poste de quart, places, disponibilité, diagnostic et consommables | Sélection |
| Clic ou toucher bref | Action de la ligne visée sur un écran alimenté | Viser puis RT |
| R | Reprendre la barre puis revenir au Vesta | Y |

Les raccourcis de marche et de poste sont contextuels. Sur la planète, les commandes du [parcours au sol](V226_POSTES_PLANETAIRES.md) reprennent la main. Les appareils en mouvement, la descente, le décollage, l’entrée dans le hangar, le saut et la sortie par le sas de la station exigent le pilote. Les archives isolées conservent leurs propres règles. En service, N attend que le pilote soit revenu dans le berceau d’origine.

## Travail à bord

| Poste | Intervention | Effet mesuré dans le jeu |
| --- | --- | --- |
| Copilote, atelier ou arrimage | Diagnostic de 2,4 s | Lit les six rubriques du même tableau de vol. Éteindre la radio ou les écrans rend le contrôle de liaison négatif. Les circuits signalés en défaut figurent sous le bilan. |
| Copilote ou arrimage | Liaison de 1,55 s | Une antenne opérationnelle et une radio allumée inscrivent le rapport d’équipage dans le journal de vol. |
| Copilote ou arrimage | Contrôle d’arrimage de 3,6 s | Quatre caméras cadrent les guides de roues réels. La confirmation dépend du verrouillage du plateau. |
| Copilote ou arrimage | Rechargement de 2,3 s | Remplace le reste de la bande avec la réserve du canon. |
| Copilote ou atelier | Purge de 3,2 s | Consomme 0,18 de carburant, retire jusqu’à 0,30 de charge thermique et refroidit le canon. |
| Atelier | Réparation de 4,5 s | Une trousse permet de récupérer jusqu’à 38 % de la coque et 38 points par circuit endommagé selon le calcul de la patrouille. La puissance des deux moteurs est recalculée. |
| Galerie, atelier et banquette | Soins de 2,8 s | Un nécessaire soigne le Marine accessible le plus blessé, hors relève. Gain de 35 points ou de 58 avec le concours d’un infirmier, plafonné à 100. |

Le temps des travaux avance pendant la simulation. Les ressources sont vérifiées de nouveau à la fin et débitées une seule fois. Une intervention interrompue garde les ressources. À chaque siège passager, le lecteur présente les membres et les soins disponibles. Les deux tubes arrière donnent accès à la liaison, au contrôle, à la bande du canon et aux attaches. Les affichages latéraux relient la maintenance et la soute aux mêmes commandes. Les durées, priorités et rendements ajoutés ici sont des choix d’équilibrage SPEE.

## Échelle et continuité

Le nez pointe vers +Z, le haut vers +Y et bâbord vers +X, en mètres. Les deux regards sont sur l’axe X = 0 m. Pour le pilote, Y = 4,66 m et Z = 7,85 m. Pour le copilote, Y = 4,93 m et Z = 7,11 m. Les cinq marches de 8 cm montent depuis le pont à 3,28 m. Les passages automatiques suivent les ancrages de la patrouille, les écarts entre les dossiers, les pupitres et le cadre de soute. Le siège et la relève parcourent leurs segments avec accélération et décélération. Les trajets à pied libres restent limités à la galerie et à l’escalier. Les accès très étroits des banquettes se font par mouvement guidé.

Le moteur de vol reste responsable de l’orbite, de l’orientation du porteur et du calendrier de la flotte. La coque existante passe temporairement dans le repère du pilote. Le modèle du plateau et le M577 se positionnent à partir du contrôleur de chargement V195. En soute, ce dernier exprime l’état du véhicule sur 300 points. Le cache de l’appareil et celui du plateau doivent indiquer la même santé au chargement. L’extérieur, le cockpit et la cloison du jeu sont restitués à la reprise des commandes. Le jeu filtre les colis de la patrouille en lecture seule. Les colis conservés dans un APC laissé au hangar restent au hangar. La marche dans les quelque 30 cm entre le blindé et le plafond est interdite. La pression impose de garder le plateau fermé et les attaches verrouillées en orbite.

La sauvegarde inclut le poste, le regard, l’origine, la phase de relève, la place de retour, l’avancement d’un travail et la demande de reprise éventuelle. Les chemins sont recalculés depuis les extrémités puis confrontés à la position sauvegardée. L’identité d’équipage, l’unicité des places, l’intégrité du chargement et l’absence de porte ouverte sont contrôlées. La caisse d’armes, les cartouches, les points de vie, les kits, le manifeste et les véhicules restent sous l’autorité des systèmes existants. Le transfert au sol reprend ces valeurs puis les restitue au même Vesta.

## Vérification

À la racine du dépôt, ces commandes couvrent les règles et la géométrie des modèles livrés.

```sh
node --test scripts/verify-spee-orbital-cabin-v226.mjs
node --test tools/spee-preview/verify-orbital-cabin-view.mjs
```

La simulation passe par les 16 fiches de transport UD-4L et UD-4S et les 225 liaisons entre 15 ancrages sur la configuration à douze places. Le contrôle 3D vérifie 24 rayons sur les quatre écrans de service et 76 points de commande en portrait et paysage en incluant les lecteurs des dix banquettes. Au pas de 100 ms sur les trajets observés, le regard dispose d’au moins 80 mm devant l’œil. Les quatre caméras d’inspection visent chacune leur guide de roue.

Le parcours navigateur utilise une session Chromium éphémère, `game.html?qa&streaming&lang=fr`, une nouvelle carrière, un vrai lancement du Cheyenne et des rechargements de page pendant la relève et le diagnostic. Il utilise l’URL du serveur local dans `BASE_URL`, le chemin de Chromium dans `CHROMIUM` et le module Playwright dans `PLAYWRIGHT_MODULE` si nécessaire.

```sh
BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-orbital-cabin-browser.mjs /tmp/qa-cabine
```

La marche, les changements d’appui et les gestes de relève restent animés de façon procédurale. Les tests de visibilité contrôlent les rayons de caméra et les plans d’écran sur des trajets échantillonnés. Ils ne constituent pas une certification du volume complet des mains, des épaules ou du matériel dans chaque pose. Un tir en soute ou un déploiement du blindé en vol n’est pas autorisé. Le maintien de formation et l’équipage se limitent au quart de bord. Le déclenchement d’une autre manœuvre demande de reprendre le siège pilote.
