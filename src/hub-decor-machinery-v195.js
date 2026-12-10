import { DROPSHIP_HANGAR_ART_V55 } from './hub-art-runtime-v55.js';

/** Complete source-specific machinery silhouettes, rather than a metal skin
 * over an unrelated object. Donor designs/proportions are reconstructed;
 * authored contacts, capacities, colliders and saves remain native. */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const rect = (x, y, w, h) => ({ x, y, w, h });
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
const finite = value => Number.isFinite(value);
const prefix = '/assets/openai/hub/fidelity-v195/';
export const HUB_DECOR_MACHINERY_ASSETS_V195 = freeze([
  { id: 'machinery-industrial', path: `${prefix}machinery-industrial.png`, width: 2172, height: 724,
    sha256: '4ba9c38f1b4b4dfb99dfd0ada1ab8658aa219e9db7fafbc1be24bbbd78c2b27e', exact: false },
  { id: 'machinery-habitat', path: `${prefix}machinery-habitat.png`, width: 2172, height: 724,
    sha256: 'e6519a039619db863fc109b71a7224b25b7d16a02016e91051f9b0705e6dc89b', exact: false },
  { id: 'machinery-utility', path: `${prefix}machinery-utility.png`, width: 2172, height: 724,
    sha256: '7ebef603974e3d528bbe92e7d1fe7067abb655494f2e4998bf3fb564946b8e11', exact: false },
  { id: 'machinery-utility-oblique', path: `${prefix}machinery-utility-oblique.png`, width: 2172, height: 724,
    sha256: '1cf5c0bdadefc09fb02720fc0dd2609b1657dd771028cbd1372239d3d880a09c', exact: false },
  { id: 'torrens-walls', path: '/assets/openai/hub/fidelity-v194/torrens-walls.png', width: 1774, height: 887,
    sha256: '7b323e897b9889a93e5cc0be700725d8bdbfadf4f625556d78b4c4b09d66f07d', exact: false },
  { id: 'sevastopol-services', path: '/assets/openai/hub/fidelity-v194/sevastopol-services.png', width: 1254, height: 1254,
    sha256: 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3', exact: false }
]);
const cell = (assetId, source, footSourceY, reference, extra = {}) => ({ assetId, source, footSourceY,
  reference, projection: 'strict-frontal-elevation', exact: false, canonExact: false, ...extra });
export const HUB_DECOR_MACHINERY_V195 = freeze({
  schema: 195, cells: {
    reactor: cell('machinery-industrial', rect(28, 176, 433, 491), 489, 'brad-wright-lobby-tower-engineering',
      { adaptation: 'compact-tantalus-power-service-column;not-a-canonical-reactor-model' }),
    scrubber: cell('machinery-industrial', rect(501, 196, 689, 471), 468, 'brad-wright-lobby-tower-habitation',
      { adaptation: 'compact-three-core-air-treatment-machine' }),
    booth: cell('machinery-industrial', rect(1222, 192, 946, 476), 474, 'tunde-glover-actual-game-gemini-kiosk',
      { adaptation: 'unbranded-frontal-operations-booth;native-catwalk-is-separate' }),
    bunk: cell('machinery-habitat', rect(32, 76, 705, 570), 568, 'liam-tart-personal-scifi-bunk-room',
      { interiors: [rect(136, 108, 480, 145), rect(136, 331, 480, 145)],
        adaptation: 'two-berth-tantalus-arrangement;personal-reference-not-shipped-alien-prop' }),
    quarantine: cell('machinery-habitat', rect(768, 82, 507, 565), 563, 'brad-wright-hospital-paintover-02',
      { interiors: [rect(104, 93, 348, 419)],
        silhouette: [[72,0],[432,0],[507,76],[507,530],[486,565],[18,565],[0,530],[0,76]],
        adaptation: 'empty-isolation-unit-from-clinical-surround-design;function-and-hidden-interior-reconstructed' }),
    counter: cell('machinery-habitat', rect(1315, 313, 841, 333), 331, 'tunde-glover-actual-game-marshal-hq-desk',
      { surface: rect(4, 94, 833, 3), occupied: true,
        silhouette: [[197,0],[634,0],[671,18],[744,18],[787,89],[841,94],[841,333],[0,333],[0,94],[54,89],[96,22],[163,22]],
        adaptation: 'frontal-tantalus-armory-counter;marshal-desk-role-adapted' }),
    cylinder: cell('machinery-utility', rect(238, 10, 206, 699), 697, 'tunde-engineering-hardware-and-asc-nostromo-services'),
    'cable-spool': cell('machinery-utility', rect(652, 79, 573, 630), 628, 'tunde-engineering-hardware-and-asc-nostromo-services'),
    'hose-reel': cell('machinery-utility', rect(1428, 98, 548, 537), 535, 'tunde-engineering-hardware-and-asc-nostromo-services'),
    'cylinder-oblique': cell('machinery-utility-oblique', rect(208, 8, 225, 705), 703, 'tunde-engineering-hardware-and-asc-nostromo-services', { projection: 'parallel-oblique', projectionDxPerY: 19 / 12 }),
    'cable-spool-oblique': cell('machinery-utility-oblique', rect(625, 62, 597, 650), 648, 'tunde-engineering-hardware-and-asc-nostromo-services', { projection: 'parallel-oblique', projectionDxPerY: 19 / 12 }),
    'hose-reel-oblique': cell('machinery-utility-oblique', rect(1408, 83, 576, 554), 552, 'tunde-engineering-hardware-and-asc-nostromo-services', { projection: 'parallel-oblique', projectionDxPerY: 19 / 12 }),
    'torrens-triple-console': cell('torrens-walls', rect(255, 370, 409, 231), 231, 'liam-tart-torrens-cryowalls-01'),
    'torrens-top-crt': cell('torrens-walls', rect(393, 58, 136, 88), 88, 'liam-tart-torrens-cryowalls-01'),
    'torrens-cabinet': cell('torrens-walls', rect(393, 609, 134, 109), 109, 'liam-tart-torrens-cryowalls-01'),
    'torrens-four-lobe': cell('torrens-walls', rect(891, 58, 859, 768), 768, 'liam-tart-torrens-cryowalls-02',
      { silhouette: [[360,0],[490,0],[490,28],[720,28],[795,65],[855,150],[859,650],[810,740],
        [740,768],[95,768],[30,730],[0,650],[0,150],[60,60],[125,28],[360,28]] }),
    'sevastopol-service-bay': cell('sevastopol-services', rect(115, 243, 1026, 844), 844, 'tunde-glover-scrapbook-02-top-middle'),
    'support-cap': cell('machinery-industrial', rect(1344, 194, 682, 13), 13, 'project-support-from-actual-booth-canopy')
  },
  rearFamilies: {
    command: ['torrens-triple-console', 'torrens-top-crt'],
    industrial: ['sevastopol-service-bay', 'sevastopol-service-bay'],
    habitat: ['torrens-cabinet', 'torrens-cabinet'],
    clinical: ['torrens-four-lobe', 'torrens-four-lobe']
  }
});

export function getHubDecorMachineryCellV195(id) { return HUB_DECOR_MACHINERY_V195.cells[id] || null; }
function resolve(entry, options) {
  const kind = options.kind || entry?.kind, id = options.roomId || entry?.roomId;
  const named = { 'crew-quarters': 'bunk', quarantine: 'quarantine', reactor: 'reactor', 'life-support': 'scrubber', armory: 'counter' }[id];
  if (kind === 'bitmap' && /\/bunk-module\.png$/.test(entry.asset || '')) return 'bunk';
  if (['cylinder', 'cable-spool', 'hose-reel'].includes(kind))
    return kind + ((entry.projectionDxPerY || options.projectionDxPerY) > 0 ? '-oblique' : '');
  if (entry?.id === DROPSHIP_HANGAR_ART_V55.controlBooth.id || options.kind === 'booth') return 'booth';
  return entry?.schema === 139 && entry.renderBounds && entry.roomId ? named || null : null;
}
const assetFor = c => HUB_DECOR_MACHINERY_ASSETS_V195.find(asset => asset.id === c?.assetId);
const ready = (images, c) => {
  const a = assetFor(c), image = a && images?.get?.(a.path);
  return image?.complete && image.naturalWidth === a.width && image.naturalHeight === a.height ? image : null;
};

/** World/local coordinates are supplied by the existing caller. Primary props
 * retain the old opaque foot and one-way top; counter also retains worktop Y.
 * No complete monitor is silently substituted for a bunker or a treatment bed. */
export function getHubDecorMachineryPlanV195(entry, options = {}) {
  const id = resolve(entry, options), c = getHubDecorMachineryCellV195(id);
  const b = options.bounds || entry?.renderBounds || entry?.target || entry;
  if (!c || !valid(b) || entry.visible === false) return null;
  const isAux = /^(cylinder|cable-spool|hose-reel)/.test(id), isBooth = id === 'booth';
  if (!isAux && (entry.view === 'parallel-oblique' || entry.projectionDxPerY > 0)) return null;
  const footY = isBooth ? options.supportY ?? 316
    : options.footY ?? entry.opaqueFoot?.y ?? entry.contactYV139 ?? entry.pivot?.y ?? b.y + b.h;
  if (!finite(footY)) return null;
  let scale = (isBooth ? b.h : footY - b.y) / c.footSourceY;
  const nativeSurface = entry.usefulSurface?.bounds || entry.usefulSurfaceV139?.bounds;
  if (c.surface && nativeSurface) {
    scale = (footY - nativeSurface.y) / (c.footSourceY - c.surface.y);
    if (c.surface.w * scale < nativeSurface.w - .5) return null;
  }
  if (!(scale > 0 && scale <= 1)) return null;
  const target = rect(b.x + (b.w - c.source.w * scale) / 2, footY - c.footSourceY * scale,
    c.source.w * scale, c.source.h * scale);
  const interiors = (c.interiors || []).map(i => rect(target.x + i.x * scale, target.y + i.y * scale, i.w * scale, i.h * scale));
  if (id === 'bunk' && interiors.some(i => i.w < 110 - .5)) return null;
  if (id === 'quarantine' && interiors.some(i => i.h < 104 - .5)) return null;
  const supportCaps = (entry.colliders || []).filter(box => valid(box) && box.collisionMode === 'one-way-top')
    .map(box => rect(box.x, box.y, box.w, 2));
  return { schema: 195, id, cell: id, asset: assetFor(c).path, source: { ...c.source }, target, scale,
    footY, originalBounds: { ...b }, interiors, supportCaps,
    ...(c.surface ? { surface: rect(target.x + c.surface.x * scale, target.y + c.surface.y * scale,
      c.surface.w * scale, c.surface.h * scale), occupied: c.occupied } : {}),
    reference: c.reference, projection: c.projection, exact: false, canonExact: false,
    physicalGeometryChanged: false, nativeInteractionPreserved: true,
    adaptation: c.adaptation || 'source-hardware-language-adapted-complete-project-utility' };
}
function paintCell(ctx, image, c, target, resolveDrawable) {
  ctx.save();
  try {
    if (c.silhouette) {
      ctx.beginPath(); c.silhouette.forEach(([x, y], i) => {
        const px = target.x + x / c.source.w * target.w, py = target.y + y / c.source.h * target.h;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }); ctx.closePath(); ctx.clip();
    }
    const s = c.source; ctx.drawImage(resolveDrawable(image), s.x, s.y, s.w, s.h, target.x, target.y, target.w, target.h);
  } finally { ctx.restore(); }
}

export function drawHubDecorMachineryV195(ctx, images, entry, { resolveDrawable = image => image, ...options } = {}) {
  const plan = getHubDecorMachineryPlanV195(entry, options), c = plan && getHubDecorMachineryCellV195(plan.cell), image = c && ready(images, c);
  const cap = getHubDecorMachineryCellV195('support-cap'), capImage = plan?.supportCaps.length ? ready(images, cap) : null;
  if (!ctx || !plan || !image || plan.supportCaps.length && !capImage) return null;
  paintCell(ctx, image, c, plan.target, resolveDrawable);
  // An old collider could extend beyond an old transparent rounded top. A
  // real thin bolted cap makes that exact existing support visible, rather
  // than moving it or leaving an invisible ledge above a narrower new sprite.
  for (const b of plan.supportCaps) {
    const s = cap.source, scale = b.h / s.h, tileWidth = s.w * scale;
    for (let x = b.x; x < b.x + b.w - 1e-7; x += tileWidth) {
      const w = Math.min(tileWidth, b.x + b.w - x);
      ctx.drawImage(resolveDrawable(capImage), s.x, s.y, w / scale, s.h, x, b.y, w, b.h);
    }
  }
  return { ...plan, handled: true, sourceStatus: 'complete-reference-derived-machinery-at-native-contacts' };
}

/** Consume only entries already admitted by getHubRearEquipmentLayoutV134.
 * Complete small production objects sit inside that exact passive wall bay;
 * omission, parallax envelope, native mounting feet and collision stay owned
 * by the original consumer. No room-wide opaque replacement is painted. */
export function getHubDecorRearEquipmentPlanV195(entry) {
  const ids = HUB_DECOR_MACHINERY_V195.rearFamilies[entry?.id], b = entry?.target;
  if (!ids || !valid(b) || entry.plane !== 'rear-equipment') return null;
  const cells = ids.map(getHubDecorMachineryCellV195), gap = 12;
  const scale = Math.min(1, b.h / Math.max(...cells.map(c => c.source.h)),
    (b.w - gap * (cells.length - 1)) / cells.reduce((sum, c) => sum + c.source.w, 0));
  if (!(scale > 0)) return null;
  const width = cells.reduce((sum, c) => sum + c.source.w * scale, 0) + gap * (cells.length - 1);
  let x = b.x + (b.w - width) / 2;
  const units = cells.map((c, i) => {
    const target = rect(x, b.y + b.h - c.source.h * scale, c.source.w * scale, c.source.h * scale); x += target.w + gap;
    return { cell: ids[i], source: { ...c.source }, target, scale, asset: assetFor(c).path, reference: c.reference };
  });
  return { schema: 195, family: entry.id, bounds: { ...b }, units, mirrored: Boolean(entry.mirrored),
    nativeSocket: entry.socketBounds && { ...entry.socketBounds }, nativeDriftEnvelope: entry.driftEnvelope && { ...entry.driftEnvelope },
    exact: false, canonExact: false, collidable: false, interactive: false, physicalGeometryChanged: false };
}
export function drawHubDecorRearEquipmentV195(ctx, images, entry, { resolveDrawable = image => image } = {}) {
  const plan = getHubDecorRearEquipmentPlanV195(entry);
  if (!ctx || !plan) return null;
  const loaded = plan.units.map(unit => ready(images, getHubDecorMachineryCellV195(unit.cell)));
  if (loaded.some(image => !image)) return null;
  ctx.save();
  try {
    if (plan.mirrored) { ctx.translate(plan.bounds.x * 2 + plan.bounds.w, 0); ctx.scale(-1, 1); }
    plan.units.forEach((unit, i) => paintCell(ctx, loaded[i], getHubDecorMachineryCellV195(unit.cell), unit.target, resolveDrawable));
  } finally { ctx.restore(); }
  return { ...plan, handled: true, sourceStatus: 'whole-production-object-assemblies-within-native-admitted-wall-bay' };
}
