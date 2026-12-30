# Modèles 3D de USCM : The Perpetual Conquest

Les fichiers de `models/` sont produits par ces scripts ; ne pas les retoucher à la main. Il faut Python avec `bpy` (Blender 5.3), et `@gltf-transform/core`, `/extensions`, `/functions` et `meshoptimizer` installés hors du dépôt.

```
python human_dress.py male   <cache-male.blend>      # corps CC0 habillé par simulation
python build_humans.py male  <cache-male.blend>      # -> models/human-male.glb
python human_face_maps.py male <cache-male.blend>    # -> models/face-male-{a,b,n}.webp
python build_apc.py ; python build_dropship.py ; python build_loader_sentry.py ; python build_weapons.py
GLTF_TOOLS=<dossier npm> node pack.mjs models/*.glb  # compression et versions allégées
```

Même chose avec `female`. Les corps de départ (Human Base Meshes, Blender Studio, CC0) se téléchargent à part ; indiquer le fichier `.blend` dans la variable `HUMAN_BASE_MESHES`.

Mètres, avant +Z, haut +Y. Origine d'une arme : sa poignée. Sources, licences et écarts : `docs/spee/SPEE_USCM_V195_MODELES_REFERENCES.md`.

## Articulations du P-5000 avec Blender 4.3

Le flux Python/bpy 5.3 ci-dessus reste le flux habituel. Le P-5000 articulé peut aussi être exporté avec Blender 4.3.2 ; les différences de matériaux des découpes et de tessellation de ses chanfreins demandent alors de conserver les surfaces de l'asset livré au commit `ee3c7cc8`. Le transfert utilise uniquement cette référence locale et le nouveau rig. Il conserve les nouveaux pivots, noms de pièces et ancrages, puis répartit les triangles d'origine avec leurs matériaux et leur occlusion ambiante. Les bras et le gyrophare sont repris intégralement.

Depuis la racine du dépôt, avec l'outillage glTF externe déjà installé et Three.js dans `tools/spee-preview/node_modules` :

```bash
P5000_BUILD=$(mktemp -d)
git show ee3c7cc8:tools/spee-assets/models/p5000.glb > "$P5000_BUILD/reference.glb"
blender --background --factory-startup --threads 4 --python tools/spee-assets/build_loader_sentry.py -- p5000
cp tools/spee-assets/models/p5000.glb "$P5000_BUILD/rig.glb"
GLTF_TOOLS=/chemin/outillage-gltf node tools/spee-assets/retain_loader_surfaces.mjs "$P5000_BUILD/reference.glb" "$P5000_BUILD/rig.glb" tools/spee-assets/models/p5000.glb
GLTF_TOOLS=/chemin/outillage-gltf node tools/spee-assets/pack.mjs tools/spee-assets/models/p5000.glb
```

`retain_loader_surfaces.mjs` refuse une référence écrasée, des ancrages absents, des axes de repos incompatibles, une affectation ambiguë, une surface distante de plus de 0,1 mm ou un changement du nombre de triangles d'une pièce. Son rapport JSON donne les distances et affectations. Le parcours Blender 4.3.2 → transfert → compression a été reproduit : 42 612 triangles du corps répartis sans ambiguïté, distance maximale de 6,49 µm, 55 324 triangles au total et 26 nœuds, dont quatre ancrages. Après compression, les positions au repos diffèrent de la référence de moins de 3,11 × 10⁻⁸ m ; les affectations de matériaux et les couleurs/AO sont conservées.

Les normales de la référence sont copiées avant compression. Le filtre Meshopt habituel les requantifie légèrement ; leur identité binaire après compression n'est pas garantie. Les boucles hydrauliques suivent encore la cuisse comme des pièces rigides : une marche de grande amplitude demanderait des flexibles déformables. Ces contrôles préservent l'asset existant ; ils ne certifient pas une géométrie canonique 1:1.

