import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_FRAMES_V254, XENO_TRIALS_PAINTED_ASSETS_V254,
  getXenoTrialsPaintedEntriesV254, getXenoTrialsPaintedNativePoseV254, getXenoTrialsPaintedPresentationV254,
  getXenoTrialsPaintedEnvelopeV254, getXenoTrialsPaintedFighterEnvelopeV254,
  drawXenoTrialsPaintedFrameV254 } from './xeno-trials-painted-atlas-v254.js';

// The cut between rows changes at x=748 on the APE sheet. Roots and
// supports are measured in each cell, independently of the full PNG.
const ape = {
  fighterId: 'import-wy-apesuit', profileId: 'pose-v106-import-wy-apesuit',
  path: '/assets/openai/xeno-trials-v260/podium/apesuit-v260.png',
  sha256: '9f6b6b42ac8df86c5623e479faec5d6e2c206ae7368cd7419b52f9dff2575ebe',
  sourceFacing: -1, statureHeight: 492,
  transparentFraction: 0.8190059661865234, lowAlphaMassFraction: 0.0014092661161477166,
  referenceSource: {
    path: '/assets/openai/sprites/static-import-v106/wy-apesuit.png',
    sha256: 'f5c943f4af8cfd9b3148774faafc1433f511b44f626857a2b803c51464d1bf24',
    width: 1102, height: 1427, rect: [0, 0, 1102, 1427],
    facing: -1, textureWidth: 1102, textureHeight: 1427
  },
  referenceOriginal: {
    path: '/assets/user/pack-v100/wy-apesuit.jpg',
    sha256: 'b05ce6330fac3549b1554c584f530175160f2eca0be3d2b5b2fc40a55cbb2137', sourceBatch: '270926'
  },
  edition: 'Pack 270926 — design utilisateur, simulation non canonique',
  editionQualification: 'Supplied Pack 270926 APE carrier and V106 neutral sprite, adapted for the existing Tantalus simulation.',
  cells: [
    { kind: 'select', sourceRect: [0, 0, 748, 500], alphaBounds: [289, 9, 472, 486],
      rootX: 383.5, rootY: 484, supports: [[321, 479], [446, 484]], cutEdgeAlphaMax: 2,
      pixelSha256: '501f6a0f49572ca6d4df476a02075c6906e6c55799f82d410942eee984b071ad' },
    { kind: 'intro', sourceRect: [748, 0, 788, 502], alphaBounds: [203, 16, 583, 484],
      rootX: 395, rootY: 482, supports: [[239, 482], [551, 482]], cutEdgeAlphaMax: 0,
      pixelSha256: '6358129bb219d91bb494f556c4a1a23ff9044c247f0c720077bc6969a92923a9' },
    { kind: 'victory', sourceRect: [0, 500, 748, 524], alphaBounds: [247, 15, 534, 508],
      rootX: 382.5, rootY: 507, supports: [[279, 504], [486, 507]], cutEdgeAlphaMax: 1,
      pixelSha256: 'febbda8e7366f83263d3dfb3523056162b27409f1a54b4df0180827b77904445' },
    { kind: 'victory-bonus', sourceRect: [748, 502, 788, 522], alphaBounds: [263, 18, 502, 506],
      rootX: 381.5, rootY: 504, supports: [[290, 502], [473, 504]], cutEdgeAlphaMax: 0,
      pixelSha256: 'c91fedff7700585435db053b3a6778f4bd819e327efe71994b033e46ff79e1ef' }
  ]
};
const hybrid = {
  fighterId: 'drive-v123-creature-resurrection-newborn-v2',
  profileId: 'pose-v123-drive-creature-resurrection-newborn-v2',
  path: '/assets/openai/xeno-trials-v260/podium/hybrid-v260.png',
  sha256: '6bbd17297bd6e07fe1dea99076eaf62fd675b97defacdd738141d00825609058',
  sourceFacing: 1, statureHeight: 493,
  transparentFraction: 0.8410453796386719, lowAlphaMassFraction: 0.0017589665592734783,
  referenceSource: {
    path: '/assets/user/drive-v123/enemies/creature-resurrection-newborn-v2.png',
    sha256: '60350fb7a6097a4986dea51b2b4211d6cddac065dc4df8753e22af3a244eb3fd',
    width: 1536, height: 1024, rect: [0, 0, 1536, 1024],
    facing: 1, textureWidth: 1536, textureHeight: 1024
  },
  edition: 'Alien Resurrection (1997)',
  editionQualification: 'V123 Altered Newborn, based solely on the supplied right-facing project sprite.',
  cells: [
    { kind: 'select', sourceRect: [0, 0, 768, 500], alphaBounds: [308, 7, 480, 487],
      rootX: 409.5, rootY: 485, supports: [[372, 485], [447, 474]], cutEdgeAlphaMax: 3 },
    { kind: 'intro', sourceRect: [768, 0, 768, 500], alphaBounds: [143, 24, 576, 482],
      rootX: 349, rootY: 480, supports: [[197, 472], [501, 480]], cutEdgeAlphaMax: 1 },
    { kind: 'victory', sourceRect: [0, 500, 768, 524], alphaBounds: [223, 16, 521, 511],
      rootX: 431.5, rootY: 509, supports: [[378, 509], [485, 501]], cutEdgeAlphaMax: 1 },
    { kind: 'guard', sourceRect: [768, 500, 768, 524], alphaBounds: [217, 40, 504, 506],
      rootX: 376, rootY: 504, supports: [[312, 504], [440, 494]], cutEdgeAlphaMax: 1 }
  ]
};

