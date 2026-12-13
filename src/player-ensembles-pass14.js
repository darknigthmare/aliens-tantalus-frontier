// Local wardrobe studies based on the game's project artwork. The four
// archive records keep their own source requirements and their lock.
import { PLAYER_ENSEMBLE_PRESETS_PASS11, assembleEnsemblePass11 } from './player-ensembles-pass11.js';
import { getFieldEnsemblePass13 } from './player-ensembles-pass13.js';

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Measurements at alpha >= 128. Ends are exclusive. The fifth coordinate
// for a shoe is the opaque contact column on its lowest usable sole row.
// A raised or lined collar may cover the back of the neckline.
const sheets = {
  'boiler-legs': {
    sha256: '6d33567063fc5bd73a80044e9d64943534c126f011c67e063d09dd7e37c1c4db',
    parts: {
      'legs.pelvis': [30, 692, 349, 930],
      'legs.near.upper': [389, 653, 648, 950],
      'legs.near.lower': [721, 659, 851, 964],
      'legs.near.boot': [957, 782, 1224, 973, 1121],
      'legs.far.upper': [71, 960, 373, 1238],
      'legs.far.lower': [432, 956, 593, 1231],
      'legs.far.boot': [679, 1038, 928, 1224, 842],
      'legsLeft.pelvis': [30, 68, 350, 307],
      'legsLeft.near.upper': [382, 21, 646, 332],
      'legsLeft.near.lower': [708, 21, 846, 341],
      'legsLeft.near.boot': [929, 160, 1200, 354, 1030],
      'legsLeft.far.upper': [75, 346, 366, 633],
      'legsLeft.far.lower': [426, 342, 593, 619],
      'legsLeft.far.boot': [631, 451, 885, 634, 727]
    }
  },
  'boiler-upper': {
    sha256: '588703e38356cbddf77516b06d0ec1e10b69edf5b6bf01b17fff1f41489812f0',
    lined: {'upright': ['neck'], 'forward': ['neck'], 'compact': ['neck']},
    parts: {
      'torso.upright': [973, 46, 1224, 347, 1121, 94, 1017, 169],
      'torso.forward': [48, 373, 294, 671, 206, 437, 90, 489],
      'torso.compact': [332, 391, 624, 673, 546, 466, 406, 519],
      'arms.near.upper': [703, 377, 855, 690],
      'arms.near.fore': [1028, 381, 1207, 691],
      'arms.near.grip': [91, 707, 254, 948],
      'arms.near.service': [368, 707, 557, 974],
      'arms.far.upper': [688, 694, 862, 988],
      'arms.far.fore': [1020, 700, 1194, 987],
      'arms.far.grip': [62, 998, 236, 1222],
      'arms.far.service': [361, 998, 568, 1247]
    }
  },
  'relay-legs': {
    sha256: '24b957bf714994bb17cedc30cab2d88fb6a868fc50a15b23755b75eaf2af2a37',
    parts: {
      'legs.pelvis': [31, 692, 350, 928],
      'legs.near.upper': [389, 652, 653, 950],
      'legs.near.lower': [721, 657, 856, 968],
      'legs.near.boot': [957, 790, 1217, 985, 1116],
      'legs.far.upper': [70, 957, 374, 1239],
      'legs.far.lower': [427, 954, 596, 1231],
      'legs.far.boot': [683, 1053, 937, 1234, 843],
      'legsLeft.pelvis': [30, 68, 350, 305],
      'legsLeft.near.upper': [380, 19, 650, 333],
      'legsLeft.near.lower': [713, 22, 853, 341],
      'legsLeft.near.boot': [933, 171, 1202, 368, 1034],
      'legsLeft.far.upper': [71, 346, 367, 635],
      'legsLeft.far.lower': [427, 340, 594, 627],
      'legsLeft.far.boot': [638, 466, 887, 647, 733]
    }
  },
  'relay-upper': {
    sha256: '6b4de81421383cce3e5fc41a2389c7f9e49b2a235461c890a084d3c8008b97b5',
    lined: {'upright': ['neck', 'arm'], 'forward': ['neck', 'arm'], 'compact': ['neck', 'arm']},
    parts: {
      'torso.upright': [973, 31, 1233, 348, 1126, 81, 1012, 163],
      'torso.forward': [49, 363, 296, 668, 207, 428, 87, 485],
      'torso.compact': [332, 382, 624, 670, 546, 459, 402, 514],
      'arms.near.upper': [698, 380, 856, 686],
      'arms.near.fore': [1027, 385, 1207, 688],
      'arms.near.grip': [85, 707, 259, 950],
      'arms.near.service': [362, 707, 561, 975],
      'arms.far.upper': [687, 697, 861, 987],
      'arms.far.fore': [1018, 702, 1194, 990],
      'arms.far.grip': [60, 999, 238, 1226],
      'arms.far.service': [358, 998, 569, 1246]
    }
  },
  'rescue-legs': {
    sha256: '13925b98de3e0d9eb26c910cd2e5b8d32254c3b97aed1b6c37b98ed1038ba49b',
    parts: {
      'legs.pelvis': [28, 681, 350, 923],
      'legs.near.upper': [379, 648, 657, 942],
      'legs.near.lower': [712, 659, 879, 969],
      'legs.near.boot': [940, 789, 1228, 981, 1117],
      'legs.far.upper': [67, 949, 361, 1242],
      'legs.far.lower': [419, 949, 581, 1242],
      'legs.far.boot': [672, 1040, 976, 1234, 871],
      'legsLeft.pelvis': [31, 48, 348, 301],
      'legsLeft.near.upper': [369, 19, 647, 326],
      'legsLeft.near.lower': [707, 17, 878, 336],
      'legsLeft.near.boot': [915, 170, 1215, 368, 1020],
      'legsLeft.far.upper': [65, 332, 361, 636],
      'legsLeft.far.lower': [417, 330, 584, 635],
      'legsLeft.far.boot': [624, 454, 917, 641, 724]
    }
  },
  'rescue-upper': {
    sha256: 'c875310af2dbe98ef49a32e05e3fe6d532e2053d3017089d5b2330bac4a14f99',
    lined: {'upright': ['neck', 'arm'], 'forward': ['neck', 'arm'], 'compact': ['neck', 'arm']},
    parts: {
      'torso.upright': [970, 29, 1233, 348, 1125, 80, 1009, 162],
      'torso.forward': [46, 363, 298, 671, 208, 429, 85, 486],
      'torso.compact': [330, 381, 622, 675, 544, 459, 400, 516],
      'arms.near.upper': [703, 378, 854, 686],
      'arms.near.fore': [1028, 382, 1206, 691],
      'arms.near.grip': [86, 706, 257, 948],
      'arms.near.service': [366, 705, 560, 973],
      'arms.far.upper': [685, 696, 863, 986],
      'arms.far.fore': [1022, 700, 1196, 988],
      'arms.far.grip': [57, 999, 238, 1223],
      'arms.far.service': [355, 997, 570, 1250]
    }
  },
  'survey-legs': {
    sha256: 'ece8438131fa7974868cd6c1390c91aa3c68756ef2bb325a46ce0ad61eca1c2f',
    parts: {
      'legs.pelvis': [28, 692, 351, 932],
      'legs.near.upper': [384, 648, 653, 950],
      'legs.near.lower': [715, 658, 855, 968],
      'legs.near.boot': [954, 775, 1223, 977, 1119],
      'legs.far.upper': [66, 957, 372, 1240],
      'legs.far.lower': [425, 955, 599, 1232],
      'legs.far.boot': [681, 1030, 933, 1226, 839],
      'legsLeft.pelvis': [28, 69, 351, 309],
      'legsLeft.near.upper': [380, 18, 647, 331],
      'legsLeft.near.lower': [709, 21, 850, 345],
      'legsLeft.near.boot': [937, 147, 1208, 361, 1038],
      'legsLeft.far.upper': [66, 345, 368, 635],
      'legsLeft.far.lower': [419, 340, 596, 627],
      'legsLeft.far.boot': [630, 447, 886, 636, 727]
    }
  },
  'survey-upper': {
    sha256: '8eebf638e671b3ed0c9ad29bbe5f2974dc2e70d87070526f197530e7cad68ecc',
    lined: {'upright': ['neck'], 'forward': ['neck'], 'compact': ['neck']},
    parts: {
      'torso.upright': [958, 24, 1227, 347, 1116, 75, 1000, 169],
      'torso.forward': [45, 362, 296, 672, 206, 428, 85, 487],
      'torso.compact': [331, 377, 619, 675, 542, 456, 405, 512],
      'arms.near.upper': [697, 377, 855, 691],
      'arms.near.fore': [1023, 383, 1206, 691],
      'arms.near.grip': [88, 704, 260, 949],
      'arms.near.service': [366, 704, 564, 977],
      'arms.far.upper': [681, 696, 865, 991],
      'arms.far.fore': [1022, 700, 1195, 990],
      'arms.far.grip': [56, 998, 233, 1226],
      'arms.far.service': [356, 997, 564, 1250]
    }
  }
};

