// Each sheet pins one user's original Pack 270926 drawing and the corresponding
// V103 or V106 neutral sprite used for the four native poses. All coordinates
// below are measured independently, including both soles and the cut margins.
const design = 'Pack 270926 — design utilisateur, simulation non canonique';
const altered = 'Pack 270926 — adaptation Altered non canonique';
const sheets = [
  {
    fighterId: 'import-engineer-behemotsuit',
    path: '/assets/openai/xeno-trials-v253/humanoid/engineer-behemotsuit-heavy-guard-atlas-v253.png',
    sha256: 'd2bfdbd2a338ec4dafccd3baf5b29d8e3ae2c9414fb64099112c988782385144',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 468,
    transparentFraction: 0.7753486633300781,
    lowAlphaMassFraction: 0.0016460348218122975,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/engineer-behemotsuit.png',
      sha256: '43a10e3f3e0fc80f4a18af5efcec45aa2fda0b8012beb136590765855be9ff24',
      width: 1341,
      height: 1173,
      rect: [0, 0, 1341, 1173],
      facing: 1,
      textureWidth: 1341,
      textureHeight: 1173,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/engineer-behemotsuit.jpg',
      sha256: 'b48bd9097850a8f3cb96692cf91d5357ab8da5f7a10c0acb4cbd241accb670fb',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-engineer-behemotsuit',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 752, 502], alphaBounds: [218, 14, 609, 480], rootX: 360, rootY: 479, supports: [[249, 479], [471, 479]], cutEdgeAlphaMax: 1 },
      { sourceRect: [752, 0, 784, 523], alphaBounds: [141, 46, 628, 481], rootX: 335, rootY: 480, supports: [[173, 480], [497, 478]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 502, 752, 522], alphaBounds: [229, 22, 613, 492], rootX: 362.5, rootY: 490, supports: [[259, 490], [466, 489]], cutEdgeAlphaMax: 1 },
      { sourceRect: [752, 523, 784, 501], alphaBounds: [174, 42, 602, 470], rootX: 338, rootY: 468, supports: [[207, 468], [469, 468]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-engineer-original-space-jokey-variant',
    path: '/assets/openai/xeno-trials-v253/humanoid/engineer-original-space-jokey-variant-heavy-guard-atlas-v253.png',
    sha256: 'd66fc06181fd9274a3581de8e3ff5f4fed6b424d24c08fbc3fca64504d15b78b',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 486,
    transparentFraction: 0.8183333079020182,
    lowAlphaMassFraction: 0.001681442790516226,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/engineer-original-space-jokey-variant.png',
      sha256: 'e385a7d5d34cef3874570d36988d85e9aee4678ee550423a4b8b06fcbc1361ea',
      width: 1024,
      height: 1536,
      rect: [0, 0, 1024, 1536],
      facing: 1,
      textureWidth: 1024,
      textureHeight: 1536,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/engineer-original-space-jokey-variant.jpg',
      sha256: 'c0d47c7ed4af0742d0167fbe140b552091bfb381f0bdf8a5fd7e9b6c06751331',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-engineer-original-space-jokey-variant',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 717, 489], alphaBounds: [307, 8, 570, 471], rootX: 423, rootY: 469, supports: [[343, 469], [503, 465]], cutEdgeAlphaMax: 0 },
      { sourceRect: [717, 0, 819, 517], alphaBounds: [137, 15, 603, 471], rootX: 280.5, rootY: 469, supports: [[173, 469], [388, 466]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 489, 717, 535], alphaBounds: [304, 19, 581, 507], rootX: 436, rootY: 505, supports: [[341, 505], [531, 501]], cutEdgeAlphaMax: 0 },
      { sourceRect: [717, 517, 819, 507], alphaBounds: [162, 48, 468, 480], rootX: 308, rootY: 478, supports: [[199, 478], [417, 475]], cutEdgeAlphaMax: 0 },
    ]
  },
  {
    fighterId: 'import-engineer-wararmor',
    path: '/assets/openai/xeno-trials-v253/humanoid/engineer-wararmor-heavy-guard-atlas-v253.png',
    sha256: 'ccf24dba43f92809c935fed8e4caf2cf54157f2c3ec446b95f4eaf7e81c2b780',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 461,
    transparentFraction: 0.8204498291015625,
    lowAlphaMassFraction: 0.001496463421971734,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/engineer-wararmor.png',
      sha256: '93cc507c3cd7c05d9cbb28887cb55bb60db893e03f1bd43a6d59ea06757ddfdd',
      width: 1024,
      height: 1536,
      rect: [0, 0, 1024, 1536],
      facing: -1,
      textureWidth: 1024,
      textureHeight: 1536,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/engineer-wararmor.jpg',
      sha256: '7b6392b886daf0ebd5fc29db6ff93ecff78449db998683a4dd376fe28d8fee56',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-engineer-wararmor',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 728, 502], alphaBounds: [220, 18, 514, 474], rootX: 352.5, rootY: 472, supports: [[240, 469], [465, 472]], cutEdgeAlphaMax: 1 },
      { sourceRect: [728, 0, 808, 502], alphaBounds: [153, 34, 598, 473], rootX: 414.5, rootY: 471, supports: [[274, 467], [555, 471]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 502, 728, 522], alphaBounds: [223, 27, 534, 490], rootX: 365.5, rootY: 488, supports: [[243, 486], [488, 488]], cutEdgeAlphaMax: 1 },
      { sourceRect: [728, 502, 808, 522], alphaBounds: [256, 27, 569, 489], rootX: 402, rootY: 488, supports: [[280, 487], [524, 488]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-engineer-woman',
    path: '/assets/openai/xeno-trials-v253/humanoid/engineer-woman-light-guard-atlas-v253.png',
    sha256: 'ccefbf8a979f0a54704febe4d2f30a1e1cbfe096929334d66440aae81138e104',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 496,
    transparentFraction: 0.8114395141601562,
    lowAlphaMassFraction: 0.0016630536794566694,
    action: 'light',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/engineer-woman.png',
      sha256: '1516ee07daa2d7378732e5935a6451f6debbde552311943522296d6a9af77da1',
      width: 1114,
      height: 1412,
      rect: [0, 0, 1114, 1412],
      facing: 1,
      textureWidth: 1114,
      textureHeight: 1412,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/engineer-woman.jpg',
      sha256: '2b93fa71d2cad49d71ef8c54f92dc91aa02c3b51277edfef4c2f4b14df905a74',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-engineer-woman',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 728, 503], alphaBounds: [188, 14, 491, 496], rootX: 342.5, rootY: 495, supports: [[227, 495], [458, 488]], cutEdgeAlphaMax: 1 },
      { sourceRect: [728, 0, 808, 508], alphaBounds: [155, 33, 588, 498], rootX: 311, rootY: 496, supports: [[193, 496], [429, 488]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 503, 728, 521], alphaBounds: [194, 8, 502, 505], rootX: 345, rootY: 504, supports: [[233, 504], [457, 497]], cutEdgeAlphaMax: 1 },
      { sourceRect: [728, 508, 808, 516], alphaBounds: [164, 13, 496, 500], rootX: 329.5, rootY: 499, supports: [[205, 499], [454, 492]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-joe-battle',
    path: '/assets/openai/xeno-trials-v253/humanoid/joe-battle-heavy-guard-atlas-v253.png',
    sha256: '1b0016f8d9cb6a74b839240c8c2e28131a08fc146751bad0e0c54a8d5d2b5cce',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 465,
    transparentFraction: 0.8058522542317709,
    lowAlphaMassFraction: 0.0013933564417344944,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v103/synth-workingjoe-battle.png',
      sha256: '0d48c1824ae9fc62ec15fc62fa47e8ce48386c2482604e6be5af5aee8aaa53d9',
      width: 1024,
      height: 1536,
      rect: [0, 0, 1024, 1536],
      facing: -1,
      textureWidth: 1024,
      textureHeight: 1536,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/synth-workingjoe-battle.jpg',
      sha256: 'd3f78a822a8d379cf707cd72127bae25b9c95ded0edbb9dee1c90aafa6213fd5',
      sourceBatch: '270926',
    },
    profileId: 'pose-v103-import-synth-workingjoe-battle',
    edition: altered,
    sourceStatus: 'user-provided-qualified',
    cells: [
      { sourceRect: [0, 0, 732, 510], alphaBounds: [266, 26, 598, 487], rootX: 435.5, rootY: 485, supports: [[312, 485], [559, 485]], cutEdgeAlphaMax: 1 },
      { sourceRect: [732, 0, 804, 510], alphaBounds: [133, 36, 602, 487], rootX: 414.5, rootY: 485, supports: [[269, 485], [560, 484]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 510, 732, 514], alphaBounds: [245, 24, 585, 491], rootX: 417, rootY: 489, supports: [[283, 489], [551, 489]], cutEdgeAlphaMax: 1 },
      { sourceRect: [732, 510, 804, 514], alphaBounds: [239, 24, 576, 491], rootX: 414.5, rootY: 489, supports: [[285, 488], [544, 489]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-joe-hazmat',
    path: '/assets/openai/xeno-trials-v253/humanoid/joe-hazmat-heavy-guard-atlas-v253.png',
    sha256: '9cff51601d1fe484b163b768a31c58e078afbff5ad9cf0ebce8a3cdb114a070a',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 486,
    transparentFraction: 0.7898031870524088,
    lowAlphaMassFraction: 0.001762952937383215,
    action: 'heavy',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v103/synth-workingjoe-hazmat.png',
      sha256: '7aa651cff7b40f0b146a7643ec49e9b7949af276152ea8719431de3b8b2533e7',
      width: 1024,
      height: 1536,
      rect: [0, 0, 1024, 1536],
      facing: 1,
      textureWidth: 1024,
      textureHeight: 1536,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/synth-workingjoe-hazmat.jpg',
      sha256: 'ea8135e72da28144a0dc80bf285dd9d68015f8f0140841fe31c5237676e31f2f',
      sourceBatch: '270926',
    },
    profileId: 'pose-v103-import-synth-workingjoe-hazmat',
    edition: altered,
    sourceStatus: 'user-provided-qualified',
    cells: [
      { sourceRect: [0, 0, 762, 500], alphaBounds: [230, 31, 600, 481], rootX: 375, rootY: 480, supports: [[261, 480], [489, 478]], cutEdgeAlphaMax: 1 },
      { sourceRect: [762, 0, 774, 510], alphaBounds: [192, 25, 568, 481], rootX: 343, rootY: 480, supports: [[216, 480], [470, 478]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 500, 762, 524], alphaBounds: [259, 20, 555, 507], rootX: 388, rootY: 506, supports: [[283, 506], [493, 504]], cutEdgeAlphaMax: 1 },
      { sourceRect: [762, 510, 774, 514], alphaBounds: [206, 30, 512, 498], rootX: 350.5, rootY: 496, supports: [[233, 496], [468, 494]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: 'import-joe-tactical',
    path: '/assets/openai/xeno-trials-v253/humanoid/joe-tactical-light-guard-atlas-v253.png',
    sha256: '632729e89919d459c77f55354618c6ca4ef17d0f1cfcec85d064cc5adec17b83',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 472,
    transparentFraction: 0.8222211201985677,
    lowAlphaMassFraction: 0.0014321931766379224,
    action: 'light',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v103/synth-workingjoe-tactical.png',
      sha256: '50d2e6fecdaf64c7bdf8632431dfb0e85ccfed12b1452f5cca42fe805b85fc0c',
      width: 1024,
      height: 1535,
      rect: [0, 0, 1024, 1535],
      facing: -1,
      textureWidth: 1024,
      textureHeight: 1535,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/synth-workingjoe-tactical.jpg',
      sha256: 'd645f8238a8ed7f7920cd7f46bc1209c601d66e98ab249f1e0404f9d32dfe275',
      sourceBatch: '270926',
    },
    profileId: 'pose-v103-import-synth-workingjoe-tactical',
    edition: altered,
    sourceStatus: 'user-provided-qualified',
    cells: [
      { sourceRect: [0, 0, 740, 508], alphaBounds: [282, 18, 536, 489], rootX: 408, rootY: 487, supports: [[314, 486], [502, 487]], cutEdgeAlphaMax: 1 },
      { sourceRect: [740, 0, 796, 520], alphaBounds: [167, 17, 501, 488], rootX: 371, rootY: 487, supports: [[274, 486], [468, 487]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 508, 740, 516], alphaBounds: [282, 19, 522, 493], rootX: 405.5, rootY: 491, supports: [[318, 490], [493, 491]], cutEdgeAlphaMax: 1 },
      { sourceRect: [740, 520, 796, 504], alphaBounds: [245, 32, 504, 481], rootX: 377, rootY: 479, supports: [[284, 478], [470, 479]], cutEdgeAlphaMax: 0 },
    ]
  },
  {
    fighterId: 'import-synth-eloise',
    path: '/assets/openai/xeno-trials-v253/humanoid/synth-eloise-light-guard-atlas-v253.png',
    sha256: 'd2b6e741b9b819196b8682b4ff19202dcba1d871a4bde52789eda98ae543a115',
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 435,
    transparentFraction: 0.7676200866699219,
    lowAlphaMassFraction: 0.0017166630199474924,
    action: 'light',
    passive: 'guard',
    referenceSource: {
      path: '/assets/openai/sprites/static-import-v106/synth-eloise.png',
      sha256: '59c16d4b87a66e65d9e83a172a66a307bbfb8c5f0e536e0bf1cfc731f77d1dd3',
      width: 1024,
      height: 1536,
      rect: [0, 0, 1024, 1536],
      facing: -1,
      textureWidth: 1024,
      textureHeight: 1536,
    },
    referenceOriginal: {
      path: '/assets/user/pack-v100/synth-eloise.jpg',
      sha256: '45e5ba8f8043c6a16521360d494269bf7bbd85d7b97d7c13e05f479cbd087d40',
      sourceBatch: '270926',
    },
    profileId: 'pose-v106-import-synth-eloise',
    edition: design,
    sourceStatus: 'source-qualified-project-adaptation',
    cells: [
      { sourceRect: [0, 0, 671, 495], alphaBounds: [185, 37, 596, 458], rootX: 387, rootY: 457, supports: [[229, 448], [545, 457]], cutEdgeAlphaMax: 1 },
      { sourceRect: [671, 0, 865, 498], alphaBounds: [76, 39, 695, 460], rootX: 456.5, rootY: 458, supports: [[266, 448], [647, 458]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 495, 671, 529], alphaBounds: [185, 38, 584, 475], rootX: 386.5, rootY: 473, supports: [[236, 464], [537, 473]], cutEdgeAlphaMax: 1 },
      { sourceRect: [671, 498, 865, 526], alphaBounds: [240, 38, 665, 470], rootX: 454, rootY: 469, supports: [[291, 460], [617, 469]], cutEdgeAlphaMax: 0 },
    ]
  },
];
const phases = ['windup', 'contact', 'recovery'];
const limitations = [
  'four-static-key-drawings-not-complete-animation',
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

export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V253 = freeze(sheets.flatMap(sheet => {
  const { action, passive, cells, ...atlas } = sheet;
  const editionQualification = sheet.edition === altered
    ? 'Pack 270926 Altered variant adapted from its own V103 neutral sprite.'
    : 'Pack 270926 user design adapted from its own V106 neutral sprite.';
  return cells.map((cell, index) => {
    const phase = phases[index] ?? null;
    return {
      id: 'v253-' + sheet.fighterId + '-' + (phase ? action + '-' + phase : passive),
      ...atlas, ...cell, variant: null, kind: phase ? 'pose' : passive, action: phase ? action : null, phase,
      visualRevision: 253, canonExact: false, alphaThreshold: 16, supportAlphaMin: 128,
      sourceFacing: sheet.referenceSource.facing, sourceKind: 'user-provided-project-pose-adaptation',
      referenceWork: sheet.edition, referenceUrls: [], editionQualification, limitations
    };
  });
}));

export const XENO_TRIALS_PAINTED_HUMANOID_ASSETS_V253 = Object.freeze(sheets.map(sheet => sheet.path));
export const XENO_TRIALS_PAINTED_HUMANOID_PRODUCTION_V253 = Object.freeze({
  producedDrawings: XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V253.length,
  producedPngs: sheets.length, normalInvocations: 8, qualityEdits: 27
});
export const XENO_TRIALS_PAINTED_HUMANOID_REFUSALS_V253 = Object.freeze([]);
