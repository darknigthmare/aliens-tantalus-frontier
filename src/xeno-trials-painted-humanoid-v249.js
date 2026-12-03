/**
 * Eight new measured drawings for two existing human identities: Darwin Era
 * concept cultist low windup/recovery, crouch and evade; user-pack APE-suit
 * light phases and guard. The original RGBA bytes are unchanged. Independent
 * transparent gutters, alpha bounds and opaque boot supports are measured.
 * Cultist low contact V248 stays historical and is not recounted. The APE
 * carrier is the supplied user design, with no borrowed canonical edition.
 * Choreography and equipment remain qualified adaptations, never canon 1:1.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V249 = freeze([
  {
    "id": "v249-darwin-cultist-low-windup",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png",
    "sha256": "f5d2b382cc6c824473455a3e225866207cad0fbae3048e540b75e7d4d9103b14",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      0,
      0,
      550,
      640
    ],
    "alphaBounds": [
      125,
      153,
      495,
      597
    ],
    "rootX": 307.5,
    "rootY": 595,
    "statureHeight": 575,
    "sourceFacing": 1,
    "supports": [
      [
        173,
        595
      ],
      [
        442,
        591
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009693211773297445,
    "pixelSha256": "e7df5c23b46524cf7c00784a37d8157ec09d37ff3e893dff8d229b58cbcb8684",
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
    "sourceStatus": "production-concept-not-final-game-model",
    "edition": "Aliens: Dark Descent \u2014 production concept",
    "editionQualification": "Existing Raymond Sebastien Darwin Era concept adaptation, hook weapon and exact outfit retained; not Guardian, Numinous or WYCommando.",
    "referenceWork": "Aliens: Dark Descent \u2014 concept de production",
    "referenceUrls": [
      "https://www.artstation.com/artwork/JvgEP0",
      "https://magazine.artstation.com/2023/07/tindalos-interactive-aliens-dark-descent-art-blast/"
    ]
  },
  {
    "id": "v249-darwin-cultist-low-recovery",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png",
    "sha256": "f5d2b382cc6c824473455a3e225866207cad0fbae3048e540b75e7d4d9103b14",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      550,
      0,
      713,
      640
    ],
    "alphaBounds": [
      156,
      62,
      527,
      597
    ],
    "rootX": 338.5,
    "rootY": 595,
    "statureHeight": 575,
    "sourceFacing": 1,
    "supports": [
      [
        204,
        595
      ],
      [
        473,
        591
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.001091379239872387,
    "pixelSha256": "b618dc6dab8507f16921bfb5932f2e36b4a148e5eecd9c709cd6f2815870154a",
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
    "sourceStatus": "production-concept-not-final-game-model",
    "edition": "Aliens: Dark Descent \u2014 production concept",
    "editionQualification": "Existing Raymond Sebastien Darwin Era concept adaptation, hook weapon and exact outfit retained; not Guardian, Numinous or WYCommando.",
    "referenceWork": "Aliens: Dark Descent \u2014 concept de production",
    "referenceUrls": [
      "https://www.artstation.com/artwork/JvgEP0",
      "https://magazine.artstation.com/2023/07/tindalos-interactive-aliens-dark-descent-art-blast/"
    ]
  },
  {
    "id": "v249-darwin-cultist-low",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png",
    "sha256": "f5d2b382cc6c824473455a3e225866207cad0fbae3048e540b75e7d4d9103b14",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      0,
      640,
      550,
      605
    ],
    "alphaBounds": [
      126,
      126,
      469,
      566
    ],
    "rootX": 285.0,
    "rootY": 564,
    "statureHeight": 575,
    "sourceFacing": 1,
    "supports": [
      [
        178,
        564
      ],
      [
        392,
        559
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009809259018419027,
    "pixelSha256": "c9997fa6425ba8d15b5a3e065f4ea79ead2245f890a99fd4ddb225c096f3463f",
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
    "sourceStatus": "production-concept-not-final-game-model",
    "edition": "Aliens: Dark Descent \u2014 production concept",
    "editionQualification": "Existing Raymond Sebastien Darwin Era concept adaptation, hook weapon and exact outfit retained; not Guardian, Numinous or WYCommando.",
    "referenceWork": "Aliens: Dark Descent \u2014 concept de production",
    "referenceUrls": [
      "https://www.artstation.com/artwork/JvgEP0",
      "https://magazine.artstation.com/2023/07/tindalos-interactive-aliens-dark-descent-art-blast/"
    ]
  },
  {
    "id": "v249-darwin-cultist-evade",
    "fighterId": "dd-darwin-era-cultist",
    "profileId": "pose-v118-dd-darwin-era-cultist",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png",
    "sha256": "f5d2b382cc6c824473455a3e225866207cad0fbae3048e540b75e7d4d9103b14",
    "sourceWidth": 1263,
    "sourceHeight": 1245,
    "sourceRect": [
      550,
      640,
      713,
      605
    ],
    "alphaBounds": [
      59,
      39,
      508,
      568
    ],
    "rootX": 295.5,
    "rootY": 566,
    "statureHeight": 575,
    "sourceFacing": 1,
    "supports": [
      [
        124,
        566
      ],
      [
        467,
        560
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010309748215366569,
    "pixelSha256": "274a22c8c84183962d0e6ae90ddcbb2a41efd10eba28ed99e1b7f0368bf3e4fe",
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
    "sourceStatus": "production-concept-not-final-game-model",
    "edition": "Aliens: Dark Descent \u2014 production concept",
    "editionQualification": "Existing Raymond Sebastien Darwin Era concept adaptation, hook weapon and exact outfit retained; not Guardian, Numinous or WYCommando.",
    "referenceWork": "Aliens: Dark Descent \u2014 concept de production",
    "referenceUrls": [
      "https://www.artstation.com/artwork/JvgEP0",
      "https://magazine.artstation.com/2023/07/tindalos-interactive-aliens-dark-descent-art-blast/"
    ]
  },
  {
    "id": "v249-wy-ape-suit-light-windup",
    "fighterId": "import-wy-apesuit",
    "profileId": "pose-v106-import-wy-apesuit",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png",
    "sha256": "fc9aab08974272a2841723d3a9ee9ca77935edd0f2eeb835bf96fdcd361a1457",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      0,
      580,
      615
    ],
    "alphaBounds": [
      202,
      14,
      494,
      589
    ],
    "rootX": 335.0,
    "rootY": 587,
    "statureHeight": 620,
    "sourceFacing": -1,
    "supports": [
      [
        227,
        575
      ],
      [
        443,
        587
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012709887641255862,
    "pixelSha256": "ab07a5f5b0067e5fae060fd5fe33c4737e5db071d18f7b1300d93b7976937a0a",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-apesuit.png",
      "sha256": "f5c943f4af8cfd9b3148774faafc1433f511b44f626857a2b803c51464d1bf24",
      "width": 1102,
      "height": 1427,
      "rect": [
        0,
        0,
        1102,
        1427
      ],
      "facing": -1
    },
    "sourceKind": "user-provided-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "edition": "Pack270926 \u2014 existing WY APE protective-suit user design",
    "editionQualification": "Exact existing V106 human APE-suit carrier, helmet/cage/gloves/belt/canister/boots; not a new roster ID or certified film equipment reconstruction.",
    "referenceWork": "Pack 270926 \u2014 design utilisateur, simulation non canonique",
    "referenceUrls": [],
    "referenceOriginal": {
      "path": "/assets/user/pack-v100/wy-apesuit.jpg",
      "sha256": "b05ce6330fac3549b1554c584f530175160f2eca0be3d2b5b2fc40a55cbb2137",
      "sourceBatch": "270926"
    }
  },
  {
    "id": "v249-wy-ape-suit-light-contact",
    "fighterId": "import-wy-apesuit",
    "profileId": "pose-v106-import-wy-apesuit",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png",
    "sha256": "fc9aab08974272a2841723d3a9ee9ca77935edd0f2eeb835bf96fdcd361a1457",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      580,
      0,
      674,
      615
    ],
    "alphaBounds": [
      96,
      22,
      551,
      590
    ],
    "rootX": 357.0,
    "rootY": 588,
    "statureHeight": 620,
    "sourceFacing": -1,
    "supports": [
      [
        218,
        580
      ],
      [
        496,
        588
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0013333996902334104,
    "pixelSha256": "1e37ae8b95868241727544e6e88f9726efa87f663a2a534cdd612592a7e7fddf",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-apesuit.png",
      "sha256": "f5c943f4af8cfd9b3148774faafc1433f511b44f626857a2b803c51464d1bf24",
      "width": 1102,
      "height": 1427,
      "rect": [
        0,
        0,
        1102,
        1427
      ],
      "facing": -1
    },
    "sourceKind": "user-provided-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "edition": "Pack270926 \u2014 existing WY APE protective-suit user design",
    "editionQualification": "Exact existing V106 human APE-suit carrier, helmet/cage/gloves/belt/canister/boots; not a new roster ID or certified film equipment reconstruction.",
    "referenceWork": "Pack 270926 \u2014 design utilisateur, simulation non canonique",
    "referenceUrls": [],
    "referenceOriginal": {
      "path": "/assets/user/pack-v100/wy-apesuit.jpg",
      "sha256": "b05ce6330fac3549b1554c584f530175160f2eca0be3d2b5b2fc40a55cbb2137",
      "sourceBatch": "270926"
    }
  },
  {
    "id": "v249-wy-ape-suit-light-recovery",
    "fighterId": "import-wy-apesuit",
    "profileId": "pose-v106-import-wy-apesuit",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png",
    "sha256": "fc9aab08974272a2841723d3a9ee9ca77935edd0f2eeb835bf96fdcd361a1457",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      0,
      615,
      580,
      639
    ],
    "alphaBounds": [
      202,
      25,
      478,
      622
    ],
    "rootX": 323.5,
    "rootY": 620,
    "statureHeight": 620,
    "sourceFacing": -1,
    "supports": [
      [
        226,
        611
      ],
      [
        421,
        620
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011606686999934962,
    "pixelSha256": "0ef9f6301c28bfddf14a688043927f8b5508772ad0582d09976b8f3cfde3a915",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-apesuit.png",
      "sha256": "f5c943f4af8cfd9b3148774faafc1433f511b44f626857a2b803c51464d1bf24",
      "width": 1102,
      "height": 1427,
      "rect": [
        0,
        0,
        1102,
        1427
      ],
      "facing": -1
    },
    "sourceKind": "user-provided-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "edition": "Pack270926 \u2014 existing WY APE protective-suit user design",
    "editionQualification": "Exact existing V106 human APE-suit carrier, helmet/cage/gloves/belt/canister/boots; not a new roster ID or certified film equipment reconstruction.",
    "referenceWork": "Pack 270926 \u2014 design utilisateur, simulation non canonique",
    "referenceUrls": [],
    "referenceOriginal": {
      "path": "/assets/user/pack-v100/wy-apesuit.jpg",
      "sha256": "b05ce6330fac3549b1554c584f530175160f2eca0be3d2b5b2fc40a55cbb2137",
      "sourceBatch": "270926"
    }
  },
  {
    "id": "v249-wy-ape-suit-guard",
    "fighterId": "import-wy-apesuit",
    "profileId": "pose-v106-import-wy-apesuit",
    "variant": null,
    "kind": "guard",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png",
    "sha256": "fc9aab08974272a2841723d3a9ee9ca77935edd0f2eeb835bf96fdcd361a1457",
    "sourceWidth": 1254,
    "sourceHeight": 1254,
    "sourceRect": [
      580,
      615,
      674,
      639
    ],
    "alphaBounds": [
      226,
      35,
      528,
      625
    ],
    "rootX": 361.0,
    "rootY": 623,
    "statureHeight": 620,
    "sourceFacing": -1,
    "supports": [
      [
        247,
        612
      ],
      [
        475,
        623
      ]
    ],
    "visualRevision": 249,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0014493425567033253,
    "pixelSha256": "6148c3b406e9aa34a2369d1cb4cd15fc6ce83e36988ae311289d7a01523a797a",
    "referenceSource": {
      "path": "/assets/openai/sprites/static-import-v106/wy-apesuit.png",
      "sha256": "f5c943f4af8cfd9b3148774faafc1433f511b44f626857a2b803c51464d1bf24",
      "width": 1102,
      "height": 1427,
      "rect": [
        0,
        0,
        1102,
        1427
      ],
      "facing": -1
    },
    "sourceKind": "user-provided-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "edition": "Pack270926 \u2014 existing WY APE protective-suit user design",
    "editionQualification": "Exact existing V106 human APE-suit carrier, helmet/cage/gloves/belt/canister/boots; not a new roster ID or certified film equipment reconstruction.",
    "referenceWork": "Pack 270926 \u2014 design utilisateur, simulation non canonique",
    "referenceUrls": [],
    "referenceOriginal": {
      "path": "/assets/user/pack-v100/wy-apesuit.jpg",
      "sha256": "b05ce6330fac3549b1554c584f530175160f2eca0be3d2b5b2fc40a55cbb2137",
      "sourceBatch": "270926"
    }
  }
]);
