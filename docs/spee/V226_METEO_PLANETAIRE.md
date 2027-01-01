# V226 — Météo planétaire du vol libre

Le vol libre partage une colonne d’air continue depuis la VESTA jusqu’au sol. À une même date, sur un même relief, la descente, le Marine et le M577 traversent le même système météo. La [Bible](BIBLE_SPEE_USCM.md) demande de lier le terrain déterministe, les biomes et la météo. Cette extension des [atmosphères à cinq couches](V226_ATMOSPHERES.md) applique la cohérence orbite et sol de [GPU-06](SPEE_USCM_V58_PACK_03_RENDER_AAA.md).

## Piloter et se poser

Dans **Vol libre · planètes et étoiles**, le bandeau de vol indique le phénomène local. L’altitude, la lumière et le lieu de descente peuvent changer la visibilité. Le vent est pris en compte dans la vitesse relative à l’air utilisée pour la traînée dans `space-helm.mjs`. En assistance, une correction latérale compense une partie de la dérive. La descente guidée suit le couloir prévu. Elle reste traversable par mauvais temps.

| Monde et couche | Ce que l’équipage rencontre |
|---|---|
| Terre et profils d’eau admissibles | Brume de vallée, averses, neige en fonction de la température, humidité et givre résiduels |
| Mars | Soulèvement de poussière et horizon ocre, faible opacité des nuages de glace |
| Titan | Brouillard et averses de méthane de chute plus lente |
| Vénus | Voile soufré et gouttes dans la couche d’altitude. Elles s’évaporent avant le sol |
| Géantes | Bandes et courants rapides. Aucune pluie au sol |
| Corps sans air ou gaz à moins de 0,01 Pa | Aucune couche visible, précipitation ou force du vent |

L’option **Couches du ciel et météo planétaire** masque les enveloppes du ciel, les gouttes, les dépôts de surface et le brouillard des objets proches. Le calcul de vol, la brume axiale du terrain et la lecture des conditions restent actifs. En mode calme, le nombre de particules baisse de 32 %, leur vitesse est réduite et leurs traînées raccourcies. La météo n’impose aucune secousse de caméra ni aucun éclair.

## Origine et persistance

`src/spee/game/planet-weather.mjs` utilise le corps, sa graine, les angles en radians et la date simulée `stamp` en secondes depuis J2000. Le 1er juin 2183 sert d’origine de phase. Pour les bancs d’essai sans date, le repli est `time` en secondes. Les perturbations tournent en coordonnées cartésiennes du corps. Les tests couvrent les pôles, le méridien de changement de date et les grandes avances de temps.

- Le front large est commun au modèle de vol et au shader. À proximité, une perturbation plus courte et le relief modifient la couverture. Trois échantillons en amont estiment les apports marins et le soulèvement sur les versants. Le relief et le masque eau proviennent de la même source que les tuiles. Le détail local rejoint graduellement le front orbital.
- La température de surface estimée dépend de la latitude, du cycle diurne et de l’altitude. La pression et la température de la colonne physique restent celles du modèle atmosphérique. Le calcul du brouillard favorise les creux abrités et l’humidité résiduelle. L’extinction combine brouillard, nuages, poussière et précipitations.
- Le sol retient une fraction des précipitations présentes et de celles de 7, 19,5 et 45 minutes auparavant. Une reprise ou une accélération du temps recalcule ce dépôt à partir de la date déjà conservée, sans nouveau registre de sauvegarde. La température répartit le dépôt entre film liquide et givre. `planet-material.mjs` réemploie le grain filtré du terrain pour l’albédo et la rugosité jusqu’à 12,4 km. Les côtes, plans d’eau et hauteurs ne changent pas.

`airState(frame)` retourne `weather`, `cloud`, `visibilityM`, `windMps`, `turbulence` et `conditions`. La scène et les instruments relisent `f.air.conditions`. `kind` désigne la situation à hauteur d’observateur, `groundKind` celle sous la trajectoire, `phase` la famille de particules possible. Les intensités `cover`, `storm`, `precipitation`, `fog`, `wetness`, `frost` vont de 0 à 1. `wind` est le vecteur en m/s dans le repère ouest, haut, nord. `gustMps` donne une borne de rafale. `groundM`, `baseM` et `topM` sont mesurés au-dessus du rayon nominal.

## Rendu et limites

Le banc principal mélange du bruit volumique sur quatre orientations et échelles déformées. Le filtrage suit la taille du pixel. La longueur d’intégration proche est plafonnée lorsqu’un rayon rase la base du banc depuis l’intérieur. Cela atténue les sauts de luminance durant la descente. À l’horizon, le dernier échantillon de brume utilise la couleur de la surface après la même conversion d’affichage, y compris au niveau bas sans post-traitement.

