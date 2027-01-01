# V226 — Disques, éclipses et anneaux

## Trajet optique

`objectsAt` fournit les centres en mètres depuis l'œil, les axes des pôles, les méridiens d'origine et la direction de l'étoile depuis chaque corps. Appeler `createSolarSky(T,scene)`, puis `update(f)` avant `stage.update(f)` à chaque image. Les coordonnées restent en double précision jusqu'à la conversion en directions et rapports de distances. Le pilote voit les directions du repère ouest, haut, nord après rotation de la caméra.

- Le rayon apparent vaut `asin(rayon / distance)`. Les tangentes de la sphère bornent son rectangle, y compris au bord du champ. L'intersection du rayon de vue restitue la normale et la phase. Une source sous le pixel répartit son énergie sur les échantillons voisins.
- Les corps entrants sont triés du plus éloigné au plus proche sans réordonner le catalogue. Le lot opaque des disques passe après les étoiles, à −4200. Il ne lit et n'écrit aucune profondeur. La couverture des bords et la transmission de la poussière utilisent le mélange de couleurs.
- Les tuiles portent le globe courant. Ses anneaux proches ont leur propre lot à −1001. Ils testent leur profondeur réelle contre le terrain avant la couche d'air. En transfert profond, `skipPrimary` rend au lot lointain le globe et ses anneaux. Il coupe le voile atmosphérique local.
- L'étoile prend la température du catalogue. Trois échantillons de corps noir à 610, 550 et 460 nm ont le Soleil à 5772 K comme point blanc. Le rapport d'éclairement utilise la luminosité relative et la distance au carré. La puissance affichée reste comprimée pour conserver le réglage de distance du moteur. La teinte agit sur les astres, les nuages et la lumière du terrain.
- La Terre emprunte les cartes jour, nuit et présence de terre du globe. La liaison se fait uniquement si son rayon projeté dépasse un pixel et si le disque peut être dans le champ. Les textures restent la propriété du globe. Sans cartes, le rendu utilise un océan procédural. Les autres mondes emploient leurs familles de couleurs, des cratères, des vents, des bandes et des calottes générées localement.

## Ombres

`f.sunFlux` mesure la fraction d'éclairement direct conservée à l'œil après occultation et traversée des anneaux. `f.sunVisible` y applique également l'horizon du corps local. `f.eclipse` conserve les masques de transit, la transmission, la teinte et l'éclairement relatif avant occultation.

Le recouvrement de deux disques utilise les aires des deux segments circulaires. Si plusieurs satellites passent ensemble, l'union des cordes sur 128 bandes évite de soustraire la même aire deux fois. Une éclipse totale en atmosphère laisse une couronne et une faible lueur diffuse.

Au sol, l'éclairage suit la position du joueur. Entre 0,1 % et 3,6 % du rayon au-dessus de la surface, `f.surfaceShadow` déplace progressivement le calcul d'ombre vers les points visibles des tuiles et de l'air. Un vaisseau au soleil peut donc voir l'ombre d'une lune traverser les nuages. Les émissions nocturnes et la chaleur de rentrée restent indépendantes.

La table d'anneaux est commune à la simulation et aux shaders. Les rayons sont en kilomètres depuis le centre. La somme des profondeurs optiques sur l'empreinte du pixel évite de faire clignoter les rubans fins. La lumière reçue dépend de l'angle d'incidence, du côté éclairé et de l'ombre portée du globe. Les zones de Cassini, d'Encke et de Keeler ont leur propre espacement.

## Vérification

