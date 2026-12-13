// Original cosmetic layers for the four Tantalus ensembles. The historic
// catalogue keeps its own IDs and source requirements. No inventory changes.
import { PLAYER_ENSEMBLE_PRESETS_PASS11, assembleEnsemblePass11 } from './player-ensembles-pass11.js';

export const PLAYER_PACK_ASSET_PASS13 = Object.freeze({
  id: 'player.echo9.ensembles-pass13.packs', kind: 'costume-back-parts', rigType: 'echo9',
  imageKey: 'playerEnsemblePass13:packs', path: '/assets/story/ensembles-pass13/packs.png',
  sourceWidth: 1254, sourceHeight: 1254, width: 1254, height: 1254,
  sha256: '79817bf9bd906d4fef25348b43459753c7f3d1f7fa03e92a268c7492f54e4bbc',
  visualStatus: 'adapted-separated-outfit-parts', pixelEditsAfterGeneration: false,
  provenance: 'original-tantalus-field-pack'
});

// Alpha >= 128 bounds, exclusive right/bottom edges. Each measured mount
// sits in the padded edge touching the wearer. The source faces right.
// Preserve aspect ratio in both directions and let the rig apply spine lean.
const rows = {
  watch: ['Sac de quart', 'Toile graphite et passepoil clair.', [164, 18, 448, 580], [427, 145], 63],
  liaison: ['Sacoche de liaison', 'Cuir bleu nuit, fermoir et grille en laiton.', [774, 20, 1057, 577], [1035, 146], 60],
  specialist: ['Caisse de secours', 'Coque ardoise et protections orange.', [169, 643, 449, 1224], [426, 775], 68],
  technician: ['Sac d’atelier', 'Toile brune roulée, poche et boucles de laiton.', [748, 630, 1061, 1220], [1036, 767], 65]
};
const packs = new Map(), items = [];
export const PLAYER_FIELD_PRESETS_PASS13 = Object.freeze(PLAYER_ENSEMBLE_PRESETS_PASS11.map(base => {
  const [label, description, bounds, [x, y], height] = rows[base.key];
  const [left, top, right, bottom] = bounds;
  const id = 'back-tantalus-' + base.key + '-pass13';
  const scale = height / (bottom - top);
  const part = Object.freeze({
    source: Object.freeze({ x: left - 3, y: top - 3, width: right - left + 6, height: bottom - top + 6 }),
    alphaBounds: Object.freeze(bounds), alphaBoundsThreshold: 128,
    mount: Object.freeze({ x, y }), sourceFacing: 1, scaleX: scale, scaleY: scale
  });
  packs.set(id, Object.freeze({ asset: PLAYER_PACK_ASSET_PASS13, part }));
  items.push(Object.freeze({ id, name: label, label, slot: 'back', description, collection: 'tantalus-pass13',
    sourceWork: 'Tantalus Frontier', sourceCharacter: 'Echo9', rigType: 'echo9', cosmeticOnly: true,
    exact: false, provenance: PLAYER_PACK_ASSET_PASS13.provenance }));
  const name = base.name + ' · Terrain';
  return Object.freeze({ ...base, id: 'tantalus-' + base.key + '-field-pass13', name, label: name,
    collection: 'tantalus-pass13', pack: label, description: label + '. ' + description,
    slots: Object.freeze({ ...base.slots, back: id }) });
}));
export const PLAYER_PACK_ITEMS_PASS13 = Object.freeze(items);
export const getPlayerPackPass13 = id => packs.get(id) || null;
export const getFieldEnsemblePass13 = archiveId =>
  PLAYER_FIELD_PRESETS_PASS13.find(kit => kit.archiveId === archiveId) || null;

