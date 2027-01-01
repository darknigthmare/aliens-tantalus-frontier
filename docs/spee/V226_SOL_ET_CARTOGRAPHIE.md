# Sol et cartographie terrestre · SPEE V226

Le catalogue décrit le Soleil, les huit planètes, Cérès, Pluton, Hauméa, Makémaké, Éris, Pallas, Vesta et 46 satellites. Au total, le moteur dispose de 62 corps. Les quatre géantes ont un niveau de référence à un bar. Le Soleil et les géantes ne sont pas déclarés praticables au sol. Les lunes retenues sont un échantillon documenté des systèmes planétaires.

## Utilisation par le jeu

- `src/spee/game/solar-system.mjs` expose `SOLAR_SYSTEM`, `solarBody(id)`, `solarPosition(body,t)`, `solarOffset(body,t)`, `solarVelocity(body,t)` et `gravityAt(body,h)`. Le Soleil reste à l'origine. Une position est héliocentrique et un décalage se mesure depuis le centre du parent. Les fonctions de trajectoire acceptent le corps ou son identifiant.
- Le temps compte les secondes depuis JD 2451545,0 TDB, soit le 1er janvier 2000 à midi. Le 1er juin 2183 à 0 h TDB correspond à JD 2518535,5. Le jeu n'applique ni temps de lumière ni conversion des secondes intercalaires. Un pas de vitesse est une différence centrée sur une seconde.
- Le repère inertiel est l'écliptique moyenne J2000. Le nord écliptique correspond à +Y, l'équinoxe à +Z et 90° vers l'est à +X. Les valeurs Horizons usuelles X, Y, Z deviennent Y, Z, X. Le rendu peut recentrer ces doubles auprès du pilote. Le noyau `core/spatial.mjs` reste propriétaire des cellules de haute précision.
- Dans le repère lié au corps, +Y est le nord, +Z le méridien origine et +X le méridien 90° est. Les interfaces de vol prennent les angles en radians, les longueurs en mètres, la pression en Pa et la masse en kg. Les tables d'entrée gardent les unités documentées par leurs sources.
- `surfaceFrame` et `genericRotation` donnent les trois axes locaux exprimés dans le repère inertiel. `globalDirection` et `localDirection` effectuent les deux changements de base. `spinVelocity` calcule la vitesse tangentielle relative au centre du corps. Un corps généré peut fournir son axe inertiel, son angle initial `prime` et sa période sidérale signée `rotationS`.
- Les rayons sont des moyennes. `mu` est le produit GM. Le champ `gravity` applique GM/r² sans correction centrifuge. La masse est déduite avec G = 6,67430 × 10⁻¹¹ SI. Faute de GM exploitable, Néréide, Kerbéros et Styx utilisent une densité provisoire de 1 000 kg/m³ et portent `massEstimated`.
- `atmosphere` contient une température et une pression de référence, un mélange molaire normalisé et une hauteur d'échelle isotherme RT/Mg. Les valeurs représentent les conditions de jeu. Les traces d'Io et d'Europe, les pressions saisonnières de Pluton et Triton et les mélanges des géantes sont particulièrement incertains. L'absence de colonne donne un vide effectif pour la simulation.

## Provenance et calcul orbital

Relevé de valeurs numériques publiques du 1er janvier 2027. Les tables ne contiennent ni moteur externe, ni noyau SPICE, ni illustration importée. Les ajustements locaux sont produits pour SPEE et s'exécutent hors ligne.

