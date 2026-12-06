/**
 * Sixteen additional drawings for four existing humanoid identities.
 * Original ImageGen PNG bytes are unchanged; crop metadata alone splits cells.
 * Bounds, opaque foot supports and roots are LOCAL to each sourceRect.
 * One standing-equivalent stature per atlas preserves guard/strike proportions.
 * Biosuit right-column split is y595; Commando left-column split is y600.
 * These measured transparent gutters preserve every complete figure.
 * Primary references consulted and compared visually on 2026-12-02:
 * Prometheus (2012), Ian Whyte's real biological undersuit production photos;
 * Raymond Sebastien's Aliens: Dark Descent (2023) Commando/Fanatics sheet
 * (JvgEP0) and final Guardian Version.02 sheet (g0Va4P).
 * Cultist is the upper-right Fanatics figure, not a final-model certification.
 * Existing project drawings remain Altered adaptations: Guardian musculature,
 * fine suit/rifle details and all poses are authored, not certified 1:1.
 * No gameplay powers, projectile, damage, collision or roster changes.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V242 = freeze([
  {
    "id": "v242-engineer-biosuit-light-select-windup",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png",
    "sha256": "89b79aa0a7880d4b1eac52ab3f997ddccbe31692629f4cbb53c9d8baa90a774d",
    "sourceWidth": 1263,
    "sourceHeight": 1246,
    "sourceRect": [
      0,
      0,
      631,
      623
    ],
    "alphaBounds": [
      134,
      19,
      498,
      571
    ],
    "rootX": 280.0,
    "rootY": 570,
    "statureHeight": 603,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        198,
        569
      ],
      [
        362,
        552
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0014621581344210828,
    "pixelSha256": "0e2ce8e71cdd4bfbe061fb4da15090ec5b5194a8d4bfd70efb189c5ec036bd38",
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
    "referenceWork": "Prometheus (2012)",
    "referenceUrls": [
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/",
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg"
    ]
  },
  {
    "id": "v242-engineer-biosuit-light-select-contact",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png",
    "sha256": "89b79aa0a7880d4b1eac52ab3f997ddccbe31692629f4cbb53c9d8baa90a774d",
    "sourceWidth": 1263,
    "sourceHeight": 1246,
    "sourceRect": [
      631,
      0,
      632,
      595
    ],
    "alphaBounds": [
      116,
      22,
      567,
      571
    ],
    "rootX": 293.5,
    "rootY": 570,
    "statureHeight": 603,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        179,
        569
      ],
      [
        408,
        551
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001500181113511289,
    "pixelSha256": "11d0f231e367af4bf0ac68b291431e4538a21803134c2560b258cff6383849d1",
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
    "referenceWork": "Prometheus (2012)",
    "referenceUrls": [
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/",
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg"
    ]
  },
  {
    "id": "v242-engineer-biosuit-light-select-recovery",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png",
    "sha256": "89b79aa0a7880d4b1eac52ab3f997ddccbe31692629f4cbb53c9d8baa90a774d",
    "sourceWidth": 1263,
    "sourceHeight": 1246,
    "sourceRect": [
      0,
      623,
      631,
      623
    ],
    "alphaBounds": [
      164,
      8,
      475,
      593
    ],
    "rootX": 315.5,
    "rootY": 592,
    "statureHeight": 603,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        234,
        591
      ],
      [
        397,
        572
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013771765510776771,
    "pixelSha256": "8945ef826166bcfa8204b47f931c629f63030cbb186d4e54e4851ccac04ccdae",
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
    "referenceWork": "Prometheus (2012)",
    "referenceUrls": [
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/",
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg"
    ]
  },
  {
    "id": "v242-engineer-biosuit-light-select-select",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png",
    "sha256": "89b79aa0a7880d4b1eac52ab3f997ddccbe31692629f4cbb53c9d8baa90a774d",
    "sourceWidth": 1263,
    "sourceHeight": 1246,
    "sourceRect": [
      631,
      595,
      632,
      651
    ],
    "alphaBounds": [
      251,
      26,
      381,
      629
    ],
    "rootX": 341.0,
    "rootY": 628,
    "statureHeight": 603,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        361,
        608
      ],
      [
        321,
        627
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010545134675555348,
    "pixelSha256": "70123bb8dbc8d55636ee6ce7c1d92851b8d8936dc9bdc11cf11e10dea8e93dd5",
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
    "referenceWork": "Prometheus (2012)",
    "referenceUrls": [
      "https://www.fxguide.com/fxfeatured/prometheus-rebuilding-hallowed-vfx-space/",
      "https://www.wallofcelebrities.com/celebrity/ian-whyte/pictures/xxlarge/ian-whyte_206256.jpg"
    ]
  },
  {
    "id": "v242-wy-commando-presentations-guard-select",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceWidth": 1247,
    "sourceHeight": 1261,
    "sourceRect": [
      0,
      0,
      623,
      600
    ],
    "alphaBounds": [
      170,
      7,
      419,
      584
    ],
    "rootX": 294.5,
    "rootY": 583,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        235,
        575
      ],
      [
        354,
        583
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 5,
    "lowAlphaMassFraction": 0.0011117683841899415,
    "pixelSha256": "86f337a0ac661b5409c5d654eaf0e67b88172a5c797098c4ba66624ea7f96d23",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-wy-commando-presentations-guard-intro",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceWidth": 1247,
    "sourceHeight": 1261,
    "sourceRect": [
      623,
      0,
      624,
      630
    ],
    "alphaBounds": [
      92,
      24,
      497,
      586
    ],
    "rootX": 274.5,
    "rootY": 585,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        126,
        585
      ],
      [
        423,
        571
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009498024231751792,
    "pixelSha256": "9199ffdef0a209c0bf2ba521c2e51a710650b758fc22aaa50aa60e52e3cdfe24",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-wy-commando-presentations-guard-victory",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceWidth": 1247,
    "sourceHeight": 1261,
    "sourceRect": [
      0,
      600,
      623,
      661
    ],
    "alphaBounds": [
      169,
      20,
      448,
      640
    ],
    "rootX": 312.0,
    "rootY": 639,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        240,
        626
      ],
      [
        384,
        639
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013150468683807812,
    "pixelSha256": "c4deed92ebda29b7b744fb434e3baf476abf13ac00ad7a15b08e43c716f2a97c",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-wy-commando-presentations-guard-guard",
    "fighterId": "import-game-dd-wy-commando",
    "profileId": "pose-v106-import-game-dd-wy-commando",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904",
    "sourceWidth": 1247,
    "sourceHeight": 1261,
    "sourceRect": [
      623,
      630,
      624,
      631
    ],
    "alphaBounds": [
      83,
      44,
      508,
      612
    ],
    "rootX": 310.0,
    "rootY": 611,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        178,
        590
      ],
      [
        442,
        610
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008828800406965347,
    "pixelSha256": "ad3612e4b34c71c239c361408d8ee165a35499532674ca0247d6a532f54c1955",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Weyland-Yutani Commando production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-guardian-presentations-guard-select",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png",
    "sha256": "7ea583c8ad2087520024e20e3e9852de5fc7650801bacb5732bf54cf4af83043",
    "sourceWidth": 1230,
    "sourceHeight": 1278,
    "sourceRect": [
      0,
      0,
      615,
      639
    ],
    "alphaBounds": [
      185,
      32,
      428,
      609
    ],
    "rootX": 317.5,
    "rootY": 608,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        247,
        599
      ],
      [
        388,
        607
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013251020839072853,
    "pixelSha256": "9e33909a2d67d382f8f3a6393b12c66377e912ccd20846d05b2d915c5dfe9f57",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v242-guardian-presentations-guard-intro",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png",
    "sha256": "7ea583c8ad2087520024e20e3e9852de5fc7650801bacb5732bf54cf4af83043",
    "sourceWidth": 1230,
    "sourceHeight": 1278,
    "sourceRect": [
      615,
      0,
      615,
      639
    ],
    "alphaBounds": [
      86,
      59,
      509,
      601
    ],
    "rootX": 329.5,
    "rootY": 600,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        199,
        599
      ],
      [
        460,
        593
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0014606961242377423,
    "pixelSha256": "59f92db3b7ef7a0b726c1d860f447f7b3f916ce91ada45c4ebd8deaa9ade7f94",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v242-guardian-presentations-guard-victory",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png",
    "sha256": "7ea583c8ad2087520024e20e3e9852de5fc7650801bacb5732bf54cf4af83043",
    "sourceWidth": 1230,
    "sourceHeight": 1278,
    "sourceRect": [
      0,
      639,
      615,
      639
    ],
    "alphaBounds": [
      208,
      20,
      418,
      602
    ],
    "rootX": 313.5,
    "rootY": 601,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        247,
        593
      ],
      [
        380,
        600
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001638271308727326,
    "pixelSha256": "7bef62967a870b12f8661f7c27da99388ccf947e94312b8f4249fce4dfac72c4",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v242-guardian-presentations-guard-guard",
    "fighterId": "import-game-dd-guardian",
    "profileId": "pose-v106-import-game-dd-guardian",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png",
    "sha256": "7ea583c8ad2087520024e20e3e9852de5fc7650801bacb5732bf54cf4af83043",
    "sourceWidth": 1230,
    "sourceHeight": 1278,
    "sourceRect": [
      615,
      639,
      615,
      639
    ],
    "alphaBounds": [
      112,
      102,
      497,
      588
    ],
    "rootX": 322.0,
    "rootY": 587,
    "statureHeight": 577,
    "sourceFacing": -1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        199,
        568
      ],
      [
        445,
        586
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012624300421929142,
    "pixelSha256": "2e7c95259056743eff681c748bb6b2c18a0a4f55d71f5bfb38b6714901e2bf42",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Guardian Version.02 production concept",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/g0Va4P"
    ]
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-select",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceWidth": 1237,
    "sourceHeight": 1271,
    "sourceRect": [
      0,
      0,
      618,
      635
    ],
    "alphaBounds": [
      208,
      45,
      411,
      603
    ],
    "rootX": 306.0,
    "rootY": 602,
    "statureHeight": 558,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        249,
        601
      ],
      [
        363,
        592
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011309751065816432,
    "pixelSha256": "da3aa8e09e2abc175f70f03891e4f9836ed7c4a0f8685694b9c8e96403c42869",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v118/darwin-era-cultist.png",
      "sha256": "63ad74726db54f2943fed909f0027cb5d489a5f4ca58484b41871140219fa182",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Darwin Era Fanatics production concept, upper-right figure",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-intro",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceWidth": 1237,
    "sourceHeight": 1271,
    "sourceRect": [
      618,
      0,
      619,
      635
    ],
    "alphaBounds": [
      121,
      80,
      457,
      599
    ],
    "rootX": 268.5,
    "rootY": 598,
    "statureHeight": 558,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        161,
        597
      ],
      [
        376,
        590
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0012741394777543984,
    "pixelSha256": "8462c07bd5b0c0956789411022d170311bc5e4fd7f8d142ed43092233ca287e1",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v118/darwin-era-cultist.png",
      "sha256": "63ad74726db54f2943fed909f0027cb5d489a5f4ca58484b41871140219fa182",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Darwin Era Fanatics production concept, upper-right figure",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-victory",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceWidth": 1237,
    "sourceHeight": 1271,
    "sourceRect": [
      0,
      635,
      618,
      636
    ],
    "alphaBounds": [
      192,
      27,
      406,
      593
    ],
    "rootX": 317.5,
    "rootY": 592,
    "statureHeight": 558,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        258,
        591
      ],
      [
        377,
        583
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0013913088444568171,
    "pixelSha256": "c197944df7c510aaff2d04e3d4fc8a50b7fb68ce25cbc1255c802f635782f6f7",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v118/darwin-era-cultist.png",
      "sha256": "63ad74726db54f2943fed909f0027cb5d489a5f4ca58484b41871140219fa182",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Darwin Era Fanatics production concept, upper-right figure",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  },
  {
    "id": "v242-darwin-cultist-presentations-guard-guard",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b",
    "sourceWidth": 1237,
    "sourceHeight": 1271,
    "sourceRect": [
      618,
      635,
      619,
      636
    ],
    "alphaBounds": [
      125,
      108,
      486,
      581
    ],
    "rootX": 275.5,
    "rootY": 580,
    "statureHeight": 558,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 242,
    "supports": [
      [
        157,
        580
      ],
      [
        394,
        565
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0013369313488825383,
    "pixelSha256": "99823cab082e8a8e104e96d2a562fe128b1509f2af00842ab579292dd980ea8f",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v118/darwin-era-cultist.png",
      "sha256": "63ad74726db54f2943fed909f0027cb5d489a5f4ca58484b41871140219fa182",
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
    "referenceWork": "Aliens: Dark Descent (2023) \u2014 Darwin Era Fanatics production concept, upper-right figure",
    "referenceUrls": [
      "https://sebray.artstation.com/projects/JvgEP0"
    ]
  }
] );
