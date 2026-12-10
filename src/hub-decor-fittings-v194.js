/** Material and frame reconstruction for the existing equipment housings.
 * The native painter still owns every instrument, display, handle, light,
 * label and interaction. This helper never paints a complete scene object. */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
const rect = (x, y, w, h) => ({ x, y, w, h });
const prefix = '/assets/openai/hub/fidelity-v194/';

export const HUB_DECOR_FITTING_ASSETS_V194 = freeze([
  { id: 'torrens-walls', path: `${prefix}torrens-walls.png`, width: 1774, height: 887,
    sha256: '7b323e897b9889a93e5cc0be700725d8bdbfadf4f625556d78b4c4b09d66f07d', exact: false },
  { id: 'sevastopol-services', path: `${prefix}sevastopol-services.png`, width: 1254, height: 1254,
    sha256: 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3', exact: false }
]);

// Every V177 fitting receives a housing, including instruments whose native
// changing or symbolic payload must remain on top. Other consumers can opt
// into a role explicitly at their own native body call, never as a late pass.
export const HUB_DECOR_FITTING_KINDS_V194 = freeze({
  intercom: 'instrumentation', 'status-beacon': 'instrumentation',
  'inspection-hatch': 'storage', 'safety-callpoint': 'instrumentation',
  'vent-return': 'systems', 'pressure-station': 'instrumentation',
  'cable-tray': 'systems', 'emergency-lamp': 'systems',
  'sensor-head': 'instrumentation', 'spill-kit': 'storage',
  'hose-reel': 'systems', 'sealed-record': 'storage',
  'power-socket': 'systems', 'oxygen-readout': 'instrumentation',
  'sanitation-unit': 'systems', 'tool-shadowboard': 'storage',
  locker: 'storage', 'medical-cabinet': 'storage', 'equipment-rack': 'storage',
  'radio-rack': 'instrumentation', 'electrical-cabinet': 'systems', 'server-rack': 'instrumentation',
  'sample-fridge': 'storage', 'cold-storage': 'storage', 'tool-chest': 'storage',
  'parts-bin': 'storage', case: 'storage', 'chart-cart': 'storage', 'work-counter': 'storage',
  'medical-cart': 'storage', 'lab-bench': 'storage', galley: 'storage',
  'archive-rack': 'storage', 'cargo-rack': 'storage', 'filter-stack': 'systems',
  'drink-dispenser': 'systems', bin: 'storage', 'cable-spool': 'systems',
  vent: 'systems', 'filter-panel': 'systems', lamp: 'systems',
  shelf: 'storage', 'sample-shelf': 'storage', 'document-rack': 'storage',
  'specimen-cabinet': 'storage', 'tool-board': 'storage', 'capsule-readout': 'instrumentation',
  handset: 'instrumentation', clock: 'instrumentation', chronometers: 'instrumentation',
  valves: 'systems', 'cable-run': 'systems'
});

export const HUB_DECOR_FITTINGS_V194 = freeze({
  schema: 194, exact: false, canonExact: false,
  cells: {
    'instrument-bezel': { assetId: 'torrens-walls', source: rect(386, 385, 142, 179), inset: 14,
      reference: 'liam-tart-torrens-cryowalls-01', role: 'central-crt-chassis-border-only' },
    'cabinet-frame': { assetId: 'torrens-walls', source: rect(390, 610, 137, 114), inset: 9,
      reference: 'liam-tart-torrens-cryowalls-01', role: 'lower-access-cabinet-frame' },
    'service-frame': { assetId: 'sevastopol-services', source: rect(211, 432, 392, 377), inset: 23,
      reference: 'tunde-glover-scrapbook-02-top-middle', role: 'left-chamfered-service-panel-frame' },
    'closed-metal': { assetId: 'sevastopol-services', source: rect(290, 510, 268, 162),
      reference: 'tunde-glover-scrapbook-02-top-middle', role: 'closed-left-panel-surface-without-symbolic-controls' }
  },
  retainedKinds: ['bitmap', 'viewport', 'window', 'room-sign',
    'destination-sign', 'medical-sign', 'warning-sign', 'schematic', 'nameplate',
    'actor', 'npc', 'player', 'cylinder', 'bench', 'chair', 'stool'],
  retainedPayloads: ['native-mounts-and-feet', 'native-readouts-and-state', 'native-handles-and-tools',
    'native-safety-symbols', 'native-lenses-and-light', 'native-labels', 'native-interactions']
});

/** A source patch is uniformly enlarged/reduced then center-cropped. The
 * receipt exposes both its uniform scale and its exact sampled rectangle.
 * Frame fitting is an adaptation to a project enclosure, not a rescaled
 * claim about the donor object's canonical dimensions. */
function patch(cellId, target, sourceOverride = null) {
  const cell = HUB_DECOR_FITTINGS_V194.cells[cellId], s = sourceOverride || cell.source;
  const scale = Math.max(target.w / s.w, target.h / s.h);
  const w = target.w / scale, h = target.h / scale;
  return { cellId, assetId: cell.assetId, target: { ...target }, scale,
    source: rect(s.x + (s.w - w) / 2, s.y + (s.h - h) / 2, w, h) };
}

export function getHubDecorFittingHousingPlanV194(request = {}) {
  const { kind, bounds: b, item = null } = request;
  if (!valid(b) || HUB_DECOR_FITTINGS_V194.retainedKinds.includes(kind)) return null;
  const role = request.role || HUB_DECOR_FITTING_KINDS_V194[kind];
  if (!['instrumentation', 'systems', 'storage'].includes(role)) return null;
  const sector = item?.sector || request.sector;
  const frameId = role === 'instrumentation' ? 'instrument-bezel'
    : role === 'systems' || ['industrial', 'engineering'].includes(sector) ? 'service-frame' : 'cabinet-frame';
  const frame = HUB_DECOR_FITTINGS_V194.cells[frameId], s = frame.source, inset = frame.inset;
  const edge = Math.min(7, b.w * .13, b.h * .13), middleW = b.w - edge * 2, middleH = b.h - edge * 2;
  const patches = [patch('closed-metal', rect(b.x + edge, b.y + edge, middleW, middleH))];
  const sx = [s.x, s.x + inset, s.x + s.w - inset], sy = [s.y, s.y + inset, s.y + s.h - inset];
  const sw = [inset, s.w - inset * 2, inset], sh = [inset, s.h - inset * 2, inset];
  const tx = [b.x, b.x + edge, b.x + b.w - edge], ty = [b.y, b.y + edge, b.y + b.h - edge];
  const tw = [edge, middleW, edge], th = [edge, middleH, edge];
  for (let row = 0; row < 3; row += 1) for (let column = 0; column < 3; column += 1) {
    if (row === 1 && column === 1) continue;
    patches.push(patch(frameId, rect(tx[column], ty[row], tw[column], th[row]),
      rect(sx[column], sy[row], sw[column], sh[row])));
  }
  return { schema: 194, kind, role, bounds: { ...b }, patches,
    sourceStatus: 'reference-visible-frame-and-material-adapted-to-native-housing',
    nativePayloadPolicy: 'paint-native-symbols-readouts-and-functional-details-after-housing',
    projection: 'native-local-frontal-equipment-face', exact: false, canonExact: false,
    geometryPreserved: true, physicalGeometryChanged: false, collidable: false, interactive: false };
}

/** Call at the native body primitive, before that object's payload. All
 * images are checked before touching Canvas, so a pending/wrong asset leaves
 * the original fallback byte-for-byte in charge of the fitting. */
export function paintHubDecorFittingHousingV194(ctx, images, request) {
  const plan = getHubDecorFittingHousingPlanV194(request);
  if (!ctx || !plan) return null;
  const loaded = new Map();
  for (const id of new Set(plan.patches.map(part => part.assetId))) {
    const asset = HUB_DECOR_FITTING_ASSETS_V194.find(candidate => candidate.id === id), image = images?.get?.(asset.path);
    if (!image?.complete || image.naturalWidth !== asset.width || image.naturalHeight !== asset.height) return null;
    loaded.set(id, image);
  }
  ctx.save();
  try {
    const b = plan.bounds; ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
    // Both donors have residual inner alpha. Their equipment face must not
    // reveal the previous wall through a nominally closed metal housing.
    ctx.fillStyle = '#343a35'; ctx.fillRect(b.x, b.y, b.w, b.h);
    for (const part of plan.patches) {
      const { source: s, target: t } = part;
      ctx.drawImage(loaded.get(part.assetId), s.x, s.y, s.w, s.h, t.x, t.y, t.w, t.h);
    }
  } finally { ctx.restore(); }
  return { ...plan, handled: true, drawn: plan.patches.length,
    assets: [...loaded.keys()].map(id => HUB_DECOR_FITTING_ASSETS_V194.find(asset => asset.id === id).path),
    retained: [...HUB_DECOR_FITTINGS_V194.retainedPayloads] };
}
