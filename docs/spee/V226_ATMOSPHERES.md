# V226 — Atmosphères et rentrée de la scène planétaire

## Du vol au sol

`src/spee/game/air-layers.mjs` produit le même état SI pour les instruments, le modèle de vol et les effets. `airState(frame)` lit l'altitude au-dessus du rayon nominal. La hauteur du terrain sert au masquage dans le rendu et à la [météo planétaire](V226_METEO_PLANETAIRE.md). Le calcul retourne pression en Pa, densité en kg/m³, température, vent et célérité en m/s, Mach, pression dynamique, couche, couverture, visibilité et deux facteurs bornés d'échauffement et de turbulence. Il ne pilote ni la caméra ni les commandes.

Sur Terre, la pression descend par intégration des gradients de température en altitude géopotentielle. À partir de 86 km, une table interpole le logarithme de la pression, la masse molaire et la température. Les transitions de couche de jeu sont continues en pression.

| Couche | Altitudes terrestres | Lecture en vol |
|---|---|---|
| Troposphère | 0 à 12 km | Brume du relief, bancs traversables autour du profil 1,18 à 4,4 km, cirrus de 7,8 à 11,4 km |
| Stratosphère | 12 à 50 km | Diffusion bleue et absorption de l'ozone centrées autour de 26 km |
| Mésosphère | 50 à 85 km | Voile glacé du crépuscule autour de 83 km |
| Thermosphère | 85 à 600 km | Lueurs nocturnes à 96 et 250 km, rideaux auroraux de 100 à 265 km |
| Exosphère | au-delà de 600 km | Globe, terminateur et liserés vus depuis l'espace |

Le catalogue fournit pression, gravité, composition, température et hauteur d'échelle. Les bandes des autres mondes suivent des profils de jeu adaptés à leur milieu. Les géantes partent du niveau de référence d'un bar. Mars reçoit des poussières et ses nuages ont une opacité plafonnée à environ 9 % de l'opacité terrestre. Les corps dépourvus de gaz renvoient `vacuum`, une pression et une densité nulles. En dessous de 0,01 Pa, les traces restent dans la colonne et aucun voile visible n'est dessiné.

Le front chaud apparaît sur Terre de 16 à 105 km selon l'altitude, la racine de la densité et le cube de la vitesse. Son axe suit le mouvement du véhicule. L'option de confort réduit sa luminance et sa vitesse de défilement sans changer les mesures. Le terme de chauffe sert d'indicateur de jeu. Sa valeur ne donne ni une température de coque ni une limite de sécurité.

## Rendu et budgets

`skyLighting` et `terrainLighting` alimentent les deux lampes planétaires et la brume axiale des tuiles. Le module `sky-shells.mjs` réemploie le Soleil de la scène et son rayon apparent. Latitude et longitude sont en radians, la longitude positive vers l'est. Le repère tangent local a X vers l'ouest, Y vers le haut et Z vers le nord. La météo se déplace dans le repère du corps. Un passage au méridien ne réinitialise pas le bruit.

Le shader `sky-scattering.mjs` calcule les intersections du rayon avec les enveloppes sphériques, en kilomètres pour les opérations GPU. Il intègre une diffusion simple approchée de Rayleigh et de Mie en RVB, l'absorption, les bancs et leur ombrage. Les rayons sous le terrain et hors de l'atmosphère sont écartés. Le test de profondeur est conservé. La couche proche écrit une profondeur de fragment pour le test sans remplacer la profondeur du sol. Le mélange prémultiplié tient compte de la conversion d'affichage. Aucune passe de brouillard globale n'est ajoutée.

| Qualité | Échantillons d'air | Banc principal | Aurores | Détails |
|---|---:|---:|---:|---|
| Basse | 3 | 1 | 2 | Couverture, limbe, chauffe et lueurs |
| Moyenne | 5 | 4 | 4 | Cirrus et glace haute |
| Haute | 9 | jusqu'à 9 | 8 | Ombres internes, variations fines et filtrage des bancs en orbite |

La colonne d'air utilise une primitive plein écran et un appel de dessin. Les précipitations locales ajoutent jusqu'à un appel. `sky-noise.mjs` génère localement un volume RG8 de 48³ voxels, soit 221 184 octets avant niveaux de filtrage. Ce volume partagé est alloué à la première atmosphère visible. Le seuil `atmosphere:false` coupe le dessin tout en gardant la colonne de vol. La destruction libère le tampon, les programmes et la texture.