La Terre : `python3 -I build_earth.py <sources> earth ../../src/spee/game/earth-data.mjs`. Sources (NASA GIBS, Natural Earth, Terrarium) et licences : `docs/spee/SPEE_USCM_V223_TERRE.md`.

## Facehugger et tube de stase — passe Hadley du 29 décembre

Ces deux GLB peuvent être régénérés avec Blender 4.3.2. L’outillage externe utilisé pour la compression était glTF Transform 4.5.1 et meshoptimizer 1.3.0 ; aucun paquet n’est ajouté au runtime. Depuis la racine du dépôt :

```bash
PYTHONPATH=tools/spee-assets blender --background --factory-startup --threads 4 --python-use-system-env --python tools/spee-assets/build_brood.py -- facehugger
blender --background --factory-startup --python-expr "import sys;sys.path.insert(0,'tools/spee-assets');sys.argv=['build_interiors.py'];import build_interiors as b;b.reset();o=b.medlab_tank();b.export(o,'medlab_tank',export_extras=True)"
GLTF_TOOLS=/chemin/outillage-gltf node tools/spee-assets/pack.mjs tools/spee-assets/models/xeno-facehugger.glb tools/spee-assets/models/medlab_tank.glb
node --test scripts/verify-spee-xenos-v197.mjs scripts/verify-spee-hadley-v198.mjs
npm run test:film-pose --prefix tools/spee-preview
```

Le paramètre `export_extras=True` conserve la cavité dans le nœud `glass`. Les huit doigts possèdent chacun deux articulations supplémentaires ; les noms `leg0..7` et `tail0..8` restent compatibles. La pose contenue utilise la même échelle que la forme libre et teste la peau déformée, avec une réserve à l’intérieur du verre. Le meuble support est une adaptation de jeu distincte du canister mesuré. Les sources et limites restent dans le suivi V195, septième passe.

## Éléments iconiques USCM — passe du 29 décembre

Cette passe utilise Blender 4.3.2 et le même outillage externe de compression que la passe Hadley. Les exports ciblés préservent les autres GLB ; ils ne constituent pas une certification générale de fidélité.

```bash
blender --background --factory-startup --threads 2 --python tools/spee-assets/build_apc.py
blender --background --factory-startup --threads 2 --python tools/spee-assets/build_dropship.py
blender --background --factory-startup --threads 2 --python tools/spee-assets/build_loader_sentry.py -- ua571c
blender --background --factory-startup --threads 2 --python-expr "import sys;sys.path.insert(0,'tools/spee-assets');import build_weapons as b;b.reset();b.m314_motion_tracker()"
PYTHONPATH=tools/spee-assets blender --background --factory-startup --threads 2 --python-use-system-env --python tools/spee-assets/build_hand_welder.py
blender --background --factory-startup --threads 2 --python tools/spee-assets/build_xeno.py -- queen runner crusher
GLTF_TOOLS=/chemin/outillage-gltf node tools/spee-assets/pack.mjs tools/spee-assets/models/m577.glb tools/spee-assets/models/ud4l.glb tools/spee-assets/models/ua571c.glb tools/spee-assets/models/m314_motion_tracker.glb tools/spee-assets/models/uscm_hand_welder.glb tools/spee-assets/models/xeno-queen.glb tools/spee-assets/models/xeno-runner.glb tools/spee-assets/models/xeno-crusher.glb
npm run test:film-pose --prefix tools/spee-preview
node tools/spee-preview/audit-ud4l-cargo-clearance.mjs --require-fit
```

À la base `e48d838`, la dernière commande sortait avec le code 2. La neuvième passe reprend ensemble coque, plateforme et soute : **le contrôle géométrique strict sort désormais avec le code 0**, `GEOMETRY_CLEAR`, sur les trois exports courants. Le M577 garde ses octets et son échelle. Quatre roues sont supportées et 53 intervalles sont balayés conservativement contre les vrais triangles, avec une tolérance de support de 15 mm. Ce résultat valide ce chemin géométrique ; le contrôleur de chargement, la suspension, les verrous et la dynamique de transport restent à faire. Les nouvelles dimensions sont des adaptations du projet guidées par les vues HCG, sans cote canonique certifiée.

