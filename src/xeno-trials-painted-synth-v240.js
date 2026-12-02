/**
 * Twelve new painted keys for three EXISTING synth identities.
 * ImageGen output PNG bytes are retained unchanged. sourceRect is metadata:
 * rows are measured independently because Guard's upper boot crosses y512.
 * alphaBounds/root/supports are LOCAL to sourceRect; bounds are [l,t,r,b).
 * referenceStature is one constant standing-equivalent scale for each atlas,
 * including crouch/evade/break: never resize a crouch to its own alpha height.
 *
 * These are authored Trials adaptations, NOT certified franchise 1:1 frames.
 * combat-synth is the project's original MIRE armored mechanical identity;
 * AFE Guard/Trooper stay separate and retain their admitted project costume.
 * New low/anti-air frames represent one contact key each. Native accepted
 * action clocks, evasion and guard-break states decide when to show them.
 * They add no capability, movement, damage, collision or persistence state.
 *
 * Visual locks: exact native project plates declared in each source object,
 * plus their existing V197/V229 side-view atlases. External class reference:
 * https://www.gamespot.com/articles/aliens-fireteam-elite-synthetic-enemy-guide-every-type-and-how-to-kill-them/1100-6495625/
 * (search result consulted; direct page retrieval unavailable on 2026-12-02).
 * https://strategywiki.org/wiki/Aliens%3A_Fireteam_Elite/Enemies
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
};

export const XENO_TRIALS_PAINTED_SYNTH_V240 = freeze([
  {
    "id": "v240-combat-synth-low-hit",
    "fighterId": "combat-synth",
    "variant": null,
    "revision": 240,
    "kind": "low-hit",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v240/synth/combat-synth-actions.png",
    "sha256": "527eaae7aef8c1dbe0d4dd86077855a867dcc196777c40504eb74c2af2aaa0f7",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      512
    ],
    "alphaBounds": [
      130,
      89,
      680,
      480
    ],
    "rootX": 330,
    "rootY": 479,
    "referenceStature": 510,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        150,
        477
      ],
      [
        198,
        477
      ],
      [
        451,
        477
      ],
      [
        512,
        477
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0011778964466601476,
    "pixelSha256": "2dc3a41af97a1e9c185ee51ef99bed4f8a1e49010fad5ff51428d6dac88fb6bf",
    "source": {
      "profileId": "enemy-146-armored-combat-synthetic",
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "sourceFacing": 1,
      "alphaBounds": [
        299,
        93,
        1026,
        1229
      ],
      "sourceKind": "original-project-systemic-variant",
      "work": "Tantalus Frontier / MIRE",
      "identity": "Dark faceted full robotic helmet, white rectangular visor, circular exposed mechanical joints, charcoal hard armor and compact black rifle. Project original; never Working Joe or Seegson."
    }
  },
  {
    "id": "v240-combat-synth-anti-air",
    "fighterId": "combat-synth",
    "variant": null,
    "revision": 240,
    "kind": "anti-air",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v240/synth/combat-synth-actions.png",
    "sha256": "527eaae7aef8c1dbe0d4dd86077855a867dcc196777c40504eb74c2af2aaa0f7",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      512
    ],
    "alphaBounds": [
      126,
      9,
      520,
      480
    ],
    "rootX": 320,
    "rootY": 479,
    "referenceStature": 510,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        144,
        477
      ],
      [
        195,
        477
      ],
      [
        418,
        477
      ],
      [
        482,
        477
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0011099444859583613,
    "pixelSha256": "0f084c29d49004ade9577afe326f7bc85f7e0f17a3636be54d1de6e3e78c113d",
    "source": {
      "profileId": "enemy-146-armored-combat-synthetic",
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "sourceFacing": 1,
      "alphaBounds": [
        299,
        93,
        1026,
        1229
      ],
      "sourceKind": "original-project-systemic-variant",
      "work": "Tantalus Frontier / MIRE",
      "identity": "Dark faceted full robotic helmet, white rectangular visor, circular exposed mechanical joints, charcoal hard armor and compact black rifle. Project original; never Working Joe or Seegson."
    }
  },
  {
    "id": "v240-combat-synth-evade",
    "fighterId": "combat-synth",
    "variant": null,
    "revision": 240,
    "kind": "evade",
    "action": "evade",
    "phase": null,
    "path": "/assets/openai/xeno-trials-v240/synth/combat-synth-actions.png",
    "sha256": "527eaae7aef8c1dbe0d4dd86077855a867dcc196777c40504eb74c2af2aaa0f7",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      512,
      768,
      512
    ],
    "alphaBounds": [
      218,
      50,
      548,
      478
    ],
    "rootX": 350,
    "rootY": 477,
    "referenceStature": 510,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        294,
        475
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0008832294691809309,
    "pixelSha256": "6e7a606bfc5d3fbee0a0b6206f2528aea14121acfde8e352054bc02a080b9716",
    "source": {
      "profileId": "enemy-146-armored-combat-synthetic",
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "sourceFacing": 1,
      "alphaBounds": [
        299,
        93,
        1026,
        1229
      ],
      "sourceKind": "original-project-systemic-variant",
      "work": "Tantalus Frontier / MIRE",
      "identity": "Dark faceted full robotic helmet, white rectangular visor, circular exposed mechanical joints, charcoal hard armor and compact black rifle. Project original; never Working Joe or Seegson."
    }
  },
  {
    "id": "v240-combat-synth-break",
    "fighterId": "combat-synth",
    "variant": null,
    "revision": 240,
    "kind": "break",
    "action": "break",
    "phase": null,
    "path": "/assets/openai/xeno-trials-v240/synth/combat-synth-actions.png",
    "sha256": "527eaae7aef8c1dbe0d4dd86077855a867dcc196777c40504eb74c2af2aaa0f7",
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
      64,
      546,
      478
    ],
    "rootX": 340,
    "rootY": 477,
    "referenceStature": 510,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        216,
        475
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0009811783720473871,
    "pixelSha256": "0b1424119b3b206e80041078fcd240687e2f129b0f24b385ec39d3c9c35d3239",
    "source": {
      "profileId": "enemy-146-armored-combat-synthetic",
      "path": "/assets/openai/sprites/static-enemy-v96/armored-combat-synthetic.png",
      "sha256": "fb161cf728b2f8f4fa5f7ef7b894a7aed7a2f5cae79e122cbabc96ad2d4afd39",
      "width": 1205,
      "height": 1306,
      "sourceFacing": 1,
      "alphaBounds": [
        299,
        93,
        1026,
        1229
      ],
      "sourceKind": "original-project-systemic-variant",
      "work": "Tantalus Frontier / MIRE",
      "identity": "Dark faceted full robotic helmet, white rectangular visor, circular exposed mechanical joints, charcoal hard armor and compact black rifle. Project original; never Working Joe or Seegson."
    }
  },
  {
    "id": "v240-synth-guard-low-hit",
    "fighterId": "synth-guard",
    "variant": null,
    "revision": 240,
    "kind": "low-hit",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png",
    "sha256": "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      540
    ],
    "alphaBounds": [
      170,
      141,
      657,
      507
    ],
    "rootX": 350,
    "rootY": 506,
    "referenceStature": 540,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        212,
        504
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0010306457040555354,
    "pixelSha256": "c815c67cfe108fa1356eb4f18c85df4a22bc9f2e4558265bc7699e001ea0662e",
    "source": {
      "profileId": "pose-v94-afe-synth-guard",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        150,
        86,
        860,
        1501
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Pale bald android, broad white pauldrons, raised square white collar, heavy white forearms and shins, dark fabric and large twin-aperture white rifle. Guard identity remains separate from Trooper."
    }
  },
  {
    "id": "v240-synth-guard-anti-air",
    "fighterId": "synth-guard",
    "variant": null,
    "revision": 240,
    "kind": "anti-air",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png",
    "sha256": "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      540
    ],
    "alphaBounds": [
      176,
      9,
      558,
      513
    ],
    "rootX": 340,
    "rootY": 512,
    "referenceStature": 540,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        219,
        510
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 2,
    "lowAlphaMassFraction": 0.0011994923738813394,
    "pixelSha256": "fc4fd79a4f29d83f5c00f618f23567ef6cddb5d378c8041823831f782b590a4e",
    "source": {
      "profileId": "pose-v94-afe-synth-guard",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        150,
        86,
        860,
        1501
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Pale bald android, broad white pauldrons, raised square white collar, heavy white forearms and shins, dark fabric and large twin-aperture white rifle. Guard identity remains separate from Trooper."
    }
  },
  {
    "id": "v240-synth-guard-evade",
    "fighterId": "synth-guard",
    "variant": null,
    "revision": 240,
    "kind": "evade",
    "action": "evade",
    "phase": null,
    "path": "/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png",
    "sha256": "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      544,
      768,
      480
    ],
    "alphaBounds": [
      161,
      39,
      637,
      464
    ],
    "rootX": 380,
    "rootY": 463,
    "referenceStature": 540,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        452,
        461
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0009164937603135712,
    "pixelSha256": "7e649bbb55bfb4ae7704255d1ca1f037123d91ffd74db9c1ff92ce48c040ddb9",
    "source": {
      "profileId": "pose-v94-afe-synth-guard",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        150,
        86,
        860,
        1501
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Pale bald android, broad white pauldrons, raised square white collar, heavy white forearms and shins, dark fabric and large twin-aperture white rifle. Guard identity remains separate from Trooper."
    }
  },
  {
    "id": "v240-synth-guard-break",
    "fighterId": "synth-guard",
    "variant": null,
    "revision": 240,
    "kind": "break",
    "action": "break",
    "phase": null,
    "path": "/assets/openai/xeno-trials-v240/synth/synth-guard-actions.png",
    "sha256": "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      544,
      768,
      480
    ],
    "alphaBounds": [
      201,
      15,
      543,
      464
    ],
    "rootX": 340,
    "rootY": 463,
    "referenceStature": 540,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        246,
        461
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 0,
    "lowAlphaMassFraction": 0.0008974726281504358,
    "pixelSha256": "a7c2992f2a6c13b259373009e749e3d76c4417074129f9f4071a47f80130e227",
    "source": {
      "profileId": "pose-v94-afe-synth-guard",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png",
      "sha256": "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        150,
        86,
        860,
        1501
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Pale bald android, broad white pauldrons, raised square white collar, heavy white forearms and shins, dark fabric and large twin-aperture white rifle. Guard identity remains separate from Trooper."
    }
  },
  {
    "id": "v240-synth-trooper-low-hit",
    "fighterId": "synth-trooper",
    "variant": null,
    "revision": 240,
    "kind": "low-hit",
    "action": "low",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png",
    "sha256": "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      0,
      768,
      540
    ],
    "alphaBounds": [
      191,
      150,
      669,
      511
    ],
    "rootX": 340,
    "rootY": 510,
    "referenceStature": 520,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        231,
        508
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0016385729191792026,
    "pixelSha256": "a5faab92b43944ab417502fe1d34ce1726f15fb935931c30eebf6877e794a0f1",
    "source": {
      "profileId": "pose-v94-afe-synth-trooper",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        186,
        71,
        783,
        1495
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Slim pale bald android, dark cloth upper arms and black fabric collar without Guard pauldrons, small white chest/groin armor, narrow white forearm plates and tall white greaves, slimmer long rifle."
    }
  },
  {
    "id": "v240-synth-trooper-anti-air",
    "fighterId": "synth-trooper",
    "variant": null,
    "revision": 240,
    "kind": "anti-air",
    "action": "anti-air",
    "phase": "contact",
    "path": "/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png",
    "sha256": "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      0,
      768,
      540
    ],
    "alphaBounds": [
      165,
      8,
      510,
      512
    ],
    "rootX": 320,
    "rootY": 511,
    "referenceStature": 520,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        202,
        509
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0017041779176331464,
    "pixelSha256": "38bd3cc4085392a200c70f009af16121bfa127c1f106085db1128671c0819b46",
    "source": {
      "profileId": "pose-v94-afe-synth-trooper",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        186,
        71,
        783,
        1495
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Slim pale bald android, dark cloth upper arms and black fabric collar without Guard pauldrons, small white chest/groin armor, narrow white forearm plates and tall white greaves, slimmer long rifle."
    }
  },
  {
    "id": "v240-synth-trooper-evade",
    "fighterId": "synth-trooper",
    "variant": null,
    "revision": 240,
    "kind": "evade",
    "action": "evade",
    "phase": null,
    "path": "/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png",
    "sha256": "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      0,
      552,
      768,
      472
    ],
    "alphaBounds": [
      139,
      36,
      613,
      444
    ],
    "rootX": 350,
    "rootY": 443,
    "referenceStature": 520,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        165,
        441
      ],
      [
        459,
        441
      ],
      [
        508,
        441
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0012607968149857098,
    "pixelSha256": "0934b10faf29eb22da5fff8b170cefca7dc895262939e0e8b7cb0cff6bff1365",
    "source": {
      "profileId": "pose-v94-afe-synth-trooper",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        186,
        71,
        783,
        1495
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Slim pale bald android, dark cloth upper arms and black fabric collar without Guard pauldrons, small white chest/groin armor, narrow white forearm plates and tall white greaves, slimmer long rifle."
    }
  },
  {
    "id": "v240-synth-trooper-break",
    "fighterId": "synth-trooper",
    "variant": null,
    "revision": 240,
    "kind": "break",
    "action": "break",
    "phase": null,
    "path": "/assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png",
    "sha256": "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058",
    "sourceWidth": 1536,
    "sourceHeight": 1024,
    "sourceRect": [
      768,
      552,
      768,
      472
    ],
    "alphaBounds": [
      180,
      42,
      530,
      452
    ],
    "rootX": 300,
    "rootY": 451,
    "referenceStature": 520,
    "sourceFacing": 1,
    "density": 1,
    "canonExact": false,
    "supports": [
      [
        240,
        449
      ]
    ],
    "alphaThreshold": 16,
    "cutEdgeAlphaMax": 1,
    "lowAlphaMassFraction": 0.0015059710604594049,
    "pixelSha256": "eab5141dcaf0e344768b87a71cd40ecae22c51657ab19f9dc51815ad3099dd6f",
    "source": {
      "profileId": "pose-v94-afe-synth-trooper",
      "path": "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png",
      "sha256": "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338",
      "width": 1024,
      "height": 1536,
      "sourceFacing": -1,
      "alphaBounds": [
        186,
        71,
        783,
        1495
      ],
      "sourceKind": "franchise-project-pose-adaptation",
      "work": "Aliens: Fireteam Elite (2021)",
      "identity": "Slim pale bald android, dark cloth upper arms and black fabric collar without Guard pauldrons, small white chest/groin armor, narrow white forearm plates and tall white greaves, slimmer long rifle."
    }
  }
]);
export const XENO_TRIALS_PAINTED_SYNTH_ASSETS_V240 = Object.freeze(
  [...new Set(XENO_TRIALS_PAINTED_SYNTH_V240.map(entry => entry.path))]);
const empty = Object.freeze([]);

/** Strict plate and identity admission. Full-source coordinates only; these
 * three existing fighters have no admitted variants or source-sheet cells.
 */
export function getXenoTrialsPaintedSynthEntriesV240(fighter, art) {
  if (!fighter || !art || (fighter.variant ?? null) !== null || art.sourceRectV209) return empty;
  return XENO_TRIALS_PAINTED_SYNTH_V240.filter(entry => {
    const source = entry.source;
    return fighter.id === entry.fighterId
      && (fighter.profileId === undefined || fighter.profileId === source.profileId)
      && art.profileId === source.profileId && art.id === source.profileId
      && art.path === source.path && art.sha256 === source.sha256
      && art.sourceWidth === source.width && art.sourceHeight === source.height
      && art.sourceFacing === source.sourceFacing;
  });
}

export function getXenoTrialsPaintedSynthPoseV240(fighter, art, kind) {
  return getXenoTrialsPaintedSynthEntriesV240(fighter, art).find(entry => entry.kind === kind) ?? null;
}