| Famille | Origine et transformation |
| --- | --- |
| Astre central, planètes et naines | [Paramètres physiques JPL](https://ssd.jpl.nasa.gov/planets/phys_par.html), [constantes astronomiques](https://ssd.jpl.nasa.gov/astro_par.html), [GM DE440](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/gm_de440.tpc). Les fiches [NASA Science](https://science.nasa.gov/solar-system/planets/), [Titan](https://science.nasa.gov/saturn/moons/titan/facts/), [Triton](https://science.nasa.gov/neptune/moons/triton/) et [Pluton](https://science.nasa.gov/dwarf-planets/pluto/facts/) servent d'échelle aux environnements. |
| Axes et rotation | [NAIF PCK00011](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc) et [temps sidéral USNO](https://aa.usno.navy.mil/faq/GAST). Pôles fixes et vitesse sidérale constante. Le modèle omet nutation, mouvement polaire et librations fines. `spin.measured` est faux sans solution de pôle. La rotation de plusieurs petites lunes est alors assimilée à la période orbitale. Hypérion et les petites lunes de Pluton peuvent avoir des rotations réelles très irrégulières. |
| Planètes | [Éléments moyens JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html) dans `solar-elements.mjs`. Solution de l'équation de Kepler dans `solar-orbits.mjs`. Les planètes internes raccordent les deux jeux de coefficients sur dix ans aux bornes de 1800 et 2050. Les géantes partent du jeu de longue durée. |
| Petits corps | [API SBDB](https://ssd-api.jpl.nasa.gov/doc/sbdb.html) version 1.3, numéros 1, 2, 4, 134340, 136108, 136199 et 136472. Éléments osculateurs JD 2461200,5, sauf Pluton à JD 2457588,5. `spkId` indique l'identifiant SBDB, `naif` conserve le code de rotation ou du système. |
| Satellites | [Paramètres physiques](https://ssd.jpl.nasa.gov/sats/phys_par/) et [éléments moyens JPL](https://ssd.jpl.nasa.gov/sats/elem/) dans `solar-satellites.mjs`. Écliptique, équateur du parent ou plan de Laplace selon la ligne. Les orbites régulières d'Uranus parcourent le sens rétrograde de son pôle IAU. |
| Calage et vérification | [Horizons](https://ssd.jpl.nasa.gov/horizons/) et [API publique](https://ssd-api.jpl.nasa.gov/doc/horizons.html), vecteurs géométriques `VECTORS` dans le plan `ECLIPTIC`, unités `KM-S`, centre `500@10` ou centre du parent. Les références conservent les positions en mètres et les vitesses en mm/s après permutation des axes et soustraction du parent. |

Le centre Terre–Lune est ramené à la Terre par le rapport de masse lunaire. Le même calcul s'applique à Pluton et Charon. Nix, Hydra, Kerbéros et Styx utilisent une orbite autour du barycentre de cette paire. La Lune terrestre utilise quarante composantes en arguments lunaires et solaires usuels. Les poids sont ajustés par moindres carrés aux vecteurs géocentriques échantillonnés tous les quatorze jours du 3 janvier 2100 au 3 janvier 2250. L'échantillon du 1er juin 2183 est explicitement exclu du calcul. Les [cycles lunaires NASA/GSFC](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html) donnent le contexte physique.

Les corrections cartésiennes de `solar-motion.mjs` additionnent une tendance et des composantes sinusoïdales choisies sur les résidus. Chaque fenêtre se raccorde progressivement sur ses premiers et derniers 5 %. Les échantillons des planètes internes couvrent 1975–2040 et 2150–2200 avec des pas de 12 à 60 jours. Pour les géantes et Pluton, une série barycentrique longue couvre 1850–2450 par pas de 90 à 150 jours. La fenêtre de campagne privilégie les centres planétaires sur 2134–2222 dans les limites publiées. Pour Neptune les données du centre finissent en 2199 et Pluton utilise le barycentre. Les trois naines transneptuniennes restantes utilisent 1975–2220 par pas de 140 jours.

Pour Cérès, Pallas et Vesta, `solar-belt.mjs` corrige d'abord la dérive de phase en prenant les vecteurs tous les 42 jours de 1975 à 2220. L'erreur spatiale résiduelle en km est ensuite interpolée sur douze points espacés de 84 jours. Une transition progressive couvre les 18 intervalles à chaque extrémité.

Pour les autres lunes, `solar-moon-corrections.mjs` interpole les corrections de phase, de normale et d'excentricité entre observations au lieu d'interpoler la position d'un satellite rapide. Les époques longues sont espacées de dix à vingt-cinq ans, avec des relevés trimestriels en 2029–2031 et 2176–2188 et un renfort mensuel en 2177–2186 pour les orbites les plus perturbées. Les dates effectivement couvertes varient selon le système. Les corrections restent constantes à chaque extrémité, le mouvement moyen continue. La gravité effective des anneaux et des petits satellites très proches a été approchée localement pour la conversion des états orbitaux.

Pour Janus, Épiméthée, Atlas, Prométhée, Pandore et Pan, la série Horizons disponible s'arrête avant la campagne. Les mouvements moyens ont été estimés sur les vecteurs de 2000 à 2050, espacés de 50 jours. Janus et Épiméthée partagent une vitesse moyenne de 518,291966° par jour et une libration ajustée de 2 919,84 jours. Les changements de vitesse entraînent un échange du rayon orbital environ tous les quatre ans. **Leur phase en 2183 reste une extrapolation.**

## Mesures de contrôle

`scripts/fixtures/solar-jpl-v226.mjs` contient 220 états pour 55 cibles, au 1er janvier à midi TDB de 2000, 2030 et 2179 puis au 1er juin 2183 à 0 h TDB. Ces trois dernières dates n'entrent pas dans le calage. J2000 sert aussi d'époque à de nombreux éléments. Vingt-quatre états supplémentaires de six lunes des anneaux portent sur 2000, 2019, 2030 et 2048. Toutes les cibles mobiles ont ainsi des contrôles. Le Soleil est fixe.

Les écarts ci-dessous sont les normes 3D arrondies en km par rapport au parent. Ils mesurent l'approximation du jeu à ces instants et ne bornent pas l'erreur sur toute une orbite.

| Cible | 1er janvier 2179 | 1er juin 2183 |
| --- | ---: | ---: |
| Mercure | 941 | 506 |
| Vénus | 1 111 | 951 |
| Terre | 1 940 | 724 |
| Lune depuis la Terre | 49 | 62 |
| Mars | 11 577 | 2 234 |
| Jupiter | 6 022 | 3 580 |
| Saturne | 5 618 | 1 937 |
| Titan depuis Saturne | 125 | 51 |
| Uranus | 201 | 169 |
| Neptune | 90 | 207 |
| Triton depuis Neptune | 90 | 35 |
| Pluton | 489 | 334 |
| Cérès, Pallas, Vesta | 1, 4, 1 | 20, 28, 17 |

La plus grande erreur relative des huit planètes aux quatre contrôles atteint environ 0,0051 %. Parmi les satellites vérifiables le 1er juin 2183, Styx atteint 2,98 % et Phœbé présente environ 49 637 km d'erreur absolue. La précision des petites lunes et des orbites excentriques est plus variable. Le moteur ne calcule pas les perturbations mutuelles en temps réel. Ces résultats conviennent au jeu et ne permettent pas de guider un véhicule réel.

## Terre, zones et altitude

`solar-geodesy.mjs` applique [WGS 84, ellipsoïde EPSG 7030](https://epsg.io/7030-ellipsoid). Le demi-grand axe vaut 6 378 137 m et l'inverse de l'aplatissement 298,257223563. `geodeticPosition`, `geodeticCoordinates`, `wgsCurvature` et `earthFrame` couvrent coordonnées géodésiques, coordonnées fixes terrestres, courbure et repère local est, nord, haut. Les pôles ont une longitude inverse conventionnelle de zéro. Les cas de test vont de −410 m à 35 786 km d'altitude.

La projection V224 reste en degrés et mètres vers l'est et le sud. La conversion tient compte des axes de `sol.mjs` et de la courbure locale de `earth/shapes.mjs`. Le repère de vol et les tuiles géométriques partagent une sphère de rayon moyen 6 371 008,4 m. Les altitudes cartographiques s'ajoutent à ce rayon. Elles ne constituent pas une hauteur ellipsoïdale corrigée du géoïde. La convention métrique WGS84 et les repères locaux ont été confrontés à la description du projet Earth Centralisations et au noyau spatial SPEE. Aucun code ni fichier externe de ce projet n'est inclus.

1. `rendering/globe-view.mjs` conserve les textures du [globe V223](SPEE_USCM_V223_TERRE.md). Le jeu les charge avec `loadEarth` puis peut attendre `prepareEarthMaps({quality})` dans `rendering/solar-maps.mjs`. Le décodage se fait à la demande. Un second appel au même niveau ou à un niveau inférieur réutilise la meilleure version disponible.
2. Les trois fichiers fournis par USCM sont issus de NASA Blue Marble et Black Marble via GIBS, de Natural Earth au 1/50 000 000 et du relief Terrarium de Mapzen via AWS Open Data. Voir `tools/spee-assets/build_earth.py`. Le canal rouge du fichier de données encode la racine carrée de l'élévation positive. On retrouve les mètres par arrondi de 8 800 × (rouge / 255)². Le bleu code les terres et le vert demeure réservé aux concessions.
3. `game/planet-maps.mjs` ne requiert ni DOM ni connexion. Les échantillons bilinéaires se situent au centre des pixels, du nord au sud. La longitude boucle à l'antéméridien. Les lignes hautes et basses de relief et de masque sont moyennées. Le trait de côte utilise une transition cubique de 128 à 255. La mer est à zéro. La bathymétrie et les altitudes négatives ne sont pas représentées.
4. Le jeu peut interroger `mapHeight`, `mapWater`, `mapColor` et `mapLights` ou emprunter les vues `mapTexture` RGBA8, `mapTextureNight` et `mapTextureLand` R8. Un corps sans atlas retourne `null` et garde le terrain procédural. Les vues sont partagées et ne doivent pas être détachées par transfert.
5. Une visite effective d'une zone V224 fournit `zone.raw.patch` à `captureEarthRelief`. La grille copie le relief déjà chargé sur 1 200 m dans les quatre directions, sans nouvelle requête. Chaque côté comporte 129, 193 ou 257 points. Le cache en mémoire garde quatre visites, remplace le même centre et raccorde les recouvrements du plus ancien au plus récent. Les bordures manquantes reprennent le relief précédent. Un îlot positif peut corriger un masque côtier trop grossier. La texture de couleur garde sa résolution mondiale.
6. Une nouvelle révision invalide les tuiles et le contact au sol ensemble. Les tests de tuiles vérifient cette transition à l'arrêt. Les visites ne créent pas un second stockage permanent de données cartographiques. Après rechargement, les zones retrouvent leur précision lors d'une nouvelle visite. La carte mondiale de 2 048 × 1 024 pixels décrit un relief moyen, avec un pas d'environ 19,5 km à l'équateur. Un sommet y apparaît lissé.
7. Le vol libre peut isoler une [grille locale de navigation](V226_RELIEF_VOL.md) des visites historiques. La grille active du vol est sérialisée avec la sauvegarde, y compris pour un redémarrage hors connexion. La [carte de surface](V226_CARTE_PLANETAIRE.md) matérialise son emprise.

## Contrôles de rendu et de coût

Trois tailles du jour sont prises en charge. La nuit plafonne à 2 048 pixels de large et la hauteur reste à 2 048. La mémoire ci-dessous compte uniquement les tableaux décodés conservés par le module, hors canevas temporaire, fichiers sources, textures GPU et géométrie. Quatre visites en qualité haute ajoutent environ 1,01 Mio.

| Qualité | Largeur jour | Mémoire | 50 000 lectures complètes | 61 positions |
| --- | ---: | ---: | ---: | ---: |
| 0 | 1 024 | 8,5 Mio | 75,9 ms | 0,599 ms |
| 1 | 2 048 | 16 Mio | 122 ms | 0,688 ms |
| 2 | 4 096 | 40 Mio | 35,7 ms | 0,175 ms |

Ces chiffres sont les médianes de trois passages par niveau après échauffement, dans Chromium WebGL2 via SwiftShader sur la machine de développement partagée. Les coûts varient avec la charge. L'ordre des résultats ne classe pas la puissance des niveaux. Le premier décodage de chaque niveau a pris environ 0,94 à 1,55 s lors de cette session. Il est donc à effectuer pendant l'entrée en vol. La mesure ne donne pas une cadence d'affichage matérielle.

Lecture réelle des trois images avec trois chargements et aucune erreur WebGL. L'Atlantique est à zéro, les Andes à 3 976 m au point vérifié, le Tibet à 4 954 m et le point de l'Himalaya à 6 017 m. Les lumières de Paris et Tokyo sont distinguées de l'océan. Les captures examinent l'Europe depuis l'orbite, les Andes et la côte méditerranéenne de nuit. Les vérifications de tuiles, d'atmosphère et de pilotage restent dans les lots correspondants.

Commandes depuis la racine du dépôt. Le navigateur suppose un serveur de développement Vite à l'adresse fournie par `BASE_URL` et Playwright accessible par le projet ou `PLAYWRIGHT_MODULE`.

```sh
node --test scripts/verify-spee-solar-system-v226.mjs scripts/verify-spee-planet-maps-v226.mjs
node --test scripts/verify-spee-sol-v223.mjs scripts/verify-spee-earth-*.mjs scripts/verify-spee-terrain-v226.mjs tools/spee-preview/verify-planet-tiles.mjs
BASE_URL=http://127.0.0.1:5187/ node tools/spee-preview/verify-solar-maps-browser.mjs
```

La vérification commune de ces suites Node a donné 86 tests réussis. L'épreuve navigateur réutilise la scène de développement `planet-lab.mjs` et le rendu du jeu. Elle contrôle les cartes et leurs coûts indépendamment du parcours de carrière.