- `node --test tools/spee-preview/verify-solar-sky.mjs` couvre les occultations, les anneaux, les 61 corps de Sol, les transferts profonds, le changement de température d'étoile, le redimensionnement et la libération des ressources.
- Avec le serveur de développement actif, `BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-solar-sky-browser.mjs /tmp/solar-sky` utilise le banc de vol WebGL 2. `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de choisir les exécutables de test. `SHOTS` accepte une sélection de noms séparés par des virgules. `TILES=0` ignore les vues nécessitant le terrain.
- Les vues de la Terre depuis la Lune, de Jupiter depuis Europe et de Saturne depuis Titan prennent les positions du catalogue à l'époque de jeu. Les transits de contrôle emploient aussi des alignements construits. Ils vérifient une géométrie donnée et ne prédisent aucune date réelle.

## Mesures

Les treize cas dédiés passent au sein d'un groupe de 113 tests. Le banc de 29 vues en 960 × 540 mesure le diamètre du Soleil à 330 pixels contre 330,16 prévus depuis la Terre et 366 contre 366,85 depuis Mercure, à deux champs de vision distincts. Avec le champ de vision réglé pour 308,57 pixels, Proxima et Sirius occupent 308 pixels chacune. Sur la vue d'éclipse partielle de contrôle, le rapport des pixels brillants est de 57,28 % pour une portion visible calculée de 57,56 %.

En lançant le même script avec `BENCH=before` puis `BENCH=after`, chaque série comprend trois parcours après l'échauffement. Le vaisseau reste à 115 000 km au-dessus de Saturne, par latitude 0,53 rad et longitude 0,89 rad. Les angles verticaux suivent successivement 63°, 55°, 49° et 70°. Les mesures en millisecondes par image incluent une lecture d'un pixel, après stabilisation des requêtes de tuiles. Le moteur de développement Vite est exécuté sous Chromium, Three.js r180 et WebGL 2 sur ANGLE SwiftShader en 384 × 216.

| Scène | Médiane | p95 | p99 | Appels |
|---|---:|---:|---:|---:|
| Basse, tuiles et air | 34,55 | 47,8 | 47,8 | 2 |
| Basse, avec disques et anneaux | 39,75 | 53,2 | 53,2 | 4 |
| Haute, tuiles et air | 79,35 | 129,7 | 129,7 | 2 |
| Haute, avec disques et anneaux | 81,10 | 105,6 | 105,6 | 4 |

Les deux dessins ajoutent ensemble 124 triangles et un volume RG8 de 48³ cellules, soit 221 184 octets pour le premier niveau. Les trois cartes de la Terre hors champ restent libres de liaison. Sur les autres planètes sans anneaux locaux, un seul dessin d'astres lointains est requis. La libération du banc laisse intactes les trois cartes empruntées et ramène le nombre de géométries à zéro.

Chaque ligne réunit douze mesures sur une machine partagée. Les deux percentiles supérieurs retiennent le même échantillon de ce court parcours. Leur variation ne démontre aucun gain de vitesse. Ce rendu logiciel ne sépare ni les durées CPU et GPU ni l'occupation physique de mémoire graphique. Il reste à comparer en jeu sur une carte graphique à la résolution de l'écran.

## Choix et limites

Le score de choix bénéfice × confiance / (effort + risque) vaut 5 × 0,95 / (3 + 2) pour les intersections analytiques instanciées et 4 × 0,85 / (3 + 2) pour les ombres partagées. Des sphères complètes avec plusieurs textures par satellite obtiendraient 2 × 0,65 / (5 + 3) à ces tailles angulaires. Ce sont des estimations de conception graduées de 1 à 5 avec confiance de 0 à 1.

Les globes restent sphériques et les anneaux plans. Les densités et teintes des grands rubans sont représentatives. Les halos de poussière lointains et les arcs discontinus ne sont pas simulés en détail. Des anneaux très ténus peuvent rester invisibles. Le tri par centre ne résout pas toutes les superpositions d'une lune au sein d'un anneau. L'ombre projetée sur chaque globe retient l'occulteur dominant. La couche d'air peut découper le Soleil avec quatre masques simultanés. L'éclairement à l'œil tient compte de l'ensemble des masques.

Les valeurs de rayon et les repères des anneaux s'appuient sur les tables du Planetary Data System pour [Saturne](https://pds-rings.seti.org/saturn/saturn_rings_table.html), [Uranus](https://pds-rings.seti.org/uranus/uranus_rings_table.html), [Neptune](https://pds-rings.seti.org/neptune/neptune_rings_table.html) et [Jupiter](https://pds-rings.seti.org/jupiter/jupiter_rings_table.html). Le moteur utilise [InstancedBufferGeometry](https://threejs.org/docs/pages/InstancedBufferGeometry.html) et [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html). Les effets et textures procédurales sont locaux.
