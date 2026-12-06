/** Twenty measured additional drawings for five existing specimens.
 * Original tool PNG bytes remain unchanged. Full physical textures are distinct
 * from cell-local geometry and Six's logical256x256 neutral reference.
 * Identity/edition continuity is documented without canonical1:1 certification.
 * One attempted continuation target produced no drawings and was not repeated;
 * an independently registered Boiler continuation was separately authorized.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const root = '/assets/openai/xeno-trials-v245/xeno/';
const definitions = [
  {
    "fighterId": "mire-v209-six",
    "profileId": "v209-six-line",
    "sourceFacing": 1,
    "file": "six-heavy-low-windup-atlas-v245.png",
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
    "continuityAtlas": "/assets/openai/xeno-trials-v244/xeno/six-lineage-anti-air-low-atlas-v244.png",
    "continuityStature": 450,
    "sha256": "71275f3ff1af20929984bd8526b956dcac6318fc921e53033e814c76572314ff",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.7320855458577474,
    "lowAlphaMassFraction": 0.003435888212299941,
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
          149,
          24,
          552,
          469
        ],
        [
          430,
          468
        ],
        [
          [
            330,
            467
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
          91,
          42,
          715,
          470
        ],
        [
          350,
          469
        ],
        [
          [
            517,
            468
          ]
        ],
        1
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
          129,
          24,
          639,
          482
        ],
        [
          430,
          481
        ],
        [
          [
            338,
            480
          ]
        ],
        1
      ],
      [
        "pose",
        "low",
        "windup",
        [
          768,
          512,
          768,
          512
        ],
        [
          108,
          119,
          595,
          481
        ],
        [
          350,
          481
        ],
        [
          [
            275,
            480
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
    "file": "stalker-anti-air-victory-atlas-v245.png",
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
    "continuityAtlas": "/assets/openai/xeno-trials-v244/xeno/stalker-heavy-intro-atlas-v244.png",
    "continuityStature": 460,
    "sha256": "97d83dfb48575b51fd0795b0a95ee9579213ade1a0df06e4fc5b5ff0ff27892b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.7016347249348959,
    "lowAlphaMassFraction": 0.005448941498909453,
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
          140,
          49,
          595,
          473
        ],
        [
          435,
          472
        ],
        [
          [
            360,
            471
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
          488
        ],
        [
          97,
          12,
          651,
          473
        ],
        [
          390,
          472
        ],
        [
          [
            254,
            471
          ]
        ],
        2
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
          144,
          46,
          618,
          471
        ],
        [
          426,
          469
        ],
        [
          [
            338,
            468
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
          488,
          768,
          536
        ],
        [
          115,
          24,
          585,
          495
        ],
        [
          415,
          493
        ],
        [
          [
            514,
            492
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
    "file": "boiler-low-passive-atlas-v245.png",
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
    "continuityAtlas": "/assets/openai/xeno-trials-v244/xeno/boiler-anti-air-low-atlas-v244.png",
    "continuityStature": 460,
    "sha256": "c91a192b5443a63b7227bee8da9f70b2dc86c4edf99fcf28b0af6a7e3e2f079e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.6959362030029297,
    "lowAlphaMassFraction": 0.004162281109937417,
    "limitations": [
      "existing-source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "no-local-primary-franchise-pixel-certification"
    ],
    "frames": [
      [
        "pose",
        "low",
        "windup",
        [
          0,
          0,
          768,
          512
        ],
        [
          64,
          79,
          629,
          468
        ],
        [
          400,
          467
        ],
        [
          [
            318,
            466
          ]
        ],
        1
      ],
      [
        "pose",
        "low",
        "recovery",
        [
          768,
          0,
          768,
          512
        ],
        [
          60,
          64,
          615,
          467
        ],
        [
          410,
          466
        ],
        [
          [
            301,
            465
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
          70,
          86,
          609,
          446
        ],
        [
          400,
          445
        ],
        [
          [
            332,
            444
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
          46,
          55,
          673,
          449
        ],
        [
          510,
          448
        ],
        [
          [
            510,
            447
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "royal-guard",
    "profileId": "castes-game_avp_capcom_royal_guard",
    "sourceFacing": 1,
    "file": "royal-guard-anti-air-low-atlas-v245.png",
    "statureHeight": 508,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_avp_capcom_royal_guard.png",
      "sha256": "f8678cd4d343ec643c79791258fc4d25540aba43de40fc4b20ae720818b04cd3",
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
    "sourceWork": "Alien vs. Predator · Capcom arcade (1994), supplied project interpretation",
    "sourceStatus": "fan-made-user-import-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://www.spriters-resource.com/arcade/alienvspredator/asset/55355/",
        "access": "search-index-only-page-unavailable",
        "role": "Edition-specific Royal Guard sprite-sheet listing; exact supplied palette/crown are not certified by this listing."
      },
      {
        "url": "https://crazykong.com/manuals/AlienvsPreditor.man.pdf",
        "access": "search-index-only",
        "role": "Original Capcom 1994 arcade-manual context."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v241/xeno/royal-guard-presentations-guard-atlas-v241.png",
    "continuityStature": 508,
    "sha256": "71814d2d187a1571d74719a63819e5af37c3c440dda1d49e3a92e94d9bacf3c6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.6679236094156901,
    "lowAlphaMassFraction": 0.005950221938255258,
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
          126,
          50,
          593,
          486
        ],
        [
          450,
          485
        ],
        [
          [
            385,
            484
          ]
        ],
        2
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
          95,
          24,
          664,
          483
        ],
        [
          395,
          482
        ],
        [
          [
            240,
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
          768,
          512
        ],
        [
          92,
          36,
          629,
          488
        ],
        [
          447,
          487
        ],
        [
          [
            347,
            486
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
          74,
          103,
          676,
          483
        ],
        [
          410,
          482
        ],
        [
          [
            287,
            481
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "razor-claws",
    "profileId": "castes-game_avp_capcom_razor_claws",
    "sourceFacing": 1,
    "file": "razor-claws-anti-air-low-atlas-v245.png",
    "statureHeight": 497,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_avp_capcom_razor_claws.png",
      "sha256": "a1d024f5a20e4a7210b7f77f011ed2f81e6a177ba787afd07a430b5cd71d1987",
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
    "sourceWork": "Alien vs. Predator · Capcom arcade (1994), supplied project interpretation",
    "sourceStatus": "fan-made-user-import-identity-preserved",
    "franchiseReferences": [
      {
        "url": "https://www.spriters-resource.com/arcade/alienvspredator/asset/102110/",
        "access": "search-index-only",
        "role": "Edition-specific Razor Claws sprite-sheet listing."
      },
      {
        "url": "https://www.toyark.com/2017/07/21/sdcc-2017-neca-official-images-info-alien-vs-predator-arcade-figures-263208",
        "access": "search-index-only",
        "role": "Report of licensed NECA arcade-appearance figure references; a figure is not the game animation."
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v241/xeno/razor-claws-presentations-guard-atlas-v241.png",
    "continuityStature": 497,
    "sha256": "b9b98e3b555f95a11b50375bfcaf99cc3bf881d400c2ac21a1156d842aa00a86",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "transparentFraction": 0.6712741851806641,
    "lowAlphaMassFraction": 0.004618978148608007,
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
          138,
          45,
          590,
          490
        ],
        [
          400,
          489
        ],
        [
          [
            288,
            488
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
          82,
          14,
          670,
          489
        ],
        [
          350,
          489
        ],
        [
          [
            205,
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
          129,
          18,
          644,
          476
        ],
        [
          390,
          475
        ],
        [
          [
            255,
            474
          ]
        ],
        2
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
          66,
          90,
          667,
          477
        ],
        [
          330,
          476
        ],
        [
          [
            205,
            475
          ]
        ],
        1
      ]
    ]
  }
];
export const XENO_TRIALS_PAINTED_XENO_FRAMES_V245 = freeze(definitions.flatMap(definition =>
  definition.frames.map(([kind, action, phase, sourceRect, alphaBounds, pivot, supports, cutEdgeAlphaMax]) => ({
    id: `v245-${definition.fighterId}-${action ? `${action}-${phase}` : kind}`,
    fighterId: definition.fighterId, profileId: definition.profileId, variant: null,
    kind, action, phase, path: root + definition.file, sha256: definition.sha256,
    sourceWidth: definition.sourceWidth, sourceHeight: definition.sourceHeight, sourceRect, alphaBounds,
    rootX: pivot[0], rootY: pivot[1], supports, statureHeight: definition.statureHeight,
    sourceFacing: definition.sourceFacing, canonExact: false, visualRevision: 245,
    referenceSource: definition.referenceSource, sourceWork: definition.sourceWork, sourceStatus: definition.sourceStatus,
    franchiseReferences: definition.franchiseReferences, limitations: definition.limitations,
    continuityAtlas: definition.continuityAtlas, continuityStature: definition.continuityStature,
    alphaThreshold: 16, supportAlphaMin: 128, cutEdgeAlphaMax,
    transparentFraction: definition.transparentFraction, lowAlphaMassFraction: definition.lowAlphaMassFraction
  }))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V245 = freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V245.map(frame => frame.path))]);
export const XENO_TRIALS_PAINTED_XENO_PRODUCTION_V245 = freeze({
  producedDrawings: 20, producedPngs: 5,
  unproduced: ['grid'].map(fighterId => ({
    fighterId, status: 'no-drawing-produced', attemptedOnce: true, retryAttempted: false,
    producedDrawings: 0, provenance: 'private-production-review'
  }))
});
