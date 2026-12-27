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

La Terre : `python3 -I build_earth.py <sources> earth ../../src/spee/game/earth-data.mjs`. Sources (NASA GIBS, Natural Earth, Terrarium) et licences : `docs/spee/SPEE_USCM_V223_TERRE.md`.
