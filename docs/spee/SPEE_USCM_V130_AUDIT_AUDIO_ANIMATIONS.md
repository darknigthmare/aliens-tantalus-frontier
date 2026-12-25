# V130 — Audit structurel audio et animations
Snapshot 3e9366beacd3949947d6add92ca114c049e89a58; arbre Git récursif non tronqué: true. Inventaire par extension et noms de fichiers, sans décodage ni écoute:
{
  "truncated": false,
  "audio": 105,
  "ext": {
    "ogg": 17,
    "wav": 88
  },
  "bytes": 14756062,
  "unique": 104,
  "duplicatePaths": 1,
  "dirs": [
    [
      "assets/audio/sfx",
      86
    ],
    [
      "assets/audio/music",
      17
    ],
    [
      "dlc/sea-of-sorrows/reports",
      2
    ]
  ],
  "speeAudio": 0,
  "codeCandidates": [
    "src/alien3-audio-v105.js",
    "src/audio-assets-v77.js",
    "src/audio-cues-v188.js",
    "src/audio-music-v188.js",
    "src/audio-score-v132.js",
    "src/audio-themes-v188.js",
    "src/audio.js",
    "src/enemy-import-animation-data-v108.js",
    "src/enemy-import-animation-data-v114.js",
    "src/enemy-import-animation-data-v118.js",
    "src/enemy-import-animation-data-v122.js",
    "src/enemy-import-animation-v107.js",
    "src/human-patrol-animation-v133.js",
    "src/place-vfx-v188.js",
    "src/sprite-animation-runtime.js",
    "src/story-vfx-v188.js",
    "src/title-vfx-v188.js",
    "src/vfx-slots-v188.js",
    "src/vfx-v188.js",
    "src/xeno-trials-animation-coverage-v189.js",
    "src/xeno-trials-animation-coverage-v191.js",
    "src/xeno-trials-animation-coverage-v197.js",
    "src/xeno-trials-animation-coverage-v199.js",
    "src/xeno-trials-audio-v189.js"
  ]
}
Les SHA identiques indiquent des contenus identiques, pas des fichiers supprimables. Taille Git déclarée, pas mémoire runtime. Les archives, pistes intégrées, spritesheets, codecs internes, durées, droits et qualité ne sont pas inspectés. Les noms de modules ne prouvent pas leur fonctionnement.
## Plan
Lire modules audio/animation candidats, cartographier par identité et œuvre, distinguer ambiance, voix, musique, SFX, UI, VFX et clips. Vérifier droits, provenance, boucles, canaux, niveaux, événements, pivots, frames et rigs. Réutiliser uniquement contenu autorisé; profils 2D et 3D distincts. Priorité P0 hub, Marine, Silent Colony, portes, tracker, ambiance, créature; P1 véhicules et transitions; P2 espèces et colonies. Audio spatial, occlusion, mixage, sous-titres, alternatives visuelles, réduction flash. Tests import, synchronisation, reprise, mémoire, non-régression 2D. Aucun test ni asset produit. V122 absent et Bible liens V105+ en attente.
