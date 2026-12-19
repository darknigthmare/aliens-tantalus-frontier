/** Material skins for the existing rear-wall equipment silhouettes. Sources
 * are observed steel faces/fittings; object types and readouts stay native.
 * No source photograph is relabelled as a different complete object. */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
const rect = (x, y, w, h) => ({ x, y, w, h });
export const HUB_DECOR_EQUIPMENT_ASSETS_V194 = freeze([
  { id: 'sevastopol-services', path: '/assets/openai/hub/fidelity-v194/sevastopol-services.png', width: 1254, height: 1254,
    sha256: 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3', exact: false },
  { id: 'furnishings-service', path: '/assets/openai/hub/fidelity-v194/furnishings-service.png', width: 2172, height: 724,
    sha256: 'd1c0b28976ccc7f379f1745b4e34cd50609fce79396307a723b735acb3c33239', exact: false }
]);
export const HUB_DECOR_EQUIPMENT_KINDS_V194 = freeze({
  service: ['air', 'electrical', 'habitat', 'hygiene', 'pipe', 'signal'],
  batch: ['clock-bank', 'comms-rack', 'patch-bay', 'reel-recorder', 'map-case', 'camera-dome',
    'medical-stock', 'hygiene-dispenser', 'lab-sample-rack', 'hazard-monitor', 'ration-shelf', 'utensil-rail',
    'linen-cabinet', 'laundry-bins', 'coat-hooks', 'animal-supply', 'muster-kit', 'parts-bins', 'battery-charger',
    'electrical-isolator', 'ammo-shelf', 'weapons-cleaning', 'cargo-manifest', 'air-filter', 'pipe-manifold',
    'valve-box', 'pressure-gauges', 'hydraulic-accumulator', 'coolant-loop', 'sensor-calibration', 'flight-kit', 'oxygen-locker'],
  retainedAtlas: ['sterile-cabinet', 'personal-shelf', 'tool-board', 'data-cabinet', 'service-conduits', 'emergency-cabinet']
});
const cell = (assetId, source, role, mode = 'repeat') => ({ assetId, source, role, mode, exact: false, backing: '#30352f' });
export const HUB_DECOR_EQUIPMENT_MATERIALS_V194 = freeze({
  panel: cell('sevastopol-services', rect(290, 510, 268, 162), 'closed-service-panel-metal-face'),
  cabinet: cell('furnishings-service', rect(80, 520, 170, 45), 'actual-control-desk-drawer-front-metal-face'),
  mount: cell('sevastopol-services', rect(400, 80, 500, 110), 'steel-cladding-face-at-native-wall-mount'),
  pipe: cell('sevastopol-services', rect(200, 252, 800, 46), 'visible-straight-steel-tube'),
  'linear-metal': cell('sevastopol-services', rect(200, 252, 800, 46), 'visible-steel-tube-at-native-rail-and-bracket'),
  valve: cell('sevastopol-services', rect(1061, 578, 34, 29), 'visible-small-service-coupling-face', 'cover')
});

export function getHubDecorEquipmentMaterialV194({ family, kind, part } = {}) {
  return HUB_DECOR_EQUIPMENT_KINDS_V194[family]?.includes(kind)
    && Object.hasOwn(HUB_DECOR_EQUIPMENT_MATERIALS_V194, part) ? HUB_DECOR_EQUIPMENT_MATERIALS_V194[part] : null;
}
const assetFor = material => HUB_DECOR_EQUIPMENT_ASSETS_V194.find(asset => asset.id === material.assetId);
const ready = (images, material) => {
  const asset = assetFor(material), image = images?.get?.(asset.path);
  return image?.complete && image.naturalWidth === asset.width && image.naturalHeight === asset.height ? image : null;
};
function paintFace(ctx, image, material, bounds) {
  const source = material.source, paints = [];
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(bounds.x, bounds.y, bounds.w, bounds.h); ctx.clip();
    ctx.fillStyle = material.backing; ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
    if (material.mode === 'cover') {
      const scale = Math.max(bounds.w / source.w, bounds.h / source.h);
      const target = rect(bounds.x + (bounds.w - source.w * scale) / 2, bounds.y + (bounds.h - source.h * scale) / 2, source.w * scale, source.h * scale);
      ctx.drawImage(image, source.x, source.y, source.w, source.h, target.x, target.y, target.w, target.h);
      paints.push({ source: { ...source }, target, scale });
    } else {
      const scale = Math.min(1, bounds.h / source.h), tileWidth = source.w * scale, tileHeight = source.h * scale;
      for (let x = bounds.x; x < bounds.x + bounds.w; x += tileWidth)
        for (let y = bounds.y; y < bounds.y + bounds.h; y += tileHeight) {
          const w = Math.min(tileWidth, bounds.x + bounds.w - x), h = Math.min(tileHeight, bounds.y + bounds.h - y);
          const sample = rect(source.x, source.y, w / scale, h / scale), target = rect(x, y, w, h);
          ctx.drawImage(image, sample.x, sample.y, sample.w, sample.h, x, y, w, h);
          paints.push({ source: sample, target, scale });
        }
    }
  } finally { ctx.restore(); }
  return paints;
}

