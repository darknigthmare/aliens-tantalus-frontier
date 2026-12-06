/**
 * Twelve measured pose drawings for three existing synthetic riflemen.
 * Trooper/Guard add low recovery, anti-air windup/recovery and crouch hold;
 * the existing V111 Enforcer adds anti-air windup/recovery, guard and crouch.
 * Current neutral PNGs define the exact admitted editions and equipment.
 * Enforcer remains a project rifleman adaptation associated with AFE;
 * this does not certify the AFE2 robot identity or a canonical moveset.
 * All three original transparent RGBA PNGs are kept byte-for-byte unchanged.
 * Nonuniform transparent separators, alpha bounds, crop bytes and boot
 * supports were measured; Canvas alpha agrees with an independent decode.
 * Standing-equivalent stature retains the old Trooper520/Guard540 and
 * Enforcer505 attack-contact scales. Existing contact cells are untouched.
 * No image-generation output proves full animation, gameplay or canon1:1.
 * Prompts, tool identifiers and review evidence remain outside public assets.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V247 = freeze([
  {
    "id": "v247-synth-trooper-low-recovery",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png",
    "sha256": "ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      500
    ],
    "alphaBounds": [
      224,
      12,
      543,
      481
    ],
    "rootX": 408.5,
    "rootY": 480,
    "statureHeight": 520,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        306,
        477
      ],
      [
        511,
        479
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012737114364039382,
    "pixelSha256": "39af299ac363f4c9cd60637d69e8ab6bc64d8da75f65b67c7d7e8c31aa9bc758",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-trooper-anti-air-windup",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png",
    "sha256": "ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      500
    ],
    "alphaBounds": [
      220,
      39,
      554,
      481
    ],
    "rootX": 405.0,
    "rootY": 480,
    "statureHeight": 520,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        282,
        477
      ],
      [
        528,
        479
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0012252931837003,
    "pixelSha256": "d439a5e3077cbe327dd11e1451f26ead7337f1f0c774cbf0a8424a8d8785dd07",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-trooper-anti-air-recovery",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png",
    "sha256": "ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      500,
      768,
      524
    ],
    "alphaBounds": [
      228,
      15,
      540,
      499
    ],
    "rootX": 411.5,
    "rootY": 498,
    "statureHeight": 520,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        313,
        496
      ],
      [
        510,
        498
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012853994583234213,
    "pixelSha256": "f4aabeb59b6aa793cbb76d9bd4b16c5f41d9211a7bc5877398700334b718d871",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-trooper-low",
    "fighterId": "synth-trooper",
    "profileId": "pose-v94-afe-synth-trooper",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png",
    "sha256": "ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      500,
      768,
      524
    ],
    "alphaBounds": [
      160,
      134,
      545,
      483
    ],
    "rootX": 387.0,
    "rootY": 482,
    "statureHeight": 520,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        255,
        480
      ],
      [
        519,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010814081089150875,
    "pixelSha256": "151b95b271f94c99d6573bb3f068a718b8fae84530c61c5bbfef96e879535e58",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-guard-low-recovery",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png",
    "sha256": "15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      498
    ],
    "alphaBounds": [
      217,
      13,
      562,
      483
    ],
    "rootX": 397.0,
    "rootY": 482,
    "statureHeight": 540,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        266,
        474
      ],
      [
        528,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001064509877424495,
    "pixelSha256": "6a9a5e49843f4f61004a047e9859a61b1b80167680213aeaf6daa6b0bee0fdc2",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-guard-anti-air-windup",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png",
    "sha256": "15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      498
    ],
    "alphaBounds": [
      200,
      46,
      569,
      483
    ],
    "rootX": 393.5,
    "rootY": 482,
    "statureHeight": 540,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        250,
        473
      ],
      [
        537,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010997826398111996,
    "pixelSha256": "6c3acb8aa1ffa5945f95666f35fd503412644d2a3e04a909d55822b57e1c807a",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-guard-anti-air-recovery",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png",
    "sha256": "15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      498,
      768,
      526
    ],
    "alphaBounds": [
      238,
      11,
      534,
      511
    ],
    "rootX": 396.5,
    "rootY": 510,
    "statureHeight": 540,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        286,
        505
      ],
      [
        507,
        509
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011298317784647343,
    "pixelSha256": "59534db5711f6fa0540b824ca0a7bc5430dadb86f1be8b7168216931f267e2ea",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-guard-low",
    "fighterId": "synth-guard",
    "profileId": "pose-v94-afe-synth-guard",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png",
    "sha256": "15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      498,
      768,
      526
    ],
    "alphaBounds": [
      186,
      102,
      552,
      502
    ],
    "rootX": 387.0,
    "rootY": 501,
    "statureHeight": 540,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        258,
        492
      ],
      [
        516,
        500
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011324257401612958,
    "pixelSha256": "c381690d3b14c237175998156be0523f48b3720f4bdf48afac9266ee20b01d9d",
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
    "sourceStatus": "generated-pose-adaptation-of-current-neutral",
    "referenceWork": "Aliens: Fireteam Elite (2021)"
  },
  {
    "id": "v247-synth-enforcer-anti-air-windup",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png",
    "sha256": "9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      496
    ],
    "alphaBounds": [
      251,
      61,
      656,
      476
    ],
    "rootX": 465.0,
    "rootY": 475,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        298,
        473
      ],
      [
        632,
        474
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.001023519165137584,
    "pixelSha256": "5be6e6b6f2fd810fe4a24d2c31879a5bb97429aad97a9714b69ab5b1dd1121f0",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer"
  },
  {
    "id": "v247-synth-enforcer-anti-air-recovery",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png",
    "sha256": "9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      496
    ],
    "alphaBounds": [
      195,
      13,
      559,
      483
    ],
    "rootX": 396.0,
    "rootY": 482,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        257,
        480
      ],
      [
        535,
        482
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0012259259734961703,
    "pixelSha256": "453566f2621d974ecfd025653cafbd3a1a4007b30dcd9a51e66a2c407393353e",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer"
  },
  {
    "id": "v247-synth-enforcer-guard",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png",
    "sha256": "9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      496,
      768,
      528
    ],
    "alphaBounds": [
      248,
      10,
      594,
      509
    ],
    "rootX": 443.5,
    "rootY": 508,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        319,
        505
      ],
      [
        568,
        507
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011437270868716895,
    "pixelSha256": "cae38e8819f2ea00e84415154362f23dcc3cbd22a20d0836bfb9c47f2455497a",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer"
  },
  {
    "id": "v247-synth-enforcer-low",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png",
    "sha256": "9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      496,
      768,
      528
    ],
    "alphaBounds": [
      173,
      127,
      543,
      503
    ],
    "rootX": 397.0,
    "rootY": 502,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 247,
    "supports": [
      [
        278,
        496
      ],
      [
        516,
        501
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010486413932627007,
    "pixelSha256": "d1e271f6065597e89630e84f153a303fe9e1157d718f78bd3ef068e9338bbc3e",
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
    "referenceWork": "Aliens: Fireteam Elite — adaptation Enforcer"
  }
]);
