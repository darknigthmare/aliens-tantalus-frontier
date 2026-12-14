import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { XENO_TRIALS_PAINTED_FRAMES_V260, XENO_TRIALS_PAINTED_ASSETS_V260,
  getXenoTrialsPaintedEntriesV260, getXenoTrialsPaintedPresentationV260 } from './xeno-trials-painted-atlas-v260.js';

// These plates only fill missing presentation slots. Combat sampling, camera
// envelopes for attacks and the V260 victory clock stay on the existing path.
export { getXenoTrialsPaintedNativePoseV260 as getXenoTrialsPaintedNativePoseV261,
  getXenoTrialsPaintedEnvelopeV260 as getXenoTrialsPaintedEnvelopeV261,
  getXenoTrialsPaintedFighterEnvelopeV260 as getXenoTrialsPaintedFighterEnvelopeV261,
  drawXenoTrialsPaintedFrameV260 as drawXenoTrialsPaintedFrameV261 } from './xeno-trials-painted-atlas-v260.js';

// The PNG dimensions describe the complete source. The alpha bounds and
// anatomical contacts are local to each measured crop, including stacked poses.
const sheets = [
  {
    fighterId: 'runner', profileId: 'castes-film_runner_alien3_1992',
    path: '/assets/openai/xeno-trials-v261/encore/runner-v261.png',
    sha256: 'afde49d419e242f36c8d77a73f313327cca271d9a6611506747e01430a648f6b',
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 563,
    transparentFraction: 0.7449220021565756, lowAlphaMassFraction: 0.0014342446846976672,
    referenceSource: {
      path: '/assets/user/castes-v87/film_runner_alien3_1992.png',
      sha256: 'f117c7ad0e6da9a02d3a4ce315066d75acfd67a909620f560ff6cd8c3d7b64b3',
      width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1
    },
    edition: 'Alien 3 (1992)',
    editionQualification: 'V87 user-supplied right-facing Runner sprite and its V240 light/select atlas, adapted for the original project presentation.',
    cells: [
      { kind: 'intro', sourceRect: [0, 0, 1536, 414], alphaBounds: [174, 18, 1363, 398],
        rootX: 826.5, rootY: 396, supports: [[406, 396], [712, 396], [929, 396], [1259, 395]], cutEdgeAlphaMax: 1,
        pixelSha256: '14b0f0ae99cd691ddef23c496b899c0115ae29c741cbc92b5d70bd8b7e23280d' },
      { kind: 'victory', sourceRect: [0, 414, 1536, 610], alphaBounds: [178, 18, 1317, 583],
        rootX: 823, rootY: 581, supports: [[437, 581], [894, 580], [1138, 581]], cutEdgeAlphaMax: 1,
        pixelSha256: '96bdb64dda3b2d9e93261559ef6b965877b4a65ac8b0418db7ac0c4417cea032' }
    ]
  },
  {
    fighterId: 'chrysalis', profileId: 'castes-game_avp_capcom_chrysalis',
    path: '/assets/openai/xeno-trials-v261/encore/chrysalis-v261.png',
    sha256: '96ab9cb3bbd2cb97fca17e78ee0d6ed8a15350f9dd1ae1bb9ecbe8221eb120b3',
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 970,
    transparentFraction: 0.6061833699544271, lowAlphaMassFraction: 0.0015638020188929323,
    referenceSource: {
      path: '/assets/openai/sprites/static-enemy-v93/game_avp_capcom_chrysalis.png',
      sha256: '616aeca6329e615cd42be6324d50de450d22b62d8950c7891acaf56e4a70abb7',
      width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1
    },
    referenceOriginal: Object.freeze({
      path: '/assets/user/castes-v87/game_avp_capcom_chrysalis.png',
      sha256: 'adfbb16a1a28996d4e0668b8be5c9ed66e105bd5f8e43f0e226b1deea1e46a8b'
    }),
    edition: 'Alien vs. Predator — Capcom (1994)',
    editionQualification: 'A victory pose adapted from the supplied V87 Chrysalis project illustration. V93 identifies the corresponding neutral model.',
    cells: [
      { kind: 'victory', sourceRect: [0, 0, 1536, 1024], alphaBounds: [86, 17, 1393, 989],
        rootX: 814, rootY: 987, supports: [[492, 987], [1136, 980]], cutEdgeAlphaMax: 1,
        pixelSha256: '5ab99fd8d92c73fd7968f1d84d1f3d6285c06f780a54a6601b58b4816f628be7' }
    ]
  },
  {
    fighterId: 'smasher', profileId: 'castes-game_avp_capcom_smasher',
    path: '/assets/openai/xeno-trials-v261/encore/smasher-v261.png',
    sha256: 'cd320d2359c438ff287db0a9f143460ac96fce87babf1ad6c09a73e34b440873',
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 941,
    transparentFraction: 0.7547448476155599, lowAlphaMassFraction: 0.002797142972508692,
    referenceSource: {
      path: '/assets/openai/sprites/static-enemy-v92/game_avp_capcom_smasher.png',
      sha256: '0efaa9b6afe6f817567725d7aae0b57c15093d1f68a8e480bb34ede566c7dee8',
      width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1
    },
    referenceOriginal: Object.freeze({
      path: '/assets/user/castes-v87/game_avp_capcom_smasher.png',
      sha256: '962806005136e2b82b1741cc77b4d9938886092dbd2c05fc2c45e7b5521bc96e'
    }),
    edition: 'Alien vs. Predator — Capcom (1994)',
    editionQualification: 'A victory pose adapted from the supplied V87 Smasher project illustration. V92 identifies the corresponding neutral model.',
    cells: [
      { kind: 'victory', sourceRect: [0, 0, 1536, 1024], alphaBounds: [117, 25, 1388, 968],
        rootX: 882.5, rootY: 966, supports: [[616, 966], [1149, 966]], cutEdgeAlphaMax: 1,
        pixelSha256: 'cd998e8e6daa38507ebb9dbcdd9bb6ba9495aad880d8c8f5fa57f0bd74246f63' }
    ]
  },
  {
    fighterId: 'burster', profileId: 'castes-game_afe_burster',
    path: '/assets/openai/xeno-trials-v261/encore/burster-v261.png',
    sha256: '1e7a83eeea1afe90f66929d3db8d6d345d6a4b50ef6a94864eb8a3c4a4650dd4',
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 932,
    transparentFraction: 0.7096443176269531, lowAlphaMassFraction: 0.0016939454649463476,
    referenceSource: {
      path: '/assets/user/castes-v87/game_afe_burster.png',
      sha256: 'b2db2418502099d9f2551434cf207ef72fe0a09dc68914fbc85e18705720ce13',
      width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1
    },
    edition: 'Aliens: Fireteam Elite (2021)',
    editionQualification: 'Victory based exclusively on the supplied V87 Burster model.',
    cells: [
      { kind: 'victory', sourceRect: [0, 0, 1536, 1024], alphaBounds: [97, 39, 1498, 973],
        rootX: 720.5, rootY: 971, supports: [[258, 966], [1183, 971]], cutEdgeAlphaMax: 1,
        pixelSha256: '052bc8e7ba9b222cd20796610c45a73bc1c92db5ea62be97484c573a5e9e6998' }
    ]
  },
  {
    fighterId: 'mire-v210-praetorian-avp', profileId: 'design-v210-praetorian-avp',
    path: '/assets/openai/xeno-trials-v261/encore/praetorian-v261.png',
    sha256: 'c5256a33db78a4349326fd772f1792091d0938204aa8c95304eda3c9f781bc65',
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 779,
    transparentFraction: 0.6798508961995443, lowAlphaMassFraction: 0.0012220918614273906,
    referenceSource: {
      path: '/assets/openai/xeno-trials-v210/research/guard-plates.png',
      sha256: 'be30e31d315fe6fd7bd96c25fa1777b381aed5c56ab8659586988a886e4165ea',
      width: 1261, height: 1247, rect: [34, 23, 462, 536], facing: 1
    },
    edition: 'MIRE · Interprétation originale',
    editionQualification: 'Original MIRE model from the first neutral V210 cell and the V240 pose sheet. This drawing uses the project sentinel design.',
    cells: [
      { kind: 'select', sourceRect: [0, 0, 768, 1024], alphaBounds: [71, 146, 676, 894],
        rootX: 404.5, rootY: 893, supports: [[205, 893], [604, 886]], cutEdgeAlphaMax: 1,
        pixelSha256: '61badefc6d9046c1a2eabb0daa0774d93cd93f6900a136a8e39cef2fa7d2deb8' },
      { kind: 'victory', sourceRect: [768, 0, 768, 1024], alphaBounds: [84, 115, 724, 896],
        rootX: 427.5, rootY: 894, supports: [[251, 894], [604, 887]], cutEdgeAlphaMax: 0,
        pixelSha256: '166bcf4b206fbdf38f0cad7ea10567cca7333e5ca014cb3a8411e26675ef8c31' }
    ]
  }
];