## Vérification

- `node --test tools/spee-preview/verify-sky-shells.mjs` vérifie les valeurs SI, les profils du catalogue, les limites, le confort, les repères polaires, le bruit déterministe et le cycle de vie de la scène.
- Lancer Vite dans `tools/spee-preview`, puis `BASE_URL=http://127.0.0.1:5187/ TILES=1 node tools/spee-preview/verify-sky-shells-browser.mjs /tmp/sky-flight` depuis la racine. Le navigateur et Playwright peuvent être précisés avec `CHROMIUM` et `PLAYWRIGHT_MODULE`.
- Les 26 vues Chromium à 1 000 × 562 avec cartes et tuiles couvrent la descente, les trois qualités, la rentrée avec et sans réduction, le jour, la nuit, les aurores et six corps. Aucune erreur WebGL. Après destruction, trois compteurs sont à zéro pour les enfants de scène, les géométries et les textures.
- Enlever `TILES=1` et exécuter `BENCH=before` puis `BENCH=after` dans deux dossiers distincts pour isoler le coût de la couche sur une sphère de contrôle. Les JSON comparent la même route à 366, 26, 6 et 1,8 km. Une répétition d'échauffement précède les trois parcours mesurés.

La référence ci-dessous précède l'ajout de la [météo locale](V226_METEO_PLANETAIRE.md), qui dispose de mesures distinctes dans le parcours réel.

| Scène | Médiane | p95 | p99 | Appels |
|---|---:|---:|---:|---:|
| Basse, sphère seule | 11,2 | 27,9 | 27,9 | 1 |
| Basse, avec ciel | 46,9 | 62,2 | 62,2 | 2 |
| Haute, sphère seule | 9,4 | 28,2 | 28,2 | 1 |
| Haute, avec ciel | 192,7 | 258,2 | 258,2 | 2 |

Mesures synchronisées par lecture d'un pixel, en millisecondes par image. Chromium, Three.js r180, WebGL 2 sur ANGLE SwiftShader dans l'instance partagée, Vite de développement, 384 × 216. Chaque ligne contient douze valeurs. La petite série explique l'égalité des deux percentiles supérieurs. La lecture inclut soumission et attente du rendu logiciel. On ne peut pas isoler chronométrage CPU, temps GPU ni VRAM par ce moyen. Ces chiffres documentent une dépense de qualité sur cette machine. Une validation de fluidité exige un GPU physique à la résolution de jeu.

## Décisions et limites

L'étude de rendu a privilégié la diffusion sphérique calculée à partir du rayon réel, puis le volume de bruit réutilisable. Sur l'échelle interne de 1 à 5 et avec la confiance entre 0 et 1, le rapport bénéfice × confiance / (effort + risque) atteint 5 × 0,95 / (3 + 2) pour l'intégration sphérique et 4 × 0,90 / (2 + 2) pour le volume RG8. Ces scores de choix sont des estimations. Une table précalculée de diffusion multiple obtiendrait 3 × 0,6 / (5 + 4). Son recalcul par monde et son coût mémoire restent à évaluer.

Le modèle emploie des profils climatologiques de jeu et une approximation sphérique. Les aurores n'utilisent aucune donnée géomagnétique en direct. Les gaz diffusent la lumière une fois avec un terme ambiant, les ombres internes des bancs restent locales. À faible résolution, les couches vues tangentiellement peuvent encore présenter une marche d'un pixel et le niveau bas aplatit visiblement les nuages. Les données de terrain, les éclairages et le rendu des astres restent la responsabilité de la scène orbitale.

### Repères

- V20, axe E20-01 sur la continuité d'échelle. V58, lot GPU-06 sur le ciel et la météo. V131 sur le moteur planétaire.
- [NASA Glenn, modèle métrique de l'atmosphère](https://www.grc.nasa.gov/www/k-12/airplane/atmosmet.html) pour les relations de pression et de densité.
- [Bruneton, Precomputed Atmospheric Scattering](https://ebruneton.github.io/precomputed_atmospheric_scattering/) pour les notions de diffusion et de transmittance.
- [Three.js, ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) et [Data3DTexture](https://threejs.org/docs/pages/Data3DTexture.html) pour les interfaces WebGL 2.

Le code des effets et les volumes procéduraux sont locaux. Aucune texture de nuage, bibliothèque supplémentaire ou bande sonore n'est téléchargée par ce module.
