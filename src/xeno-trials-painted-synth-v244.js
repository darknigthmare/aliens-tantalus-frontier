/**
 * Twelve additional gesture drawings for three already admitted identities:
 * standard Working Joe heavy3/low recovery, Containment anti-air3/low windup,
 * Incinerator heavy3/low recovery. Exact neutral profile/hash/rect/facing pins
 * retain the existing costumes and equipment. Original native ImageGen PNG
 * bytes are unchanged. PNG headers and actual transparent separators, Canvas
 * alpha, cell-local bounds/feet and raw crop hashes were measured; no grid
 * geometry is accepted from the prompt alone. Common standing-equivalent
 * stature also applies to each lower gesture and matches its V243 family.
 * Native-scale Canvas previews use getXenoTrialsGeometryV105.visibleHeight.
 * Edition references consulted in this session on 2026-12-02:
 * https://blog.playstation.com/2014/06/10/new-alien-isolation-details-revealed/
 * https://www.avpcentral.com/combat-androids
 * Seegson standard and AFE shield/heavy flame-weapon classes are documented.
 * The OCAP-91 Volcan wiki page was inaccessible. Current project neutral PNGs
 * and V243 atlases are the direct visual references; these are project pose
 * adaptations. Pixel-identical canonical 1:1 fidelity is not certified.
 * canonExact remains false. No equipment emissions or extra powers depicted.
 */