`planet-precipitation.mjs` ajoute au maximum un appel de dessin. Les trois plafonds sont 896, 1 856 et 3 480 instances. Leurs graines occupent 55 680 octets, alloués à la première averse. L’origine du champ de particules est calculée en double précision dans le repère du corps. La direction apparente tient compte de la chute, du vent et du mouvement de l’observateur. Les instances sont testées contre la profondeur. Le brouillard des objets au sol respecte un brouillard de scène préexistant.

Les profils, l’advection et la température locale sont des approximations de jeu. Aucun bulletin météo réel n’est téléchargé. Les particules n’effectuent pas de collision individuelle avec les toits. L’observateur du site transmet `sheltered` sous le toit d’un hall. Dans ce cas, le champ de particules proche est masqué, y compris devant une ouverture. Les dépôts sont visuels et ne modifient pas les collisions. Les dommages, abris et protections des [incursions V175](V226_MILIEUX_HOSTILES.md) restent propres aux missions qui les définissent.

## Vérification

Depuis la racine, `node --test tools/spee-preview/verify-planet-weather.mjs` contrôle les champs, le catalogue, les gradients de terrain, les sauvegardes, les transitions de qualité et la libération des ressources. Pour Chromium, lancer Vite dans `tools/spee-preview`, puis `BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-planet-weather-browser.mjs /tmp/planet-weather`. Les variables `CHROMIUM` et `PLAYWRIGHT_MODULE` permettent de pointer vers les installations locales.

Le test démarre par le bouton de vol libre de `game.html?qa&lang=fr`. Le parcours de référence quitte la VESTA et engage la descente depuis le bouton d’action du HUD. Pour les autres sites, une nouvelle partie datée est chargée par le mode de vol. Les coordonnées sont des cibles de descente atteintes par la simulation. Les captures n’imposent aucune météo.

| Phénomène recherché | Corps | Latitude (rad) | Longitude (rad) | Date J2000 (s) |
|---|---|---:|---:|---:|
| Pluie | Terre | 0,1410771 | 2,1768147 | 5 787 993 600 |
| Neige | Terre | 1,0197250 | 1,3518147 | 5 787 981 120 |
| Poussière | Mars | 0,3454101 | −1,9481853 | 5 787 980 160 |
| Méthane | Titan | 0,1929575 | −0,8063706 | 5 787 999 360 |

## Charges mesurées

Le test de rendu alterne le précédent shader et le nouveau dans la même scène de développement, après deux paires d’échauffement. Les deux séries utilisent le même terrain et le même état de vol. La colonne précédente est sans particules ni brume des objets proches. La caméra, la date et la position restent fixes pendant quatre paires mesurées à chaque étape, en inversant l’ordre d’une paire à l’autre. Cinq étapes couvrent la VESTA, l’orbite, les nuages, le sol sec et la sortie sous la pluie. Les appels augmentent d’une unité uniquement sous la pluie. Les trois qualités passent de 53 à 54, de 65 à 66 et de 65 à 66 appels dans cette dernière vue.

| Qualité | Médiane avant et après (ms) | p95 avant et après (ms) | p99 avant et après (ms) |
|---|---:|---:|---:|
| Basse | 396,3 → 437,0 | 1 118,6 → 1 201,6 | 1 394,8 → 1 637,9 |
| Moyenne | 547,9 → 517,0 | 950,8 → 987,6 | 1 049,9 → 1 049,3 |
| Haute | 1 003,4 → 1 022,5 | 1 968,5 → 2 300,8 | 1 983,8 → 2 744,3 |

Chaque série comporte 20 images à 384 × 216 sous Chromium, Three.js r180, WebGL 2 et ANGLE SwiftShader. La lecture finale d’un pixel synchronise le rendu logiciel de la scène complète. La machine partagée exécutait d’autres scènes et des compilations pendant les mesures. Un premier essai séquentiel avec deux processus séparés produisait des écarts de médiane de 37 à 105 % selon le niveau. Même les paires alternées fluctuent selon la charge. Le p99 correspond ici au maximum observé. Ces valeurs ne permettent de conclure ni sur la fluidité du jeu avec un GPU physique, ni sur la répartition des temps CPU et GPU, ni sur la VRAM.

Un contrôle Node séparé sur 8 192 colonnes terrestres par série mesure la médiane de six séries après deux échauffements. Elle passe d’environ 0,52 à 6,31 µs par état avec le terrain procédural et de 0,33 à 3,16 µs avec une grille de hauteur synthétique de 1 024 × 512. La scène réutilise l’état de l’observateur pour le ciel, la brume et les éclairages.

La priorité de travail a été estimée par bénéfice × confiance / (effort + risque), avec des notes de 1 à 5 et une confiance de 0 à 1. Le champ météorologique daté obtient 5 × 0,95 / (3 + 2), les particules instanciées 4 × 0,9 / (2 + 2), une simulation complète de fluides 2 × 0,45 / (5 + 5). Les deux premières techniques permettent de relire une sauvegarde sans conserver d’historique de volume ni ajouter de dépendance.
