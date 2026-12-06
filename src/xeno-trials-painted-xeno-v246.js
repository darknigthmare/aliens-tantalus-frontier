/** Additional measured drawings for exact existing project specimens.
 * Native PNG bytes remain unchanged. Physical texture dimensions are separate
 * from cell-local geometry and Six's logical256x256 neutral reference.
 * These identity/edition pins do not certify canonical1:1 fidelity.
 */
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const root='/assets/openai/xeno-trials-v246/xeno/';
const definitions=[
  {
    "fighterId": "mire-v209-six",
    "profileId": "v209-six-line",
    "variant": null,
    "file": "six-light-low-recovery-atlas-v246.png",
    "sha256": "664e569a6999fa46898970804e65832fbc91be7bfdb0b21ed7ddf95b6d071005",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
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
    "sourceStatus": "project-six-lineage-adaptation-v209-identity-preserved",
    "sourceWork": "Aliens vs. Predator (2010), Specimen Six lineage: existing project adaptation",
    "franchiseReferences": [],
    "continuityAtlas": "/assets/openai/xeno-trials-v245/xeno/six-heavy-low-windup-atlas-v245.png",
    "continuityStature": 450,
    "transparentFraction": 0.7559324900309244,
    "lowAlphaMassFraction": 0.002739077940668373,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "primary-reference-and-project-interpretation-distinguished"
    ],
    "frames": [
      [
        "pose",
        "light",
        "windup",
        [
          0,
          0,
          768,
          512
        ],
        [
          170,
          23,
          558,
          482
        ],
        [
          381,
          482
        ],
        [
          [
            332,
            481
          ]
        ],
        1
      ],
      [
        "pose",
        "light",
        "contact",
        [
          768,
          0,
          768,
          512
        ],
        [
          106,
          22,
          600,
          484
        ],
        [
          318,
          483
        ],
        [
          [
            267,
            482
          ]
        ],
        1
      ],
      [
        "pose",
        "light",
        "recovery",
        [
          0,
          512,
          768,
          512
        ],
        [
          169,
          23,
          559,
          490
        ],
        [
          386,
          490
        ],
        [
          [
            333,
            489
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
          512,
          768,
          512
        ],
        [
          93,
          125,
          544,
          490
        ],
        [
          303,
          489
        ],
        [
          [
            243,
            488
          ]
        ],
        0
      ]
    ]
  },
  {
    "fighterId": "royal-guard",
    "profileId": "castes-game_avp_capcom_royal_guard",
    "variant": null,
    "file": "royal-guard-low-passive-atlas-v246.png",
    "sha256": "32acfc2197b5013797264c9eed886208682af666cabe3548199c014fc9f586ec",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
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
      "facing": 1,
      "textureWidth": 1536,
      "textureHeight": 1024
    },
    "sourceStatus": "fan-made-user-import-identity-preserved",
    "sourceWork": "Alien vs. Predator · Capcom arcade (1994), supplied project interpretation",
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
    "continuityAtlas": "/assets/openai/xeno-trials-v245/xeno/royal-guard-anti-air-low-atlas-v245.png",
    "continuityStature": 508,
    "transparentFraction": 0.6836560567220052,
    "lowAlphaMassFraction": 0.004749447016987025,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "primary-reference-and-project-interpretation-distinguished"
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
          83,
          81,
          654,
          457
        ],
        [
          351,
          456
        ],
        [
          [
            351,
            455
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
          75,
          56,
          617,
          457
        ],
        [
          307,
          456
        ],
        [
          [
            310,
            455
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
          96,
          80,
          634,
          458
        ],
        [
          370,
          457
        ],
        [
          [
            347,
            456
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
          56,
          57,
          659,
          460
        ],
        [
          251,
          458
        ],
        [
          [
            253,
            457
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "razor-claws",
    "profileId": "castes-game_avp_capcom_razor_claws",
    "variant": null,
    "file": "razor-claws-low-passive-atlas-v246.png",
    "sha256": "79072c0851e5322d80acf540ef78fa279bcb0126d612dc36b8793bfbb2f5e27e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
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
      "facing": 1,
      "textureWidth": 1536,
      "textureHeight": 1024
    },
    "sourceStatus": "fan-made-user-import-identity-preserved",
    "sourceWork": "Alien vs. Predator · Capcom arcade (1994), supplied project interpretation",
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
    "continuityAtlas": "/assets/openai/xeno-trials-v245/xeno/razor-claws-anti-air-low-atlas-v245.png",
    "continuityStature": 497,
    "transparentFraction": 0.7061271667480469,
    "lowAlphaMassFraction": 0.003122155605738269,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "primary-reference-and-project-interpretation-distinguished"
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
          138,
          92,
          586,
          480
        ],
        [
          270,
          479
        ],
        [
          [
            266,
            478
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
          82,
          58,
          586,
          479
        ],
        [
          270,
          479
        ],
        [
          [
            222,
            478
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
          118,
          119,
          579,
          469
        ],
        [
          344,
          469
        ],
        [
          [
            295,
            468
          ]
        ],
        2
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
          52,
          94,
          592,
          469
        ],
        [
          200,
          469
        ],
        [
          [
            199,
            468
          ]
        ],
        1
      ]
    ]
  },
  {
    "fighterId": "stalker-arcade",
    "profileId": "castes-game_avp_capcom_stalker",
    "variant": null,
    "file": "stalker-low-guard-atlas-v246.png",
    "sha256": "d1d5222a276b16710e74b3ba80d8766475759ed530d5f6066272d7798e5d8fae",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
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
      "facing": 1,
      "textureWidth": 1536,
      "textureHeight": 1024
    },
    "sourceStatus": "fan-made-user-import-stalker-identity-preserved",
    "sourceWork": "Alien vs. Predator — Capcom arcade (1994), Stalker: existing purple/gold project palette",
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
    "continuityAtlas": "/assets/openai/xeno-trials-v245/xeno/stalker-anti-air-victory-atlas-v245.png",
    "continuityStature": 460,
    "transparentFraction": 0.693213144938151,
    "lowAlphaMassFraction": 0.0053609210545392414,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "primary-reference-and-project-interpretation-distinguished"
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
          159,
          113,
          625,
          464
        ],
        [
          449,
          463
        ],
        [
          [
            470,
            462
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
          0,
          768,
          512
        ],
        [
          72,
          111,
          626,
          464
        ],
        [
          354,
          463
        ],
        [
          [
            376,
            462
          ]
        ],
        3
      ],
      [
        "pose",
        "low",
        "recovery",
        [
          0,
          512,
          768,
          512
        ],
        [
          158,
          65,
          595,
          455
        ],
        [
          452,
          454
        ],
        [
          [
            515,
            453
          ]
        ],
        1
      ],
      [
        "guard",
        null,
        null,
        [
          768,
          512,
          768,
          512
        ],
        [
          95,
          9,
          565,
          455
        ],
        [
          403,
          454
        ],
        [
          [
            472,
            453
          ]
        ],
        4
      ]
    ]
  },
  {
    "fighterId": "mire-v209-neomorph",
    "profileId": "castes-film_neomorph_2017",
    "variant": null,
    "file": "neomorph-anti-air-passive-atlas-v246.png",
    "sha256": "0a46d0bfbfd4553dccf0c62eedc3f9b9b91d22fd26a654114359876430b6b3bf",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
    "statureHeight": 450,
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_neomorph_2017.png",
      "sha256": "0b1670263a48fb16f17e83adc3a3608eacba9f1f146818466e99f9cf1d4c1f84",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1,
      "textureWidth": 1536,
      "textureHeight": 1024
    },
    "sourceStatus": "native-generated-project-adaptation-identity-preserved",
    "sourceWork": "Alien: Covenant (2017) · adult Neomorph",
    "franchiseReferences": [
      {
        "url": "https://avp.fandom.com/wiki/Neomorph",
        "role": "Adult identity and organic anatomy; film/toy distinction",
        "access": "search-index"
      },
      {
        "url": "https://andrei_szasz.artstation.com/projects/nGnN4",
        "role": "MPC credited adult anatomy and proportion work",
        "access": "opened"
      },
      {
        "url": "https://www.avpgalaxy.net/alien-movies/alien-life-cycle/neomorph/",
        "role": "Final film adult versus early toy/concept dorsal spikes",
        "access": "search-index"
      }
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v241/research/neomorph-combat-atlas-v241.png",
    "continuityStature": 526,
    "transparentFraction": 0.5961678822835287,
    "lowAlphaMassFraction": 0.003646066641552306,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "primary-reference-and-project-interpretation-distinguished"
    ],
    "frames": [
      [
        "pose",
        "anti-air",
        "windup",
        [
          0,
          0,
          720,
          512
        ],
        [
          60,
          17,
          635,
          500
        ],
        [
          295,
          499
        ],
        [
          [
            315,
            498
          ]
        ],
        1
      ],
      [
        "pose",
        "anti-air",
        "recovery",
        [
          720,
          0,
          816,
          512
        ],
        [
          67,
          49,
          679,
          499
        ],
        [
          318,
          498
        ],
        [
          [
            327,
            497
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
          720,
          512
        ],
        [
          77,
          75,
          648,
          477
        ],
        [
          343,
          476
        ],
        [
          [
            360,
            475
          ]
        ],
        1
      ],
      [
        "evade",
        null,
        null,
        [
          720,
          512,
          816,
          512
        ],
        [
          39,
          49,
          734,
          469
        ],
        [
          222,
          468
        ],
        [
          [
            265,
            467
          ]
        ],
        1
      ]
    ]
  }
];
export const XENO_TRIALS_PAINTED_XENO_FRAMES_V246=freeze(definitions.flatMap(d=>d.frames.map(([kind,action,phase,sourceRect,alphaBounds,pivot,supports,cutEdgeAlphaMax])=>({
  id:`v246-${d.fighterId}-${action?`${action}-${phase}`:kind}`,fighterId:d.fighterId,profileId:d.profileId,variant:null,
  kind,action,phase,path:root+d.file,sha256:d.sha256,sourceWidth:d.sourceWidth,sourceHeight:d.sourceHeight,
  sourceRect,alphaBounds,rootX:pivot[0],rootY:pivot[1],supports,statureHeight:d.statureHeight,sourceFacing:d.sourceFacing,
  canonExact:false,visualRevision:246,referenceSource:d.referenceSource,sourceWork:d.sourceWork,sourceStatus:d.sourceStatus,
  franchiseReferences:d.franchiseReferences,limitations:d.limitations,continuityAtlas:d.continuityAtlas,
  continuityStature:d.continuityStature,alphaThreshold:16,supportAlphaMin:128,cutEdgeAlphaMax,
  transparentFraction:d.transparentFraction,lowAlphaMassFraction:d.lowAlphaMassFraction
}))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V246=freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V246.map(f=>f.path))]);
export const XENO_TRIALS_PAINTED_XENO_PRODUCTION_V246=freeze({producedDrawings:XENO_TRIALS_PAINTED_XENO_FRAMES_V246.length,producedPngs:XENO_TRIALS_PAINTED_XENO_ASSETS_V246.length});