const variants = [
  ['watch', 'survey', 'Relevé de terrain', 'Veste de pluie à capuche, sangle de poitrine, cuisses matelassées et bottes à deux boucles.'],
  ['liaison', 'boiler', 'Combinaison de bord', 'Combinaison bleu gris en une pièce, col droit et chaussures de service.'],
  ['specialist', 'rescue', 'Secours en altitude', 'Coques rouge brique, plastron ivoire, gants sombres et bottes à semelles épaisses.'],
  ['technician', 'relay', 'Maintenance des relais', 'Gilet olive à bretelles, gants de travail, pantalon à poches et bottes lacées.']
];
const common = { collection: 'tantalus-pass14', rigType: 'echo9', cosmeticOnly: true, exact: false,
  sourceWork: 'Tantalus Frontier', sourceCharacter: 'Echo9', provenance: 'adapted-project-garment' };
const legs = {}, assets = [], items = [], presets = [];
const arms = new Map(), torsos = new Map();
function sheet(key, section) {
  const name = key + '-' + section;
  const { sha256 } = sheets[name];
  const asset = freeze({ ...common, id: 'player.echo9.ensembles-pass14.' + name,
    kind: 'costume-' + section + '-parts', imageKey: 'playerEnsemblePass14:' + name,
    path: '/assets/story/ensembles-pass14/' + name + '.png',
    sourceWidth: 1254, sourceHeight: 1254, width: 1254, height: 1254, sha256,
    visualStatus: 'adapted-separated-outfit-parts', pixelEditsAfterGeneration: false });
  assets.push(asset);
  return asset;
}
for (const [baseKey, key, name, description] of variants) {
  const { archiveId } = PLAYER_ENSEMBLE_PRESETS_PASS11.find(preset => preset.key === baseKey);
  const field = getFieldEnsemblePass13(archiveId);
  const slots = { helmet: null, mask: null, torso: null, arms: null, legs: null, back: null };
  for (const [slot, prefix] of Object.entries({ torso: 'Haut', arms: 'Manches et mains', legs: 'Pantalon et chaussures' })) {
    const label = prefix + ' · ' + name;
    slots[slot] = slot + '-tantalus-' + key + '-pass14';
    items.push({ ...common, slot, name: label, label, description, id: slots[slot] });
  }
  const upper = sheets[key + '-upper'], lower = sheets[key + '-legs'];
  const parts = assembleEnsemblePass11(upper.parts, lower.parts);
  const asset = sheet(key, 'upper');
  const torso = {};
  for (const [family, part] of Object.entries(parts.torso)) {
    const apertures = { ...part.apertures };
    for (const feature of upper.lined[family] || []) delete apertures[feature];
    torso[family] = { ...part, apertures, sleeveInFront: !apertures.arm };
  }
  torsos.set(slots.torso, freeze({ asset, parts: torso }));
  arms.set(slots.arms, freeze({ asset, parts: parts.arms }));
  legs[slots.legs] = { asset: sheet(key, 'legs'), parts: parts.legs, partsLeft: parts.legsLeft };
  const preset = { ...common, key, archiveId, id: 'tantalus-' + key + '-pass14', name, label: name, description, slots };
  const packed = name + ' · ' + field.pack;
  presets.push(preset, { ...preset, id: 'tantalus-' + key + '-field-pass14', label: packed, name: packed,
    description: description + ' ' + field.pack + '.', slots: { ...slots, back: field.slots.back } });
}

export const PLAYER_ENSEMBLE_ASSETS_PASS14 = freeze(assets);
export const PLAYER_ENSEMBLE_ITEMS_PASS14 = freeze(items);
export const PLAYER_ENSEMBLE_PRESETS_PASS14 = freeze(presets);
export const PLAYER_ENSEMBLE_LEGS_PASS14 = freeze(legs);
export const getEnsembleByArchivePass14 = (id, packed = false) =>
  presets.find(p => p.archiveId === id && Boolean(p.slots.back) === packed) || null;
export const getEnsembleArmsPass14 = id => arms.get(id) || null;
export function getEnsembleTorsoPass14(id, family = 'upright') {
  const kit = torsos.get(id);
  return kit && Object.hasOwn(kit.parts, family) ? { asset: kit.asset, part: kit.parts[family] } : null;
}
