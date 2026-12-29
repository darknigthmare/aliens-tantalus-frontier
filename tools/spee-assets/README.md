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
