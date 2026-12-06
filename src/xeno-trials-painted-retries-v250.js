/**
 * Eight new V250 drawings from direct retries of the exact Big Chap and Deacon
 * keys left open in V249. Film editions and existing project identities stay
 * separate. Full native RGBA PNG bytes remain untouched. Equal real gutters,
 * measured opaque foot supports and standing-equivalent statures preserve the
 * prior Big Chap490 / Deacon579 calibration; these are project adaptations,
 * not a certification of exact canonical anatomy or complete animation.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const XENO_TRIALS_PAINTED_RETRIED_FRAMES_V250 = freeze([
  {
    "id": "v250-retry-big-chap-anti-air-windup",
    "fighterId": "mire-v209-bigchap",
    "profileId": "v209-big-chap",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png",
    "sha256": "4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      99,
      73,
      597,
      476
    ],
    "rootX": 414.0,
    "rootY": 474,
    "statureHeight": 490,
    "sourceFacing": 1,
    "supports": [
      [
        365,
        474
      ],
      [
        463,
        466
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.003505704600900322,
    "pixelSha256": "b52b4e62a00039fbea3fc38bb90cf44930e54fe638adb3263188e19b97167b35",
    "referenceSource": {
      "path": "/assets/openai/sprites/normalized/enemy-profiles-v66/enemy-004-drone-big-chap.webp",
      "sha256": "fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb",
      "width": 256,
      "height": 256,
      "rect": [
        0,
        0,
        256,
        256
      ],
      "facing": 1,
      "textureWidth": 1024,
      "textureHeight": 2048
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Alien (1979) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/san-diego-comic-con/sdcc-2019-day-3-ultimate-alien-3-dog-alien-ultimate-alien-big-chap-and-1-4-scale-big-chap"
    ]
  },
  {
    "id": "v250-retry-big-chap-anti-air-contact",
    "fighterId": "mire-v209-bigchap",
    "profileId": "v209-big-chap",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png",
    "sha256": "4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      55,
      20,
      662,
      476
    ],
    "rootX": 380.0,
    "rootY": 474,
    "statureHeight": 490,
    "sourceFacing": 1,
    "supports": [
      [
        327,
        474
      ],
      [
        433,
        466
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.004094938839119224,
    "pixelSha256": "25dc9723a273c3e6c1454996911c067d073d7d5b5b5e0e4560f190da48eee06c",
    "referenceSource": {
      "path": "/assets/openai/sprites/normalized/enemy-profiles-v66/enemy-004-drone-big-chap.webp",
      "sha256": "fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb",
      "width": 256,
      "height": 256,
      "rect": [
        0,
        0,
        256,
        256
      ],
      "facing": 1,
      "textureWidth": 1024,
      "textureHeight": 2048
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Alien (1979) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/san-diego-comic-con/sdcc-2019-day-3-ultimate-alien-3-dog-alien-ultimate-alien-big-chap-and-1-4-scale-big-chap"
    ]
  },
  {
    "id": "v250-retry-big-chap-anti-air-recovery",
    "fighterId": "mire-v209-bigchap",
    "profileId": "v209-big-chap",
    "variant": null,
    "kind": "pose",
    "action": "anti-air",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png",
    "sha256": "4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      101,
      33,
      597,
      477
    ],
    "rootX": 427.5,
    "rootY": 475,
    "statureHeight": 490,
    "sourceFacing": 1,
    "supports": [
      [
        378,
        475
      ],
      [
        477,
        467
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0037884272169403945,
    "pixelSha256": "58764971ccc2f4f9b45463ef9f62bcf9a0747f0ba6aa00127ebf126ef788d992",
    "referenceSource": {
      "path": "/assets/openai/sprites/normalized/enemy-profiles-v66/enemy-004-drone-big-chap.webp",
      "sha256": "fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb",
      "width": 256,
      "height": 256,
      "rect": [
        0,
        0,
        256,
        256
      ],
      "facing": 1,
      "textureWidth": 1024,
      "textureHeight": 2048
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Alien (1979) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/san-diego-comic-con/sdcc-2019-day-3-ultimate-alien-3-dog-alien-ultimate-alien-big-chap-and-1-4-scale-big-chap"
    ]
  },
  {
    "id": "v250-retry-big-chap-low",
    "fighterId": "mire-v209-bigchap",
    "profileId": "v209-big-chap",
    "variant": null,
    "kind": "low",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png",
    "sha256": "4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      60,
      125,
      554,
      476
    ],
    "rootX": 391.5,
    "rootY": 474,
    "statureHeight": 490,
    "sourceFacing": 1,
    "supports": [
      [
        348,
        474
      ],
      [
        435,
        465
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.003109574020740512,
    "pixelSha256": "bd0d69468387eeecfcbab1185c29bd0361b1ebbfdbb3f2064ba52deffeeed53b",
    "referenceSource": {
      "path": "/assets/openai/sprites/normalized/enemy-profiles-v66/enemy-004-drone-big-chap.webp",
      "sha256": "fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb",
      "width": 256,
      "height": 256,
      "rect": [
        0,
        0,
        256,
        256
      ],
      "facing": 1,
      "textureWidth": 1024,
      "textureHeight": 2048
    },
    "sourceKind": "franchise-project-pose-adaptation",
    "sourceStatus": "source-qualified-project-adaptation",
    "referenceWork": "Alien (1979) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/san-diego-comic-con/sdcc-2019-day-3-ultimate-alien-3-dog-alien-ultimate-alien-big-chap-and-1-4-scale-big-chap"
    ]
  },
  {
    "id": "v250-retry-deacon-low-windup",
    "fighterId": "mire-v209-deacon",
    "profileId": "castes-film_deacon_2012",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "windup",
    "path": "/assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png",
    "sha256": "c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      251,
      45,
      600,
      472
    ],
    "rootX": 403.0,
    "rootY": 470,
    "statureHeight": 579,
    "sourceFacing": 1,
    "supports": [
      [
        340,
        470
      ],
      [
        466,
        456
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0029464087951673514,
    "pixelSha256": "7aa0a816a9db72072617d75f47c3c1aedb9e39bf8419f90ff20483e9ae12b178",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_deacon_2012.png",
      "sha256": "6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853",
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
    "referenceWork": "Prometheus (2012) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/news/174242631-shipping-now-prometheus-series-2-figures-check-out-the-action-shots",
      "https://store.necaonline.com/blogs/behind-the-scenes/behind-the-scenes-wednesday-deacon-action-figure-from-prometheus-series-2"
    ]
  },
  {
    "id": "v250-retry-deacon-low-contact",
    "fighterId": "mire-v209-deacon",
    "profileId": "castes-film_deacon_2012",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png",
    "sha256": "c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      100,
      74,
      718,
      472
    ],
    "rootX": 325.0,
    "rootY": 470,
    "statureHeight": 579,
    "sourceFacing": 1,
    "supports": [
      [
        232,
        470
      ],
      [
        418,
        456
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0037908533307179945,
    "pixelSha256": "ef3f9ce11000a50dcc2ab656fedcd5beb0a0b10ce4382264dbd218177892a99a",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_deacon_2012.png",
      "sha256": "6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853",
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
    "referenceWork": "Prometheus (2012) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/news/174242631-shipping-now-prometheus-series-2-figures-check-out-the-action-shots",
      "https://store.necaonline.com/blogs/behind-the-scenes/behind-the-scenes-wednesday-deacon-action-figure-from-prometheus-series-2"
    ]
  },
  {
    "id": "v250-retry-deacon-low-recovery",
    "fighterId": "mire-v209-deacon",
    "profileId": "castes-film_deacon_2012",
    "variant": null,
    "kind": "pose",
    "action": "low",
    "phase": "recovery",
    "path": "/assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png",
    "sha256": "c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2",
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
      58,
      612,
      487
    ],
    "rootX": 399.5,
    "rootY": 485,
    "statureHeight": 579,
    "sourceFacing": 1,
    "supports": [
      [
        331,
        485
      ],
      [
        468,
        471
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0026146050720154464,
    "pixelSha256": "bbb6f5728141dcdeaa2819238a629e876f591a3a4bc85e1c07e9f0bd2e3262ef",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_deacon_2012.png",
      "sha256": "6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853",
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
    "referenceWork": "Prometheus (2012) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/news/174242631-shipping-now-prometheus-series-2-figures-check-out-the-action-shots",
      "https://store.necaonline.com/blogs/behind-the-scenes/behind-the-scenes-wednesday-deacon-action-figure-from-prometheus-series-2"
    ]
  },
  {
    "id": "v250-retry-deacon-evade",
    "fighterId": "mire-v209-deacon",
    "profileId": "castes-film_deacon_2012",
    "variant": null,
    "kind": "evade",
    "action": null,
    "phase": null,
    "path": "/assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png",
    "sha256": "c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      512,
      768,
      512
    ],
    "alphaBounds": [
      73,
      5,
      554,
      487
    ],
    "rootX": 435.0,
    "rootY": 485,
    "statureHeight": 579,
    "sourceFacing": 1,
    "supports": [
      [
        355,
        485
      ],
      [
        515,
        475
      ]
    ],
    "visualRevision": 250,
    "canonExact": false,
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0037825306478958395,
    "pixelSha256": "d3fd98ac9a35a85b31d75cfe881934180d66f5005070a70fe8ca850d4d3b6661",
    "referenceSource": {
      "path": "/assets/user/castes-v87/film_deacon_2012.png",
      "sha256": "6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853",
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
    "referenceWork": "Prometheus (2012) — existing project adaptation",
    "referenceUrls": [
      "https://store.necaonline.com/blogs/news/174242631-shipping-now-prometheus-series-2-figures-check-out-the-action-shots",
      "https://store.necaonline.com/blogs/behind-the-scenes/behind-the-scenes-wednesday-deacon-action-figure-from-prometheus-series-2"
    ]
  }
]);
