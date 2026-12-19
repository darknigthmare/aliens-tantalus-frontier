// The operator can wear these outfits without claiming the historical uniform
// or changing the archive's lock, the equipped costume or any inventory item.
import { PLAYER_COSTUME_PARTS_V186 } from './player-costume-parts-v186.js';
import { PLAYER_COSTUME_PARTS_V187 } from './player-costume-parts-v187.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

const ensembles = [
  {
    key: 'watch', archiveId: 'franchise-walter', name: 'Quart de bord',
    description: 'Haut à capuche de Walter, pantalon anthracite et bottines lacées.',
    scope: 'Le haut reprend la tenue de bord documentée. Le pantalon et les bottines suivent la silhouette de bord du jeu.'
  },
  {
    key: 'liaison', archiveId: 'franchise-david8', name: 'Liaison de bord',
    description: 'Veste bleu nuit, passepoils bleus, boucle en laiton et bottines de cuir.',
    scope: 'Tenue de liaison conçue pour l’équipage du Tantalus. La tenue de bord de David 8 reste à documenter.'
  },
  {
    key: 'specialist', archiveId: 'franchise-fireteam-specialist', name: 'Secours extérieur',
    description: 'Veste ardoise, gants renforcés et bandes de signalisation orange.',
    scope: 'Tenue de secours du Tantalus. Les couleurs et les pièces de la variante Specialist restent à confirmer.'
  },
  {
    key: 'technician', archiveId: 'franchise-dark-descent-technician', name: 'Atelier mobile',
    description: 'Toile brune, gants de cuir, poches de travail et bandes jaunes.',
    scope: 'Tenue de maintenance du Tantalus. La tenue de terrain du technicien reste à documenter.'
  }
];

