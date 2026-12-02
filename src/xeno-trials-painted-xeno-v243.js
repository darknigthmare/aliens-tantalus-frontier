/** Sixteen additional drawings for four exact existing specimens.
 * Unchanged native PNG bytes; full texture size and cell-local geometry remain
 * separate. Edition/neutral references pin identity, never certify canon 1:1.
 * Gorilla contributed zero drawings; an independent registered Smasher lot was
 * separately approved. Production details remain in private provenance.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const root = '/assets/openai/xeno-trials-v243/xeno/';
const definitions = [
  {
    "fighterId": "chrysalis",
    "profileId": "castes-game_avp_capcom_chrysalis",
    "sourceFacing": 1,
    "statureHeight": 360,
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v93/game_avp_capcom_chrysalis.png",
      "sha256": "616aeca6329e615cd42be6324d50de450d22b62d8950c7891acaf56e4a70abb7",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceWork": "Alien vs. Predator · Capcom arcade (1994), corrected project interpretation",
    "sourceStatus": "reference-guided-project-adaptation-v93-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://www.spriters-resource.com/arcade/alienvspredator/asset/55354/",
        "access": "page-and-sheet-opened",
        "role": "Community archive of the specific Capcom Chrysalis sprite sheet; corrected project gold shell and grey-green body remain the neutral identity."
      },
      {
        "url": "https://store.necaonline.com/blogs/news/shipping-this-week-it-accessory-set-and-alien-vs-predator-arcade-aliens-assortment-1",
        "access": "page-opened",
        "role": "Official 2019 arcade-appearance figure context; later Movie Deco is a different treatment and is not used as palette certification."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/xeno/chrysalis-low-select-atlas-v242.png",
    "continuityStature": 360,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-native-action-key-drawings-not-complete-animation"
    ],
    "file": "chrysalis-anti-air-intro-atlas-v243.png",
    "sha256": "4be35c3dce8fd8e936a9373700d51efea348fcee80663f2ca235d8913dfd3540",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.6628150939941406,
    "lowAlphaMassFraction": 0.003942096452701489,
    "frames": [
      [
        "pose",
        "anti-air",
        "windup",
        [
          0,
          0,
          768,
          512
        ],
        [
          56,
          144,
          704,
          481
        ],
        [
          440,
          480
        ],
        [
          [
            371,
            479
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "contact",
        [
          768,
          0,
          768,
          512
        ],
        [
          8,
          34,
          752,
          483
        ],
        [
          440,
          482
        ],
        [
          [
            272,
            481
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "recovery",
        [
          0,
          512,
          744,
          512
        ],
        [
          35,
          96,
          687,
          447
        ],
        [
          440,
          446
        ],
        [
          [
            314,
            445
          ]
        ],
        1
      ],
      [
        "intro",
        null,
        null,
        [
          744,
          512,
          792,
          512
        ],
        [
          14,
          86,
          721,
          445
        ],
        [
          464,
          444
        ],
        [
          [
            546,
            443
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "burster",
    "profileId": "castes-game_afe_burster",
    "sourceFacing": 1,
    "statureHeight": 438,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_afe_burster.png",
      "sha256": "b2db2418502099d9f2551434cf207ef72fe0a09dc68914fbc85e18705720ce13",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceWork": "Aliens: Fireteam Elite (2021) · supplied project interpretation",
    "sourceStatus": "fan-made-user-import-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://www.necaonline.com.au/products/aliens-fireteam-elite-burster-alien-7-action-figure",
        "access": "page-opened-image-url-opened-local-download-403",
        "role": "Licensed NECA Fireteam Elite Burster edition reference; figure articulation is not anatomical evidence for animation."
      },
      {
        "url": "https://www.aliensfireteamelite.com/en/releasenotes/",
        "access": "page-opened",
        "role": "Primary Cold Iron edition and Burster acid/explosion context; these drawings add no new ability or effect."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/xeno/burster-low-select-atlas-v242.png",
    "continuityStature": 438,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-native-action-key-drawings-not-complete-animation"
    ],
    "file": "burster-anti-air-intro-atlas-v243.png",
    "sha256": "20c6246dd1792fcdcc8a04e97896ce1b5fceffdd80400efffb06094f369bdf06",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.588464101155599,
    "lowAlphaMassFraction": 0.004573833283159097,
    "frames": [
      [
        "pose",
        "anti-air",
        "windup",
        [
          0,
          0,
          768,
          512
        ],
        [
          37,
          38,
          677,
          470
        ],
        [
          450,
          469
        ],
        [
          [
            201,
            468
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "contact",
        [
          768,
          0,
          768,
          512
        ],
        [
          8,
          38,
          738,
          471
        ],
        [
          450,
          470
        ],
        [
          [
            542,
            469
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "recovery",
        [
          0,
          512,
          768,
          512
        ],
        [
          38,
          35,
          704,
          463
        ],
        [
          450,
          462
        ],
        [
          [
            201,
            461
          ]
        ],
        1
      ],
      [
        "intro",
        null,
        null,
        [
          768,
          512,
          768,
          512
        ],
        [
          13,
          35,
          712,
          462
        ],
        [
          450,
          461
        ],
        [
          [
            150,
            460
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "smasher",
    "profileId": "castes-game_avp_capcom_smasher",
    "sourceFacing": 1,
    "statureHeight": 399,
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v92/game_avp_capcom_smasher.png",
      "sha256": "0efaa9b6afe6f817567725d7aae0b57c15093d1f68a8e480bb34ede566c7dee8",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceWork": "Alien vs. Predator · Capcom arcade (1994), corrected project interpretation",
    "sourceStatus": "reference-guided-project-adaptation-v92-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://scrollboss.illmosis.net/sprites.php?game=avp",
        "access": "page-opened",
        "role": "Community Capcom arcade sprite gallery with Smasher identity, used as edition context; neutral source pins the project olive/gold specimen."
      },
      {
        "url": "https://www.spriters-resource.com/arcade/alienvspredator/",
        "access": "page-opened-and-search-index",
        "role": "Specific Capcom arcade enemy roster lists Alien Smasher; not the similarly titled SNES or Jaguar games."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/xeno/smasher-low-select-atlas-v242.png",
    "continuityStature": 399,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-native-action-key-drawings-not-complete-animation"
    ],
    "file": "smasher-anti-air-intro-atlas-v243.png",
    "sha256": "d60b128b9f6c66a56ce59bedae06d51f41bdd1b9afb1e90d7e01c8326b8f7785",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.7484601338704427,
    "lowAlphaMassFraction": 0.004239966405400983,
    "frames": [
      [
        "pose",
        "anti-air",
        "windup",
        [
          0,
          0,
          768,
          512
        ],
        [
          88,
          141,
          624,
          489
        ],
        [
          420,
          488
        ],
        [
          [
            443,
            487
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "contact",
        [
          768,
          0,
          768,
          512
        ],
        [
          53,
          31,
          673,
          489
        ],
        [
          420,
          488
        ],
        [
          [
            421,
            487
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "recovery",
        [
          0,
          512,
          768,
          512
        ],
        [
          88,
          113,
          643,
          470
        ],
        [
          420,
          469
        ],
        [
          [
            441,
            468
          ]
        ],
        1
      ],
      [
        "intro",
        null,
        null,
        [
          768,
          512,
          768,
          512
        ],
        [
          48,
          106,
          635,
          470
        ],
        [
          420,
          469
        ],
        [
          [
            266,
            468
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "rhino",
    "profileId": "pose-v94-kenner-rhino",
    "sourceFacing": -1,
    "statureHeight": 523,
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/kenner-rhino-neca.png",
      "sha256": "056cff7c33e15760ea867185dba4228542eabc291328034d40246589180e7ce8",
      "width": 1310,
      "height": 1201,
      "rect": [
        0,
        0,
        1310,
        1201
      ],
      "facing": -1
    },
    "sourceWork": "NECA Aliens · Kenner Tribute Rhino Alien, first orange/black edition (2019 announcement)",
    "sourceStatus": "reference-guided-project-adaptation-v94-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://necaonline.com/2019/10/aliens-7-scale-action-figure-rhino-alien-kenner-tribute/",
        "role": "First orange/black NECA Kenner Tribute Rhino edition pinned by the neutral registry",
        "access": "access-blocked"
      },
      {
        "url": "https://www.actionfigureinsider.com/neca_toys-7-scale-action-figure-rhino-alien-kenner-tribute/",
        "role": "Manufacturer 2019 announcement reproduced; distinct from the later alternate palette",
        "access": "opened"
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/research/rhino-low-atlas-v242.png",
    "continuityStature": 427,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-native-action-key-drawings-not-complete-animation",
      "first-orange-black-neca-kenner-tribute-rhino-not-alternate-palette",
      "left-facing-source-and-output",
      "density-calibration-427-times-1536-over-1254-rounded-to-523"
    ],
    "file": "rhino-presentations-guard-anti-air-atlas-v243.png",
    "sha256": "c7f6d6ff0adba1635c188025f7a8aebca3e7e2ba7e931f405794eb91a2f0159f",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.5521202087402344,
    "lowAlphaMassFraction": 0.0013675471440153728,
    "frames": [
      [
        "intro",
        null,
        null,
        [
          0,
          0,
          768,
          484
        ],
        [
          51,
          16,
          759,
          475
        ],
        [
          404,
          474
        ],
        [
          [
            386,
            473
          ]
        ],
        1
      ],
      [
        "victory",
        null,
        null,
        [
          768,
          0,
          768,
          484
        ],
        [
          36,
          6,
          712,
          476
        ],
        [
          404,
          475
        ],
        [
          [
            362,
            474
          ]
        ],
        5
      ],
      [
        "guard",
        null,
        null,
        [
          0,
          484,
          752,
          540
        ],
        [
          30,
          145,
          742,
          502
        ],
        [
          404,
          501
        ],
        [
          [
            377,
            500
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "contact",
        [
          752,
          484,
          784,
          540
        ],
        [
          13,
          8,
          746,
          504
        ],
        [
          420,
          503
        ],
        [
          [
            292,
            502
          ]
        ],
        1
      ]
    ]
  }
];

export const XENO_TRIALS_PAINTED_XENO_FRAMES_V243 = freeze(definitions.flatMap(definition =>
  definition.frames.map(([kind, action, phase, sourceRect, alphaBounds, pivot, supports, cutEdgeAlphaMax]) => ({
    id: `v243-${definition.fighterId}-${action ? `${action}-${phase}` : kind}`,
    fighterId: definition.fighterId, profileId: definition.profileId, variant: null,
    kind, ...(action ? { action, phase } : {}), path: root + definition.file, sha256: definition.sha256,
    sourceWidth: definition.sourceWidth, sourceHeight: definition.sourceHeight, sourceRect, alphaBounds,
    rootX: pivot[0], rootY: pivot[1], supports, statureHeight: definition.statureHeight,
    sourceFacing: definition.sourceFacing, canonExact: false, visualRevision: 243,
    referenceSource: definition.referenceSource, sourceWork: definition.sourceWork, sourceStatus: definition.sourceStatus,
    franchiseReferences: definition.franchiseReferences, limitations: definition.limitations,
    continuityAtlas: definition.continuityAtlas, continuityStature: definition.continuityStature,
    alphaThreshold: 16, supportAlphaMin: 128, cutEdgeAlphaMax,
    transparentFraction: definition.transparentFraction, lowAlphaMassFraction: definition.lowAlphaMassFraction
  }))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V243 = freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V243.map(frame => frame.path))]);
export const XENO_TRIALS_PAINTED_XENO_PRODUCTION_V243 = freeze({
  producedDrawings: 16, producedPngs: 4,
  unproduced: [{ fighterId: 'gorilla', status: 'no-drawing-produced', attemptedOnce: true,
    retryAttempted: false, producedDrawings: 0, provenance: 'private-production-review' }]
});
