/**
 * Twelve measured pose drawings for three existing synthetic project profiles.
 * Detonator adds anti-air windup/recovery, passive crouch and grounded evade;
 * its exact V248 anti-air contact remains a separate historical drawing.
 * Sniper adds three low-strike phases and guard; the six V228 light/heavy
 * PNGs remain historical. Working Joe Classic adds heavy phases and guard,
 * retaining the V103 Pack270926 Altered user adaptation and V109 light atlas.
 * The V110 Detonator stays HEADLESS and MECHANICAL. Joe is not a borrowed
 * canon edition. These adaptations have no franchise 1:1 certification.
 * Original generated RGBA PNG bytes are unchanged. Crops follow measured
 * transparent x and per-column y gutters, not an assumed equal grid; roots
 * use opaque anatomical feet. One measured standing-equivalent stature per
 * sheet preserves all lowered poses. Prompts/tool identifiers remain private.
 * Asset-only native V105 Canvas previews use the stable V240 renderer.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V249 = freeze([
  {
    "id": "v249-synth-detonator-anti-air-windup",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png",
    "sha256": "69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      775,
      556
    ],
    "alphaBounds": [
      237,
      17,
      594,
      506
    ],
    "rootX": 401.0,
    "rootY": 505,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        272,
        504
      ],
      [
        530,
        490
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001177836365993036,
    "pixelSha256": "c74eb664e33103aa9e9ce350088666bf37e3e02ba8adb6a2e1fddbb7715e0f67",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-detonator.png",
      "sha256": "7d8f8003e80da96f8a045462ab789d86a1c39900ac55edc6db8627e17b553483",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — existing project synth adaptation",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v249-synth-detonator-anti-air-recovery",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png",
    "sha256": "69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      775,
      0,
      761,
      526
    ],
    "alphaBounds": [
      182,
      8,
      518,
      508
    ],
    "rootX": 336.5,
    "rootY": 507,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        217,
        506
      ],
      [
        456,
        497
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011791849602466452,
    "pixelSha256": "174334badbd51f6fa0cb611a79650005078a8d98b5ad76feb5acdfcd00919e4d",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-detonator.png",
      "sha256": "7d8f8003e80da96f8a045462ab789d86a1c39900ac55edc6db8627e17b553483",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — existing project synth adaptation",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v249-synth-detonator-low",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png",
    "sha256": "69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      556,
      775,
      468
    ],
    "alphaBounds": [
      228,
      50,
      563,
      452
    ],
    "rootX": 382.0,
    "rootY": 451,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        267,
        450
      ],
      [
        497,
        439
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.00104189535000885,
    "pixelSha256": "fee283afe97248a4a0cd885d42eb303934e929d141ab04e99bc4c44ea65c7e71",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-detonator.png",
      "sha256": "7d8f8003e80da96f8a045462ab789d86a1c39900ac55edc6db8627e17b553483",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — existing project synth adaptation",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v249-synth-detonator-evade",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png",
    "sha256": "69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      775,
      526,
      761,
      498
    ],
    "alphaBounds": [
      190,
      18,
      591,
      483
    ],
    "rootX": 396.5,
    "rootY": 482,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        266,
        481
      ],
      [
        527,
        474
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0012788136600907054,
    "pixelSha256": "a8dc3ccf5e1ab871d8ce9018e4a469f3e1b9dfc7f81edbac7e4d4fa27bbf5720",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-detonator.png",
      "sha256": "7d8f8003e80da96f8a045462ab789d86a1c39900ac55edc6db8627e17b553483",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — existing project synth adaptation",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v249-synth-sniper-low-windup",
    "fighterId": "synth-sniper",
    "profileId": "pose-v94-afe-synth-sniper",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png",
    "sha256": "79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      684,
      480
    ],
    "alphaBounds": [
      225,
      13,
      570,
      450
    ],
    "rootX": 383.0,
    "rootY": 449,
    "statureHeight": 539,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        259,
        448
      ],
      [
        507,
        426
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0006969614346525939,
    "pixelSha256": "7b6c00cb39bd8d2e7212cf37a1fa619403bfce036eb7f6cd898a1f76ba0acebd",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-sniper.png",
      "sha256": "6541a21be18321c71b2e8e2a8b76f5ac7e58581babe5e190a3dcde6247f5977b",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V94 AFE2021 project adaptation; dark armor, high collar, blue-gray synthetic head and compact silver-black firearm retained, weapon model not canon-certified."
  },
  {
    "id": "v249-synth-sniper-low-contact",
    "fighterId": "synth-sniper",
    "profileId": "pose-v94-afe-synth-sniper",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png",
    "sha256": "79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      684,
      0,
      852,
      458
    ],
    "alphaBounds": [
      80,
      36,
      664,
      446
    ],
    "rootX": 298.0,
    "rootY": 445,
    "statureHeight": 539,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        116,
        444
      ],
      [
        480,
        428
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009240984799416844,
    "pixelSha256": "49ca7899fcef281b110a52933e568ba07deda2bfd98fde6437d14d23550245d5",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-sniper.png",
      "sha256": "6541a21be18321c71b2e8e2a8b76f5ac7e58581babe5e190a3dcde6247f5977b",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V94 AFE2021 project adaptation; dark armor, high collar, blue-gray synthetic head and compact silver-black firearm retained, weapon model not canon-certified."
  },
  {
    "id": "v249-synth-sniper-low-recovery",
    "fighterId": "synth-sniper",
    "profileId": "pose-v94-afe-synth-sniper",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png",
    "sha256": "79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      480,
      684,
      544
    ],
    "alphaBounds": [
      229,
      30,
      605,
      529
    ],
    "rootX": 409.0,
    "rootY": 528,
    "statureHeight": 539,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        265,
        527
      ],
      [
        553,
        515
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0007010659554869147,
    "pixelSha256": "bc6ce229ef0e5e001e9078ce6c3e414d47bed5bd4dede90dd81cecdd277099ea",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-sniper.png",
      "sha256": "6541a21be18321c71b2e8e2a8b76f5ac7e58581babe5e190a3dcde6247f5977b",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V94 AFE2021 project adaptation; dark armor, high collar, blue-gray synthetic head and compact silver-black firearm retained, weapon model not canon-certified."
  },
  {
    "id": "v249-synth-sniper-guard",
    "fighterId": "synth-sniper",
    "profileId": "pose-v94-afe-synth-sniper",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png",
    "sha256": "79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      684,
      458,
      852,
      566
    ],
    "alphaBounds": [
      193,
      15,
      515,
      554
    ],
    "rootX": 344.0,
    "rootY": 553,
    "statureHeight": 539,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        226,
        552
      ],
      [
        462,
        544
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008134514216594342,
    "pixelSha256": "7a1aa846daf07cd555444405c79e50fc8465cf0318376ad839df0dfc8b611787",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-sniper.png",
      "sha256": "6541a21be18321c71b2e8e2a8b76f5ac7e58581babe5e190a3dcde6247f5977b",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V94 AFE2021 project adaptation; dark armor, high collar, blue-gray synthetic head and compact silver-black firearm retained, weapon model not canon-certified."
  },
  {
    "id": "v249-import-joe-classic-heavy-windup",
    "fighterId": "import-joe-classic",
    "profileId": "pose-v103-import-synth-workingjoe-classic",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png",
    "sha256": "ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      705,
      497
    ],
    "alphaBounds": [
      314,
      12,
      602,
      483
    ],
    "rootX": 462.5,
    "rootY": 482,
    "statureHeight": 500,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        357,
        475
      ],
      [
        568,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008946263577076705,
    "pixelSha256": "b42a68f1582f4412b6cf9c493f494fee34a130e005944b5f4a51387f7dbef952",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v103/synth-workingjoe-classic.png",
      "sha256": "c22e85f1bce901d74cd62f5616413ba0d1d365a354e3b5d601eb8d1c9a37f422",
      "width": 1671,
      "height": 941,
      "rect": [
        0,
        0,
        1671,
        941
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack270926 — Working Joe Classic Altered user adaptation",
    "sourceInterpretation": "Existing V103 Pack270926 Working Joe Classic Altered user adaptation; narrow metallic-blue synthetic body in brown/orange worker clothing, not a borrowed canonical edition."
  },
  {
    "id": "v249-import-joe-classic-heavy-contact",
    "fighterId": "import-joe-classic",
    "profileId": "pose-v103-import-synth-workingjoe-classic",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png",
    "sha256": "ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      705,
      0,
      831,
      498
    ],
    "alphaBounds": [
      99,
      12,
      600,
      483
    ],
    "rootX": 408.5,
    "rootY": 482,
    "statureHeight": 500,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        255,
        473
      ],
      [
        562,
        480
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.000951619706363114,
    "pixelSha256": "acee4931275499d3beac1e56223706860609b52ccd0c664613a9002e961fe4ea",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v103/synth-workingjoe-classic.png",
      "sha256": "c22e85f1bce901d74cd62f5616413ba0d1d365a354e3b5d601eb8d1c9a37f422",
      "width": 1671,
      "height": 941,
      "rect": [
        0,
        0,
        1671,
        941
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack270926 — Working Joe Classic Altered user adaptation",
    "sourceInterpretation": "Existing V103 Pack270926 Working Joe Classic Altered user adaptation; narrow metallic-blue synthetic body in brown/orange worker clothing, not a borrowed canonical edition."
  },
  {
    "id": "v249-import-joe-classic-heavy-recovery",
    "fighterId": "import-joe-classic",
    "profileId": "pose-v103-import-synth-workingjoe-classic",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png",
    "sha256": "ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      497,
      705,
      527
    ],
    "alphaBounds": [
      307,
      14,
      609,
      514
    ],
    "rootX": 461.5,
    "rootY": 513,
    "statureHeight": 500,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        357,
        500
      ],
      [
        566,
        511
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009151978982168764,
    "pixelSha256": "a8dca900ef6ac84abe6a510e98a8dfb4d8303c216ab36b2ec1962ae782693d29",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v103/synth-workingjoe-classic.png",
      "sha256": "c22e85f1bce901d74cd62f5616413ba0d1d365a354e3b5d601eb8d1c9a37f422",
      "width": 1671,
      "height": 941,
      "rect": [
        0,
        0,
        1671,
        941
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack270926 — Working Joe Classic Altered user adaptation",
    "sourceInterpretation": "Existing V103 Pack270926 Working Joe Classic Altered user adaptation; narrow metallic-blue synthetic body in brown/orange worker clothing, not a borrowed canonical edition."
  },
  {
    "id": "v249-import-joe-classic-guard",
    "fighterId": "import-joe-classic",
    "profileId": "pose-v103-import-synth-workingjoe-classic",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png",
    "sha256": "ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      705,
      498,
      831,
      526
    ],
    "alphaBounds": [
      277,
      14,
      477,
      514
    ],
    "rootX": 374.0,
    "rootY": 513,
    "statureHeight": 500,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 249,
    "supports": [
      [
        317,
        499
      ],
      [
        431,
        512
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009655632941025379,
    "pixelSha256": "72de614681b435af005b7ab2b7631ab3ec953ae68157b7d54dd278f903db1b66",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v103/synth-workingjoe-classic.png",
      "sha256": "c22e85f1bce901d74cd62f5616413ba0d1d365a354e3b5d601eb8d1c9a37f422",
      "width": 1671,
      "height": 941,
      "rect": [
        0,
        0,
        1671,
        941
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack270926 — Working Joe Classic Altered user adaptation",
    "sourceInterpretation": "Existing V103 Pack270926 Working Joe Classic Altered user adaptation; narrow metallic-blue synthetic body in brown/orange worker clothing, not a borrowed canonical edition."
  }
]);