const policy = { revision: 261, prefix: '/assets/openai/xeno-trials-v261/encore/', actions: [], passiveKinds: [] };
function admit({ cells, ...sheet }) {
  return cells.map(cell => normalizeXenoTrialsPaintedFrameContractV241({
    ...sheet, ...cell, id: 'v261-' + sheet.fighterId + '-' + cell.kind, variant: null, action: null, phase: null,
    visualRevision: 261, canonExact: false, alphaThreshold: 16, supportAlphaMin: 128,
    supports: Object.freeze(cell.supports.map(point => Object.freeze(point))),
    referenceWork: sheet.edition, referenceUrls: Object.freeze([]),
    sourceKind: 'user-provided-project-pose-adaptation', sourceStatus: 'source-qualified-project-adaptation',
    limitations: Object.freeze(['static-presentation-keys', 'no-canon-one-to-one-certification'])
  }, policy)).filter(Boolean);
}

export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V261 = Object.freeze(sheets.flatMap(admit));
export const XENO_TRIALS_PAINTED_FRAMES_V261 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V261, ...XENO_TRIALS_PAINTED_FRAMES_V260
]);
export const XENO_TRIALS_PAINTED_ASSETS_V261 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V261.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V260
])]);

const byFighter = new Map();
for (const frame of XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V261) {
  if (!byFighter.has(frame.fighterId)) byFighter.set(frame.fighterId, []);
  byFighter.get(frame.fighterId).push(frame);
}
function admitted(fighter, art) {
  const rows = byFighter.get(fighter?.id);
  if (!rows || !art || fighter.variant != null) return null;
  const { profileId, referenceSource: source, referenceOriginal: original } = rows[0];
  // For a MIRE sheet the neutral art reports cell dimensions, not texture
  // dimensions. Pin the exact cell so editions sharing a PNG cannot alias.
  const rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
  if (profileId !== art.profileId || source.path !== art.path || source.facing !== art.sourceFacing
    || source.rect[2] !== art.sourceWidth || source.rect[3] !== art.sourceHeight
    || !Array.isArray(rect) || rect.length !== 4 || !source.rect.every((n, i) => rect[i] === n)
    || (art.sha256 !== undefined && art.sha256 !== source.sha256)
    || (original && (original.path !== art.originalPath
      || (art.sourceSha256 !== undefined && art.sourceSha256 !== original.sha256)))) return null;
  return rows;
}

export function getXenoTrialsPaintedEntriesV261(fighter, art) {
  const prior = getXenoTrialsPaintedEntriesV260(fighter, art);
  return admitted(fighter, art)?.concat(prior) ?? prior;
}
export function getXenoTrialsPaintedAssetsV261(fighter = null, art = null) {
  if (!fighter) return [...XENO_TRIALS_PAINTED_ASSETS_V261];
  return [...new Set(getXenoTrialsPaintedEntriesV261(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))];
}
export function getXenoTrialsPaintedPresentationV261(kind, id, variant = null, progress = 0) {
  if (byFighter.has(id)) {
    const rows = admitted({ id, variant }, getXenoTrialsArtV96(id, variant));
    const plate = rows?.find(row => row.kind === kind);
    if (plate) return plate;
  }
  return getXenoTrialsPaintedPresentationV260(kind, id, variant, progress);
}