// Measured at alpha >= 128, right and bottom exclusive. The fifth boot
// coordinate locates an actual opaque sole pixel. Torso extras are the
// empty centres of the neck and arm openings. No PNG is altered at load.
const sheets = {
  'liaison-legs': {
    sha256: '88ce8c41524897c7595c840159cd0cef6a2953d59902849c82bf6e70bde98841',
    parts: {
      'legs.pelvis': [30, 693, 350, 929],
      'legs.near.upper': [390, 653, 649, 948],
      'legs.near.lower': [720, 659, 852, 967],
      'legs.near.boot': [957, 782, 1224, 976, 1118, 1],
      'legs.far.upper': [70, 960, 371, 1238],
      'legs.far.lower': [431, 956, 595, 1230],
      'legs.far.boot': [682, 1038, 929, 1226, 838, 1],
      'legsLeft.pelvis': [30, 69, 350, 307],
      'legsLeft.near.upper': [382, 21, 647, 331],
      'legsLeft.near.lower': [709, 22, 847, 342],
      'legsLeft.near.boot': [927, 160, 1199, 357, 1029],
      'legsLeft.far.upper': [73, 348, 366, 634],
      'legsLeft.far.lower': [425, 342, 594, 628],
      'legsLeft.far.boot': [630, 452, 883, 635, 726]
    }
  },
  'liaison-upper': {
    sha256: 'cbd7589b61a04111d5697f59759938f87eff21a8ad197c43e034d9a235d09773',
    parts: {
      'torso.upright': [974, 33, 1228, 346, 1123, 86, 1014, 165],
      'torso.forward': [49, 364, 292, 670, 205, 432, 87, 488],
      'torso.compact': [334, 382, 624, 671, 546, 460, 405, 514],
      'arms.near.upper': [705, 378, 854, 685],
      'arms.near.fore': [1028, 384, 1205, 689],
      'arms.near.grip': [92, 707, 254, 947],
      'arms.near.service': [369, 708, 556, 971],
      'arms.far.upper': [689, 695, 862, 985],
      'arms.far.fore': [1023, 701, 1191, 986],
      'arms.far.grip': [64, 998, 234, 1221],
      'arms.far.service': [362, 997, 567, 1246]
    }
  },
  'specialist-legs': {
    sha256: '0ee49a6a8bf5fc912919fa6b7e66eb71f8f00deae90f45e26f62ae52cd8d6cd9',
    parts: {
      'legs.pelvis': [28, 687, 357, 935],
      'legs.near.upper': [377, 646, 655, 950],
      'legs.near.lower': [711, 653, 859, 969],
      'legs.near.boot': [946, 778, 1224, 985, 1116],
      'legs.far.upper': [66, 952, 383, 1244],
      'legs.far.lower': [419, 955, 597, 1236],
      'legs.far.boot': [668, 1042, 946, 1235, 853],
      'legsLeft.pelvis': [28, 66, 354, 316],
      'legsLeft.near.upper': [376, 11, 648, 332],
      'legsLeft.near.lower': [703, 14, 852, 339],
      'legsLeft.near.boot': [929, 159, 1209, 373, 1033],
      'legsLeft.far.upper': [70, 335, 373, 635],
      'legsLeft.far.lower': [424, 340, 601, 629],
      'legsLeft.far.boot': [628, 454, 887, 641, 726]
    }
  },
  'specialist-upper': {
    sha256: 'a23a9ea8e69cad475ad73f3e8b409a04ecc000588ad5684ecdc6866709faca75',
    parts: {
      'torso.upright': [974, 35, 1230, 347, 1126, 90, 1016, 165],
      'torso.forward': [48, 366, 290, 669, 201, 433, 88, 487],
      'torso.compact': [332, 382, 615, 671, 540, 461, 406, 513],
      'arms.near.upper': [695, 379, 854, 681],
      'arms.near.fore': [1028, 383, 1205, 689],
      'arms.near.grip': [94, 706, 261, 950],
      'arms.near.service': [365, 705, 559, 972],
      'arms.far.upper': [687, 695, 861, 986],
      'arms.far.fore': [1022, 702, 1189, 986],
      'arms.far.grip': [63, 997, 236, 1222],
      'arms.far.service': [359, 997, 571, 1245]
    }
  },
  'technician-legs': {
    sha256: '04f3e0040e630794169d844f7a3e5e4cba475c27528d06577338b9ee6660379f',
    parts: {
      'legs.pelvis': [31, 694, 358, 931],
      'legs.near.upper': [390, 654, 653, 949],
      'legs.near.lower': [720, 661, 857, 969],
      'legs.near.boot': [959, 790, 1226, 988, 1123],
      'legs.far.upper': [72, 957, 373, 1238],
      'legs.far.lower': [423, 959, 598, 1234],
      'legs.far.boot': [682, 1051, 943, 1238, 842],
      'legsLeft.pelvis': [30, 69, 353, 309],
      'legsLeft.near.upper': [381, 23, 648, 330],
      'legsLeft.near.lower': [707, 23, 850, 342],
      'legsLeft.near.boot': [933, 156, 1207, 372, 1035],
      'legsLeft.far.upper': [74, 347, 366, 633],
      'legsLeft.far.lower': [424, 341, 598, 632],
      'legsLeft.far.boot': [640, 463, 893, 652, 738]
    }
  },
  'technician-upper': {
    sha256: '21b1c3b51f2c1285ec021f8c72395c67b51ae3ab8030df66f09a2e2ac0229e9e',
    parts: {
      'torso.upright': [973, 34, 1231, 349, 1125, 85, 1016, 163],
      'torso.forward': [49, 367, 293, 673, 207, 433, 93, 486],
      'torso.compact': [335, 381, 624, 673, 546, 460, 413, 503],
      'arms.near.upper': [699, 380, 853, 685],
      'arms.near.fore': [1028, 384, 1205, 687],
      'arms.near.grip': [92, 707, 257, 947],
      'arms.near.service': [367, 707, 558, 973],
      'arms.far.upper': [688, 697, 861, 985],
      'arms.far.fore': [1023, 703, 1191, 985],
      'arms.far.grip': [60, 997, 236, 1222],
      'arms.far.service': [361, 997, 570, 1247]
    }
  },
  'watch-legs': {
    sha256: 'dd13db928eae22fa4ac03919c20910f5dca67cdfbb00b832b40135e9d4f68544',
    parts: {
      'legs.pelvis': [30, 692, 350, 933],
      'legs.near.upper': [385, 656, 653, 948],
      'legs.near.lower': [717, 664, 853, 969],
      'legs.near.boot': [953, 795, 1219, 986, 1116],
      'legs.far.upper': [71, 960, 374, 1238],
      'legs.far.lower': [425, 960, 587, 1235],
      'legs.far.boot': [677, 1050, 947, 1237, 854],
      'legsLeft.pelvis': [31, 69, 348, 310],
      'legsLeft.near.upper': [380, 22, 647, 332],
      'legsLeft.near.lower': [707, 24, 845, 341],
      'legsLeft.near.boot': [928, 171, 1206, 370, 1032],
      'legsLeft.far.upper': [64, 347, 364, 635],
      'legsLeft.far.lower': [425, 342, 587, 632],
      'legsLeft.far.boot': [634, 466, 895, 649, 733]
    }
  }
};

