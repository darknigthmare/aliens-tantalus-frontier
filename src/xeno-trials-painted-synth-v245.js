/**
 * Twelve additional drawings for three existing exact neutral profiles:
 * standard Working Joe anti-air3/low windup, Containment heavy3/low recovery,
 * Incinerator anti-air3/low windup. Native ImageGen PNG bytes are unchanged.
 * Full PNG dimensions, transparent separators, Canvas alpha, cell-local
 * bounds, anatomical boot supports and distinct raw crop hashes are measured.
 * The common standing-equivalent stature matches V244, also for low poses.
 * Current neutral full 1024x1536 PNGs and V244 atlases were visually inspected.
 * Native-scale previews use the actual shared renderer and V105 visibleHeight.
 * Joe: Alien: Isolation (2014), standard Seegson brown/orange empty-hand model.
 * Containment/Incinerator: existing project adaptations of Aliens: Fireteam
 * Elite (2021) synthetic classes, with shield/baton or tank/hose/flame weapon.
 * References retained from this session's preceding family review:
 * https://blog.playstation.com/2014/06/10/new-alien-isolation-details-revealed/
 * https://www.avpcentral.com/combat-androids
 * The OCAP-91 Volcan wiki page was inaccessible. These poses retain the
 * current project equipment; exact canonical model geometry is not verified.
 * No emission, extra ability, opponent or injury is depicted. canonExact=false.
 * Measured AA-contact upper silhouette margins are 8px (Joe) and 3px
 * (Incinerator), below the requested 18px. Their outer-edge alpha reaches
 * 4/255, below silhouette threshold16; no native output pixel was retouched.
 * Generated, technically measured and gameplay-integrated remain distinct.
 */
