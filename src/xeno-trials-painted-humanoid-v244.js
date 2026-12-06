/**
 * Four missing native poses for the existing Prometheus (2012) biosuit Engineer:
 * heavy windup/contact/recovery and low windup, preserving the V243 low contact.
 * This is the project's existing Altered biological undersuit, not chair armor.
 * The neutral and both V242/V243 atlases were viewed before generation.
 * Costume-photo references and a production interview document the edition;
 * authored poses and project suit details are not a certified 1:1 film replica.
 * The original ImageGen PNG is unchanged. Full texture dimensions, measured
 * cell rectangles, local alpha bounds and anatomical foot supports are distinct.
 * One standing-equivalent stature preserves scale while knees and hips bend.
 * No roster, equipment, ability, timing, damage or collision changes are defined.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V244 = freeze([
  {
    "id": "v244-engineer-biosuit-heavy-windup",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png",
    "sha256": "0f25f011388ee6f6a9bc880b1ef06b711132a234b332404d7fa5761b676d0cfe",
    "sourceWidth": 1268,
    "sourceHeight": 1241,
    "sourceRect": [
      0,
      0,
      634,
      620
    ],
    "alphaBounds": [
      93,
      12,
      552,
      615
    ],
    "rootX": 337.0,
    "rootY": 613,
    "statureHeight": 603,
    "sourceFacing": 1,
    "supports": [
      [
        173,
        613
      ],
      [
        501,
        603
      ]
    ],
    "canonExact": false,
    "visualRevision": 244,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0010631471225739442,
    "pixelSha256": "1f88d6fc14be25e77462c094240c33aedc9aef779ceee4a167e230ebb65218e4",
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
    "id": "v244-engineer-biosuit-heavy-contact",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png",
    "sha256": "0f25f011388ee6f6a9bc880b1ef06b711132a234b332404d7fa5761b676d0cfe",
    "sourceWidth": 1268,
    "sourceHeight": 1241,
    "sourceRect": [
      634,
      0,
      634,
      620
    ],
    "alphaBounds": [
      19,
      26,
      609,
      615
    ],
    "rootX": 266.5,
    "rootY": 613,
    "statureHeight": 603,
    "sourceFacing": 1,
    "supports": [
      [
        92,
        613
      ],
      [
        441,
        604
      ]
    ],
    "canonExact": false,
    "visualRevision": 244,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011688109032993409,
    "pixelSha256": "71a0fd50b5605077facf4914e65ed57ecf9c983ffdf5ae5d40f40068c93b530c",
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
    "id": "v244-engineer-biosuit-heavy-recovery",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png",
    "sha256": "0f25f011388ee6f6a9bc880b1ef06b711132a234b332404d7fa5761b676d0cfe",
    "sourceWidth": 1268,
    "sourceHeight": 1241,
    "sourceRect": [
      0,
      620,
      634,
      621
    ],
    "alphaBounds": [
      108,
      13,
      519,
      600
    ],
    "rootX": 333.5,
    "rootY": 599,
    "statureHeight": 603,
    "sourceFacing": 1,
    "supports": [
      [
        184,
        599
      ],
      [
        483,
        588
      ]
    ],
    "canonExact": false,
    "visualRevision": 244,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009764999769679147,
    "pixelSha256": "2c236f0fb65f1d542e31dbd741132c63ce9f932faa167ab6ad8afff093c7ce1d",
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
    "id": "v244-engineer-biosuit-low-windup",
    "fighterId": "drive-v123-creature-prometheus-engineer-biosuit",
    "profileId": "pose-v123-drive-creature-prometheus-engineer-biosuit",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png",
    "sha256": "0f25f011388ee6f6a9bc880b1ef06b711132a234b332404d7fa5761b676d0cfe",
    "sourceWidth": 1268,
    "sourceHeight": 1241,
    "sourceRect": [
      634,
      620,
      634,
      621
    ],
    "alphaBounds": [
      85,
      100,
      507,
      597
    ],
    "rootX": 283.5,
    "rootY": 596,
    "statureHeight": 603,
    "sourceFacing": 1,
    "supports": [
      [
        163,
        596
      ],
      [
        404,
        580
      ]
    ],
    "canonExact": false,
    "visualRevision": 244,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010192130714552227,
    "pixelSha256": "b75ae767d178a575db23205ee572122c98c08a0cf62b41e813c2901f952ce2c4",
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
