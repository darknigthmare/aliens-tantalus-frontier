// The costume archive remains documentary. Only Echo9 can use these local studies.
import { PLAYER_ENSEMBLE_PRESETS_PASS14 } from './player-ensembles-pass14.js';

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Each row holds a distinct painted profile. The first four coordinates are
// exclusive alpha bounds (threshold 128), then the ear pivot and uniform scale.
const sheets = {
  survey: {
    name: 'Casquette à rabats', description: 'Toile écrue, visière courte, rabats souples sur la nuque.',
    sha256: 'db2f0fddf17656e14343a198c3d2ae820d55a49164154a9736e215ce2619f306',
    right: [401, 18, 884, 545, 547, 302, .44], left: [370, 668, 852, 1204, 706, 951, .44]
  },
  boiler: {
    name: 'Casquette de service', description: 'Sergé bleu gris, galon ton sur ton et bouton de laiton.',
    sha256: '7560a827bc9e7d5920dcb1b7245124ae60a566c9de8488a9d9b08bbfafd2326d',
    right: [142, 108, 1110, 502, 433, 654, .232], left: [144, 738, 1110, 1133, 819, 1284, .232]
  },
  rescue: {
    name: 'Casque de secours', description: 'Coque ivoire à bande vermillon et protège-oreilles rembourrés.',
    sha256: 'c209b8b01ec9189b9778e73a09aea61514f29dacb6e1770fa6d9dff380f9d2de',
    right: [364, 57, 909, 543, 534, 417, .374], left: [345, 684, 890, 1170, 720, 1044, .374]
  },
  relay: {
    name: 'Casquette à écouteur', description: 'Toile olive à liseré ocre, écouteur à témoin lumineux.',
    sha256: '0adef10f05899dfa0fa28d11fe398cada5633ef13b17602d5b87426bccdf57eb',
    right: [238, 46, 1015, 572, 490, 441, .31], left: [238, 673, 1016, 1200, 764, 1068, .31]
  }
};

function profile([x0, y0, x1, y1, x, y, fitScale], sourceFacing) {
  return { source: { x: x0 - 4, y: y0 - 4, width: x1 - x0 + 8, height: y1 - y0 + 8 },
    ear: { x, y }, fitScale, sourceFacing };
}

const common = { collection: 'tantalus-pass15', rigType: 'echo9', cosmeticOnly: true, exact: false,
  sourceWork: 'Tantalus Frontier', sourceCharacter: 'Echo9', provenance: 'adapted-project-garment' };
const parts = new Map(), assets = [], items = [];
const itemId = key => 'helmet-tantalus-' + key + '-pass15';
for (const [key, sheet] of Object.entries(sheets)) {
  const { name, description, sha256 } = sheet;
  const asset = freeze({ ...common, id: 'player.echo9.ensembles-pass15.' + key + '-head',
    kind: 'costume-head-parts', imageKey: 'playerEnsemblePass15:' + key + '-head',
    path: '/assets/story/ensembles-pass15/' + key + '-head.png',
    sourceWidth: 1254, sourceHeight: 1254, width: 1254, height: 1254, sha256,
    visualStatus: 'adapted-head-profiles', pixelEditsAfterGeneration: false });
  assets.push(asset);
  items.push({ ...common, slot: 'helmet', id: itemId(key), name, label: name, description });
  parts.set(itemId(key), freeze({ right: { asset, part: profile(sheet.right, 1) },
    left: { asset, part: profile(sheet.left, -1) } }));
}

export const PLAYER_ENSEMBLE_ASSETS_PASS15 = freeze(assets);
export const PLAYER_ENSEMBLE_ITEMS_PASS15 = freeze(items);
export const PLAYER_ENSEMBLE_PRESETS_PASS15 = freeze(PLAYER_ENSEMBLE_PRESETS_PASS14.map(base => {
  const { name: headLabel, description } = sheets[base.key];
  const name = base.name + ' · ' + headLabel;
  return { ...base, ...common, id: base.id.replace('-pass14', '-head-pass15'), name, label: name, headLabel,
    description: base.description + ' ' + description, slots: { ...base.slots, helmet: itemId(base.key) } };
}));
export const getEnsembleHeadPass15 = (id, facing = 1) => parts.get(id)?.[facing < 0 ? 'left' : 'right'] || null;
export const getEnsembleByArchivePass15 = (id, packed = false) =>
  PLAYER_ENSEMBLE_PRESETS_PASS15.find(p => p.archiveId === id && Boolean(p.slots.back) === packed) || null;
