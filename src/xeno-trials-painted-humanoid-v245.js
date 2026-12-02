/**
 * Eight newly drawn native phases for two existing humanoid identities.
 * Engineer: anti-air windup/contact/recovery and low recovery; Guardian:
 * light windup/contact/recovery and low contact. Older keys stay untouched.
 * Original tool PNGs are unchanged. Texture dimensions, measured cell rectangles,
 * local alpha bounds and opaque anatomical feet are distinct coordinate units.
 * One body-equivalent stature per atlas keeps upward fists and crouched joints
 * at the same scale. Each atlas facing is measured separately from its neutral.
 * Guardian mask/tanks/chest refer to the Version.02 production concept; the
 * existing rifle and rendered details remain this project's adaptation.
 * Engineer keeps the established biological undersuit, never the pilot chair.
 * Authored contact gestures are not certified franchise1:1 choreography.
 * No roster, equipment, projectile, ability, collision, damage or timing changes.
 */
const freeze=value=>{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V245=freeze([
  {
    "id": "v245-engineer-biosuit-anti-air-windup",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png",
    "sha256": "84665858e5a1a7eeafe8dadb0e09cd2b8cfbf03e191503295e31c70c19aed538",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      0,
      0,
      631,
      622
    ],
    "alphaBounds": [
      116,
      105,
      518,
      616
    ],
    "rootX": 326.5,
    "rootY": 614,
    "statureHeight": 550,
    "sourceFacing": 1,
    "supports": [
      [
        187,
        614
      ],
      [
        466,
        607
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001065430743310974,
    "pixelSha256": "0a903b55698c8b1236d01c12400bd5091a2fd2b078b271d165640c1cdd44f66c",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/creature-prometheus-engineer-biosuit.png",
      "sha256": "27e88b31e5a6089e8fc3f29030e60679adcd9f212a7c515b2baf1842f040c8b9",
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
    "referenceWork": "Prometheus (2012) \u2014 existing project biological undersuit adaptation",
    "referenceUrls": [
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg",
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/"
    ]
  },
  {
    "id": "v245-engineer-biosuit-anti-air-contact",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png",
    "sha256": "84665858e5a1a7eeafe8dadb0e09cd2b8cfbf03e191503295e31c70c19aed538",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      631,
      0,
      632,
      622
    ],
    "alphaBounds": [
      94,
      3,
      497,
      615
    ],
    "rootX": 306.5,
    "rootY": 613,
    "statureHeight": 550,
    "sourceFacing": 1,
    "supports": [
      [
        163,
        613
      ],
      [
        450,
        611
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 9,
    "lowAlphaMassFraction": 0.0012970787982936537,
    "pixelSha256": "09f1a4df2f0d8d102e21eea32a55812f6b1608b6c2860c0f9db6cbaef43c806b",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/creature-prometheus-engineer-biosuit.png",
      "sha256": "27e88b31e5a6089e8fc3f29030e60679adcd9f212a7c515b2baf1842f040c8b9",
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
    "referenceWork": "Prometheus (2012) \u2014 existing project biological undersuit adaptation",
    "referenceUrls": [
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg",
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/"
    ]
  },
  {
    "id": "v245-engineer-biosuit-anti-air-recovery",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png",
    "sha256": "84665858e5a1a7eeafe8dadb0e09cd2b8cfbf03e191503295e31c70c19aed538",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      0,
      622,
      631,
      623
    ],
    "alphaBounds": [
      106,
      46,
      510,
      596
    ],
    "rootX": 326.0,
    "rootY": 595,
    "statureHeight": 550,
    "sourceFacing": 1,
    "supports": [
      [
        181,
        595
      ],
      [
        471,
        588
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010548652461678063,
    "pixelSha256": "4312ffd87fe7f984fb99ab670fb968099d61e18fd28b5f47470b2758bac63b83",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/creature-prometheus-engineer-biosuit.png",
      "sha256": "27e88b31e5a6089e8fc3f29030e60679adcd9f212a7c515b2baf1842f040c8b9",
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
    "referenceWork": "Prometheus (2012) \u2014 existing project biological undersuit adaptation",
    "referenceUrls": [
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg",
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/"
    ]
  },
  {
    "id": "v245-engineer-biosuit-low-recovery",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png",
    "sha256": "84665858e5a1a7eeafe8dadb0e09cd2b8cfbf03e191503295e31c70c19aed538",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      631,
      622,
      632,
      623
    ],
    "alphaBounds": [
      100,
      68,
      498,
      597
    ],
    "rootX": 317.5,
    "rootY": 596,
    "statureHeight": 550,
    "sourceFacing": 1,
    "supports": [
      [
        176,
        596
      ],
      [
        459,
        585
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001062455854212239,
    "pixelSha256": "7499cb77a59a8cbd80b0769037a95258c157ee219aaeac5f26d399d50112d6be",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/creature-prometheus-engineer-biosuit.png",
      "sha256": "27e88b31e5a6089e8fc3f29030e60679adcd9f212a7c515b2baf1842f040c8b9",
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
    "referenceWork": "Prometheus (2012) \u2014 existing project biological undersuit adaptation",
    "referenceUrls": [
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg",
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/"
    ]
  },
  {
    "id": "v245-guardian-light-windup",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png",
    "sha256": "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      0,
      0,
      580,
      600
    ],
    "alphaBounds": [
      188,
      27,
      529,
      587
    ],
    "rootX": 351.5,
    "rootY": 585,
    "statureHeight": 560,
    "sourceFacing": -1,
    "supports": [
      [
        226,
        577
      ],
      [
        477,
        585
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012304428553263917,
    "pixelSha256": "4492f7a7ed5301f293b0bb1b9edc3a6854c3a85722775289ebb1e84dbd6e55aa",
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
      "https://www.raymondsebastien.com/projects/g0Va4P",
      "https://i.pinimg.com/736x/ea/c1/0b/eac10badc42ac5f8c2787720e654fcb8.jpg"
    ]
  },
  {
    "id": "v245-guardian-light-contact",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png",
    "sha256": "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      580,
      0,
      720,
      605
    ],
    "alphaBounds": [
      59,
      42,
      636,
      581
    ],
    "rootX": 423.5,
    "rootY": 579,
    "statureHeight": 560,
    "sourceFacing": -1,
    "supports": [
      [
        263,
        577
      ],
      [
        584,
        579
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013982464616923117,
    "pixelSha256": "7b3f86322df61248c7f5a535f1f7390711eb7b03046299237bad4fc901f8b417",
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
      "https://www.raymondsebastien.com/projects/g0Va4P",
      "https://i.pinimg.com/736x/ea/c1/0b/eac10badc42ac5f8c2787720e654fcb8.jpg"
    ]
  },
  {
    "id": "v245-guardian-light-recovery",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png",
    "sha256": "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      0,
      600,
      580,
      610
    ],
    "alphaBounds": [
      186,
      15,
      529,
      576
    ],
    "rootX": 350.5,
    "rootY": 574,
    "statureHeight": 560,
    "sourceFacing": -1,
    "supports": [
      [
        224,
        567
      ],
      [
        477,
        574
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010914411949208317,
    "pixelSha256": "70ebc25bcf4b824e17c27cfc41a8573c918ce0f222bfcd0e16dc5089570e64fd",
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
      "https://www.raymondsebastien.com/projects/g0Va4P",
      "https://i.pinimg.com/736x/ea/c1/0b/eac10badc42ac5f8c2787720e654fcb8.jpg"
    ]
  },
  {
    "id": "v245-guardian-low-contact",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png",
    "sha256": "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d",
    "sourceWidth": 1300,
    "sourceHeight": 1210,
    "sourceRect": [
      580,
      605,
      720,
      605
    ],
    "alphaBounds": [
      57,
      137,
      599,
      569
    ],
    "rootX": 414.5,
    "rootY": 567,
    "statureHeight": 560,
    "sourceFacing": -1,
    "supports": [
      [
        285,
        557
      ],
      [
        544,
        567
      ]
    ],
    "visualRevision": 245,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012493511893641137,
    "pixelSha256": "2545712fc4a1fb983b258465c6572c6c4a5f43c33896d74ef4105ac9646f5f31",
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
      "https://www.raymondsebastien.com/projects/g0Va4P",
      "https://i.pinimg.com/736x/ea/c1/0b/eac10badc42ac5f8c2787720e654fcb8.jpg"
    ]
  }
]);