Le nouvel outil `uscm_hand_welder.glb` reprend l’enveloppe mesurée de l’accessoire conservé par [Propstore, lot 8 de 2021](https://ukm.propstoreauction.com/lot-details/index/catalog/299/lot/80214/Lot-8-ALIENS-1986-USCM-Hand-Welder). Les sections, détails et matériaux sont reconstruits d’après photographies, sans scan. Les marqueurs `grip_anchor` et `muzzle` sont exportés avec le modèle ; la soudure visible dépend d’un contact accepté par la simulation et d’une consommation de carburant. Le M314 utilise son propre GLB et un écran animé ; la tourelle garde son socle fixe et partage le même repère de bouche entre simulation et rendu. Les cotes produites par nos assets, les amplitudes d’animation et les réglages de gameplay restent distincts des mesures de sources.

Sources détaillées, variantes des douze modèles de créatures et limites : huitième passe dans `docs/spee/SPEE_USCM_V195_MODELES_REFERENCES.md`. Le pilote `tools/spee-preview/verify-iconic-browser.mjs` distingue les touches natives M/T des configurations de terrain et des rendus programmés ; il ne revendique ni campagne terminée, ni cadence GPU mesurée.


Les captures de casque sélectionnent désormais le pool de lampes du point de vue transmis, puis restaurent celui de la caméra principale, sans rejouer l’update du monde. Les tests de portée du callback couvrent aussi erreur et capture imbriquée. Le pilote navigateur contrôle les positions des vraies lampes pendant les captures et après restauration. `ICONS_ONLY=feeds` permet de limiter une revue supplémentaire aux flux vidéo, au poste APC et au vaisseau ; le rapport distingue ce périmètre du passage complet M/T/soudeur.

## Soute commune, hangars et Praetorian — neuvième passe

```bash
blender --background --factory-startup --threads 2 --python tools/spee-assets/build_dropship.py
blender --background --factory-startup --threads 2 --python-expr "import sys;sys.path.insert(0,'tools/spee-assets');import build_ud4l_interior as b;b.reset();b.export(b.ud4l_hold(),'ud4l_hold',export_extras=True)"
PYTHONPATH=tools/spee-assets blender --background --factory-startup --threads 2 --python-use-system-env --python tools/spee-assets/build_xeno.py -- praetorian
GLTF_TOOLS=/chemin/outillage-gltf node tools/spee-assets/pack.mjs tools/spee-assets/models/ud4l.glb tools/spee-assets/models/ud4l_hold.glb tools/spee-assets/models/xeno-praetorian.glb
node tools/spee-preview/audit-ud4l-cargo-clearance.mjs --require-fit
npm run test:film-pose --prefix tools/spee-preview
```

La soute utilise le même repère que l’extérieur et possède ses sièges rangés ; elle est ajoutée au vrai `buildDropship()` après son chargement. La plateforme n’est présente que dans l’extérieur. Le marqueur `cockpit_frame` garde les métadonnées `cockpitScale` et `cockpitSourceEye` ; l’intérieur reste à taille humaine. Le cache des machines conserve ces métadonnées et ses géométries partagées survivent aux sorties d’approche.

La variante Praetorian est explicitement celle de *Dark Descent*. Crâne et lames dorsales sont reconstruits d’après le visuel officiel du bestiaire Focus ; corps commun, matériaux et surfaces hors cadrage restent interprétés. Sa course reste bipède. Distinguer vues hors ligne des GLB et captures WebGL.

Le pilote `tools/spee-preview/verify-cargo-flight-browser.mjs` utilise `BASE_URL`, `PLAYWRIGHT_MODULE`, `CHROMIUM` et un dossier de sortie. Il sépare la pression native B des vues et des pas programmés. `verify-hangar-models.mjs` confronte les vrais modèles à la navigation et à l’architecture ; il ne remplace pas un contrôleur de chargement jouable.