function asset(name) {
  const [key, section] = name.split('-');
  return {
    id: 'player.echo9.ensembles-pass11.' + key + '.' + section,
    kind: 'costume-' + section + '-parts', rigType: 'echo9',
    imageKey: 'playerEnsemblePass11:' + key + ':' + section,
    path: '/assets/story/ensembles-pass11/' + name + '.png',
    sourceWidth: 1254, sourceHeight: 1254, width: 1254, height: 1254,
    sha256: sheets[name].sha256, sourceFacing: 1, exact: false,
    visualStatus: 'adapted-separated-outfit-parts', pixelEditsAfterGeneration: false,
    provenance: key === 'watch' ? 'project-v014-shipboard-silhouette-adaptation' : 'original-tantalus-uniform'
  };
}

// Keep the existing Echo9 rig. Map its landmarks once, at module load, to
// each piece's actual bounds. Use the independent left and right leg sheets.
function fit(template, [x, y, right, bottom, a, b, c, d]) {
  const [left, top, endX, endY] = template.alphaBounds;
  const width = right - x, height = bottom - y;
  const point = p => ({
    x: x + (p.x - left) * width / (endX - left),
    y: y + (p.y - top) * height / (endY - top)
  });
  const part = {
    alphaBounds: [x, y, right, bottom], alphaBoundsThreshold: 128, width,
    source: { x: x - 2, y: y - 2, width: width + 4, height: height + 4 },
    pivotMethod: 'Echo9 landmarks normalized to measured garment bounds'
  };
  if (template.joints) {
    part.joints = { near: point(template.joints.near), far: point(template.joints.far), waist: point(template.joints.waist) };
    part.apertures = { neck: { x: a, y: b }, arm: { x: c, y: d } };
  } else if (template.waist) {
    for (const key of ['waist', 'near', 'far', 'belt']) part[key] = point(template[key]);
  } else if (template.ankle) {
    part.sourceFacing = template.sourceFacing;
    const ankle = point(template.ankle);
    part.heel = point(template.heel);
    part.toe = point(template.toe);
    // A protruding heel on the right liaison boots belongs one row below
    // the forefoot. The two-point solver needs the forefoot, not the heel.
    if (b) {
      part.source.height -= b + 2;
      part.alphaBounds[3] -= b;
    }
    part.sole = part.distal = { x: a, y: part.alphaBounds[3] - 1 };
    // V129 and V128 place a flat sole 9 units ahead of and 11 below
    // the ankle. Project the template ankle onto that axis, preserving
    // the measured contact pixel and minimizing the registration shift.
    // Fitting X/Y independently otherwise pitches the toe into the deck.
    const forward = 9 * part.sourceFacing;
    const scale = ((a - ankle.x) * forward + (part.sole.y - ankle.y) * 11) / (9 ** 2 + 11 ** 2);
    part.ankle = part.proximal = { x: a - forward * scale, y: part.sole.y - 11 * scale };
    part.supportMethod = 'actual opaque bottom row';
  } else {
    part.proximal = point(template.proximal);
    part.distal = point(template.distal);
  }
  return part;
}

function seatSleeve(cap) {
  // Seat the round sleeve cap inside the shoulder aperture, including when
  // the forearm swings. Preserve the legacy atlas and all its landmarks.
  const inset = (cap.alphaBounds[3] - cap.alphaBounds[1]) / 8;
  return { ...cap, proximal: { ...cap.proximal, y: cap.proximal.y + inset } };
}

