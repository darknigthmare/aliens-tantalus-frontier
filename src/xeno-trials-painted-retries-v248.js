/**
 * Nine measured V248 drawings from two successful identity continuations.
 * Warrior adds a low triplet, anti-air contact, passive crouch and evade;
 * the original ACM Crusher adds its low triplet. Its separate V123 imported
 * counterpart never supplies these keys. Full original RGBA PNGs stay intact.
 * Warrior uses true gutters rather than a nominal512 grid: the contact claw,
 * raised anti-air hand and evade tail cross those nominal cell boundaries.
 * Cell-local bounds and opaque anatomical feet remain independent of crop size.
 * Standing-equivalent stature450/440 is calibrated against each exact neutral
 * and historical527/394 source anatomy, without copying the old body scales.
 * Crusher contact shows three feet; the hidden fourth support is not invented.
 * Previous Warrior light and Crusher presentations/crouch stay historical.
 * Existing project specimens and edition bindings are retained. These qualified
 * adaptations certify neither canonical1:1 motion nor a new gameplay power.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_RETRIED_FRAMES_V248 = freeze([
  {
    "id": "v248-retry-warrior-low-windup",
    "fighterId": "warrior",
    "profileId": "castes-film_warrior_aliens_1986",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      500,
      470
    ],
    "alphaBounds": [
      35,
      94,
      463,
      422
    ],
    "rootX": 313.0,
    "rootY": 420,
    "statureHeight": 450,
    "sourceFacing": 1,
    "supports": [
      [
        222,
        420
      ],
      [
        404,
        416
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.002801865795148953,
    "pixelSha256": "87d590088140db74cbfbf58637207ce19691df4d02c22cfaaeb685b3a793c1dd",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_warrior_aliens_1986.png",
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens (1986) \u2014 existing Warrior project specimen adaptation"
  },
  {
    "id": "v248-retry-warrior-low-contact",
    "fighterId": "warrior",
    "profileId": "castes-film_warrior_aliens_1986",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      500,
      0,
      540,
      470
    ],
    "alphaBounds": [
      33,
      112,
      535,
      421
    ],
    "rootX": 286.0,
    "rootY": 420,
    "statureHeight": 450,
    "sourceFacing": 1,
    "supports": [
      [
        201,
        420
      ],
      [
        371,
        416
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0027775019310781056,
    "pixelSha256": "c35a1bac218888f84c4bb04481540e36f298728ac498be066e4c7936b869c385",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_warrior_aliens_1986.png",
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens (1986) \u2014 existing Warrior project specimen adaptation"
  },
  {
    "id": "v248-retry-warrior-low-recovery",
    "fighterId": "warrior",
    "profileId": "castes-film_warrior_aliens_1986",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      1040,
      0,
      496,
      470
    ],
    "alphaBounds": [
      4,
      62,
      438,
      425
    ],
    "rootX": 273.0,
    "rootY": 423,
    "statureHeight": 450,
    "sourceFacing": 1,
    "supports": [
      [
        179,
        423
      ],
      [
        367,
        419
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.003322384464483631,
    "pixelSha256": "5b3680ce2c8f592f7f67cfca18ecf2cdb45988d15901d432db254901ef20027b",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_warrior_aliens_1986.png",
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens (1986) \u2014 existing Warrior project specimen adaptation"
  },
  {
    "id": "v248-retry-warrior-anti-air-contact",
    "fighterId": "warrior",
    "profileId": "castes-film_warrior_aliens_1986",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      470,
      512,
      554
    ],
    "alphaBounds": [
      27,
      41,
      496,
      489
    ],
    "rootX": 302.5,
    "rootY": 487,
    "statureHeight": 450,
    "sourceFacing": 1,
    "supports": [
      [
        190,
        487
      ],
      [
        415,
        485
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.003199170287277795,
    "pixelSha256": "90d3063541fedfa21e33b44e778493df55e63ed50b3e67305f40e446a2d0d6af",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_warrior_aliens_1986.png",
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens (1986) \u2014 existing Warrior project specimen adaptation"
  },
  {
    "id": "v248-retry-warrior-low",
    "fighterId": "warrior",
    "profileId": "castes-film_warrior_aliens_1986",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      512,
      470,
      450,
      554
    ],
    "alphaBounds": [
      17,
      148,
      408,
      478
    ],
    "rootX": 252.5,
    "rootY": 476,
    "statureHeight": 450,
    "sourceFacing": 1,
    "supports": [
      [
        187,
        476
      ],
      [
        318,
        472
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0027250341079779485,
    "pixelSha256": "979c800726f77d6aad848e947c731b9e5722ab129698178ef88cc73ff48f1fb8",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_warrior_aliens_1986.png",
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens (1986) \u2014 existing Warrior project specimen adaptation"
  },
  {
    "id": "v248-retry-warrior-evade",
    "fighterId": "warrior",
    "profileId": "castes-film_warrior_aliens_1986",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      962,
      470,
      574,
      554
    ],
    "alphaBounds": [
      38,
      141,
      563,
      479
    ],
    "rootX": 400.0,
    "rootY": 477,
    "statureHeight": 450,
    "sourceFacing": 1,
    "supports": [
      [
        262,
        477
      ],
      [
        538,
        476
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.003126987220813068,
    "pixelSha256": "36db3620c45896d2829e1b59dfe82ca5222daa890f5b6439dc0e5940fb5d514f",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_warrior_aliens_1986.png",
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens (1986) \u2014 existing Warrior project specimen adaptation"
  },
  {
    "id": "v248-retry-crusher-acm-low-windup",
    "fighterId": "crusher-acm",
    "profileId": "castes-game_acm_crusher",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v248/retries/crusher-acm-low-triplet-v248.png",
    "sha256": "0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647",
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "sourceRect": [
      0,
      0,
      1024,
      512
    ],
    "alphaBounds": [
      50,
      54,
      961,
      497
    ],
    "rootX": 643.25,
    "rootY": 496,
    "statureHeight": 440,
    "sourceFacing": 1,
    "supports": [
      [
        378,
        486
      ],
      [
        597,
        470
      ],
      [
        728,
        496
      ],
      [
        870,
        481
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013598275675353012,
    "pixelSha256": "c4c64306fedc0b2628077c8011ce1eabb1a1bc3a2be4c8c986259b66b199a5ec",
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_acm_crusher.png",
      "sha256": "eca7855c29455b87bf9fc4e26afe2ab07adbd3ff4afa2c5ffb36dc6b4ebc2baa",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Colonial Marines (2013) \u2014 original crusher-acm specimen; distinct from drive-v123-acm-crusher"
  },
  {
    "id": "v248-retry-crusher-acm-low-contact",
    "fighterId": "crusher-acm",
    "profileId": "castes-game_acm_crusher",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v248/retries/crusher-acm-low-triplet-v248.png",
    "sha256": "0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647",
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "sourceRect": [
      0,
      512,
      1024,
      512
    ],
    "alphaBounds": [
      13,
      58,
      1003,
      448
    ],
    "rootX": 580.3333333333334,
    "rootY": 446,
    "statureHeight": 440,
    "sourceFacing": 1,
    "supports": [
      [
        251,
        441
      ],
      [
        551,
        428
      ],
      [
        939,
        446
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.001458345403104637,
    "pixelSha256": "7542f1be540db627f3b2bc0d1b905be8f9831df161b33fae45a8965ccc22c544",
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_acm_crusher.png",
      "sha256": "eca7855c29455b87bf9fc4e26afe2ab07adbd3ff4afa2c5ffb36dc6b4ebc2baa",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Colonial Marines (2013) \u2014 original crusher-acm specimen; distinct from drive-v123-acm-crusher"
  },
  {
    "id": "v248-retry-crusher-acm-low-recovery",
    "fighterId": "crusher-acm",
    "profileId": "castes-game_acm_crusher",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v248/retries/crusher-acm-low-triplet-v248.png",
    "sha256": "0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647",
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "sourceRect": [
      0,
      1024,
      1024,
      512
    ],
    "alphaBounds": [
      39,
      19,
      975,
      472
    ],
    "rootX": 632.0,
    "rootY": 470,
    "statureHeight": 440,
    "sourceFacing": 1,
    "supports": [
      [
        350,
        458
      ],
      [
        585,
        446
      ],
      [
        727,
        470
      ],
      [
        866,
        450
      ]
    ],
    "visualRevision": 248,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0014782041702806332,
    "pixelSha256": "f0c06f6eabfb145c064f4956af313d8d70b8c2d68097e0c60042b26d87594b63",
    "referenceSource": {
      "path": "/assets/user/castes-v87/game_acm_crusher.png",
      "sha256": "eca7855c29455b87bf9fc4e26afe2ab07adbd3ff4afa2c5ffb36dc6b4ebc2baa",
      "width": 1536,
      "height": 1024,
      "rect": [
        0,
        0,
        1536,
        1024
      ],
      "facing": 1
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Aliens: Colonial Marines (2013) \u2014 original crusher-acm specimen; distinct from drive-v123-acm-crusher"
  }
]);
