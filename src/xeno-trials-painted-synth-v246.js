/**
 * Twelve additional drawings for three already admitted synthetic identities:
 * Combat Synth low/anti-air windup+recovery only; Heavy and Enforcer low3
 * plus anti-air contact. Combat Synth contact cells remain original V240.
 * Native transparent ImageGen PNG bytes are unchanged. Full PNG dimensions,
 * actual nonuniform transparent separations, Canvas alpha, local bounds,
 * boot supports and raw crop hashes were measured. A single anatomical
 * standing-equivalent display stature applies to every phase in each atlas.
 * Combat Synth510 preserves its two V240 attack contacts; Heavy500 retains
 * its V241 family reference; Enforcer505 is the new standing display reference.
 * Native-scale light/dark Canvas previews use the real V240 renderer and
 * V105 visibleHeight in both directions, including both old Combat contacts.
 * Direct visual references: exact current neutral PNGs, Combat Synth V240
 * contact atlas and V241 presentation atlas, Heavy V241 presentation atlas.
 * Combat Synth is the existing original project robot; its current binding
 * does not document a precise franchise edition. Heavy is a project
 * adaptation of Aliens: Fireteam Elite (2021), documented by the admitted
 * secondary reference https://www.avpcentral.com/combat-androids.
 * Enforcer is the existing V111 rifleman adaptation associated with AFE;
 * the AFE2 model relationship is not officially certified. Source facing-1,
 * uncovered segmented face, white plates and industrial rifle are retained.
 * Equipment silhouettes and limb counts are preserved; no weapon emits.
 * Root reviewed the native-scale light/dark previews. One exact Enforcer
 * AA-contact crop retains alpha3/255 at10bottom-edge pixels, none>=16,
 * with minimum silhouette margin9px; its local low-alpha mass cap is .00216.
 * The verifier pins its key, PNG SHA, rect, bounds, root, stature and supports.
 * The other eleven cells retain edge<=2 and low-alpha mass<=.002.
 * No canonical1:1, physical-size, full-animation or gameplay-QA claim.
 * canonExact remains false. Prompts and opaque tool identifiers stay private.
 */
