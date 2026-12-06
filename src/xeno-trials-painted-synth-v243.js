/**
 * Twelve additional drawings for three existing synthetic identities.
 * ImageGen PNG bytes are preserved unchanged. Canvas alpha is cross-checked
 * against an independent PNG decoder; crops, bounds, roots and boot supports
 * are LOCAL to sourceRect. One standing-equivalent stature per character,
 * shared with its V242 reference atlas, also applies to the lower contact.
 * Exact current neutral PNG / hash / profile / facing bindings are retained.
 * Edition references consulted 2026-12-02:
 * https://blog.playstation.com/2014/06/10/new-alien-isolation-details-revealed/
 * https://www.avpcentral.com/combat-androids
 * The first documents Seegson synthetics; the second documents AFE shield
 * containment and heavy flame-weapon classes. The OCAP-91 Volcan wiki page
 * was inaccessible. Equipment and costume are locked to the existing project
 * cutouts and V242 atlases. These are project pose adaptations; no canonical
 * pixel-identical 1:1 fidelity is certified. canonExact remains false.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V243 = freeze([
  {
    "id": "v243-drive-v123-game-working-joe-standard-light-windup",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png",
    "sha256": "a854915d56e61ca0099ea569965271b2bb0bc17cfaa57815a0e9e21c61a2132b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      253,
      17,
      498,
      498
    ],
    "rootX": 371,
    "rootY": 497,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        292,
        496
      ],
      [
        450,
        487
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001229336419334512,
    "pixelSha256": "503877db259ed0cde838af2a575a9705af2f2fe5bff9c2a27a34224dd49d36f2",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-standard.png",
      "sha256": "012742134db3e9844a9f3152cd5ef4bec5fd5fac26391a41aae75833a3503fc6",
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
    "sourceKind": "user-source-project-pose-adaptation",
    "referenceWork": "Alien: Isolation (2014)"
  },
  {
    "id": "v243-drive-v123-game-working-joe-standard-light-contact",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png",
    "sha256": "a854915d56e61ca0099ea569965271b2bb0bc17cfaa57815a0e9e21c61a2132b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      216,
      20,
      578,
      498
    ],
    "rootX": 339.5,
    "rootY": 497,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        256,
        496
      ],
      [
        423,
        488
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0013955459256278942,
    "pixelSha256": "49ad78593159ee417013145a3302fb8012eb1af5eddf12b1123144044abfe674",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-standard.png",
      "sha256": "012742134db3e9844a9f3152cd5ef4bec5fd5fac26391a41aae75833a3503fc6",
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
    "sourceKind": "user-source-project-pose-adaptation",
    "referenceWork": "Alien: Isolation (2014)"
  },
  {
    "id": "v243-drive-v123-game-working-joe-standard-light-recovery",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png",
    "sha256": "a854915d56e61ca0099ea569965271b2bb0bc17cfaa57815a0e9e21c61a2132b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      246,
      14,
      503,
      494
    ],
    "rootX": 368.5,
    "rootY": 493,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        286,
        492
      ],
      [
        451,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011156299893871028,
    "pixelSha256": "2b5d643206128b016c6204d8d3da8f50be9975d9b77bac15c0fc8c93edf82ed9",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-standard.png",
      "sha256": "012742134db3e9844a9f3152cd5ef4bec5fd5fac26391a41aae75833a3503fc6",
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
    "sourceKind": "user-source-project-pose-adaptation",
    "referenceWork": "Alien: Isolation (2014)"
  },
  {
    "id": "v243-drive-v123-game-working-joe-standard-low-contact",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png",
    "sha256": "a854915d56e61ca0099ea569965271b2bb0bc17cfaa57815a0e9e21c61a2132b",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      221,
      91,
      570,
      494
    ],
    "rootX": 336.5,
    "rootY": 493,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        263,
        492
      ],
      [
        410,
        478
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.001179723552620785,
    "pixelSha256": "8e986112a9925038a42679f566eaf4747d69515456e374c590472d456cfd9a47",
    "referenceSource": {
      "path": "/assets/user/drive-v123/enemies/game-working-joe-standard.png",
      "sha256": "012742134db3e9844a9f3152cd5ef4bec5fd5fac26391a41aae75833a3503fc6",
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
    "sourceKind": "user-source-project-pose-adaptation",
    "referenceWork": "Alien: Isolation (2014)"
  },
  {
    "id": "v243-synth-containment-light-windup",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png",
    "sha256": "4e04e4e2dfd76ce7c70231e94b21d9516eafc13638524eb863537fd530cec3a8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      244,
      20,
      533,
      491
    ],
    "rootX": 358.5,
    "rootY": 490,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        264,
        489
      ],
      [
        453,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009611536984893876,
    "pixelSha256": "4a5d721a54c6169fbac9065c14b1984fb2dbca977d3fa7ac5f98d690ceb2636f",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-containment.png",
      "sha256": "d065df84b529a30469df39215cb97d0d9b74b2323148f124d6ba6b04c2531bc2",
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
    "id": "v243-synth-containment-light-contact",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png",
    "sha256": "4e04e4e2dfd76ce7c70231e94b21d9516eafc13638524eb863537fd530cec3a8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      199,
      30,
      555,
      490
    ],
    "rootX": 317,
    "rootY": 489,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        219,
        489
      ],
      [
        415,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009264053684947456,
    "pixelSha256": "5dc13a24ea3caac65a957e94d34d7731bdb46d5baaf8c677229f736f3a7dab3a",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-containment.png",
      "sha256": "d065df84b529a30469df39215cb97d0d9b74b2323148f124d6ba6b04c2531bc2",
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
    "id": "v243-synth-containment-light-recovery",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png",
    "sha256": "4e04e4e2dfd76ce7c70231e94b21d9516eafc13638524eb863537fd530cec3a8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      233,
      16,
      520,
      492
    ],
    "rootX": 362.5,
    "rootY": 491,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        266,
        490
      ],
      [
        459,
        484
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010487740887300321,
    "pixelSha256": "c9096cf82620696f10f4c5cf2cf80c824aecacad908e301c1fb0ab6e7361134c",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-containment.png",
      "sha256": "d065df84b529a30469df39215cb97d0d9b74b2323148f124d6ba6b04c2531bc2",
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
    "id": "v243-synth-containment-low-contact",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png",
    "sha256": "4e04e4e2dfd76ce7c70231e94b21d9516eafc13638524eb863537fd530cec3a8",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      188,
      90,
      517,
      492
    ],
    "rootX": 320.5,
    "rootY": 491,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        213,
        490
      ],
      [
        428,
        484
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0008667472462956015,
    "pixelSha256": "a46faa2a9f2c3f272c626f5ad316debb6d0058c6251f8c01bd8a812895074320",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-containment.png",
      "sha256": "d065df84b529a30469df39215cb97d0d9b74b2323148f124d6ba6b04c2531bc2",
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
    "id": "v243-synth-incinerator-light-windup",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png",
    "sha256": "893edc0984baf6dd8f72eb3d0750a1a1926565a2c56d521fff6e89c3d8ed47ed",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      227,
      13,
      592,
      493
    ],
    "rootX": 371.5,
    "rootY": 492,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        285,
        491
      ],
      [
        458,
        485
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001512222901655704,
    "pixelSha256": "a751e8858b78cb4d5cb2db8e2d8437eec90876c6593d0f4067ec3ce85b70bb7b",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-incinerator.png",
      "sha256": "003f9f4c65c2c7ff4f32c0f82bfc8b08ad19ab8893f1abaa6fd27f628db92318",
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
    "id": "v243-synth-incinerator-light-contact",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png",
    "sha256": "893edc0984baf6dd8f72eb3d0750a1a1926565a2c56d521fff6e89c3d8ed47ed",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      168,
      25,
      638,
      491
    ],
    "rootX": 325,
    "rootY": 490,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        202,
        489
      ],
      [
        448,
        486
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0015054413763588102,
    "pixelSha256": "3ecaf9400c6221131a13591092f4388265c047de44bbd40573b3c75eb8d420d0",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-incinerator.png",
      "sha256": "003f9f4c65c2c7ff4f32c0f82bfc8b08ad19ab8893f1abaa6fd27f628db92318",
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
    "id": "v243-synth-incinerator-light-recovery",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png",
    "sha256": "893edc0984baf6dd8f72eb3d0750a1a1926565a2c56d521fff6e89c3d8ed47ed",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      244,
      17,
      572,
      496
    ],
    "rootX": 376,
    "rootY": 495,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        287,
        494
      ],
      [
        465,
        489
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001391157022322717,
    "pixelSha256": "ca314a335523628a01e247ba540b810f1a5516d0ba76f8d7c36ed98d2d858ccc",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-incinerator.png",
      "sha256": "003f9f4c65c2c7ff4f32c0f82bfc8b08ad19ab8893f1abaa6fd27f628db92318",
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
    "id": "v243-synth-incinerator-low-contact",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png",
    "sha256": "893edc0984baf6dd8f72eb3d0750a1a1926565a2c56d521fff6e89c3d8ed47ed",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      172,
      83,
      618,
      495
    ],
    "rootX": 327,
    "rootY": 494,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 243,
    "supports": [
      [
        206,
        493
      ],
      [
        448,
        485
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013514140571528608,
    "pixelSha256": "92c542cd289d1383e3637a9b18dccb8c9403f634e55a7e10aed56655313567d2",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-game-v110/game-afe-synth-incinerator.png",
      "sha256": "003f9f4c65c2c7ff4f32c0f82bfc8b08ad19ab8893f1abaa6fd27f628db92318",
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
  }
]);
