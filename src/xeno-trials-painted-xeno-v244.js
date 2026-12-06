/** Sixteen measured additional drawings for four existing specimens.
 * Original tool PNG bytes remain unchanged. Full physical textures are distinct
 * from cell-local geometry and Six's logical256x256 neutral reference.
 * Identity/edition continuity is documented without canonical1:1 certification.
 * Two attempted continuation targets produced no drawings and were not repeated;
 * independently registered Boiler and Stalker lots were separately authorized.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const root = '/assets/openai/xeno-trials-v244/xeno/';
const definitions = [
  {
    "fighterId": "rhino",
    "profileId": "pose-v94-kenner-rhino",
    "sourceFacing": -1,
    "file": "rhino-anti-air-passive-atlas-v244.png",
    "statureHeight": 500,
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
    "sourceWork": "Aliens — NECA Kenner Tribute Rhino Alien, original orange/black edition; project adaptation",
    "sourceStatus": "reference-guided-project-adaptation-v94-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://necaonline.com/2019/10/aliens-7-scale-action-figure-rhino-alien-kenner-tribute/",
        "access": "V243-edition-context-retained-current-web-access-blocked",
        "role": "Manufacturer edition; source project palette and sculpt interpretation remain pinned, not certified figure reconstruction."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v243/xeno/rhino-presentations-guard-anti-air-atlas-v243.png",
    "continuityStature": 523,
    "sha256": "329668c215acd85c8149cdcc0fd615acd0af20fed122712afbc219634690a709",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.5963592529296875,
    "lowAlphaMassFraction": 0.0024529189485379675,
    "limitations": [
      "existing-source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "no-local-primary-franchise-pixel-certification"
    ],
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
          81,
          11,
          693,
          487
        ],
        [
          476,
          487
        ],
        [
          [
            368,
            486
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "recovery",
        [
          768,
          0,
          768,
          512
        ],
        [
          47,
          25,
          697,
          487
        ],
        [
          483,
          486
        ],
        [
          [
            387,
            485
          ]
        ],
        1
      ],
      [
        "low",
        null,
        null,
        [
          0,
          512,
          768,
          512
        ],
        [
          36,
          113,
          673,
          443
        ],
        [
          440,
          442
        ],
        [
          [
            397,
            441
          ]
        ],
        1
      ],
      [
        "evade",
        null,
        null,
        [
          768,
          512,
          768,
          512
        ],
        [
          5,
          25,
          701,
          446
        ],
        [
          200,
          445
        ],
        [
          [
            200,
            443
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "mire-v209-six",
    "profileId": "v209-six-line",
    "sourceFacing": 1,
    "file": "six-lineage-anti-air-low-atlas-v244.png",
    "statureHeight": 450,
    "referenceSource": {
      "path": "/assets/openai/sprites/normalized/enemies/specimen-six-line-action-sheet-v56.png",
      "sha256": "be902ad624e15ace97da27e4983a2a685891e7e221cf72aef282485f06c7d858",
      "width": 256,
      "height": 256,
      "rect": [
        0,
        0,
        256,
        256
      ],
      "facing": 1,
      "textureWidth": 1024,
      "textureHeight": 1024
    },
    "sourceWork": "Aliens vs. Predator (2010), Specimen Six lineage: existing project adaptation",
    "sourceStatus": "project-six-lineage-adaptation-v209-identity-preserved",
    "franchiseReferences": [],
    "continuityAtlas": "/assets/openai/xeno-trials-v243/retries/specimen-six-line-presentations-guard-v243.png",
    "continuityStature": 519,
    "sha256": "20497428c563b50c5dfb4d59575fa81031e24bb015bc7ddd20c270f7b155ab18",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.8008435567220052,
    "lowAlphaMassFraction": 0.0031779514739843327,
    "limitations": [
      "existing-source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "no-local-primary-franchise-pixel-certification"
    ],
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
          196,
          80,
          572,
          487
        ],
        [
          466,
          486
        ],
        [
          [
            396,
            485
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
          98,
          21,
          590,
          490
        ],
        [
          356,
          489
        ],
        [
          [
            275,
            488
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
          175,
          73,
          660,
          485
        ],
        [
          444,
          484
        ],
        [
          [
            364,
            483
          ]
        ],
        1
      ],
      [
        "pose",
        "low",
        "contact",
        [
          768,
          512,
          768,
          512
        ],
        [
          94,
          148,
          663,
          481
        ],
        [
          360,
          480
        ],
        [
          [
            309,
            479
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "boiler",
    "profileId": "castes-game_acm_boiler",
    "sourceFacing": 1,
    "file": "boiler-anti-air-low-atlas-v244.png",
    "statureHeight": 460,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_acm_boiler.png",
      "sha256": "c1385916ec2e5bb3f1d6ff421f2a58850cb907697bdbcc7845d3b1f729f00ac1",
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
    "sourceWork": "Aliens: Colonial Marines (2013), supplied project interpretation of Boiler",
    "sourceStatus": "fan-made-user-import-boiler-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://toywiz.com/aliens-colonial-marines-xenomorph-boiler-alien-exclusive-action-figure/",
        "access": "V242-page-opened-local-image-download-403",
        "role": "Licensed Hiya edition context from retailer; no primary local game-model pixels obtained. Existing project yellow-green patches and skeletal anatomy retained."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/xeno/boiler-presentations-guard-atlas-v242.png",
    "continuityStature": 467,
    "sha256": "e3d4eda5c211f96bea42250e826752adad5304481ee4cb5a638149f069e396c8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.7152716318766276,
    "lowAlphaMassFraction": 0.003443470564614485,
    "limitations": [
      "existing-source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "no-local-primary-franchise-pixel-certification"
    ],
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
          86,
          29,
          601,
          493
        ],
        [
          450,
          492
        ],
        [
          [
            343,
            491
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
          68,
          6,
          698,
          493
        ],
        [
          390,
          492
        ],
        [
          [
            294,
            491
          ]
        ],
        4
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
          76,
          16,
          696,
          484
        ],
        [
          450,
          483
        ],
        [
          [
            341,
            482
          ]
        ],
        1
      ],
      [
        "pose",
        "low",
        "contact",
        [
          768,
          512,
          768,
          512
        ],
        [
          28,
          107,
          714,
          483
        ],
        [
          390,
          482
        ],
        [
          [
            269,
            481
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "stalker-arcade",
    "profileId": "castes-game_avp_capcom_stalker",
    "sourceFacing": 1,
    "file": "stalker-heavy-intro-atlas-v244.png",
    "statureHeight": 460,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_avp_capcom_stalker.png",
      "sha256": "e1e4fd52067a1d69b170935855f21ed6f38686fed8804c890bb961c67d6e5ad7",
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
    "sourceWork": "Alien vs. Predator — Capcom arcade (1994), Stalker: existing purple/gold project palette",
    "sourceStatus": "fan-made-user-import-stalker-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://scrollboss.illmosis.net/sprites.php?game=avp",
        "access": "V242-page-opened-image-download-blocked",
        "role": "Edition-specific sprite context retained; local project pixel-art palette is not certified original arcade extraction."
      },
      {
        "url": "https://www.spriters-resource.com/arcade/alienvspredator/",
        "access": "V242-search-index-only",
        "role": "Capcom arcade catalogue context, not primary pixels locally viewed."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/research/stalker-light-atlas-v242.png",
    "continuityStature": 482,
    "sha256": "5f541f5d26bebe03d535030099d55817abbf750d8dc099b7a59a85236decb882",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.7000261942545573,
    "lowAlphaMassFraction": 0.005595518000983042,
    "limitations": [
      "existing-source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "no-local-primary-franchise-pixel-certification"
    ],
    "frames": [
      [
        "pose",
        "heavy",
        "windup",
        [
          0,
          0,
          768,
          512
        ],
        [
          144,
          64,
          620,
          450
        ],
        [
          400,
          449
        ],
        [
          [
            363,
            448
          ]
        ],
        1
      ],
      [
        "pose",
        "heavy",
        "contact",
        [
          768,
          0,
          768,
          512
        ],
        [
          96,
          50,
          703,
          450
        ],
        [
          380,
          449
        ],
        [
          [
            216,
            448
          ]
        ],
        3
      ],
      [
        "pose",
        "heavy",
        "recovery",
        [
          0,
          512,
          768,
          512
        ],
        [
          147,
          34,
          622,
          466
        ],
        [
          410,
          466
        ],
        [
          [
            347,
            465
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
          94,
          9,
          564,
          472
        ],
        [
          380,
          471
        ],
        [
          [
            273,
            470
          ]
        ],
        3
      ]
    ]
  }
];
export const XENO_TRIALS_PAINTED_XENO_FRAMES_V244 = freeze(definitions.flatMap(definition =>
  definition.frames.map(([kind, action, phase, sourceRect, alphaBounds, pivot, supports, cutEdgeAlphaMax]) => ({
    id: `v244-${definition.fighterId}-${action ? `${action}-${phase}` : kind}`,
    fighterId: definition.fighterId, profileId: definition.profileId, variant: null,
    kind, action, phase, path: root + definition.file, sha256: definition.sha256,
    sourceWidth: definition.sourceWidth, sourceHeight: definition.sourceHeight, sourceRect, alphaBounds,
    rootX: pivot[0], rootY: pivot[1], supports, statureHeight: definition.statureHeight,
    sourceFacing: definition.sourceFacing, canonExact: false, visualRevision: 244,
    referenceSource: definition.referenceSource, sourceWork: definition.sourceWork, sourceStatus: definition.sourceStatus,
    franchiseReferences: definition.franchiseReferences, limitations: definition.limitations,
    continuityAtlas: definition.continuityAtlas, continuityStature: definition.continuityStature,
    alphaThreshold: 16, supportAlphaMin: 128, cutEdgeAlphaMax,
    transparentFraction: definition.transparentFraction, lowAlphaMassFraction: definition.lowAlphaMassFraction
  }))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V244 = freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V244.map(frame => frame.path))]);
export const XENO_TRIALS_PAINTED_XENO_PRODUCTION_V244 = freeze({
  producedDrawings: 16, producedPngs: 4,
  unproduced: ['mire-v210-scorched', 'mire-v210-predalien-avpr'].map(fighterId => ({
    fighterId, status: 'no-drawing-produced', attemptedOnce: true, retryAttempted: false,
    producedDrawings: 0, provenance: 'private-production-review'
  }))
});
