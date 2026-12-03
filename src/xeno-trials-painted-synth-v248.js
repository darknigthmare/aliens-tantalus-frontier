/**
 * Twelve measured pose drawings for three existing synthetic project profiles.
 * Heavy adds anti-air windup/recovery, crouch and grounded evade; Enforcer
 * adds three light-strike phases and evade; Detonator adds three low phases
 * and anti-air contact. None of the twenty older family drawings is recounted.
 * Exact current neutrals retain edition, equipment, physical/logical size and
 * facing. Heavy keeps its helmet and blue-strip cannon; Enforcer stays the
 * V111 humanoid rifleman associated with AFE, not a certified AFE2 robot.
 * The explicitly retained V110 Detonator is a HEADLESS MECHANICAL android;
 * open neck cables remain mechanical, with no head or organic tissue added.
 * Original generated RGBA PNG bytes are unchanged. Independent PNG/Canvas
 * alpha agrees for every pixel. Crops follow measured per-column transparent
 * gutters; roots and supports are opaque anatomical feet, not empty margins.
 * One standing-equivalent stature per atlas preserves Heavy500/Enforcer505/
 * Detonator472 family references. New raised-arm reach may exceed that body
 * reference; crouching never receives an independent zoom.
 * Four real Canvas V105 light/dark/both-facing boards were inspected against
 * six historical seams. This is measured project pose art, not complete
 * animation, native-match acceptance or canonical1:1 certification.
 * Prompts, generation identifiers and private review evidence stay private.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V248 = freeze([
  {
    "id": "v248-synth-heavy-anti-air-windup",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png",
    "sha256": "af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      560
    ],
    "alphaBounds": [
      182,
      54,
      606,
      506
    ],
    "rootX": 329.0,
    "rootY": 505,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        217,
        504
      ],
      [
        441,
        496
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008908981823066215,
    "pixelSha256": "6739f622b8c709509f76945e5c1fcdb938a7bfeb294b6a79d81e0e50a398930f",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing helmeted heavy gunner with blue-strip pulse cannon; AFE2021 project pose adaptation."
  },
  {
    "id": "v248-synth-heavy-anti-air-recovery",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png",
    "sha256": "af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      534
    ],
    "alphaBounds": [
      196,
      14,
      576,
      506
    ],
    "rootX": 311.0,
    "rootY": 505,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        228,
        504
      ],
      [
        394,
        501
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009937843578518048,
    "pixelSha256": "e980da94d2ba67e235725808b556a0513b9186788552017e743e01147d879e44",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing helmeted heavy gunner with blue-strip pulse cannon; AFE2021 project pose adaptation."
  },
  {
    "id": "v248-synth-heavy-low",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png",
    "sha256": "af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      560,
      768,
      464
    ],
    "alphaBounds": [
      195,
      54,
      628,
      436
    ],
    "rootX": 345.0,
    "rootY": 435,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        235,
        434
      ],
      [
        455,
        424
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008776371929083631,
    "pixelSha256": "67237affd2a51c77fd6f2f6b5d470cb9f7ed027169e0fb477f840c62e460288e",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing helmeted heavy gunner with blue-strip pulse cannon; AFE2021 project pose adaptation."
  },
  {
    "id": "v248-synth-heavy-evade",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png",
    "sha256": "af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      534,
      768,
      490
    ],
    "alphaBounds": [
      153,
      29,
      586,
      464
    ],
    "rootX": 368.5,
    "rootY": 463,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        218,
        462
      ],
      [
        519,
        453
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010823991937992212,
    "pixelSha256": "ebcb291dc7ccb18d3ef23464dc7c2d258143f102e82d04bfe933202aa001e045",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing helmeted heavy gunner with blue-strip pulse cannon; AFE2021 project pose adaptation."
  },
  {
    "id": "v248-synth-enforcer-light-windup",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png",
    "sha256": "12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      497
    ],
    "alphaBounds": [
      256,
      15,
      635,
      491
    ],
    "rootX": 456.5,
    "rootY": 490,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        306,
        487
      ],
      [
        607,
        490
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011044508914540934,
    "pixelSha256": "ab130d42ccaac68e9d3c55dc5e6d0c0f8cf74b96f22e0fb7a7949b4b5292d036",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v111/game-afe-synth-enforcer.png",
      "sha256": "028ef6780368173b86af8774c45f0c74856002b730afed8e8e4e7071bcacfe25",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer",
    "sourceInterpretation": "Existing V111 humanoid rifleman associated with AFE; not a certified AFE2 robot."
  },
  {
    "id": "v248-synth-enforcer-light-contact",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png",
    "sha256": "12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      519
    ],
    "alphaBounds": [
      27,
      21,
      650,
      492
    ],
    "rootX": 450.0,
    "rootY": 491,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        278,
        489
      ],
      [
        622,
        490
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0012966069721657475,
    "pixelSha256": "2ab0dad78a88cc07ea1c5c30158f70f75a38b1785fab6d6e613382bae06721e7",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v111/game-afe-synth-enforcer.png",
      "sha256": "028ef6780368173b86af8774c45f0c74856002b730afed8e8e4e7071bcacfe25",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer",
    "sourceInterpretation": "Existing V111 humanoid rifleman associated with AFE; not a certified AFE2 robot."
  },
  {
    "id": "v248-synth-enforcer-light-recovery",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png",
    "sha256": "12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      497,
      768,
      527
    ],
    "alphaBounds": [
      247,
      6,
      629,
      517
    ],
    "rootX": 448.5,
    "rootY": 516,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        294,
        515
      ],
      [
        603,
        515
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0011568679839345356,
    "pixelSha256": "c2598d6d7987e1ca36e8b043d1f517a89d2370a181d650c696201b2cf71a7d4b",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v111/game-afe-synth-enforcer.png",
      "sha256": "028ef6780368173b86af8774c45f0c74856002b730afed8e8e4e7071bcacfe25",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer",
    "sourceInterpretation": "Existing V111 humanoid rifleman associated with AFE; not a certified AFE2 robot."
  },
  {
    "id": "v248-synth-enforcer-evade",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png",
    "sha256": "12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      519,
      768,
      505
    ],
    "alphaBounds": [
      131,
      28,
      548,
      494
    ],
    "rootX": 344.0,
    "rootY": 493,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        183,
        486
      ],
      [
        505,
        492
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0011397386345150804,
    "pixelSha256": "b861f5fbb82dcdc1cb4ff7e42597f479ee66f9640922ca9d6eb389c503480b55",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v111/game-afe-synth-enforcer.png",
      "sha256": "028ef6780368173b86af8774c45f0c74856002b730afed8e8e4e7071bcacfe25",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer",
    "sourceInterpretation": "Existing V111 humanoid rifleman associated with AFE; not a certified AFE2 robot."
  },
  {
    "id": "v248-synth-detonator-low-windup",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png",
    "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      494
    ],
    "alphaBounds": [
      226,
      20,
      569,
      458
    ],
    "rootX": 387.0,
    "rootY": 457,
    "statureHeight": 472,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        265,
        456
      ],
      [
        509,
        439
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012254408209123426,
    "pixelSha256": "e80ad66d99bad6123d6dc64c8a5811bced4bf582046a4c361b73eed7817e8197",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation de synthétique",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v248-synth-detonator-low-contact",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png",
    "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      474
    ],
    "alphaBounds": [
      100,
      50,
      618,
      452
    ],
    "rootX": 313.0,
    "rootY": 451,
    "statureHeight": 472,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        136,
        450
      ],
      [
        490,
        439
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012312696537552948,
    "pixelSha256": "8a6bc010905dc7e1d66ff318ec9a080f538da18bbc877d29784fcece3b429959",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation de synthétique",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v248-synth-detonator-low-recovery",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png",
    "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      494,
      768,
      530
    ],
    "alphaBounds": [
      233,
      37,
      569,
      515
    ],
    "rootX": 389.0,
    "rootY": 514,
    "statureHeight": 472,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        269,
        513
      ],
      [
        509,
        499
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011713530464669273,
    "pixelSha256": "f2de55f5d8630926f2c67720ee17f202d0590b85bd31eb3a26973b443917177f",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation de synthétique",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  },
  {
    "id": "v248-synth-detonator-anti-air-contact",
    "fighterId": "synth-detonator",
    "profileId": "pose-v110-afe-synth-detonator",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png",
    "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      474,
      768,
      550
    ],
    "alphaBounds": [
      197,
      22,
      522,
      534
    ],
    "rootX": 347.0,
    "rootY": 533,
    "statureHeight": 472,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 248,
    "supports": [
      [
        230,
        533
      ],
      [
        464,
        524
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001478904191069452,
    "pixelSha256": "ce5163b9ff2b73bbb413b177adca5f01ea1e673630d8494dcf2f984045423925",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation de synthétique",
    "sourceInterpretation": "Existing V110 headless mechanical android retained by explicit project clarification; no head or organic tissue is added."
  }
]);
