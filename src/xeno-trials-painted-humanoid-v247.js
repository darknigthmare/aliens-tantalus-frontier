/**
 * Eight new measured drawings for two distinct existing Dark Descent identities.
 * Guardian: low recovery and three grounded anti-air phases. WY Commando:
 * low windup/recovery, passive crouch and grounded evade. Earlier contacts and
 * Guardian low windup stay historical; none is redrawn or recounted here.
 * Original RGBA tool PNGs remain unchanged. True cell rectangles follow gutters;
 * roots use opaque anatomical boot supports. One stature per atlas preserves
 * bent-joint height. Both sheets face left. Costume, rifle and motion details
 * remain qualified project adaptations, with no canonical 1:1 certification.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V247 = freeze([
  {
    "id": "v247-guardian-low-recovery",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png",
    "sha256": "3e70fb04a2940c3aecd050f69f96c53bd7ebe6c7047b5e81751444090644c57f",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      0,
      627,
      595
    ],
    "alphaBounds": [
      158,
      64,
      542,
      573
    ],
    "rootX": 349.0,
    "rootY": 571,
    "statureHeight": 577,
    "sourceFacing": -1,
    "supports": [
      [
        211,
        567
      ],
      [
        487,
        571
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009791770708123479,
    "pixelSha256": "a632e1f8643a740c24027639a31f4b2c74731fffb0bc24187b37b5a6fe8e0fa9",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v247-guardian-anti-air-windup",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png",
    "sha256": "3e70fb04a2940c3aecd050f69f96c53bd7ebe6c7047b5e81751444090644c57f",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      627,
      0,
      627,
      595
    ],
    "alphaBounds": [
      127,
      53,
      521,
      573
    ],
    "rootX": 321.5,
    "rootY": 571,
    "statureHeight": 577,
    "sourceFacing": -1,
    "supports": [
      [
        176,
        570
      ],
      [
        467,
        571
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009803023717933207,
    "pixelSha256": "eee8986560aaf1d14de0b3f988f9e069ecd967dcb4c095b92c8bbe46f15e5c41",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v247-guardian-anti-air-contact",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png",
    "sha256": "3e70fb04a2940c3aecd050f69f96c53bd7ebe6c7047b5e81751444090644c57f",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      595,
      627,
      659
    ],
    "alphaBounds": [
      93,
      23,
      560,
      633
    ],
    "rootX": 341.5,
    "rootY": 632,
    "statureHeight": 577,
    "sourceFacing": -1,
    "supports": [
      [
        173,
        630
      ],
      [
        510,
        632
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011389623833314565,
    "pixelSha256": "56e5694b8c0d02e3d7afb68ec8ebede2a0ed840b95dfc2ea98bb8d6cd893bcbb",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v247-guardian-anti-air-recovery",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png",
    "sha256": "3e70fb04a2940c3aecd050f69f96c53bd7ebe6c7047b5e81751444090644c57f",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      627,
      595,
      627,
      659
    ],
    "alphaBounds": [
      102,
      56,
      545,
      633
    ],
    "rootX": 342.5,
    "rootY": 631,
    "statureHeight": 577,
    "sourceFacing": -1,
    "supports": [
      [
        195,
        630
      ],
      [
        490,
        631
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010759389339154673,
    "pixelSha256": "35cd93d6f6824336cdbb1992a5d5a33e3e35218de1efb27d8bc1ce4ccf5ecc76",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 concept, existing armed project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v247-wy-commando-low-windup",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      0,
      627,
      690
    ],
    "alphaBounds": [
      116,
      124,
      532,
      628
    ],
    "rootX": 314.5,
    "rootY": 626,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        154,
        619
      ],
      [
        475,
        626
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008246026270250242,
    "pixelSha256": "987727395eb8df1d3e0b3078c9554768d06a5a0c1690c1f9ba0fb9c9506868ff",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v247-wy-commando-low-recovery",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      627,
      0,
      627,
      690
    ],
    "alphaBounds": [
      79,
      64,
      531,
      628
    ],
    "rootX": 291.0,
    "rootY": 627,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        117,
        619
      ],
      [
        465,
        627
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009004795862112081,
    "pixelSha256": "57545c900480b16ec36d00af800db4e67e47fa65c332c4b554c2aba986a73903",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v247-wy-commando-low",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      690,
      627,
      564
    ],
    "alphaBounds": [
      137,
      71,
      493,
      532
    ],
    "rootX": 315.5,
    "rootY": 530,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        233,
        521
      ],
      [
        398,
        530
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008533590224552881,
    "pixelSha256": "7e90e2c6e3c19e1841ebbb3f44e426c95b1b35dc814fb0c1084a0af84ee26d33",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v247-wy-commando-evade",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      627,
      690,
      627,
      564
    ],
    "alphaBounds": [
      15,
      65,
      522,
      521
    ],
    "rootX": 257.5,
    "rootY": 520,
    "statureHeight": 587,
    "sourceFacing": -1,
    "supports": [
      [
        49,
        520
      ],
      [
        466,
        520
      ]
    ],
    "visualRevision": 247,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0008628079044357122,
    "pixelSha256": "14b6a36e33d0b644b123d02cc9bc885df6bca3d2990b702e465e8a2dfa340423",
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
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept, existing project adaptation",
    "referenceUrls": [
      "https://www.raymondsebastien.com/projects/JvgEP0"
    ]
  }
]);
