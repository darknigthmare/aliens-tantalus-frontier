// Each sheet pins the supplied Pack 270926 art and the corresponding
// V103 or V106 neutral sprite used for the four native poses. All coordinates
// below are measured independently, including the weight-bearing soles and cut margins.
const design = 'Pack 270926 — design utilisateur, simulation non canonique';
const altered = 'Pack 270926 — adaptation Altered non canonique';
const sheets = [
  {
    fighterId: 'import-blue-drone',
    path: '/assets/openai/xeno-trials-v254/humanoid/blue-drone-light-guard-atlas-v254.png',
    sha256: 'd411660b742855a5dea8b02317a1e296cc6ec9e2a42bbc47e1a148ef220fdbaf',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 466,
    transparentFraction: 0.7380390167236328,
    lowAlphaMassFraction: 0.001749454865050898,
    action: 'light',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v103/xeno-blueluminescent-drone.png',
      sha256: '0538301caab64c8f4269782d465d08f54d778f1718e83ac0bf06e72aa8e8f46c',
      width: 1021,
      height: 1540,
      rect: [0, 0, 1021, 1540],
      facing: -1,
      textureWidth: 1021,
      textureHeight: 1540,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/xeno-blueluminescent-drone.jpg',
      sha256: 'a315d91b49a83404ab960601bdcb2571a4cd59ec48963fba67ca342da8747c5b',
      sourceBatch: '270926',
    },
    profileId: 'pose-v103-import-xeno-blueluminescent-drone',
    edition: altered,
    sourceStatus: 'user-provided-qualified',
    cells: [
      { sourceRect: [0, 0, 694, 509], alphaBounds: [207, 27, 621, 488], rootX: 403, rootY: 486, supports: [[255, 485], [551, 486]], cutEdgeAlphaMax: 1 },
      { sourceRect: [694, 0, 842, 510], alphaBounds: [68, 27, 645, 488], rootX: 400.5, rootY: 486, supports: [[236, 486], [565, 486]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 509, 694, 515], alphaBounds: [206, 19, 627, 487], rootX: 403.5, rootY: 485, supports: [[251, 484], [556, 485]], cutEdgeAlphaMax: 1 },
      { sourceRect: [694, 510, 842, 514], alphaBounds: [180, 18, 610, 486], rootX: 388.5, rootY: 484, supports: [[230, 483], [547, 484]], cutEdgeAlphaMax: 0 },
    ]
  },
  {
    fighterId: 'import-blue-queen',
    path: '/assets/openai/xeno-trials-v254/humanoid/blue-queen-heavy-guard-atlas-v254.png',
    sha256: '615c8b5fd84a15af6caf42c0e76e6d1f16642994b1b2849276e21b8d5f2b81b5',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 468,
    transparentFraction: 0.7030862172444662,
    lowAlphaMassFraction: 0.0018513453904338117,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v103/xeno-blueluminescent-queen.png',
      sha256: '68213cbc38e12efe1025ca89b3fd33f2348a82a53a37e062da651e8ba3655a69',
      width: 1021,
      height: 1540,
      rect: [0, 0, 1021, 1540],
      facing: -1,
      textureWidth: 1021,
      textureHeight: 1540,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/xeno-blueluminescent-queen.jpg',
      sha256: '3aa5783bb6de898236ecf4671ec12f584d07c42656267c0a9fef30790de56d8a',
      sourceBatch: '270926',
    },
    profileId: 'pose-v103-import-xeno-blueluminescent-queen',
    edition: altered,
    sourceStatus: 'user-provided-qualified',
    cells: [
      { sourceRect: [0, 0, 721, 503], alphaBounds: [180, 23, 668, 483], rootX: 396, rootY: 482, supports: [[248, 482], [544, 482]], cutEdgeAlphaMax: 0 },
      { sourceRect: [721, 0, 815, 507], alphaBounds: [53, 24, 656, 483], rootX: 400, rootY: 482, supports: [[239, 482], [561, 482]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 503, 721, 521], alphaBounds: [186, 21, 636, 491], rootX: 376, rootY: 489, supports: [[262, 489], [490, 489]], cutEdgeAlphaMax: 0 },
      { sourceRect: [721, 507, 815, 517], alphaBounds: [187, 23, 633, 488], rootX: 385, rootY: 487, supports: [[242, 486], [528, 487]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-synth-jerri-1',
    path: '/assets/openai/xeno-trials-v254/humanoid/synth-jerri-1-light-guard-atlas-v254.png',
    sha256: '28578756775cca63aa4faf31010a9ed11eae60167938180ef3469bc7c22668c4',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 483,
    transparentFraction: 0.7384668986002604,
    lowAlphaMassFraction: 0.0019366622581746347,
    action: 'light',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/synth-jerri-1.png',
      sha256: 'd519f175452f9d785c9feba77014405b54699d162147c283c2d83c5253b6145a',
      width: 1254,
      height: 1254,
      rect: [0, 0, 1254, 1254],
      facing: -1,
      textureWidth: 1254,
      textureHeight: 1254,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/synth-jerri-1.jpg',
      sha256: 'ce41049fd49b048bb0e81e4750d065761aa4362415e85daeddc435fa10698953',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-synth-jerri-1',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 686, 494], alphaBounds: [188, 9, 595, 482], rootX: 388.5, rootY: 480, supports: [[291, 478], [486, 480]], cutEdgeAlphaMax: 1 },
      { sourceRect: [686, 0, 850, 511], alphaBounds: [85, 28, 588, 482], rootX: 397, rootY: 480, supports: [[253, 479], [541, 480]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 494, 686, 530], alphaBounds: [175, 15, 602, 499], rootX: 381, rootY: 498, supports: [[285, 497], [477, 498]], cutEdgeAlphaMax: 1 },
      { sourceRect: [686, 511, 850, 513], alphaBounds: [170, 32, 576, 482], rootX: 367.5, rootY: 481, supports: [[246, 480], [489, 481]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-synth-jerri-2',
    path: '/assets/openai/xeno-trials-v254/humanoid/synth-jerri-2-heavy-guard-atlas-v254.png',
    sha256: 'bdbef42a9d5e40beab32a87bc14f91c030025f3ea59534cc12c6067e554e2e21',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 490,
    transparentFraction: 0.7082703908284506,
    lowAlphaMassFraction: 0.0019090399114008358,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/synth-jerri-2.png',
      sha256: '45869ec34206c04275202587568f4815593c368032404f03f54153d0fdb9e011',
      width: 1254,
      height: 1254,
      rect: [0, 0, 1254, 1254],
      facing: -1,
      textureWidth: 1254,
      textureHeight: 1254,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/synth-jerri-2.jpg',
      sha256: '82569e7705314cf1e9d3065b33e236593c6d0cd8a4b04c55be95c2122c469eca',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-synth-jerri-2',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 741, 503], alphaBounds: [141, 12, 681, 492], rootX: 397, rootY: 490, supports: [[150, 488], [644, 490]], cutEdgeAlphaMax: 1 },
      { sourceRect: [741, 0, 795, 517], alphaBounds: [59, 21, 699, 492], rootX: 411, rootY: 490, supports: [[180, 488], [642, 490]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 503, 741, 521], alphaBounds: [158, 10, 681, 502], rootX: 396, rootY: 500, supports: [[168, 498], [624, 500]], cutEdgeAlphaMax: 1 },
      { sourceRect: [741, 517, 795, 507], alphaBounds: [166, 25, 691, 488], rootX: 406, rootY: 486, supports: [[176, 484], [636, 486]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-alien-king-from-alien-extemrination',
    path: '/assets/openai/xeno-trials-v254/humanoid/alien-king-from-alien-extemrination-heavy-guard-atlas-v254.png',
    sha256: '7d681542ac798b882ff1dac31b0850816dde1546486f21da7277c74472e28a18',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 326,
    transparentFraction: 0.7756525675455729,
    lowAlphaMassFraction: 0.0017519111115008345,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/alien-king-from-alien-extemrination.png',
      sha256: '6fea0618f4565efbef7acd42a387f38aa42e30303f921936e902842ff3999868',
      width: 1402,
      height: 1122,
      rect: [0, 0, 1402, 1122],
      facing: -1,
      textureWidth: 1402,
      textureHeight: 1122,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/alien-king-from-alien-extemrination.jpg',
      sha256: '1227153dd4e8308e2bacda7c7d988f8e7cc9730ee4de796c861750df0cce7029',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-alien-king-from-alien-extemrination',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 732, 493], alphaBounds: [215, 160, 643, 461], rootX: 446, rootY: 459, supports: [[314, 459], [578, 458]], cutEdgeAlphaMax: 1 },
      { sourceRect: [732, 0, 804, 499], alphaBounds: [65, 170, 593, 460], rootX: 425, rootY: 458, supports: [[299, 457], [551, 458]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 493, 732, 531], alphaBounds: [221, 31, 667, 359], rootX: 474.5, rootY: 357, supports: [[357, 356], [592, 357]], cutEdgeAlphaMax: 1 },
      { sourceRect: [732, 499, 804, 525], alphaBounds: [95, 39, 582, 352], rootX: 371, rootY: 350, supports: [[236, 348], [506, 350]], cutEdgeAlphaMax: 0 },
    ]
  },
  {
    fighterId: 'import-green-alien-king',
    path: '/assets/openai/xeno-trials-v254/humanoid/green-alien-king-heavy-guard-atlas-v254.png',
    sha256: 'b029fb60b9beecaf2c2e2089c0f9ebe06a50fda4468905b330088684dc1c083d',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 443,
    transparentFraction: 0.6961860656738281,
    lowAlphaMassFraction: 0.0010983184184552967,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/green-alien-king.png',
      sha256: '6d821694425ae18150bd948a1dd0164d2024c669817e2c25635ca8f2ba057a79',
      width: 1312,
      height: 1199,
      rect: [0, 0, 1312, 1199],
      facing: -1,
      textureWidth: 1312,
      textureHeight: 1199,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/green-alien-king.jpg',
      sha256: '52dafc298f658fe08c619f1179e9ad8f292b05065e0f6b69009cb6f4a178d187',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-green-alien-king',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 697, 503], alphaBounds: [170, 35, 639, 477], rootX: 393, rootY: 476, supports: [[213, 476], [573, 475]], cutEdgeAlphaMax: 0 },
      { sourceRect: [697, 0, 839, 504], alphaBounds: [60, 35, 656, 479], rootX: 405, rootY: 477, supports: [[193, 476], [617, 477]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 503, 697, 521], alphaBounds: [171, 24, 636, 469], rootX: 392, rootY: 467, supports: [[216, 466], [568, 467]], cutEdgeAlphaMax: 0 },
      { sourceRect: [697, 504, 839, 520], alphaBounds: [190, 26, 632, 469], rootX: 406, rootY: 467, supports: [[222, 467], [590, 467]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-xeno-kingrogue',
    path: '/assets/openai/xeno-trials-v254/humanoid/xeno-kingrogue-heavy-guard-atlas-v254.png',
    sha256: '6400233b1a7df4d32d142bafd36a78f8522ae54cb1e62bf4c13e52e1f9de4684',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 433,
    transparentFraction: 0.6899191538492838,
    lowAlphaMassFraction: 0.001451947325377048,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/xeno-kingrogue.png',
      sha256: '7d8d9bbe52b72be700b975999effb39b7045f03a59d8b3858214cae0eb9dafa1',
      width: 1492,
      height: 1054,
      rect: [0, 0, 1492, 1054],
      facing: 1,
      textureWidth: 1492,
      textureHeight: 1054,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/xeno-kingrogue.jpg',
      sha256: 'b10278b3f6e6f759b0713d27c33edd955d9b50d623501f96d70d38f31335f4f1',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-xeno-kingrogue',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    sourceCredit: 'PRIME1 STUDIO',
    cells: [
      { sourceRect: [0, 0, 717, 499], alphaBounds: [141, 40, 625, 464], rootX: 389, rootY: 462, supports: [[256, 462], [522, 461]], cutEdgeAlphaMax: 0 },
      { sourceRect: [717, 0, 819, 503], alphaBounds: [92, 50, 678, 464], rootX: 316.5, rootY: 462, supports: [[163, 462], [470, 461]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 499, 717, 525], alphaBounds: [141, 36, 609, 471], rootX: 387.5, rootY: 469, supports: [[254, 469], [521, 468]], cutEdgeAlphaMax: 1 },
      { sourceRect: [717, 503, 819, 521], alphaBounds: [109, 41, 576, 467], rootX: 351, rootY: 465, supports: [[212, 465], [490, 463]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-xeno-spacejokeygiant',
    path: '/assets/openai/xeno-trials-v254/humanoid/xeno-spacejokeygiant-heavy-guard-atlas-v254.png',
    sha256: '0b027211cf608f98bbc67e0fd67e2dc0578af37d656f96d77390cfe7a0ac5cf4',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 508,
    transparentFraction: 0.6975282033284506,
    lowAlphaMassFraction: 0.0019494480689285461,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/xeno-spacejokeygiant.png',
      sha256: 'd8a4ef94f428d918cda37ce7b8787763a45c4d3b98df2e752e8b7410c41700f3',
      width: 1281,
      height: 1227,
      rect: [0, 0, 1281, 1227],
      facing: 1,
      textureWidth: 1281,
      textureHeight: 1227,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/xeno-spacejokeygiant.jpg',
      sha256: '6cab40173458b44b726307de478425a492d941e83ce9e9bb530134bf30de13c5',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-xeno-spacejokeygiant',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 715, 489], alphaBounds: [177, 11, 635, 483], rootX: 385.5, rootY: 481, supports: [[225, 481], [546, 470]], cutEdgeAlphaMax: 1 },
      { sourceRect: [715, 0, 821, 506], alphaBounds: [80, 15, 704, 482], rootX: 355, rootY: 480, supports: [[126, 480], [584, 472]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 489, 715, 535], alphaBounds: [184, 8, 570, 518], rootX: 416.5, rootY: 516, supports: [[285, 516], [548, 513]], cutEdgeAlphaMax: 1 },
      { sourceRect: [715, 506, 821, 518], alphaBounds: [197, 28, 568, 500], rootX: 401, rootY: 498, supports: [[246, 498], [556, 495]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-xeno-gorillaxeno',
    path: '/assets/openai/xeno-trials-v254/humanoid/xeno-gorillaxeno-heavy-guard-atlas-v254.png',
    sha256: '1275541ba13a50f8ae842cea05910fa886113188f9c9812ec6b06e71787778fe',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 311,
    transparentFraction: 0.8160546620686849,
    lowAlphaMassFraction: 0.001327220629896887,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/xeno-gorillaxeno.png',
      sha256: '130e1d46adfaa2824bfd5d0616817f4eedac4b764511d9c34306adb2ee10a4fc',
      width: 1602,
      height: 982,
      rect: [0, 0, 1602, 982],
      facing: -1,
      textureWidth: 1602,
      textureHeight: 982,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/xeno-gorillaxeno.jpg',
      sha256: '919cde58bd793b9102d450ac0ff0db07fda6a6c0ec4f6072f983c8c3d76f0b51',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-xeno-gorillaxeno',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 735, 506], alphaBounds: [230, 145, 630, 458], rootX: 476.5, rootY: 456, supports: [[380, 455], [573, 456]], cutEdgeAlphaMax: 0 },
      { sourceRect: [735, 0, 801, 507], alphaBounds: [88, 159, 574, 458], rootX: 386.5, rootY: 456, supports: [[261, 455], [512, 456]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 506, 735, 518], alphaBounds: [249, 47, 646, 353], rootX: 460.5, rootY: 352, supports: [[357, 351], [564, 352]], cutEdgeAlphaMax: 1 },
      { sourceRect: [735, 507, 801, 517], alphaBounds: [169, 49, 561, 352], rootX: 351, rootY: 350, supports: [[231, 349], [471, 350]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-blue-drone',
    path: '/assets/openai/xeno-trials-v254/humanoid/blue-drone-walk-atlas-v254.png',
    sha256: 'd8491c861f717fc9bd72b2a294ae2c9ba8df1509fd292d594613af5b25e74771',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 451,
    transparentFraction: 0.812414805094401,
    lowAlphaMassFraction: 0.001977186406271334,
    action: 'walk',
    passive: null,
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v103/xeno-blueluminescent-drone.png',
      sha256: '0538301caab64c8f4269782d465d08f54d778f1718e83ac0bf06e72aa8e8f46c',
      width: 1021,
      height: 1540,
      rect: [0, 0, 1021, 1540],
      facing: -1,
      textureWidth: 1021,
      textureHeight: 1540,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/xeno-blueluminescent-drone.jpg',
      sha256: 'a315d91b49a83404ab960601bdcb2571a4cd59ec48963fba67ca342da8747c5b',
      sourceBatch: '270926',
    },
    profileId: 'pose-v103-import-xeno-blueluminescent-drone',
    edition: altered,
    sourceStatus: 'user-provided-qualified',
    cells: [
      { sourceRect: [0, 0, 769, 509], alphaBounds: [243, 27, 616, 476], rootX: 407, rootY: 474, supports: [[289, 473], [525, 474]], cutEdgeAlphaMax: 0 },
      { sourceRect: [769, 0, 767, 511], alphaBounds: [157, 27, 513, 480], rootX: 306, rootY: 478, supports: [[306, 478]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 509, 769, 515], alphaBounds: [225, 33, 612, 478], rootX: 389.5, rootY: 477, supports: [[266, 474], [513, 477]], cutEdgeAlphaMax: 0 },
      { sourceRect: [769, 511, 767, 513], alphaBounds: [191, 31, 529, 477], rootX: 342, rootY: 476, supports: [[342, 476]], cutEdgeAlphaMax: 1 },
    ]
  },
];
// Walk order alternates double support and single support. One complete
// stride is the sum of both contact spans in sheet coordinates.
const walkSteps = ['near-contact', 'near-support', 'far-contact', 'far-support'];
const phases = ['windup', 'contact', 'recovery'];
const limitations = [
  'four-key-poses-per-sheet-no-intermediate-drawings',
  'exact-existing-user-specimen-no-canon-one-to-one-certification',
  'existing-native-controls-only-no-new-weapon-or-power'
];

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254 = freeze(sheets.flatMap(sheet => {
  const { action, passive, cells, ...atlas } = sheet;
  const walking = action === 'walk';
  const editionQualification = sheet.edition === altered
    ? 'Pack 270926 Altered variant adapted from its own V103 neutral sprite.'
    : 'Pack 270926 user design adapted from its own V106 neutral sprite.';
  return cells.map((cell, index) => {
    const phase = walking ? null : phases[index] ?? null;
    const kind = walking ? 'walk' : phase ? 'pose' : passive;
    const key = walking ? 'walk-' + index : phase ? action + '-' + phase : passive;
    return {
      id: 'v254-' + sheet.fighterId + '-' + key,
      ...atlas, ...cell, variant: null, kind, action: phase ? action : null, phase,
      ...(walking ? { walkIndex: index, walkStep: walkSteps[index] } : {}),
      visualRevision: 254, canonExact: false, alphaThreshold: 16, supportAlphaMin: 128,
      sourceFacing: sheet.referenceSource.facing, sourceKind: 'user-provided-project-pose-adaptation',
      referenceWork: sheet.edition, referenceUrls: [], editionQualification, limitations
    };
  });
}));

export const XENO_TRIALS_PAINTED_HUMANOID_ASSETS_V254 = Object.freeze(sheets.map(sheet => sheet.path));
export const XENO_TRIALS_PAINTED_HUMANOID_PRODUCTION_V254 = Object.freeze({
  producedDrawings: XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254.length,
  producedPngs: sheets.length, normalInvocations: 14, qualityEdits: 40, excludedInitialQualityOutputs: 3
});
export const XENO_TRIALS_PAINTED_HUMANOID_REFUSALS_V254 = freeze([
  { fighterId: 'import-green-alien-king', profileId: 'pose-v106-import-green-alien-king',
    alternative: 'upright-stance', attemptedOnce: true, status: 'imagegen-rejected-no-output',
    code: 'moderation_blocked', category: 'other', stage: 'output', producedDrawings: 0, retryAttempted: false }
]);