const freeze=value=>{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_SYNTH_FRAMES_V244=freeze([
  {
    "id": "v244-drive-v123-game-working-joe-standard-heavy-windup",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png",
    "sha256": "5969081e375c8082ff65ac8fe03627abad9225e1d9833537eee083953c80e717",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      216,
      21,
      556,
      498
    ],
    "rootX": 380.5,
    "rootY": 497,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        257,
        497
      ],
      [
        504,
        486
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011331173217048914,
    "pixelSha256": "3f3d7b87d02ebaeefb30a4b9c942d4667a4d9ed21f49f43260f71ab74aa485e8",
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
    "id": "v244-drive-v123-game-working-joe-standard-heavy-contact",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png",
    "sha256": "5969081e375c8082ff65ac8fe03627abad9225e1d9833537eee083953c80e717",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      124,
      59,
      630,
      498
    ],
    "rootX": 311,
    "rootY": 497,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        168,
        496
      ],
      [
        454,
        487
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011163216506753211,
    "pixelSha256": "527b49404193d06660932c0c06cccf6cd7ebd1f81d696555d915b153df61f31e",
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
    "id": "v244-drive-v123-game-working-joe-standard-heavy-recovery",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png",
    "sha256": "5969081e375c8082ff65ac8fe03627abad9225e1d9833537eee083953c80e717",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      220,
      11,
      548,
      496
    ],
    "rootX": 379.5,
    "rootY": 495,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        263,
        495
      ],
      [
        496,
        486
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009837914470838419,
    "pixelSha256": "f123f3b22bbfc398950d36cf908091617d4a3a705d13b815fa0946eca6526a03",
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
    "id": "v244-drive-v123-game-working-joe-standard-low-recovery",
    "fighterId": "drive-v123-game-working-joe-standard",
    "profileId": "pose-v123-drive-game-working-joe-standard",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png",
    "sha256": "5969081e375c8082ff65ac8fe03627abad9225e1d9833537eee083953c80e717",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      217,
      104,
      471,
      496
    ],
    "rootX": 335,
    "rootY": 495,
    "statureHeight": 489,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        260,
        494
      ],
      [
        410,
        479
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009187854159210196,
    "pixelSha256": "b985f3f29fd269632538a12bbfa6e1ab0f066e464b4312f87cf6306739511a21",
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
    "id": "v244-synth-containment-anti-air-windup",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png",
    "sha256": "eab5a7b1aeab2ac410fc5e960226be36a696fc41de4ec400d579e5366e6996d1",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      229,
      42,
      546,
      498
    ],
    "rootX": 364.5,
    "rootY": 497,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        267,
        496
      ],
      [
        462,
        491
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0008849166488977719,
    "pixelSha256": "f4c1c290d34aa18e8bbab55c678607e7c51c44d8f45779aa3e5ed214a113dc40",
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
    "id": "v244-synth-containment-anti-air-contact",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png",
    "sha256": "eab5a7b1aeab2ac410fc5e960226be36a696fc41de4ec400d579e5366e6996d1",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      201,
      6,
      508,
      498
    ],
    "rootX": 319,
    "rootY": 497,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        221,
        496
      ],
      [
        417,
        492
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.001049420718111529,
    "pixelSha256": "4692d77804a1d019b661c3bf9fd27fa495c9b94e3c2ae5116d469006d5e25db8",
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
    "id": "v244-synth-containment-anti-air-recovery",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png",
    "sha256": "eab5a7b1aeab2ac410fc5e960226be36a696fc41de4ec400d579e5366e6996d1",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      237,
      27,
      562,
      491
    ],
    "rootX": 358.5,
    "rootY": 490,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        261,
        489
      ],
      [
        456,
        484
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.000864511052920897,
    "pixelSha256": "5e7272e8a6ad62f77bae0cdb6f8df70ce7ec586235a3c24265760544e6c197b6",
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
    "id": "v244-synth-containment-low-windup",
    "fighterId": "synth-containment",
    "profileId": "pose-v110-afe-synth-containment",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png",
    "sha256": "eab5a7b1aeab2ac410fc5e960226be36a696fc41de4ec400d579e5366e6996d1",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      159,
      121,
      501,
      491
    ],
    "rootX": 313,
    "rootY": 490,
    "statureHeight": 479,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        215,
        489
      ],
      [
        411,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0010189171855283289,
    "pixelSha256": "06f9318c460ee9f5de787438bab3b39552d7521633a21313bb21754a398883ec",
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
    "id": "v244-synth-incinerator-heavy-windup",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png",
    "sha256": "31f661622e55269d70b833e3cf93a421ca41f6509e27d62b5be7211f7223bdd9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      187,
      16,
      556,
      495
    ],
    "rootX": 358,
    "rootY": 494,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        215,
        493
      ],
      [
        501,
        485
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001282802187058382,
    "pixelSha256": "973dac765611d3a2376458cdc7b976867fb122bfe314f7c4b09af54d9666fa5c",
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
    "id": "v244-synth-incinerator-heavy-contact",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png",
    "sha256": "31f661622e55269d70b833e3cf93a421ca41f6509e27d62b5be7211f7223bdd9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      101,
      58,
      720,
      493
    ],
    "rootX": 308.5,
    "rootY": 492,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        130,
        492
      ],
      [
        487,
        480
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012401834208271988,
    "pixelSha256": "fce0a43df8efd1649e0798ce29477e4dc7c088aca0e0f51d843a6236891261bc",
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
    "id": "v244-synth-incinerator-heavy-recovery",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "heavy",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png",
    "sha256": "31f661622e55269d70b833e3cf93a421ca41f6509e27d62b5be7211f7223bdd9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      199,
      31,
      592,
      494
    ],
    "rootX": 363,
    "rootY": 493,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        234,
        492
      ],
      [
        492,
        483
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001168365795505562,
    "pixelSha256": "203a9f0041853faa29e57a52d23d64e2b43f940db91b6df03032732f1d2bf80f",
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
    "id": "v244-synth-incinerator-low-recovery",
    "fighterId": "synth-incinerator",
    "profileId": "pose-v110-afe-synth-incinerator",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png",
    "sha256": "31f661622e55269d70b833e3cf93a421ca41f6509e27d62b5be7211f7223bdd9",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      156,
      96,
      590,
      494
    ],
    "rootX": 322.5,
    "rootY": 493,
    "statureHeight": 475,
    "sourceFacing": 1,
    "canonExact": false,
    "visualRevision": 244,
    "supports": [
      [
        195,
        493
      ],
      [
        450,
        481
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.001093743907243072,
    "pixelSha256": "7e219637bd442124532c2d6a14e69d141ac2bb19f53442878b963969da052e08",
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
