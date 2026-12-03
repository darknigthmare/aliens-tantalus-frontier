/**
 * Sixteen measured pose drawings for four existing synthetic identities.
 * Hazard Joe gains a low-strike triplet and guard; the unarmed Combat
 * Synthetic gains heavy phases and guard; Pack270926 David gains light
 * phases and guard; Warden gains anti-air phases and a passive low hold.
 * V123 Altered identities stay separate from their original counterparts.
 * David retains the supplied cap, uniform and face adaptation. Warden
 * retains its complete existing rifle. No new weapon, power or hitbox.
 * Reference-qualified project adaptations, not canonical 1:1 certification.
 * Four native RGBA output PNGs are unchanged. Warden's initial output with
 * lower-edge alpha residue is excluded in favor of one image-tool quality
 * correction of the same four poses; no scripted raster edits are applied.
 * Crops use measured transparent gutters, roots use opaque anatomical feet,
 * and each sheet has one standing-equivalent stature for every lower pose.
 * Prompts, output identifiers and private source review receipts stay private.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V250 = freeze([
  {
    "id": "v250-drive-v123-game-working-joe-hazard-low-windup",
    "fighterId": "drive-v123-game-working-joe-hazard",
    "profileId": "pose-v123-drive-game-working-joe-hazard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png",
    "sha256": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      249,
      45,
      506,
      459
    ],
    "rootX": 369.5,
    "rootY": 458,
    "statureHeight": 493,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        301,
        458
      ],
      [
        438,
        447
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010856015749364512,
    "pixelSha256": "36bb5d99b085c4155bd41b11d0aed4c5309c05b719ebbe670c1202c6e4f1fb96",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-hazard.png",
      "sha256": "15f264d12367d9bc3377839864ade8e9eb502126f16fc58bff832456ceec8b07",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Alien: Isolation (2014)",
    "sourceInterpretation": "Existing V123 Altered user design of the protective-suit Working Joe; orange hooded rubber suit, pale artificial face, black gloves and boots retained. Not interchangeable with V103 original or standard Joe."
  },
  {
    "id": "v250-drive-v123-game-working-joe-hazard-low-contact",
    "fighterId": "drive-v123-game-working-joe-hazard",
    "profileId": "pose-v123-drive-game-working-joe-hazard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png",
    "sha256": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      505
    ],
    "alphaBounds": [
      230,
      51,
      581,
      460
    ],
    "rootX": 366.0,
    "rootY": 459,
    "statureHeight": 493,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        282,
        458
      ],
      [
        450,
        448
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011014433794284317,
    "pixelSha256": "f362a6ad2b27136647e1c712be6a43317389df2d9cfd3c106e4952007e9bc0df",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-hazard.png",
      "sha256": "15f264d12367d9bc3377839864ade8e9eb502126f16fc58bff832456ceec8b07",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Alien: Isolation (2014)",
    "sourceInterpretation": "Existing V123 Altered user design of the protective-suit Working Joe; orange hooded rubber suit, pale artificial face, black gloves and boots retained. Not interchangeable with V103 original or standard Joe."
  },
  {
    "id": "v250-drive-v123-game-working-joe-hazard-low-recovery",
    "fighterId": "drive-v123-game-working-joe-hazard",
    "profileId": "pose-v123-drive-game-working-joe-hazard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png",
    "sha256": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      264,
      29,
      510,
      490
    ],
    "rootX": 390.5,
    "rootY": 489,
    "statureHeight": 493,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        324,
        488
      ],
      [
        457,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011613784530923263,
    "pixelSha256": "35b27b485a7e76cb31c7a13f0f904aa45673e3d9b03a6bfbc2760d60e427baf0",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-hazard.png",
      "sha256": "15f264d12367d9bc3377839864ade8e9eb502126f16fc58bff832456ceec8b07",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Alien: Isolation (2014)",
    "sourceInterpretation": "Existing V123 Altered user design of the protective-suit Working Joe; orange hooded rubber suit, pale artificial face, black gloves and boots retained. Not interchangeable with V103 original or standard Joe."
  },
  {
    "id": "v250-drive-v123-game-working-joe-hazard-guard",
    "fighterId": "drive-v123-game-working-joe-hazard",
    "profileId": "pose-v123-drive-game-working-joe-hazard",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png",
    "sha256": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      505,
      768,
      519
    ],
    "alphaBounds": [
      241,
      4,
      479,
      497
    ],
    "rootX": 370.0,
    "rootY": 496,
    "statureHeight": 493,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        303,
        496
      ],
      [
        437,
        488
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011611579193680566,
    "pixelSha256": "7672e1c249111768e5fc3cdc00985b828000ea60726481ea47497e18e4b2d073",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-hazard.png",
      "sha256": "15f264d12367d9bc3377839864ade8e9eb502126f16fc58bff832456ceec8b07",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Alien: Isolation (2014)",
    "sourceInterpretation": "Existing V123 Altered user design of the protective-suit Working Joe; orange hooded rubber suit, pale artificial face, black gloves and boots retained. Not interchangeable with V103 original or standard Joe."
  },
  {
    "id": "v250-drive-v123-game-combat-synthetic-avp2-heavy-windup",
    "fighterId": "drive-v123-game-combat-synthetic-avp2",
    "profileId": "pose-v123-drive-game-combat-synthetic-avp2",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png",
    "sha256": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      186,
      13,
      543,
      487
    ],
    "rootX": 375.5,
    "rootY": 486,
    "statureHeight": 477,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        248,
        485
      ],
      [
        503,
        478
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013490876740095102,
    "pixelSha256": "9ba6182b289aaa07c8e6c0c5335bcbe9199a97ea95e5a0b5e162ac209745878a",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-combat-synthetic-avp2.png",
      "sha256": "152450addbfcb4bdd7e8ec35c7c1f43a465d51056028551b26261090cb091ed6",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens versus Predator 2 (2001)",
    "sourceInterpretation": "Existing V123 Altered user design labelled unarmed Combat Synthetic; supplied green armor and black synthetic arm stripes retained. No gun or original AvP2 edition is borrowed."
  },
  {
    "id": "v250-drive-v123-game-combat-synthetic-avp2-heavy-contact",
    "fighterId": "drive-v123-game-combat-synthetic-avp2",
    "profileId": "pose-v123-drive-game-combat-synthetic-avp2",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png",
    "sha256": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      160,
      19,
      623,
      489
    ],
    "rootX": 349.0,
    "rootY": 488,
    "statureHeight": 477,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        223,
        488
      ],
      [
        475,
        478
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011358927025091558,
    "pixelSha256": "21bf2c25f2d39c903b2f4b5658d93116c6c564dc3b74337b4453003a9a5c60b1",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-combat-synthetic-avp2.png",
      "sha256": "152450addbfcb4bdd7e8ec35c7c1f43a465d51056028551b26261090cb091ed6",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens versus Predator 2 (2001)",
    "sourceInterpretation": "Existing V123 Altered user design labelled unarmed Combat Synthetic; supplied green armor and black synthetic arm stripes retained. No gun or original AvP2 edition is borrowed."
  },
  {
    "id": "v250-drive-v123-game-combat-synthetic-avp2-heavy-recovery",
    "fighterId": "drive-v123-game-combat-synthetic-avp2",
    "profileId": "pose-v123-drive-game-combat-synthetic-avp2",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png",
    "sha256": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      204,
      16,
      557,
      493
    ],
    "rootX": 385.0,
    "rootY": 492,
    "statureHeight": 477,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        263,
        492
      ],
      [
        507,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001122781586336126,
    "pixelSha256": "08c6e2695ac09bdd68e0734b975d858016ddcc3d5bbc6fd023f8a003f92b82cc",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-combat-synthetic-avp2.png",
      "sha256": "152450addbfcb4bdd7e8ec35c7c1f43a465d51056028551b26261090cb091ed6",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens versus Predator 2 (2001)",
    "sourceInterpretation": "Existing V123 Altered user design labelled unarmed Combat Synthetic; supplied green armor and black synthetic arm stripes retained. No gun or original AvP2 edition is borrowed."
  },
  {
    "id": "v250-drive-v123-game-combat-synthetic-avp2-guard",
    "fighterId": "drive-v123-game-combat-synthetic-avp2",
    "profileId": "pose-v123-drive-game-combat-synthetic-avp2",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png",
    "sha256": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      187,
      27,
      531,
      494
    ],
    "rootX": 358.0,
    "rootY": 493,
    "statureHeight": 477,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        235,
        492
      ],
      [
        481,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001101629663643396,
    "pixelSha256": "3595375115a71180747db667b7fb107535ba1f97875f4ed80c6c29ce7735cf5d",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-combat-synthetic-avp2.png",
      "sha256": "152450addbfcb4bdd7e8ec35c7c1f43a465d51056028551b26261090cb091ed6",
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
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens versus Predator 2 (2001)",
    "sourceInterpretation": "Existing V123 Altered user design labelled unarmed Combat Synthetic; supplied green armor and black synthetic arm stripes retained. No gun or original AvP2 edition is borrowed."
  },
  {
    "id": "v250-import-wy-covenant-david-light-windup",
    "fighterId": "import-wy-covenant-david",
    "profileId": "pose-v106-import-wy-covenant-david",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png",
    "sha256": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      271,
      15,
      507,
      501
    ],
    "rootX": 385.0,
    "rootY": 500,
    "statureHeight": 486,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        311,
        495
      ],
      [
        459,
        500
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013619195206017755,
    "pixelSha256": "58fd9f7b4b5da704358b871cec303cac8794519f45c5a0932c4dbe226984fb64",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-covenant-david.png",
      "sha256": "f0b7e966868af9f5020ad84f9413ec20de0932bbd1b304ae507e7acf9ca6bf73",
      "width": 1198,
      "height": 1313,
      "rect": [
        0,
        0,
        1198,
        1313
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack 270926 — design utilisateur, simulation non canonique",
    "sourceInterpretation": "Existing V106 Pack270926 user design labelled David — Covenant; supplied cap with flaps, jacket patches, pouches and boots retained. Not a reconstruction of an actor or a newly certified canonical edition."
  },
  {
    "id": "v250-import-wy-covenant-david-light-contact",
    "fighterId": "import-wy-covenant-david",
    "profileId": "pose-v106-import-wy-covenant-david",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png",
    "sha256": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      175,
      15,
      511,
      499
    ],
    "rootX": 390.5,
    "rootY": 498,
    "statureHeight": 486,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        309,
        494
      ],
      [
        472,
        497
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0013217113548735122,
    "pixelSha256": "08afe91037df2593060dd5a07949c1bbe7dc5047f9707db334970a1915f68c86",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-covenant-david.png",
      "sha256": "f0b7e966868af9f5020ad84f9413ec20de0932bbd1b304ae507e7acf9ca6bf73",
      "width": 1198,
      "height": 1313,
      "rect": [
        0,
        0,
        1198,
        1313
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack 270926 — design utilisateur, simulation non canonique",
    "sourceInterpretation": "Existing V106 Pack270926 user design labelled David — Covenant; supplied cap with flaps, jacket patches, pouches and boots retained. Not a reconstruction of an actor or a newly certified canonical edition."
  },
  {
    "id": "v250-import-wy-covenant-david-light-recovery",
    "fighterId": "import-wy-covenant-david",
    "profileId": "pose-v106-import-wy-covenant-david",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png",
    "sha256": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8",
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
      16,
      513,
      501
    ],
    "rootX": 392.5,
    "rootY": 500,
    "statureHeight": 486,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        314,
        495
      ],
      [
        471,
        499
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012376936006608587,
    "pixelSha256": "d8fc3320826bca4018799636cf00ec63dc6fca18e0821678037949faa4781f56",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-covenant-david.png",
      "sha256": "f0b7e966868af9f5020ad84f9413ec20de0932bbd1b304ae507e7acf9ca6bf73",
      "width": 1198,
      "height": 1313,
      "rect": [
        0,
        0,
        1198,
        1313
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack 270926 — design utilisateur, simulation non canonique",
    "sourceInterpretation": "Existing V106 Pack270926 user design labelled David — Covenant; supplied cap with flaps, jacket patches, pouches and boots retained. Not a reconstruction of an actor or a newly certified canonical edition."
  },
  {
    "id": "v250-import-wy-covenant-david-guard",
    "fighterId": "import-wy-covenant-david",
    "profileId": "pose-v106-import-wy-covenant-david",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png",
    "sha256": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      272,
      31,
      516,
      501
    ],
    "rootX": 393.0,
    "rootY": 500,
    "statureHeight": 486,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        315,
        495
      ],
      [
        471,
        499
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001311535629501358,
    "pixelSha256": "98a00bafd5c5d0a9fa477331c03ece2ea59b9d01ad9617f39104e2a523d18079",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-covenant-david.png",
      "sha256": "f0b7e966868af9f5020ad84f9413ec20de0932bbd1b304ae507e7acf9ca6bf73",
      "width": 1198,
      "height": 1313,
      "rect": [
        0,
        0,
        1198,
        1313
      ],
      "facing": -1
    },
    "sourceKind": "user-project-pose-adaptation",
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Pack 270926 — design utilisateur, simulation non canonique",
    "sourceInterpretation": "Existing V106 Pack270926 user design labelled David — Covenant; supplied cap with flaps, jacket patches, pouches and boots retained. Not a reconstruction of an actor or a newly certified canonical edition."
  },
  {
    "id": "v250-import-game-afe-synth-warden-anti-air-windup",
    "fighterId": "import-game-afe-synth-warden",
    "profileId": "pose-v106-import-game-afe-synth-warden",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png",
    "sha256": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      256,
      34,
      524,
      485
    ],
    "rootX": 411.5,
    "rootY": 484,
    "statureHeight": 454,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        340,
        480
      ],
      [
        483,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001522626212068493,
    "pixelSha256": "28570a1117be78d5d0e3544e70539b76c5e32a4272e0487ea8fc01855fad87e7",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-afe-synth-warden.png",
      "sha256": "019e4e3a3c1c184b8ded522ce17d129ba844965abbfbcb62d61d0f7598d9462e",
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
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V106 Aliens: Fireteam Elite 2021 project adaptation; cap, pale segmented synthetic face, white armor, gold markings and the same complete white-black rifle retained."
  },
  {
    "id": "v250-import-game-afe-synth-warden-anti-air-contact",
    "fighterId": "import-game-afe-synth-warden",
    "profileId": "pose-v106-import-game-afe-synth-warden",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png",
    "sha256": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      162,
      30,
      525,
      484
    ],
    "rootX": 382.0,
    "rootY": 483,
    "statureHeight": 454,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        274,
        481
      ],
      [
        490,
        482
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0015471836614078824,
    "pixelSha256": "1c5ea113023be5f34f91699cbf6530f8d95d13ccb08f1e5996d764e253f01430",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-afe-synth-warden.png",
      "sha256": "019e4e3a3c1c184b8ded522ce17d129ba844965abbfbcb62d61d0f7598d9462e",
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
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V106 Aliens: Fireteam Elite 2021 project adaptation; cap, pale segmented synthetic face, white armor, gold markings and the same complete white-black rifle retained."
  },
  {
    "id": "v250-import-game-afe-synth-warden-anti-air-recovery",
    "fighterId": "import-game-afe-synth-warden",
    "profileId": "pose-v106-import-game-afe-synth-warden",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png",
    "sha256": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      242,
      26,
      553,
      480
    ],
    "rootX": 427.0,
    "rootY": 479,
    "statureHeight": 454,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        346,
        476
      ],
      [
        508,
        479
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0015837980099954474,
    "pixelSha256": "d3d55cb092b610a277cd46e5ed2984e2edc653a65a3f0ad51a6277c519f0c710",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-afe-synth-warden.png",
      "sha256": "019e4e3a3c1c184b8ded522ce17d129ba844965abbfbcb62d61d0f7598d9462e",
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
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V106 Aliens: Fireteam Elite 2021 project adaptation; cap, pale segmented synthetic face, white armor, gold markings and the same complete white-black rifle retained."
  },
  {
    "id": "v250-import-game-afe-synth-warden-low",
    "fighterId": "import-game-afe-synth-warden",
    "profileId": "pose-v106-import-game-afe-synth-warden",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png",
    "sha256": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      197,
      186,
      493,
      480
    ],
    "rootX": 387.5,
    "rootY": 479,
    "statureHeight": 454,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 250,
    "supports": [
      [
        327,
        473
      ],
      [
        448,
        478
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0014854694042607279,
    "pixelSha256": "f97ef49c436b54a3ce74d1475c27aa62138a1d9f6024eb4b204957e4179136bf",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-afe-synth-warden.png",
      "sha256": "019e4e3a3c1c184b8ded522ce17d129ba844965abbfbcb62d61d0f7598d9462e",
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
    "referenceWork": "Aliens: Fireteam Elite (2021)",
    "sourceInterpretation": "Existing V106 Aliens: Fireteam Elite 2021 project adaptation; cap, pale segmented synthetic face, white armor, gold markings and the same complete white-black rifle retained."
  }
]);