/** Called from the native equipment loop for an explicitly named physical
 * part. Thin dials, lights, labels and display content are never intercepted.
 * Orthogonal metal lines retain butt caps and their native miter junctions.
 * No shear is invented from depth metadata: these are existing rear faces. */
export function paintHubDecorEquipmentV194(ctx, images, request = {}) {
  const material = getHubDecorEquipmentMaterialV194(request);
  if (!ctx || !material) return null;
  const image = ready(images, material);
  if (!image) return null;
  const paints = [], regions = [];
  if (request.part === 'linear-metal') {
    const { points, thickness } = request;
    if (!Array.isArray(points) || points.length < 2 || !(thickness > 0) || !Number.isFinite(thickness)
      || points.some(point => !Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite))) return null;
    const segments = points.slice(1).map((end, index) => ({ from: points[index], to: end }));
    if (segments.some(({ from, to }) => (from[0] !== to[0] && from[1] !== to[1]) || (from[0] === to[0] && from[1] === to[1]))) return null;
    for (const { from: [x, y], to: [tx, ty] } of segments) {
      const length = Math.hypot(tx - x, ty - y), horizontal = ty === y;
      regions.push(horizontal ? rect(Math.min(x, tx), y - thickness / 2, length, thickness)
        : rect(x - thickness / 2, Math.min(y, ty), thickness, length));
      ctx.save();
      try {
        ctx.translate(x, y); ctx.rotate(Math.atan2(ty - y, tx - x));
        paints.push(...paintFace(ctx, image, material, rect(0, -thickness / 2, length, thickness)));
      } finally { ctx.restore(); }
    }
    for (const [x, y] of points.slice(1, -1)) {
      const bounds = rect(x - thickness / 2, y - thickness / 2, thickness, thickness);
      regions.push(bounds); paints.push(...paintFace(ctx, image, material, bounds));
    }
  } else {
    if (!valid(request.bounds)) return null;
    if (request.part === 'pipe') {
      const b = request.bounds;
      ctx.save();
      try { ctx.translate(b.x + b.w / 2, b.y); ctx.rotate(Math.PI / 2);
        paints.push(...paintFace(ctx, image, material, rect(0, -b.w / 2, b.h, b.w)));
      } finally { ctx.restore(); }
    } else paints.push(...paintFace(ctx, image, material, request.bounds));
    regions.push({ ...request.bounds });
  }
  return { schema: 194, handled: true, exact: false, family: request.family, kind: request.kind, itemId: request.itemId,
    part: request.part, asset: assetFor(material).path, source: { ...material.source }, paints, regions,
    projectionDxPerY: request.projectionDxPerY || 0, projection: 'native-rear-wall-face-without-additional-transform',
    physicalGeometryChanged: false, sourceStatus: 'reference-visible-metal-and-fittings-at-native-equipment-silhouette',
    retained: ['native-dials-needles-displays-pilot-lights-fan-animation-identification-labels'] };
}
