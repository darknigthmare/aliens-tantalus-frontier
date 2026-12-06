/** Twenty additional key drawings for five exact existing identities.
 * Native image_gen PNG files are copied byte-for-byte; no raster repairs.
 * Pose crops use measured gutters. Source interpretation is explicitly
 * separate from edition context and never certifies canonical 1:1 fidelity.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const root = '/assets/openai/xeno-trials-v247/xeno/';
const definitions = [
  {
    "fighterId": "runner",
    "profileId": "castes-film_runner_alien3_1992",
    "variant": null,
    "file": "runner-anti-air-passive-atlas-v247.png",
    "sha256": "19222d3f6d7900f2d757a7954b7505583cc0944f0bc67dfac065e909177a6ad4",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
    "statureHeight": 286,
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_runner_alien3_1992.png",
      "sha256": "f117c7ad0e6da9a02d3a4ce315066d75acfd67a909620f560ff6cd8c3d7b64b3",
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
    "sourceWork": "Alien 3 (1992)",
    "adaptation": "Existing supplied specimen and native game controls; no canonical one-to-one certification.",
    "franchiseReferences": [
      {
        "url": "https://propstore.com/product/alien-1992/lot-545-dave-jones-collection-production-made-castings-of-xenomorph-go-motion-puppet/",
        "access": "opened-v247",
        "role": "Production-made Alien3 puppet castings; sleek brown/gray anatomy context, not exact final animation pixels"
      }
    ],
    "transparentFraction": 0.8035793304443359,
    "lowAlphaMassFraction": 0.0024443549445770495,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "four-static-key-drawings-not-complete-animation",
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
          768,
          512
        ],
        [
          28,
          141,
          680,
          436
        ],
        [
          500,
          435
        ],
        [
          [
            289,
            434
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
          15,
          175,
          699,
          437
        ],
        [
          500,
          436
        ],
        [
          [
            236,
            435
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
          23,
          190,
          675,
          384
        ],
        [
          505,
          383
        ],
        [
          [
            555,
            382
          ],
          [
            657,
            382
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
          15,
          157,
          620,
          384
        ],
        [
          450,
          383
        ],
        [
          [
            393,
            382
          ]
        ],
        1
      ]
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v241/xeno/runner-low-anti-air-atlas-v241.png",
    "continuityStature": 286
  },
  {
    "fighterId": "ravager",
    "profileId": "castes-game_avp_extinction_ravager",
    "variant": null,
    "file": "ravager-low-passive-atlas-v247.png",
    "sha256": "400f96e8d2b20496733a652384e341b2aabd7d0837ac3de3392a1c10bbaa6b2a",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
    "statureHeight": 474,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_avp_extinction_ravager.png",
      "sha256": "7e2d1e236ef7de411c5458aee40520951c2c6dec2dc932a21164eea087738cbe",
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
    "sourceWork": "Aliens vs. Predator: Extinction (2003)",
    "adaptation": "Existing supplied specimen and native game controls; no canonical one-to-one certification.",
    "franchiseReferences": [
      {
        "url": "https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf",
        "access": "search-index-v247-open-and-shell-download-blocked",
        "role": "Original Extinction manual printed page25 names hull blades; source project palette remains adaptation"
      }
    ],
    "transparentFraction": 0.6968593597412109,
    "lowAlphaMassFraction": 0.0019487218415777947,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "four-static-key-drawings-not-complete-animation",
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
          32,
          29,
          697,
          474
        ],
        [
          450,
          473
        ],
        [
          [
            331,
            472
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
          32,
          25,
          711,
          474
        ],
        [
          430,
          473
        ],
        [
          [
            282,
            473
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
          32,
          128,
          652,
          475
        ],
        [
          450,
          474
        ],
        [
          [
            344,
            473
          ],
          [
            557,
            473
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
          20,
          86,
          678,
          472
        ],
        [
          440,
          471
        ],
        [
          [
            238,
            470
          ],
          [
            540,
            470
          ]
        ],
        1
      ]
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v241/xeno/ravager-presentations-low-atlas-v241.png",
    "continuityStature": 474
  },
  {
    "fighterId": "mire-v210-scorched",
    "profileId": "design-v210-scorched",
    "variant": null,
    "file": "scorched-light-low-atlas-v247.png",
    "sha256": "371be78759bc3541a3437e8d9b49dff3de309ef01c1fb7b6ec0c94aefdf18be9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
    "statureHeight": 460,
    "referenceSource": {
      "path": "/assets/openai/xeno-trials-v243/retries/scorched-presentations-guard-v243.png",
      "sha256": "cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab",
      "width": 631,
      "height": 600,
      "rect": [
        0,
        0,
        631,
        600
      ],
      "facing": 1,
      "textureWidth": 1262,
      "textureHeight": 1246
    },
    "sourceStatus": "native-generated-project-adaptation-identity-preserved",
    "sourceWork": "Alien: Romulus (2024) \u00b7 production-concept adaptation",
    "adaptation": "Existing supplied specimen and native game controls; no canonical one-to-one certification.",
    "franchiseReferences": [
      {
        "url": "https://store.necaonline.com/products/alien-romulus-ultimate-scorched-xenomorph-action-figure",
        "access": "opened-v247-product-images-accessible-through-search-shell-download-blocked",
        "role": "Licensed Romulus figure identity context, not film final-model or animation certification"
      }
    ],
    "transparentFraction": 0.7766431172688802,
    "lowAlphaMassFraction": 0.002673786202530548,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "four-static-key-drawings-not-complete-animation",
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
          96,
          24,
          616,
          475
        ],
        [
          380,
          474
        ],
        [
          [
            370,
            472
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
          52,
          41,
          679,
          475
        ],
        [
          340,
          474
        ],
        [
          [
            316,
            472
          ]
        ],
        0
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
          93,
          19,
          531,
          486
        ],
        [
          385,
          484
        ],
        [
          [
            347,
            482
          ]
        ],
        1
      ],
      [
        "low",
        null,
        null,
        [
          768,
          512,
          768,
          512
        ],
        [
          58,
          127,
          531,
          485
        ],
        [
          370,
          484
        ],
        [
          [
            320,
            482
          ]
        ],
        0
      ]
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v245/retries/scorched-anti-air-low-atlas-v245.png",
    "continuityStature": 460
  },
  {
    "fighterId": "mire-v209-blight",
    "profileId": "castes-game_pathogen_blight",
    "variant": null,
    "file": "blight-anti-air-passive-atlas-v247.png",
    "sha256": "79461ee26bfc1bea63506df866ba4288a64ea203950496ddd1fa642786271469",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
    "statureHeight": 463,
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_pathogen_blight.png",
      "sha256": "0a8080a14a63f942bea16b811e0d3050e37c2b71fc89a9d57e75955da66d9a3f",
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
    "sourceWork": "Aliens: Fireteam Elite \u2014 Pathogen (2022)",
    "adaptation": "Existing supplied specimen and native game controls; no canonical one-to-one certification.",
    "franchiseReferences": [
      {
        "url": "https://www.aliensfireteamelite.com/en/community/pathogen-deep-dive-an-exhilarating-new-story/",
        "access": "opened-v247-official-image-downloaded-and-viewed",
        "role": "Primary Cold Iron Pathogen2022 page and Blight pale/orange crested anatomy"
      },
      {
        "url": "https://www.aliensfireteamelite.com/images/uploads/2667899f22dfb1fad4d7924488543e91.jpg",
        "access": "downloaded-viewed-v247",
        "role": "Official in-game Blight photograph; image input only, not redistributed in public assets"
      }
    ],
    "transparentFraction": 0.4306100209554036,
    "lowAlphaMassFraction": 0.0060113341107948,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "four-static-key-drawings-not-complete-animation",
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
          768,
          512
        ],
        [
          75,
          21,
          750,
          491
        ],
        [
          400,
          490
        ],
        [
          [
            79,
            489
          ],
          [
            563,
            489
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
          7,
          102,
          702,
          491
        ],
        [
          370,
          490
        ],
        [
          [
            12,
            489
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
          74,
          76,
          661,
          449
        ],
        [
          390,
          448
        ],
        [
          [
            359,
            446
          ]
        ],
        2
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
          46,
          61,
          693,
          447
        ],
        [
          420,
          446
        ],
        [
          [
            51,
            446
          ]
        ],
        1
      ]
    ],
    "continuityAtlas": "/assets/openai/xeno-trials-v242/research/blight-light-atlas-v242.png",
    "continuityStature": 463
  },
  {
    "fighterId": "drive-v123-acm-crusher",
    "profileId": "pose-v123-drive-acm-crusher",
    "variant": null,
    "file": "drive-acm-crusher-heavy-guard-atlas-v247.png",
    "sha256": "c22c54ee1300c5453ec670ea83768b49ed7ef388c2369f26811fccf0312d8f32",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceFacing": 1,
    "statureHeight": 390,
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/acm-crusher.png",
      "sha256": "7c4ec54415712f6ff0a03cda10d39c04b5114ae4fdf75f52fb5d46d2fb21db25",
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
    "sourceWork": "Aliens: Colonial Marines (2013)",
    "adaptation": "Existing supplied specimen and native game controls; no canonical one-to-one certification.",
    "franchiseReferences": [
      {
        "url": "https://store.steampowered.com/app/49540/Aliens_Colonial_Marines_Collection/",
        "access": "edition-context-only-no-final-model-local-certification",
        "role": "ACM2013 edition context; supplied altered project specimen remains the direct image input and is separate from crusher-acm."
      }
    ],
    "transparentFraction": 0.657934824625651,
    "lowAlphaMassFraction": 0.0015984441090416644,
    "limitations": [
      "source-specimen-and-edition-preserved-not-canon-certification",
      "four-static-key-drawings-not-complete-animation",
      "existing-native-controls-only-no-new-power-or-hitbox",
      "primary-reference-and-project-interpretation-distinguished"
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
          24,
          58,
          691,
          429
        ],
        [
          460,
          428
        ],
        [
          [
            531,
            427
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
          11,
          78,
          763,
          425
        ],
        [
          420,
          424
        ],
        [
          [
            195,
            424
          ],
          [
            680,
            423
          ]
        ],
        4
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
          23,
          54,
          717,
          444
        ],
        [
          450,
          443
        ],
        [
          [
            273,
            443
          ],
          [
            509,
            442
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
          24,
          55,
          722,
          443
        ],
        [
          440,
          442
        ],
        [
          [
            243,
            441
          ],
          [
            575,
            440
          ]
        ],
        1
      ]
    ]
  }
];
export const XENO_TRIALS_PAINTED_XENO_FRAMES_V247=freeze(definitions.flatMap(d=>d.frames.map(([kind,action,phase,sourceRect,alphaBounds,pivot,supports,cutEdgeAlphaMax])=>({
  id:`v247-${d.fighterId}-${action?`${action}-${phase}`:kind}`,fighterId:d.fighterId,profileId:d.profileId,variant:null,
  kind,action,phase,path:root+d.file,sha256:d.sha256,sourceWidth:d.sourceWidth,sourceHeight:d.sourceHeight,
  sourceRect,alphaBounds,rootX:pivot[0],rootY:pivot[1],supports,statureHeight:d.statureHeight,sourceFacing:d.sourceFacing,
  canonExact:false,visualRevision:247,referenceSource:d.referenceSource,sourceWork:d.sourceWork,sourceStatus:d.sourceStatus,adaptation:d.adaptation,
  franchiseReferences:d.franchiseReferences,limitations:d.limitations,continuityAtlas:d.continuityAtlas,continuityStature:d.continuityStature,
  alphaThreshold:16,supportAlphaMin:128,cutEdgeAlphaMax,transparentFraction:d.transparentFraction,lowAlphaMassFraction:d.lowAlphaMassFraction
}))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V247=freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V247.map(f=>f.path))]);
export const XENO_TRIALS_PAINTED_XENO_PRODUCTION_V247=freeze({producedDrawings:XENO_TRIALS_PAINTED_XENO_FRAMES_V247.length,producedPngs:XENO_TRIALS_PAINTED_XENO_ASSETS_V247.length});