function assemble(measurements, template) {
  const parts = {};
  for (const [path, bounds] of Object.entries(measurements)) {
    const keys = path.split('.'), field = keys.pop();
    let target = parts, source = template;
    for (const key of keys) {
      target = target[key] ??= {};
      source = source[key];
    }
    const part = fit(source[field], bounds);
    target[field] = path === 'arms.near.upper' ? seatSleeve(part) : part;
    if (path.endsWith('.lower')) {
      // Tuck the hollow end of the shin under the thigh. This changes
      // only the atlas sampling window, leaving knee and foot poses alone.
      const tuck = Math.ceil((bounds[3] - bounds[1]) * .097);
      part.source.y += tuck;
      part.source.height -= tuck;
      part.alphaBounds[1] = part.source.y;
    }
  }
  return parts;
}

const itemId = (slot, key) => slot + '-tantalus-' + key + '-pass11';
const shared = { collection: 'tantalus-pass11', cosmeticOnly: true, exact: false,
  sourceWork: 'Tantalus Frontier', sourceCharacter: 'Echo9', provenance: 'tantalus-operator-ensemble' };
const watchUpper = PLAYER_COSTUME_PARTS_V187['walter-board-upper'];
const legTemplate = PLAYER_COSTUME_PARTS_V186['dark-descent-marine'];
export function assembleEnsemblePass11(upper, lower) {
  return freeze({ ...assemble(upper, watchUpper), ...assemble(lower, legTemplate) });
}
const legs = {}, torsos = new Map(), arms = new Map(), assets = [], items = [], presets = [];
for (const ensemble of ensembles) {
  const { key, name, description } = ensemble;
  const slots = { helmet: null, mask: null, torso: null, arms: null, legs: itemId('legs', key), back: null };
  const lowerName = key + '-legs', lowerAsset = asset(lowerName);
  const lower = assemble(sheets[lowerName].parts, legTemplate);
  legs[slots.legs] = { asset: lowerAsset, parts: lower.legs, partsLeft: lower.legsLeft };
  assets.push(lowerAsset);
  const labels = { legs: 'Pantalon et chaussures' };
  if (key === 'watch') {
    slots.torso = 'torso-walter-board-upper-v187';
    slots.arms = 'arms-walter-board-upper-v187';
    const upper = seatSleeve(watchUpper.arms.near.upper);
    arms.set(slots.arms, freeze({ asset: watchUpper.upperAsset,
      parts: { ...watchUpper.arms, near: { ...watchUpper.arms.near, upper } } }));
  } else {
    slots.torso = itemId('torso', key);
    slots.arms = itemId('arms', key);
    const upperName = key + '-upper', upperAsset = asset(upperName);
    const upper = assemble(sheets[upperName].parts, watchUpper);
    assets.push(upperAsset);
    torsos.set(slots.torso, freeze({ asset: upperAsset, parts: upper.torso }));
    arms.set(slots.arms, freeze({ asset: upperAsset, parts: upper.arms }));
    labels.torso = 'Haut';
    labels.arms = 'Manches et mains';
  }
  for (const [slot, prefix] of Object.entries(labels)) {
    const label = prefix + ' · ' + name;
    items.push({ ...shared, id: slots[slot], slot, name: label, label, description, rigType: 'echo9' });
  }
  presets.push({ ...shared, ...ensemble, id: 'tantalus-' + key + '-pass11', label: name, slots });
}

export const PLAYER_ENSEMBLE_ASSETS_PASS11 = freeze(assets);
export const PLAYER_ENSEMBLE_LEGS_PASS11 = freeze(legs);
export const PLAYER_ENSEMBLE_ITEMS_PASS11 = freeze(items);
export const PLAYER_ENSEMBLE_PRESETS_PASS11 = freeze(presets);
export const getEnsembleByArchivePass11 = id => presets.find(preset => preset.archiveId === id) || null;
export const getEnsembleArmsPass11 = id => arms.get(id) || null;
export function getEnsembleTorsoPass11(id, family = 'upright') {
  const kit = torsos.get(id);
  return kit && Object.hasOwn(kit.parts, family) ? { asset: kit.asset, part: kit.parts[family] } : null;
}