const policy = { revision: 260, prefix: '/assets/openai/xeno-trials-v260/podium/',
  actions: [], passiveKinds: ['guard', 'victory-bonus'] };
function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function admitSheet({ cells, ...atlas }) {
  return freeze(cells.map(cell => normalizeXenoTrialsPaintedFrameContractV241({
    id: 'v260-' + atlas.fighterId + '-' + cell.kind, ...atlas, ...cell,
    variant: null, action: null, phase: null, sourceWidth: 1536, sourceHeight: 1024,
    visualRevision: 260, canonExact: false, alphaThreshold: 16, supportAlphaMin: 128,
    referenceWork: atlas.edition, referenceUrls: [], sourceKind: 'user-provided-project-pose-adaptation',
    sourceStatus: 'source-qualified-project-adaptation',
    limitations: ['four-static-key-drawings-not-complete-animation',
      'exact-existing-user-specimen-no-canon-one-to-one-certification',
      'existing-native-controls-only-no-new-weapon-or-power']
  }, policy)).filter(Boolean));
}

export const XENO_TRIALS_PAINTED_APESUIT_FRAMES_V260 = admitSheet(ape);
export const XENO_TRIALS_PAINTED_HYBRID_FRAMES_V260 = admitSheet(hybrid);
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V260 = Object.freeze([
  ...XENO_TRIALS_PAINTED_APESUIT_FRAMES_V260, ...XENO_TRIALS_PAINTED_HYBRID_FRAMES_V260
]);
export const XENO_TRIALS_PAINTED_FRAMES_V260 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V260, ...XENO_TRIALS_PAINTED_FRAMES_V254
]);
export const XENO_TRIALS_PAINTED_ASSETS_V260 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V260.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V254
])]);

function admitted(fighter, art) {
  const frames = fighter?.id === ape.fighterId ? XENO_TRIALS_PAINTED_APESUIT_FRAMES_V260
    : fighter?.id === hybrid.fighterId ? XENO_TRIALS_PAINTED_HYBRID_FRAMES_V260 : null;
  if (!frames?.length || fighter.variant != null || !art) return null;
  const { profileId, referenceSource: source, referenceOriginal: original } = frames[0];
  const rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
  if (profileId !== art.profileId || source.path !== art.path || source.sha256 !== art.sha256
    || source.width !== art.sourceWidth || source.height !== art.sourceHeight || source.facing !== art.sourceFacing
    || !Array.isArray(rect) || rect.length !== 4 || !source.rect.every((value, i) => value === rect[i])
    || original && (art.sourceSha256 !== original.sha256 || art.originalPath !== original.path)) return null;
  return frames;
}

export function getXenoTrialsPaintedEntriesV260(fighter, art) {
  const previous = getXenoTrialsPaintedEntriesV254(fighter, art);
  return admitted(fighter, art)?.concat(previous) ?? previous;
}
export function getXenoTrialsPaintedAssetsV260(fighter = null, art = null) {
  if (!fighter) return [...XENO_TRIALS_PAINTED_ASSETS_V260];
  return [...new Set(getXenoTrialsPaintedEntriesV260(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))];
}

// Both victory drawings share the existing verdict clock. Pausing or
// skipping that clock cannot leave a detached salute on the next match.
export function getXenoTrialsPaintedPresentationV260(kind, id, variant = null, progress = 0) {
  if (id === ape.fighterId || id === hybrid.fighterId) {
    const frames = admitted({ id, variant }, getXenoTrialsArtV96(id, variant));
    if (frames && ['select', 'intro', 'victory', 'victory-bonus'].includes(kind)) {
      const bonus = kind === 'victory' && progress >= .6 && progress < 1
        && frames.find(frame => frame.kind === 'victory-bonus');
      return bonus || frames.find(frame => frame.kind === kind) || null;
    }
  }
  return getXenoTrialsPaintedPresentationV254(kind, id, variant);
}
export function getXenoTrialsPaintedNativePoseV260(fighter, art, options = {}) {
  if (fighter?.id === hybrid.fighterId && fighter.guard) {
    const frame = sampleXenoTrialsPaintedNativePoseV240(fighter, admitted(fighter, art), options);
    if (frame) return frame;
  }
  return getXenoTrialsPaintedNativePoseV254(fighter, art, options);
}
export const getXenoTrialsPaintedEnvelopeV260 = getXenoTrialsPaintedEnvelopeV254;
export const drawXenoTrialsPaintedFrameV260 = drawXenoTrialsPaintedFrameV254;

export function getXenoTrialsPaintedFighterEnvelopeV260(fighter, art, visibleHeight) {
  const previous = getXenoTrialsPaintedFighterEnvelopeV254(fighter, art, visibleHeight);
  const frames = admitted(fighter, art);
  if (!frames) return previous;
  // The camera already reserves the intro and first victory pose.
  const boxes = frames.filter(frame => frame.kind === 'guard' || frame.kind === 'victory-bonus')
    .map(frame => getXenoTrialsPaintedEnvelopeV260(frame, visibleHeight, fighter.facing)).filter(Boolean);
  if (previous) boxes.push(previous);
  return boxes.length ? { left: Math.min(...boxes.map(b => b.left)), right: Math.max(...boxes.map(b => b.right)),
    top: Math.max(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom)) } : null;
}
