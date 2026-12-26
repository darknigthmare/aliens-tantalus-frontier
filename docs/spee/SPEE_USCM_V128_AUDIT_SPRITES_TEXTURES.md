# V128 — Audit structurel sprites et textures
Snapshot 12e03baa21a7dc634853d7774da26a33e18a566d; arbre récursif non tronqué: true. Inventaire par extension, sans décodage des images: {
  "truncated": false,
  "count": 4535,
  "ext": {
    "jpg": 361,
    "png": 3759,
    "webp": 74,
    "svg": 341
  },
  "bytes": 5113566228,
  "uniqueBlobs": 4189,
  "duplicatePaths": 346,
  "top": [
    [
      "assets/openai/sprites",
      1128
    ],
    [
      "modules/alien-isolation/v0.8",
      492
    ],
    [
      "modules/aliens-1986/v114",
      297
    ],
    [
      "assets/openai/hub",
      175
    ],
    [
      "assets/dlc/aliens-1986",
      163
    ],
    [
      "dlc/sea-of-sorrows-visual/sprites",
      152
    ],
    [
      "archives/dlc-hors-des-ombres-v010/original",
      149
    ],
    [
      "scripts/dlc/avp-2004",
      145
    ],
    [
      "dlc/sea-of-sorrows/reports",
      125
    ],
    [
      "archives/sea-sprites-recovery-20261126/sprites-complete",
      110
    ],
    [
      "dlc/fleuve-de-la-douleur/visual-v1",
      109
    ],
    [
      "assets/openai/stages",
      104
    ],
    [
      "assets/openai/equipment",
      101
    ],
    [
      "assets/openai/metroidvania",
      99
    ],
    [
      "assets/user/pack-v100",
      89
    ],
    [
      "assets/openai/xeno-trials-v209",
      86
    ],
    [
      "modules/alien-earth/v12",
      77
    ],
    [
      "assets/user/drive-v123",
      62
    ],
    [
      "assets/asphodele/v188",
      48
    ],
    [
      "modules/alien-blackout/assets",
      41
    ]
  ],
  "speeImages": 0
}
Les SHA identiques indiquent des contenus Git identiques, pas des doublons fonctionnels supprimables. Taille = somme des tailles Git déclarées, pas mémoire GPU ni taille de téléchargement. Les archives, LFS, spritesheets internes, dimensions, alpha, provenance, droits et qualité ne sont pas inspectés. Aucun asset certifié 1:1.
## Plan de production
Cartographier par identité Alien_Base et binding 2D; distinguer sprite, atlas, texture, icône, illustration, UI, VFX et référence. Inspecter dimensions, pivots, frames, alpha, palette, provenance et droits. Réutiliser uniquement assets compatibles et autorisés; sprite 2D ne constitue pas un modèle 3D. Produire textures PBR dédiées si nécessaire, vérifier UV, compression, mipmaps, budgets V06. Ne supprimer aucun fichier sur SHA seul. Tests visuels et non-régression 2D à exécuter. Aucun runtime ni asset modifié; V122 absent et Bible liens V105+ en attente.
