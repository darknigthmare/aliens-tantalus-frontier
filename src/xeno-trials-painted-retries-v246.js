/**
 * Eight admitted new drawings from the two successful V246 identity continuations.
 * Queen (Aliens1986): select, intro, victory and passive low hold, without egg sac.
 * Grid (AVP2004): anti-air phases and light recovery, existing yellow-grid adaptation.
 * Exact original RGBA atlas bytes are unchanged. Whole texture dimensions, cell
 * rectangles and local alpha/foot-root units are measured independently.
 * One body-equivalent stature per atlas preserves crouch and raised-arm variation.
 * Queen low uses its two actual hind feet; hands and tail are excluded as roots.
 * The frame-specific fine-branch antialias mass is pinned in the family verifier
 * by exact atlas SHA/cell/bounds. No shared alpha or frame contract is relaxed.
 * Existing project adaptations, not certified canonical1:1 appearances or motion.
 * No new identities, equipment, powers, statistics, collision or timing changes.
 */
const freeze=value=>{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_RETRIED_FRAMES_V246=freeze([
  {
    "id": "v246-retry-queen-select",
    "fighterId": "queen",
    "profileId": "castes-film_queen_aliens_1986",
    "variant": null,
    "kind": "select",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png",
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      42,
      10,
      679,
      463
    ],
    "rootX": 456.5,
    "rootY": 461,
    "statureHeight": 453,
    "sourceFacing": 1,
    "supports": [
      [
        341,
        460
      ],
      [
        572,
        461
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.00462212436984712,
    "pixelSha256": "d967aee169e9a9be97b49c2292b00f4adaebc81df30e685ccd06a2967bab71e7",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_queen_aliens_1986.png",
      "sha256": "985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991",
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
    "referenceWork": "Aliens (1986) \u2014 existing Queen project adaptation without egg-laying apparatus"
  },
  {
    "id": "v246-retry-queen-intro",
    "fighterId": "queen",
    "profileId": "castes-film_queen_aliens_1986",
    "variant": null,
    "kind": "intro",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png",
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      31,
      69,
      732,
      462
    ],
    "rootX": 426.5,
    "rootY": 460,
    "statureHeight": 453,
    "sourceFacing": 1,
    "supports": [
      [
        346,
        460
      ],
      [
        507,
        455
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.004697267194481533,
    "pixelSha256": "79c3bde7a933942a9a5bc4802fd950d5549e3f254f9d5e2667954b509fb3b3a4",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_queen_aliens_1986.png",
      "sha256": "985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991",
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
    "referenceWork": "Aliens (1986) \u2014 existing Queen project adaptation without egg-laying apparatus"
  },
  {
    "id": "v246-retry-queen-victory",
    "fighterId": "queen",
    "profileId": "castes-film_queen_aliens_1986",
    "variant": null,
    "kind": "victory",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png",
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      40,
      10,
      703,
      479
    ],
    "rootX": 475.5,
    "rootY": 477,
    "statureHeight": 453,
    "sourceFacing": 1,
    "supports": [
      [
        360,
        477
      ],
      [
        591,
        476
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.005340682949807383,
    "pixelSha256": "88003778a6441f60c9e30f88d08d010e3449fb5f452fa0ae93ec1476d6f392a0",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_queen_aliens_1986.png",
      "sha256": "985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991",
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
    "referenceWork": "Aliens (1986) \u2014 existing Queen project adaptation without egg-laying apparatus"
  },
  {
    "id": "v246-retry-queen-low",
    "fighterId": "queen",
    "profileId": "castes-film_queen_aliens_1986",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png",
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      28,
      104,
      735,
      458
    ],
    "rootX": 410.0,
    "rootY": 456,
    "statureHeight": 453,
    "sourceFacing": 1,
    "supports": [
      [
        349,
        456
      ],
      [
        471,
        443
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.004876688080242666,
    "pixelSha256": "4cbd119f8be9b21a4d548fb35fb913307b8337d43d27aba93cdfb672790919b1",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_queen_aliens_1986.png",
      "sha256": "985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991",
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
    "referenceWork": "Aliens (1986) \u2014 existing Queen project adaptation without egg-laying apparatus"
  },
  {
    "id": "v246-retry-grid-anti-air-windup",
    "fighterId": "grid",
    "profileId": "castes-film_grid_avp_2004",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png",
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      106,
      38,
      584,
      475
    ],
    "rootX": 471.5,
    "rootY": 473,
    "statureHeight": 437,
    "sourceFacing": 1,
    "supports": [
      [
        394,
        473
      ],
      [
        549,
        467
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.003544372355672373,
    "pixelSha256": "fe8c7dd235839750dac6f522825ff513e5868f80634e7ce22b45896967bda0da",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_grid_avp_2004.png",
      "sha256": "49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74",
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
    "referenceWork": "Alien vs. Predator (2004) \u2014 existing yellow-grid project adaptation",
    "referenceUrls": [
      "https://uk.propstoreauction.com/view-auctions/catalog/id/44/lot/9353/index.html",
      "https://uk.propstoreauction.com/view-auctions/catalog/id/78/lot/18109/index.html",
      "https://www.toyark.com/2016/12/14/aliens-series-10-neca-toyark-photo-shoot-233238"
    ]
  },
  {
    "id": "v246-retry-grid-anti-air-contact",
    "fighterId": "grid",
    "profileId": "castes-film_grid_avp_2004",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png",
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      88,
      15,
      682,
      475
    ],
    "rootX": 447.0,
    "rootY": 473,
    "statureHeight": 437,
    "sourceFacing": 1,
    "supports": [
      [
        339,
        473
      ],
      [
        555,
        470
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0037905134723309163,
    "pixelSha256": "8a429a73d43c7e3645c76f64d29e113730a8ea93114eb91b3460b3bd6af5f249",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_grid_avp_2004.png",
      "sha256": "49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74",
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
    "referenceWork": "Alien vs. Predator (2004) \u2014 existing yellow-grid project adaptation",
    "referenceUrls": [
      "https://uk.propstoreauction.com/view-auctions/catalog/id/44/lot/9353/index.html",
      "https://uk.propstoreauction.com/view-auctions/catalog/id/78/lot/18109/index.html",
      "https://www.toyark.com/2016/12/14/aliens-series-10-neca-toyark-photo-shoot-233238"
    ]
  },
  {
    "id": "v246-retry-grid-anti-air-recovery",
    "fighterId": "grid",
    "profileId": "castes-film_grid_avp_2004",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png",
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      91,
      39,
      659,
      481
    ],
    "rootX": 454.5,
    "rootY": 479,
    "statureHeight": 437,
    "sourceFacing": 1,
    "supports": [
      [
        356,
        479
      ],
      [
        553,
        474
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.003369450378300698,
    "pixelSha256": "62ba832827ed52bd12925803e9d204b26423e8048c1fe7518a14eddc1941e11e",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_grid_avp_2004.png",
      "sha256": "49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74",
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
    "referenceWork": "Alien vs. Predator (2004) \u2014 existing yellow-grid project adaptation",
    "referenceUrls": [
      "https://uk.propstoreauction.com/view-auctions/catalog/id/44/lot/9353/index.html",
      "https://uk.propstoreauction.com/view-auctions/catalog/id/78/lot/18109/index.html",
      "https://www.toyark.com/2016/12/14/aliens-series-10-neca-toyark-photo-shoot-233238"
    ]
  },
  {
    "id": "v246-retry-grid-light-recovery",
    "fighterId": "grid",
    "profileId": "castes-film_grid_avp_2004",
    "variant": null,
    "kind": "pose",
    "action": "light",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png",
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      87,
      51,
      579,
      479
    ],
    "rootX": 445.5,
    "rootY": 478,
    "statureHeight": 437,
    "sourceFacing": 1,
    "supports": [
      [
        356,
        478
      ],
      [
        535,
        474
      ]
    ],
    "visualRevision": 246,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0035203106362858925,
    "pixelSha256": "2fd813e328405b84502630ac177d7e206853effbeb069a08612d213873cc7562",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_grid_avp_2004.png",
      "sha256": "49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74",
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
    "referenceWork": "Alien vs. Predator (2004) \u2014 existing yellow-grid project adaptation",
    "referenceUrls": [
      "https://uk.propstoreauction.com/view-auctions/catalog/id/44/lot/9353/index.html",
      "https://uk.propstoreauction.com/view-auctions/catalog/id/78/lot/18109/index.html",
      "https://www.toyark.com/2016/12/14/aliens-series-10-neca-toyark-photo-shoot-233238"
    ]
  }
]);
