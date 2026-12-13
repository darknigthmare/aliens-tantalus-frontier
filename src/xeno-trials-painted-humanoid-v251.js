import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V250 as previous } from './xeno-trials-painted-humanoid-v250.js';

// Reuse the same supplied suits, facing and edition as the first four drawings
// for each specimen. Rectangles, foot anchors and stature are local to the new art.
const sheets = [
  {
    fighterId: "import-engineer-armorsuit",
    path: "/assets/openai/xeno-trials-v251/humanoid/engineer-armorsuit-light-low-atlas-v251.png",
    sha256: "4c31fda584a00551a7a71902c21647e8d150b20fbd746fc505beb305fbb67e53",
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 474,
    transparentFraction: 0.8566322326660156,
    lowAlphaMassFraction: 0.0012584807458983546,
    action: "light",
    passive: "low",
    cells: [
      { sourceRect: [0, 0, 750, 509], alphaBounds: [282, 13, 495, 489], rootX: 383.5, rootY: 487, supports: [[313, 487], [454, 483]], cutEdgeAlphaMax: 0 },
      { sourceRect: [750, 0, 786, 538], alphaBounds: [241, 18, 601, 489], rootX: 353.5, rootY: 487, supports: [[272, 487], [435, 484]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 509, 750, 515], alphaBounds: [279, 20, 512, 493], rootX: 400.0, rootY: 491, supports: [[316, 491], [484, 488]], cutEdgeAlphaMax: 0 },
      { sourceRect: [750, 538, 786, 486], alphaBounds: [244, 114, 495, 464], rootX: 364.5, rootY: 462, supports: [[277, 462], [452, 458]], cutEdgeAlphaMax: 0 },
    ]
  },
  {
    fighterId: "import-engineer-battlesuit",
    path: "/assets/openai/xeno-trials-v251/humanoid/engineer-battlesuit-light-low-atlas-v251.png",
    sha256: "8ce3a8496c68261d07362ee70f1cc86ca8c43f616a246f3ada7aa2719d9510f7",
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 471,
    transparentFraction: 0.835241953531901,
    lowAlphaMassFraction: 0.0020304256461553967,
    action: "light",
    passive: "low",
    cells: [
      { sourceRect: [0, 0, 736, 499], alphaBounds: [308, 10, 549, 479], rootX: 400.5, rootY: 478, supports: [[323, 476], [478, 478]], cutEdgeAlphaMax: 1 },
      { sourceRect: [736, 0, 800, 532], alphaBounds: [138, 10, 485, 479], rootX: 352.0, rootY: 478, supports: [[271, 476], [433, 478]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 499, 736, 525], alphaBounds: [300, 21, 541, 494], rootX: 403.0, rootY: 492, supports: [[319, 490], [487, 492]], cutEdgeAlphaMax: 0 },
      { sourceRect: [736, 532, 800, 492], alphaBounds: [210, 85, 502, 461], rootX: 363.5, rootY: 459, supports: [[277, 456], [450, 459]], cutEdgeAlphaMax: 0 },
    ]
  },
  {
    fighterId: "import-engineer-respirator",
    path: "/assets/openai/xeno-trials-v251/humanoid/engineer-respirator-heavy-low-atlas-v251.png",
    sha256: "f02df40593a30b5d12468261405168ae2371a73db127be69abacff3fd1ebc5b8",
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 479,
    transparentFraction: 0.8001639048258463,
    lowAlphaMassFraction: 0.0012500023610781516,
    action: "heavy",
    passive: "low",
    cells: [
      { sourceRect: [0, 0, 754, 509], alphaBounds: [252, 12, 607, 493], rootX: 420.5, rootY: 491, supports: [[291, 491], [550, 484]], cutEdgeAlphaMax: 1 },
      { sourceRect: [754, 0, 782, 539], alphaBounds: [172, 31, 666, 493], rootX: 368.5, rootY: 491, supports: [[209, 491], [528, 485]], cutEdgeAlphaMax: 0 },
      { sourceRect: [0, 509, 754, 515], alphaBounds: [239, 16, 572, 494], rootX: 408.5, rootY: 493, supports: [[292, 493], [525, 486]], cutEdgeAlphaMax: 1 },
      { sourceRect: [754, 539, 782, 485], alphaBounds: [212, 110, 542, 464], rootX: 371.0, rootY: 463, supports: [[257, 463], [485, 456]], cutEdgeAlphaMax: 1 },
    ]
  },
  {
    fighterId: "drive-v123-prometheus-engineer-chair-suit-v16",
    path: "/assets/openai/xeno-trials-v251/humanoid/drive-engineer-chair-suit-heavy-guard-atlas-v251.png",
    sha256: "736318c2c98d834389355b7fed21d62a6fcae2884dfcaf778eaca4b0912f96cb",
    sourceWidth: 1536,
    sourceHeight: 1024,
    statureHeight: 483,
    transparentFraction: 0.7951933542887369,
    lowAlphaMassFraction: 0.0018095563919277595,
    action: "heavy",
    passive: "guard",
    cells: [
      { sourceRect: [0, 0, 742, 514], alphaBounds: [233, 14, 568, 495], rootX: 408.0, rootY: 493, supports: [[291, 493], [525, 482]], cutEdgeAlphaMax: 1 },
      { sourceRect: [742, 0, 794, 510], alphaBounds: [145, 57, 591, 494], rootX: 355.0, rootY: 492, supports: [[203, 492], [507, 481]], cutEdgeAlphaMax: 1 },
      { sourceRect: [0, 514, 742, 510], alphaBounds: [203, 21, 554, 496], rootX: 390.5, rootY: 495, supports: [[260, 495], [521, 486]], cutEdgeAlphaMax: 1 },
      { sourceRect: [742, 510, 794, 514], alphaBounds: [234, 17, 530, 501], rootX: 389.0, rootY: 500, supports: [[288, 500], [490, 492]], cutEdgeAlphaMax: 1 },
    ]
  },
];
const phases = ['windup', 'contact', 'recovery'];
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

export const XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V251 = freeze(sheets.flatMap(sheet => {
  const { action, passive, cells, ...atlas } = sheet;
  const specimen = previous.find(row => row.fighterId === sheet.fighterId && row.variant === null);
  if (!specimen) throw new Error('Missing supplied humanoid reference for ' + sheet.fighterId);
  const { profileId, sourceFacing, referenceSource, sourceKind, sourceStatus, edition, editionQualification,
    referenceWork, referenceUrls, limitations, referenceOriginal } = specimen;
  return cells.map((cell, index) => {
    const phase = phases[index] ?? null;
    return {
      id: 'v251-' + sheet.fighterId + '-' + (phase ? action + '-' + phase : passive),
      ...atlas, ...cell, profileId, variant: null, kind: phase ? 'pose' : passive,
      action: phase ? action : null, phase, sourceFacing, visualRevision: 251, canonExact: false,
      alphaThreshold: 16, supportAlphaMin: 128, referenceSource, sourceKind, sourceStatus, edition,
      editionQualification, referenceWork, referenceUrls, limitations, ...(referenceOriginal && { referenceOriginal })
    };
  });
}));

export const XENO_TRIALS_PAINTED_HUMANOID_ASSETS_V251 = Object.freeze(sheets.map(sheet => sheet.path));
export const XENO_TRIALS_PAINTED_HUMANOID_PRODUCTION_V251 = Object.freeze({
  producedDrawings: 16, producedPngs: 4, normalInvocations: 4, qualityEdits: 7
});
export const XENO_TRIALS_PAINTED_HUMANOID_REFUSALS_V251 = Object.freeze([]);
