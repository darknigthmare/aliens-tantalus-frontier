# V226 — Relief du vol planétaire

## Origine et limites

Ce lot couvre le maillage, la hauteur de contact et le chargement du sol de l’astre actif. Il prolonge [V06](SPEE_USCM_V06_ENGINE_FLEET.md), [V25](SPEE_USCM_V25_TERRAIN.md), [PLN‑02, 03 et 07](SPEE_USCM_V59_PACK_05_PLANETES.md) et les constats de [V131](SPEE_USCM_V131_AUDIT_MOTEUR_PLANETAIRE.md). Le principe d’un globe qui se détaille pendant la descente figure également dans la note de conception SPEE de la [PR Yautja 484](https://github.com/darknigthmare/yautja-la-longue-chasse/pull/484). La réalisation utilise les modules USCM, sans transfert du code d’un autre jeu.

Le rayon du catalogue définit une sphère nominale. La Terre reprend les pixels disponibles dans le jeu, avec le relief mondial et les visites locales V224 transmis par `planet-maps.mjs`. Un pixel du relief mondial de 2 048 colonnes couvre environ 19,5 km à l’équateur. La précision numérique des contacts ne renseigne donc pas sur l’exactitude topographique. Les cartes locales précisent une région déjà visitée. Le relief de secours et les autres sols sont des créations procédurales. Les cratères, la couleur des minéraux, les fractures, le mouvement de l’eau et les bandes des géantes sont interprétés pour le jeu. Les géantes et les étoiles n’ont pas de terrain solide accessible. Ce lot ne simule ni ellipsoïde WGS84, ni hydrodynamique, ni grottes, ni modification du terrain par extraction.

## Contrat

- `src/spee/game/planet-terrain.mjs` fournit `terrainHeight(body,lat,lon)`, en mètres relatifs au rayon nominal. Les angles sont en radians, la longitude croît vers l’est. La hauteur de garde vaut `altitudeM - terrainHeight(...)`. La physique interroge directement cette fonction avant tout rendu.
- `terrainFrame(lat,lon)` donne les axes ouest, haut, nord dans le repère centré sur l’astre. Le nord correspond à +Y. Le méridien origine coupe l’équateur à +Z et 90° Est à +X. `terrainPoint`, `terrainCoordinates`, `terrainRelative` et `terrainNormal` permettent de reconstruire les positions, les pentes et la verticale. Les différences sont calculées en double avant l’envoi à WebGL.
- `src/spee/rendering/planet-tiles.mjs` expose `createPlanetTiles(T,scene,options)`. Le stade de vol appelle `update(frame)` après la mise à jour des matrices de la caméra. `stats()` donne les niveaux, le nombre de triangles et de raccords, les compteurs d’exclusion, les octets et les tâches. `invalidate()` libère l’astre courant. `dispose()` arrête aussi le traitement. `worker:false` permet le repli local. Le vol, les astres secondaires, l’atmosphère et les commandes restent dans leurs modules respectifs.

## Choix de rendu et de chargement

Les six faces, les identifiants de nœuds, le calcul d’erreur projetée et le cache viennent de `core/terrain.mjs`, `core/visibility.mjs` et `core/streaming.mjs`. La limite de visibilité de chaque calotte compare sa distance angulaire à la somme des horizons de l’observateur et du sommet maximum. Le volume de vue conserve l’épaisseur possible du sol. Le choix du niveau emploie la projection, une hystérésis, la vitesse et la direction du vol. Les collisions restent indépendantes du champ de vision.

Les paquets contiennent les positions à double précision, les normales des tangentes du relief, les couleurs linéaires, l’eau et les éclairages. Le cache est recréé en cas de changement de corps, de graine, de version de carte ou de grille. Le chemin du point de contact et les mailles provisoires nécessaires pour le fermer sont calculés immédiatement. Un parent reste affiché pendant le chargement de ses enfants. Le cache réordonne les demandes et annule les branches sorties du champ utile. Un worker de module transfère les tableaux procéduraux. Le repli sans worker et la Terre partagent la génération locale fractionnée pour conserver les vues de données dans leur propriétaire.

`planet-join.mjs` retrouve les échantillons des côtés dans les coordonnées entières du cube. La maille grossière relie ses triangles au bord plus fin, y compris entre deux faces et lors d’un raffinage incomplet. Les points communs reçoivent le même indice. Un seul maillage indexé porte les feuilles visibles. L’index et les normales restent stables tant que le choix des tuiles est inchangé.

Le matériau `MeshStandardMaterial` de Three.js r180 utilise une texture périodique mipmappée à projection triplanaire pour la matière, la rugosité de l’eau et les normales. Les coordonnées tournent avec l’astre. Les variations orientées de cette texture restent ancrées quand l’origine se déplace. Les couches de 64 m et de 4 m s’atténuent selon la taille de l’empreinte au pixel pour réduire le moiré pendant la descente. Le mode mouvements réduits fige le glissement de la vague. Le mode économe réduit les lectures de texture et filtre les détails plus tôt. Sur Terre, les couleurs, les éclairages de nuit et le masque continental sont lus séparément, avec correction des dérivées à l’antéméridien. Les changements de version de Three doivent revalider les points d’injection des shaders [MeshStandardMaterial](https://threejs.org/docs/#api/en/materials/MeshStandardMaterial) et [BufferGeometry](https://threejs.org/docs/#api/en/core/BufferGeometry). La version du moteur et sa licence MIT sont inchangées.

| Qualité | Grille finale | Feuilles visibles max. | Entrées LRU | Requêtes en cours ou en file max. | Capacité brute des paquets, octets | Géométrie, octets |
|---|---|---|---|---|---|---|
| 0 | 8 × 8 | 172 | 370 | 20 | 2 195 100 | 859 656 |
| 1 | 10 × 10 | 224 | 500 | 36 | 4 380 200 | 1 675 072 |
| 2 | 12 × 12 | 300 | 680 | 60 | 8 281 000 | 3 136 200 |

La capacité brute inclut le maximum des paquets de contact réservés. Les compteurs de géométrie mesurent les tableaux alloués. Les textures d’atlas prêtées, les mipmaps, les objets JavaScript, les copies GPU et les autres systèmes sont à comptabiliser séparément. `stats().textureBytes` indique les octets de base des textures du matériau, avant mipmaps.

## Contrôles reproductibles

```sh
node --test scripts/verify-spee-{terrain-v25,streaming-v26,visibility-v27,spatial-v23,renderer-v28,terrain-v226}.mjs tools/spee-preview/verify-planet-tiles.mjs
npm --prefix tools/spee-preview run dev -- --port 5187 --strictPort
# Dans un autre terminal, avec Playwright installé
node tools/spee-preview/verify-planet-tiles-browser.mjs /tmp/terrain
BENCH=main node tools/spee-preview/verify-planet-tiles-browser.mjs /tmp/terrain-local
BENCH=worker node tools/spee-preview/verify-planet-tiles-browser.mjs /tmp/terrain-worker
```

Le contrôle Node a passé 37 cas avec les modules de fondation. Il vérifie notamment les conversions à 1 cm, l’orientation des normales, une sphère à écart de 24 niveaux sans arête orpheline, les 62 corps solaires, les virages, l’annulation de demandes, le réemploi des index, la publication d’un relief et la libération des ressources. Le test de hauteur lance des rayons à 2 m du sol, sur cinq corps et les trois réglages. Le maximum observé sur les 120 points de cette recette est de 0,0612 mm. Des essais supplémentaires sur les petites lunes ont conduit à affiner le pas des mailles. Le test de changement de relief injecte une grille synthétique et l’efface après contrôle.

Le banc de vol WebGL2 sous Chromium vérifie 13 vues à 864 × 486, y compris l’arrivée nocturne, la Terre avec cartes, Mars, la Lune, Jupiter et Europe. Il contrôle la première image et le résultat après chargement, puis remplace la couleur de fond par du magenta pour révéler les trous durant cinq franchissements de pôles ou de faces. Les cinq lectures sont revenues sans pixel de fond et les ressources ont été libérées. Le build isolé Vite 7.2.2 produit le module de terrain et son worker séparé.

Les chronométrages utilisent trois passages de 18 vues lunaires à 384 × 216, sans couche d’atmosphère, avec la lecture d’un pixel pour synchroniser WebGL. Ils mesurent aussi l’attente de SwiftShader et la contention de cette machine partagée. Les deux modes peuvent achever des degrés de détail différents sur une trajectoire accélérée. Une carte graphique physique, la consommation GPU et la tenue thermique restent à mesurer.

| Traitement sur 54 images | Médiane soumission JS | Médiane synchronisée | p95 synchronisé | p99 synchronisé |
|---|---|---|---|---|
| Local, qualité 0 | 2,25 ms | 78,9 ms | 220,4 ms | 236,5 ms |
| Worker, qualité 0 | 2,90 ms | 196,8 ms | 335,3 ms | 460,0 ms |
| Local, qualité 2 | 2,60 ms | 120,6 ms | 217,6 ms | 262,5 ms |
| Worker, qualité 2 | 3,60 ms | 266,25 ms | 577,8 ms | 758,3 ms |

Sur le moteur de rendu logiciel du banc, le mode local termine ces images plus tôt. Le coût inclut ici la concurrence entre tâches de calcul et rastérisation CPU. Cela motive un repli explicite pour les contextes sans accélération. Le benchmark garde la possibilité de forcer chaque mode. L’essai initial du stade vide rendait zéro triangle et ne permet aucune comparaison de gain de débit.