const freeze=value=>{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V245=freeze([
  {
    "id": "v245-drive-v123-game-working-joe-standard-anti-air-windup",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png",
    "sha256": "655cd42b1c1774c02b45f2cb9321619185ab2c240bacd8e4c5d446942deb590e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      215,
      13,
      557,
      496
    ],
    "rootX": 370.5,
    "rootY": 495,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        256,
        494
      ],
      [
        485,
        485
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010574201567062592,
    "pixelSha256": "1fdc16371e6f4d82bccf5f1dbc366f4f8f3adad05428b68e7314cae0804a31dd",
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
    "id": "v245-drive-v123-game-working-joe-standard-anti-air-contact",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png",
    "sha256": "655cd42b1c1774c02b45f2cb9321619185ab2c240bacd8e4c5d446942deb590e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      152,
      8,
      545,
      496
    ],
    "rootX": 320,
    "rootY": 495,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        196,
        494
      ],
      [
        444,
        486
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 4,
    "lowAlphaMassFraction": 0.0010945902324513976,
    "pixelSha256": "effb5bb5e64a8741eb1d8726a7a3e1c8f8a1e2d1f8ba1a56919f3f52471ddc0e",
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
    "id": "v245-drive-v123-game-working-joe-standard-anti-air-recovery",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png",
    "sha256": "655cd42b1c1774c02b45f2cb9321619185ab2c240bacd8e4c5d446942deb590e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      219,
      3,
      536,
      497
    ],
    "rootX": 373,
    "rootY": 496,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        263,
        496
      ],
      [
        483,
        487
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0010516538143167083,
    "pixelSha256": "e785fe43c12f30ffa33e8aa7474df0ed2d2dbf97cc5ca6df361c63931c1feea6",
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
    "id": "v245-drive-v123-game-working-joe-standard-low-windup",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png",
    "sha256": "655cd42b1c1774c02b45f2cb9321619185ab2c240bacd8e4c5d446942deb590e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      218,
      91,
      463,
      498
    ],
    "rootX": 337,
    "rootY": 497,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        264,
        496
      ],
      [
        410,
        488
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009022680674274987,
    "pixelSha256": "7c61ce1d86aa61e3436d54d0342eb1e4c4176ecb8e04f0284c2237cbbfc42354",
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
    "id": "v245-synth-containment-heavy-windup",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png",
    "sha256": "ae912c848b089360464ba300e92c7af1da5778c9c2a4321a8a24b03033ff1689",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      184,
      20,
      583,
      503
    ],
    "rootX": 359,
    "rootY": 502,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        217,
        502
      ],
      [
        501,
        499
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0007552440564843034,
    "pixelSha256": "d778ba0a13c9af625d63ec5d7264b5d2b15f6cae720110cd1fe513e498e3059a",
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
    "id": "v245-synth-containment-heavy-contact",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png",
    "sha256": "ae912c848b089360464ba300e92c7af1da5778c9c2a4321a8a24b03033ff1689",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      102,
      31,
      696,
      503
    ],
    "rootX": 311.5,
    "rootY": 502,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        141,
        500
      ],
      [
        482,
        497
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0007857079942379341,
    "pixelSha256": "f07810a524dbf90b84a265a1de23bb0cedaeaf112fc9fd8f12ec4c88b6b19e0b",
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
    "id": "v245-synth-containment-heavy-recovery",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png",
    "sha256": "ae912c848b089360464ba300e92c7af1da5778c9c2a4321a8a24b03033ff1689",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      212,
      3,
      576,
      500
    ],
    "rootX": 366.5,
    "rootY": 499,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        238,
        499
      ],
      [
        495,
        495
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0006807879513318336,
    "pixelSha256": "abb8eed3459893272077019a64105dd07727e98adac252cfd4886a326a905e05",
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
    "id": "v245-synth-containment-low-recovery",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png",
    "sha256": "ae912c848b089360464ba300e92c7af1da5778c9c2a4321a8a24b03033ff1689",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      147,
      100,
      556,
      500
    ],
    "rootX": 306,
    "rootY": 499,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        177,
        499
      ],
      [
        435,
        495
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0007206056334235676,
    "pixelSha256": "95e3fd397cc868fcee48373245f716e5b2171e3bc173bb4dbe71be1833f69596",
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
    "id": "v245-synth-incinerator-anti-air-windup",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png",
    "sha256": "a292102cd9a86e6fb19ca2e25a642d1de5a36139880942a38ab477c4cd305d0d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      218,
      41,
      556,
      501
    ],
    "rootX": 371.5,
    "rootY": 500,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        247,
        500
      ],
      [
        496,
        494
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.00113213063084045,
    "pixelSha256": "2a76ab63181749e43a0ae44c2fdbcb187466f89186a476acfc8d068c15e2706f",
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
    "id": "v245-synth-incinerator-anti-air-contact",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png",
    "sha256": "a292102cd9a86e6fb19ca2e25a642d1de5a36139880942a38ab477c4cd305d0d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      171,
      3,
      583,
      501
    ],
    "rootX": 337.5,
    "rootY": 500,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        202,
        499
      ],
      [
        473,
        494
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 4,
    "lowAlphaMassFraction": 0.0010941471861462525,
    "pixelSha256": "5740ddc287820927fb98b53857c63213cd01295703b96e2195bb87c65f464ea5",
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
    "id": "v245-synth-incinerator-anti-air-recovery",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png",
    "sha256": "a292102cd9a86e6fb19ca2e25a642d1de5a36139880942a38ab477c4cd305d0d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      219,
      26,
      571,
      491
    ],
    "rootX": 372.5,
    "rootY": 490,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        254,
        489
      ],
      [
        491,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011898960681378029,
    "pixelSha256": "f407e3aea5cc5f3c3fadf27b5912b4e45f0242dbac58bea8955d60989130fda2",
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
    "id": "v245-synth-incinerator-low-windup",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png",
    "sha256": "a292102cd9a86e6fb19ca2e25a642d1de5a36139880942a38ab477c4cd305d0d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      169,
      90,
      585,
      493
    ],
    "rootX": 324.5,
    "rootY": 492,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 245,
    "supports": [
      [
        210,
        490
      ],
      [
        439,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011027185775738886,
    "pixelSha256": "193bc9fcebec0b685bf08dba9327428d4ff45ad91d660d673e45189a2b5b7c96",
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
