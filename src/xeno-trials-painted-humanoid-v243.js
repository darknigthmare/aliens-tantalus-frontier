/**
 * Four new poses of the existing Prometheus (2012) biological-undersuit Engineer.
 * The original ImageGen PNG is unchanged; sourceRect alone selects each cell.
 * Bounds, anatomical foot roots and opaque support samples are cell-local.
 * Intro's standing-equivalent stature is shared by victory, guard and low.
 * The exact existing neutral and the V242 atlas were viewed before generation.
 * Real Ian Whyte costume photos corroborate bald pale anatomy and the ribbed
 * biological undersuit; the production interview is linked with every frame.
 * These remain the project's Altered costume/details and authored poses,
 * not a certified 1:1 film reconstruction or physical-size measurement.
 * No roster, weapon, power, damage, collision or timing changes are defined.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V243 = freeze([
  {
    "id": "v243-engineer-biosuit-intro",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png",
    "sha256": "d055a40d990a4000b3ae4d6026b3248a473a440abec643fe65c9314437a633f6",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      0,
      627,
      627
    ],
    "alphaBounds": [
      159,
      30,
      467,
      604
    ],
    "rootX": 306.0,
    "rootY": 603,
    "statureHeight": 574,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        231,
        597
      ],
      [
        381,
        603
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0014729134039497846,
    "pixelSha256": "21c6ced26fe43bff5faf35daaae509ed71cba572c5c297fcc6662628430ee616",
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
    "id": "v243-engineer-biosuit-victory",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png",
    "sha256": "d055a40d990a4000b3ae4d6026b3248a473a440abec643fe65c9314437a633f6",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      627,
      0,
      627,
      627
    ],
    "alphaBounds": [
      211,
      24,
      420,
      606
    ],
    "rootX": 327.0,
    "rootY": 605,
    "statureHeight": 574,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        276,
        605
      ],
      [
        378,
        595
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001457265315647675,
    "pixelSha256": "2d2ecd9006a08f71642ac1ce2fd701ad90bbeb9876b5829dbac8f3191e1e96e6",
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
    "id": "v243-engineer-biosuit-guard",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png",
    "sha256": "d055a40d990a4000b3ae4d6026b3248a473a440abec643fe65c9314437a633f6",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      627,
      627,
      627
    ],
    "alphaBounds": [
      179,
      73,
      462,
      602
    ],
    "rootX": 317.0,
    "rootY": 601,
    "statureHeight": 574,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        247,
        601
      ],
      [
        387,
        572
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001718562763901936,
    "pixelSha256": "2ac7ec2a315ba94ab9d7cbeed9fa40feab030c51738ec19a5277fc1339de79d5",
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
    "id": "v243-engineer-biosuit-low-contact",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png",
    "sha256": "d055a40d990a4000b3ae4d6026b3248a473a440abec643fe65c9314437a633f6",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      627,
      627,
      627,
      627
    ],
    "alphaBounds": [
      131,
      139,
      557,
      590
    ],
    "rootX": 312.0,
    "rootY": 589,
    "statureHeight": 574,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        193,
        588
      ],
      [
        431,
        567
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012407879970471212,
    "pixelSha256": "1d7b47c131d1a5cd533f6ee02423dcdb69065f15527fadfb1685ae81a68cddc5",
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
  }
]);
