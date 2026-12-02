/**
 * Sixteen additional drawings for four existing synth identities.
 * Original ImageGen PNG bytes are unchanged; only atlas crop metadata is used.
 * Alpha bounds, roots and opaque support samples are LOCAL to each sourceRect.
 * One standing-equivalent stature per atlas preserves crouch/guard proportions.
 * Heavy's left cells split at y501 so its raised victory cannon remains whole.
 * The existing neutral project PNG is the strict appearance/identity reference.
 * External class reference: https://www.avpcentral.com/combat-androids
 * and its grouped AFE security synthetic illustration (linked in neutral data).
 * Page consulted 2026-12-02; direct image download returned a network 403.
 * https://www.aliensfireteamelite.com/en/ confirms the Weyland-Yutani faction.
 * https://www.gamespot.com/articles/aliens-fireteam-elite-synthetic-enemy-guide-every-type-and-how-to-kill-them/1100-6495625/
 * Search result consulted; direct page retrieval unavailable.
 * These remain project pose adaptations, not certified canonical 1:1 assets.
 * Frames do not add powers, projectiles, damage, collision or saved state.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V241 = freeze([
  {
    "id": "v241-combat-synth-select",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png",
    "sha256": "8f3866d7090f596b37eecbbb00cb7a85ec947229cf38cb291d745e781ad92597",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      298,
      18,
      525,
      464
    ],
    "rootX": 388.0,
    "rootY": 463,
    "statureHeight": 446,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        338,
        462
      ],
      [
        438,
        454
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009938496651214566,
    "pixelSha256": "73d03fe538c0c39d279e975676033c912ce9e0e97bdd7221261625a0bfb46703",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "rect": [
        0,
        0,
        1205,
        1306
      ],
      "facing": 1
    },
    "sourceKind": "original-project-systemic-variant",
    "referenceWork": "MIRE original mechanical armored synthetic"
  },
  {
    "id": "v241-combat-synth-intro",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png",
    "sha256": "8f3866d7090f596b37eecbbb00cb7a85ec947229cf38cb291d745e781ad92597",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      210,
      29,
      543,
      461
    ],
    "rootX": 340.0,
    "rootY": 460,
    "statureHeight": 446,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        249,
        458
      ],
      [
        431,
        449
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009537073094853078,
    "pixelSha256": "ac756d31ec74b8eff1f8f9a9e5d4f2dc2efc21555cbb0a21a5b7d396408d0a62",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "rect": [
        0,
        0,
        1205,
        1306
      ],
      "facing": 1
    },
    "sourceKind": "original-project-systemic-variant",
    "referenceWork": "MIRE original mechanical armored synthetic"
  },
  {
    "id": "v241-combat-synth-victory",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png",
    "sha256": "8f3866d7090f596b37eecbbb00cb7a85ec947229cf38cb291d745e781ad92597",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      291,
      7,
      497,
      472
    ],
    "rootX": 389.0,
    "rootY": 471,
    "statureHeight": 446,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        330,
        470
      ],
      [
        448,
        465
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.001224608455911942,
    "pixelSha256": "63285c4906dd210a8157b60a4ea11e9a51e3152e79bd2bd8b3435c95639624c2",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "rect": [
        0,
        0,
        1205,
        1306
      ],
      "facing": 1
    },
    "sourceKind": "original-project-systemic-variant",
    "referenceWork": "MIRE original mechanical armored synthetic"
  },
  {
    "id": "v241-combat-synth-guard",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png",
    "sha256": "8f3866d7090f596b37eecbbb00cb7a85ec947229cf38cb291d745e781ad92597",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      161,
      63,
      541,
      466
    ],
    "rootX": 343.0,
    "rootY": 465,
    "statureHeight": 446,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        200,
        464
      ],
      [
        486,
        457
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010295131653994271,
    "pixelSha256": "af4f16fb9ce3cb162a1c6a2afaeef9fab150372ea6ca53ad39e158ca3a160b4d",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "rect": [
        0,
        0,
        1205,
        1306
      ],
      "facing": 1
    },
    "sourceKind": "original-project-systemic-variant",
    "referenceWork": "MIRE original mechanical armored synthetic"
  },
  {
    "id": "v241-synth-guard-select",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png",
    "sha256": "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      284,
      11,
      534,
      498
    ],
    "rootX": 367.5,
    "rootY": 497,
    "statureHeight": 487,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        312,
        497
      ],
      [
        423,
        491
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011499660833467454,
    "pixelSha256": "52365e0590faf7912b5ed1733c6ae03f50d5f628343a43a71db9e9b99d5430d3",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-guard-intro",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png",
    "sha256": "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      213,
      14,
      565,
      498
    ],
    "rootX": 339.0,
    "rootY": 497,
    "statureHeight": 487,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        243,
        496
      ],
      [
        435,
        490
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.001107399124461992,
    "pixelSha256": "e289186f67d7c02dfcd61dbeb0bc076b1e50452cddf0657458ca02ebf07e08d5",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-guard-victory",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png",
    "sha256": "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      291,
      11,
      512,
      499
    ],
    "rootX": 384.0,
    "rootY": 498,
    "statureHeight": 487,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        315,
        498
      ],
      [
        453,
        493
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001201240368041758,
    "pixelSha256": "46b88c3cefc0ba282014436cd175c02f2b471caae6d8db2c0d0aa2101c58117a",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-guard-low-windup",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png",
    "sha256": "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      186,
      85,
      540,
      480
    ],
    "rootX": 330.5,
    "rootY": 479,
    "statureHeight": 487,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        225,
        479
      ],
      [
        436,
        467
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009494842317775196,
    "pixelSha256": "bf31ea982886f898486ed349715a8a01873e4d2c8345df2cb3f322125a6f5a1e",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-trooper-select",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png",
    "sha256": "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      284,
      14,
      539,
      496
    ],
    "rootX": 367.0,
    "rootY": 495,
    "statureHeight": 482,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        311,
        494
      ],
      [
        423,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0015788951203235782,
    "pixelSha256": "90ca9eae082f6fce02543684fc6be4e9bd59d3fb0604c2cc0c28a813ecd9fbee",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-trooper-intro",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png",
    "sha256": "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      215,
      27,
      570,
      496
    ],
    "rootX": 346.5,
    "rootY": 495,
    "statureHeight": 482,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        244,
        494
      ],
      [
        449,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0015291467315392978,
    "pixelSha256": "067f31379407613fb0d76fbd03bb1b772f4ff37d4cc8b0db0d1e17224710283c",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-trooper-victory",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png",
    "sha256": "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      271,
      5,
      485,
      500
    ],
    "rootX": 381.5,
    "rootY": 499,
    "statureHeight": 482,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        320,
        498
      ],
      [
        443,
        490
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0016224512858214852,
    "pixelSha256": "aa69c1299bba0069cdccdd6cea3002a6bf7a88680aecf0516ace2e1918e9f7b4",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-trooper-low-windup",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png",
    "sha256": "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      161,
      106,
      540,
      481
    ],
    "rootX": 328.5,
    "rootY": 480,
    "statureHeight": 482,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        196,
        479
      ],
      [
        461,
        470
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0014728926490481763,
    "pixelSha256": "6e385e608e1811da477f264d4e49796ab133bf210866d0369a0735b1b1b9ea8f",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": -1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-heavy-select",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png",
    "sha256": "93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      501
    ],
    "alphaBounds": [
      246,
      16,
      600,
      492
    ],
    "rootX": 373.0,
    "rootY": 491,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        307,
        490
      ],
      [
        439,
        486
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009524387204871913,
    "pixelSha256": "cf2023927343e2e044559903cc16b08fd854229ca78d3ae584f8184a0420642b",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-heavy.png",
      "sha256": "71a4ad45aafe454e33eb7a90a9f4574b59c731fe9406f19a5382987a6a9d5a4d",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-heavy-intro",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png",
    "sha256": "93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      206,
      18,
      593,
      489
    ],
    "rootX": 344.5,
    "rootY": 488,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        242,
        488
      ],
      [
        447,
        480
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0008879668651290597,
    "pixelSha256": "56904f9f9404479af5291786715a0db603c3a0afb3ee1e60b4455adabd3a0329",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-heavy.png",
      "sha256": "71a4ad45aafe454e33eb7a90a9f4574b59c731fe9406f19a5382987a6a9d5a4d",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-heavy-victory",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png",
    "sha256": "93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      501,
      768,
      523
    ],
    "alphaBounds": [
      271,
      9,
      546,
      514
    ],
    "rootX": 383.5,
    "rootY": 513,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        319,
        512
      ],
      [
        448,
        507
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.001011762440152559,
    "pixelSha256": "df0293c9495aa54a75ea7e9001930c1d30ecbdbf90ffff04c3df61514f34ac69",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-heavy.png",
      "sha256": "71a4ad45aafe454e33eb7a90a9f4574b59c731fe9406f19a5382987a6a9d5a4d",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v241-synth-heavy-guard",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png",
    "sha256": "93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      144,
      35,
      581,
      496
    ],
    "rootX": 340.0,
    "rootY": 495,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 241,
    "supports": [
      [
        172,
        494
      ],
      [
        508,
        493
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0007803008745543731,
    "pixelSha256": "0a2c4869b0acc66b7b52a852bb856ba4b3431c140acbd9d2f22cfcb42cb57bc4",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-heavy.png",
      "sha256": "71a4ad45aafe454e33eb7a90a9f4574b59c731fe9406f19a5382987a6a9d5a4d",
      "width": 1024,
      "height": 1536,
      "rect": [
        0,
        0,
        1024,
        1536
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  }
]);