const freeze=value=>{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V246=freeze([
  {
    "id": "v246-combat-synth-low-windup",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png",
    "sha256": "a09a3f32d1e3ec7d7ef78295916e8f2eec3cc9cd55425896e033ac870a711930",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      747,
      477
    ],
    "alphaBounds": [
      179,
      118,
      586,
      456
    ],
    "rootX": 358,
    "rootY": 455,
    "statureHeight": 510,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        238,
        454
      ],
      [
        478,
        451
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008503437472406433,
    "pixelSha256": "8677e456691550522327a6e13d56c55c4a275eed881103889a5bab80fe2e018b",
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
    "sourceKind": "project-source-pose-adaptation",
    "referenceWork": "Original Tantalus/MIRE project synthetic; exact franchise edition not documented"
  },
  {
    "id": "v246-combat-synth-low-recovery",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png",
    "sha256": "a09a3f32d1e3ec7d7ef78295916e8f2eec3cc9cd55425896e033ac870a711930",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      747,
      0,
      789,
      477
    ],
    "alphaBounds": [
      134,
      47,
      558,
      456
    ],
    "rootX": 314.5,
    "rootY": 455,
    "statureHeight": 510,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        189,
        453
      ],
      [
        440,
        452
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010067186839902648,
    "pixelSha256": "76df5fa690240e4f6308d0844fd7360bb370e8c04cbfe012911f26bdb3bdbf83",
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
    "sourceKind": "project-source-pose-adaptation",
    "referenceWork": "Original Tantalus/MIRE project synthetic; exact franchise edition not documented"
  },
  {
    "id": "v246-combat-synth-anti-air-windup",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png",
    "sha256": "a09a3f32d1e3ec7d7ef78295916e8f2eec3cc9cd55425896e033ac870a711930",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      477,
      756,
      547
    ],
    "alphaBounds": [
      194,
      31,
      578,
      509
    ],
    "rootX": 366.5,
    "rootY": 508,
    "statureHeight": 510,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        252,
        506
      ],
      [
        481,
        502
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001076996990922194,
    "pixelSha256": "58538f0947e6e8e667d6ec04add706dd621b94043bbac813c60beab1966a96eb",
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
    "sourceKind": "project-source-pose-adaptation",
    "referenceWork": "Original Tantalus/MIRE project synthetic; exact franchise edition not documented"
  },
  {
    "id": "v246-combat-synth-anti-air-recovery",
    "fighterId": "combat-synth",
    "profileId": "enemy-146-armored-combat-synthetic",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png",
    "sha256": "a09a3f32d1e3ec7d7ef78295916e8f2eec3cc9cd55425896e033ac870a711930",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      756,
      477,
      780,
      547
    ],
    "alphaBounds": [
      144,
      21,
      547,
      509
    ],
    "rootX": 323.5,
    "rootY": 508,
    "statureHeight": 510,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        200,
        506
      ],
      [
        447,
        502
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011228042646221023,
    "pixelSha256": "54a9fcac075a459a7aed6914331a6bfaf93c6641ad0be12f81d61eb1a039c338",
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
    "sourceKind": "project-source-pose-adaptation",
    "referenceWork": "Original Tantalus/MIRE project synthetic; exact franchise edition not documented"
  },
  {
    "id": "v246-synth-heavy-low-windup",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png",
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      731,
      466
    ],
    "alphaBounds": [
      190,
      16,
      647,
      460
    ],
    "rootX": 333,
    "rootY": 459,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        233,
        458
      ],
      [
        433,
        440
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.000890234474185693,
    "pixelSha256": "7f942eb636108bc252068eef29ffa96be371a99d727a478a09fd4855915c019f",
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
    "id": "v246-synth-heavy-low-contact",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png",
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      731,
      0,
      805,
      466
    ],
    "alphaBounds": [
      82,
      18,
      761,
      452
    ],
    "rootX": 296.5,
    "rootY": 451,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        117,
        450
      ],
      [
        476,
        436
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011965050985716095,
    "pixelSha256": "d28fcd28dcaa162551d142e13b65da8224a9c0cb9f7143e10acc2347611d6fb5",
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
    "id": "v246-synth-heavy-low-recovery",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png",
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      466,
      775,
      558
    ],
    "alphaBounds": [
      171,
      70,
      649,
      543
    ],
    "rootX": 356.5,
    "rootY": 542,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        208,
        541
      ],
      [
        505,
        532
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001012858045962493,
    "pixelSha256": "b070e0c09ab41a9d66b83d95c27510162080cfa9c430030a11f254701d185331",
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
    "id": "v246-synth-heavy-anti-air-contact",
    "fighterId": "synth-heavy",
    "profileId": "pose-v94-afe-synth-heavy",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png",
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      775,
      466,
      761,
      558
    ],
    "alphaBounds": [
      127,
      6,
      576,
      546
    ],
    "rootX": 325.5,
    "rootY": 545,
    "statureHeight": 500,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        158,
        545
      ],
      [
        493,
        540
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010273875555013392,
    "pixelSha256": "e0d2cff442ec8c62e24f9ca9bcd0ccab0b22881387ab9e5b358b24f378b65ff6",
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
    "id": "v246-synth-enforcer-low-windup",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png",
    "sha256": "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      735,
      482
    ],
    "alphaBounds": [
      192,
      23,
      653,
      466
    ],
    "rootX": 478,
    "rootY": 465,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        339,
        457
      ],
      [
        617,
        465
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013834868946761968,
    "pixelSha256": "516124c4cc7a3c282f4c8593237cc395b76434087d7121ef356ab1719b155141",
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
    "referenceWork": "Aliens: Fireteam Elite \u2014 adaptation Enforcer"
  },
  {
    "id": "v246-synth-enforcer-low-contact",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png",
    "sha256": "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      735,
      0,
      801,
      482
    ],
    "alphaBounds": [
      84,
      48,
      760,
      463
    ],
    "rootX": 512.5,
    "rootY": 462,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        301,
        455
      ],
      [
        724,
        461
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0019154598291106107,
    "pixelSha256": "1a928bf0d800c5f6cabb608b9bce7d484fa850d2a6133d5a382ea69beb8d53a6",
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
    "referenceWork": "Aliens: Fireteam Elite \u2014 adaptation Enforcer"
  },
  {
    "id": "v246-synth-enforcer-low-recovery",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png",
    "sha256": "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      482,
      783,
      542
    ],
    "alphaBounds": [
      200,
      66,
      651,
      532
    ],
    "rootX": 468.5,
    "rootY": 531,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        321,
        522
      ],
      [
        616,
        530
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.00170753456390382,
    "pixelSha256": "1be0494f02d5a0064d228fd517c3c9301bb9ad680516b95aee66c6257c098810",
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
    "referenceWork": "Aliens: Fireteam Elite \u2014 adaptation Enforcer"
  },
  {
    "id": "v246-synth-enforcer-anti-air-contact",
    "fighterId": "synth-enforcer",
    "profileId": "pose-v111-afe-synth-enforcer",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png",
    "sha256": "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      783,
      482,
      753,
      542
    ],
    "alphaBounds": [
      132,
      14,
      600,
      533
    ],
    "rootX": 402,
    "rootY": 532,
    "statureHeight": 505,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 246,
    "supports": [
      [
        232,
        529
      ],
      [
        572,
        531
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 3,
    "lowAlphaMassFraction": 0.0021580441611443913,
    "pixelSha256": "12fa07fb25176fcf9fc88633f37bbc48c49872c0ce0ee77aa19275d3f7dff8da",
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
    "referenceWork": "Aliens: Fireteam Elite \u2014 adaptation Enforcer"
  }
]);