// Civilian study from the supplied Liaison sheets. Measurements refer to
// this revision only. The colour, silhouette and footwear combine details
// described separately by the designer, not a proven single screen outfit.
const stewardParts = assembleEnsemblePass11({
  'torso.upright': [969, 55, 1227, 345, 1108, 72, 1015, 166],
  'torso.forward': [47, 380, 290, 670, 180, 405, 88, 488],
  'torso.compact': [332, 402, 619, 674, 530, 441, 405, 514],
  'arms.near.upper': [704, 376, 852, 684],
  'arms.near.fore': [1028, 383, 1207, 688],
  'arms.near.grip': [91, 705, 255, 948],
  'arms.near.service': [368, 706, 557, 974],
  'arms.far.upper': [688, 696, 862, 986],
  'arms.far.fore': [1023, 701, 1191, 987],
  'arms.far.grip': [63, 999, 234, 1222],
  'arms.far.service': [361, 998, 568, 1248]
}, {
  'legs.pelvis': [27, 693, 351, 934],
  'legs.near.upper': [384, 653, 649, 951],
  'legs.near.lower': [718, 658, 851, 968],
  'legs.near.boot': [949, 790, 1222, 969, 1109],
  'legs.far.upper': [69, 962, 370, 1238],
  'legs.far.lower': [430, 959, 593, 1228],
  'legs.far.boot': [672, 1057, 930, 1220, 815],
  'legsLeft.pelvis': [26, 69, 350, 310],
  'legsLeft.near.upper': [380, 22, 646, 333],
  'legsLeft.near.lower': [710, 20, 845, 344],
  'legsLeft.near.boot': [931, 171, 1195, 351, 1027],
  'legsLeft.far.upper': [72, 348, 366, 636],
  'legsLeft.far.lower': [426, 344, 594, 629],
  'legsLeft.far.boot': [631, 471, 878, 632, 724]
});

const stewardAsset = (section, sha256) => Object.freeze({
  ...PLAYER_PACK_ASSET_PASS13, id: 'player.echo9.ensembles-pass13.steward-' + section,
  kind: 'costume-' + section + '-parts', imageKey: 'playerEnsemblePass13:steward-' + section,
  path: '/assets/story/ensembles-pass13/steward-' + section + '.png',
  provenance: 'tantalus-liaison-shipboard-study', sha256
});
const upper = stewardAsset('upper', '817a17e4fb6f4a5648e7be650d5c5f7400ea38d22f1d6c360a23068c5afec5dc');
const lower = stewardAsset('legs', '83c92a8823bfc8df1d7875fa459a417e8cae3b9f27bcd4b35e39daaa1ade99bc');
export const PLAYER_ENSEMBLE_ASSETS_PASS13 = Object.freeze([PLAYER_PACK_ASSET_PASS13, upper, lower]);
const civilian = { cosmeticOnly: true, exact: false, collection: 'tantalus-pass13', rigType: 'echo9',
  sourceWork: 'Tantalus Frontier', sourceCharacter: 'Echo9', provenance: upper.provenance };
export const STEWARD_PRESET_PASS13 = Object.freeze({
  ...civilian, id: 'tantalus-steward-pass13', key: 'steward', archiveId: 'franchise-david8',
  name: 'Intendance de bord', label: 'Intendance de bord',
  description: 'Veste vert foncé à col officier, pantalon court et sandales. Étude inspirée des tenues civiles de Prometheus.',
  slots: Object.freeze({ helmet: null, mask: null, torso: 'torso-tantalus-steward-pass13',
    arms: 'arms-tantalus-steward-pass13', legs: 'legs-tantalus-steward-pass13', back: null })
});
const slots = STEWARD_PRESET_PASS13.slots;
export const STEWARD_ITEMS_PASS13 = Object.freeze(Object.entries({
  torso: 'Veste d’intendance', arms: 'Manches d’intendance', legs: 'Pantalon court et sandales'
}).map(([slot, name]) => Object.freeze({ ...civilian, id: slots[slot], name, label: name, slot,
  description: STEWARD_PRESET_PASS13.description })));
export const STEWARD_LEGS_PASS13 = Object.freeze({
  [slots.legs]: Object.freeze({ asset: lower, parts: stewardParts.legs, partsLeft: stewardParts.legsLeft })
});
const sleeves = Object.freeze({ asset: upper, parts: stewardParts.arms });
export const getStewardArmsPass13 = id => id === slots.arms ? sleeves : null;
export const getStewardTorsoPass13 = (id, family) => id === slots.torso && Object.hasOwn(stewardParts.torso, family)
  ? { asset: upper, part: stewardParts.torso[family] } : null;
