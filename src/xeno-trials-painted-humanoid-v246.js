/**
 * Eight new native attack drawings for two existing Dark Descent identities.
 * Guardian: heavy phases and low windup; WY Commando: light phases and low contact.
 * Original RGBA tool PNGs are unchanged. Full texture dimensions, true cell crops,
 * local alpha bounds and opaque anatomical foot supports use distinct units.
 * One stature per atlas preserves joint-dependent crouch height at native scale.
 * Both atlases face left, independently measured from their exact source bindings.
 * Production concepts support the documented costume identities. Musculature,
 * existing rifles and these physical gestures remain project adaptations;
 * no canonical1:1 fidelity or choreography is certified. No gameplay is changed.
 */
const freeze=value=>{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V246=freeze([
  {
    "id": "v246-guardian-heavy-windup",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png",
    "sha256": "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      0,
      0,
      568,
      595
    ],
    "alphaBounds": [
      139,
      34,
      555,
      583
    ],
    "rootX": 338.5,
    "rootY": 581,
    "statureHeight": 567,
    "sourceFacing": -1,
    "supports": [
      [
        178,
        580
      ],
      [
        499,
        581
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009819693644340947,
    "pixelSha256": "582c8ec5f2f10b57851c86b074c316b2b78de9e3ce10abdae4c60342323fa347",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-guardian.png",
      "sha256": "9c78992ce49b080c73fef68a9813a1717970b5dae4be4e03d409a9876169d1c8",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v246-guardian-heavy-contact",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png",
    "sha256": "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      568,
      0,
      732,
      595
    ],
    "alphaBounds": [
      14,
      63,
      702,
      582
    ],
    "rootX": 433.0,
    "rootY": 581,
    "statureHeight": 567,
    "sourceFacing": -1,
    "supports": [
      [
        217,
        580
      ],
      [
        649,
        581
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011079735664106512,
    "pixelSha256": "4e83f33f66ef3184d3e4b2d59ba7a5cad10c2b11f079bcc67d029e78bfb3794b",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-guardian.png",
      "sha256": "9c78992ce49b080c73fef68a9813a1717970b5dae4be4e03d409a9876169d1c8",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v246-guardian-heavy-recovery",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png",
    "sha256": "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      0,
      595,
      650,
      615
    ],
    "alphaBounds": [
      161,
      14,
      572,
      581
    ],
    "rootX": 357.5,
    "rootY": 579,
    "statureHeight": 567,
    "sourceFacing": -1,
    "supports": [
      [
        203,
        575
      ],
      [
        512,
        579
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010979824334663793,
    "pixelSha256": "097b37084e5e22372f4b06d3517cf3fc8df195aae83d4b534581596e373de7e5",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-guardian.png",
      "sha256": "9c78992ce49b080c73fef68a9813a1717970b5dae4be4e03d409a9876169d1c8",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v246-guardian-low-windup",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png",
    "sha256": "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      650,
      595,
      650,
      615
    ],
    "alphaBounds": [
      106,
      117,
      510,
      580
    ],
    "rootX": 328.5,
    "rootY": 578,
    "statureHeight": 567,
    "sourceFacing": -1,
    "supports": [
      [
        204,
        566
      ],
      [
        453,
        578
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011618719367371627,
    "pixelSha256": "6aeee34cd8e6d17fc25942e47ec27a45a504473c088d0508e1a41c024f77813e",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-guardian.png",
      "sha256": "9c78992ce49b080c73fef68a9813a1717970b5dae4be4e03d409a9876169d1c8",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v246-wy-commando-light-windup",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceWidth": 1261,
    "sourceHeight": 1247,
    "sourceRect": [
      0,
      0,
      560,
      640
    ],
    "alphaBounds": [
      202,
      30,
      494,
      617
    ],
    "rootX": 322.0,
    "rootY": 615,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        234,
        614
      ],
      [
        410,
        615
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.00098353655114713,
    "pixelSha256": "628866bd9ac99295bb8dcc8a01a58ac1159632b22c1b09f9a3540eef310b254e",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-wy-commando.png",
      "sha256": "1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v246-wy-commando-light-contact",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceWidth": 1261,
    "sourceHeight": 1247,
    "sourceRect": [
      560,
      0,
      701,
      640
    ],
    "alphaBounds": [
      66,
      43,
      581,
      619
    ],
    "rootX": 365.0,
    "rootY": 618,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        223,
        618
      ],
      [
        507,
        610
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011659536008386808,
    "pixelSha256": "ee81b1e8a1714a1d91c3b1016765bf1e9368a18f19246899d1f9c6915232343c",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-wy-commando.png",
      "sha256": "1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v246-wy-commando-light-recovery",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceWidth": 1261,
    "sourceHeight": 1247,
    "sourceRect": [
      0,
      640,
      560,
      607
    ],
    "alphaBounds": [
      215,
      9,
      516,
      581
    ],
    "rootX": 348.0,
    "rootY": 579,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        246,
        567
      ],
      [
        450,
        579
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010829012101949852,
    "pixelSha256": "eb365c3dc56e2b59cac3387fb3bcc91e4292e7baa95b59d6333fd5fddb732922",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-wy-commando.png",
      "sha256": "1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v246-wy-commando-low-contact",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65",
    "sourceWidth": 1261,
    "sourceHeight": 1247,
    "sourceRect": [
      560,
      640,
      701,
      607
    ],
    "alphaBounds": [
      69,
      101,
      566,
      580
    ],
    "rootX": 380.5,
    "rootY": 578,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        262,
        566
      ],
      [
        499,
        578
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010024680811087355,
    "pixelSha256": "29895409f83ef75b8129b57c8b4857fde28aec4a80c678a315beead1f6cc9b4c",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v106/game-dd-wy-commando.png",
      "sha256": "1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  }
]);
