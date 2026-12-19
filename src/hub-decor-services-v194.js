import { getHubServiceConduitPlanV137 } from './hub-circulation-v137.js';
import { HUB_DECOR_SURFACE_ASSETS_V194, paintHubDecorFloorV194 } from './hub-decor-surfaces-v194.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
const rect = (x, y, w, h) => ({ x, y, w, h });
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const HUB_DECOR_SERVICE_ASSETS_V194 = freeze([
  { id: 'sevastopol-services', path: '/assets/openai/hub/fidelity-v194/sevastopol-services.png',
    width: 1254, height: 1254, sha256: 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3', exact: false },
  HUB_DECOR_SURFACE_ASSETS_V194.find(asset => asset.id === 'floor-kit')
]);
export const HUB_DECOR_SERVICES_V194 = freeze({
  schema: 194, exact: false,
  cells: {
    tube: { assetId: 'sevastopol-services', source: rect(200, 252, 800, 46),
      role: 'visible-straight-metal-tube; native-line-envelope-retained' },
    mount: { assetId: 'sevastopol-services', source: rect(400, 80, 500, 110),
      role: 'visible-metal-face-sampled-at-native-mount-dimensions' }
  },
  retained: ['native-v142-vent-topology-ribs-ladders-real-exits', 'native-destination-labels-and-functional-highlights']
});

function subtract(bounds, hole) {
  if (!overlap(bounds, hole)) return [bounds];
  const left = Math.max(bounds.x, hole.x), right = Math.min(bounds.x + bounds.w, hole.x + hole.w);
  const top = Math.max(bounds.y, hole.y), bottom = Math.min(bounds.y + bounds.h, hole.y + hole.h);
  return [rect(bounds.x, bounds.y, bounds.w, top - bounds.y),
    rect(bounds.x, bottom, bounds.w, bounds.y + bounds.h - bottom),
    rect(bounds.x, top, left - bounds.x, bottom - top),
    rect(right, top, bounds.x + bounds.w - right, bottom - top)].filter(valid);
}
/** Union subtraction rather than even-odd paths: overlapping human/door
 * reservations must never reopen their shared region. */
export function getHubDecorServiceVisibleRegionsV194(bounds, holes = []) {
  if (!valid(bounds)) return [];
  return holes.map(hole => hole?.bounds || hole).filter(valid)
    .reduce((regions, hole) => regions.flatMap(region => subtract(region, hole)), [{ ...bounds }]);
}
const pipe = (a, b) => {
  const thickness = 5, horizontal = a[1] === b[1];
  return { kind: 'pipe', from: [...a], to: [...b], thickness,
    bounds: horizontal ? rect(Math.min(a[0], b[0]), a[1] - thickness / 2, Math.abs(b[0] - a[0]), thickness)
      : rect(a[0] - thickness / 2, Math.min(a[1], b[1]), thickness, Math.abs(b[1] - a[1])) };
};
const partsForPoints = points => points.slice(1).map((end, index) => pipe(points[index], end)).filter(part => valid(part.bounds));

/** These are the current V133/V137 render envelopes, not the padded legacy
 * PNG descriptors. The helper adds no route, mount, collision or affordance. */
export function getHubDecorServicePlanV194(occlusion, clearanceHoles = [], {
  portals = [], floorY = 624, ceilingY = 186, beamHeight = 54
} = {}) {
  if (!valid(occlusion)) return null;
  const { x, w } = occlusion, parts = [];
  let nativeSource = 'steel-services-v133', conduitPlan = null;
  if (occlusion.art === 'ceilingCables') {
    const top = ceilingY - Math.max(38, beamHeight), y = top + 12;
    for (let row = 0; row < 3; row += 1) parts.push(pipe([x, y + row * 9], [x + w, y + row * 9]));
    for (let xx = x + 14; xx < x + w; xx += 92) parts.push(
      { kind: 'mount', bounds: rect(xx, top, 6, 38) }, { kind: 'mount', bounds: rect(xx - 5, top, 16, 4) });
  } else if (occlusion.art === 'foregroundPipes') {
    parts.push({ kind: 'closed-underfloor-cover', bounds: rect(x, floorY + 8, w, 16) });
  } else if (occlusion.art === 'maintenancePipe') {
    conduitPlan = getHubServiceConduitPlanV137(occlusion, portals, { floorY, clearanceBounds: clearanceHoles.map(hole => hole?.bounds || hole) });
    if (conduitPlan) {
      nativeSource = 'doorway-clearance-v137';
      for (const conduit of conduitPlan.conduits) parts.push(...partsForPoints(conduit.points));
      for (const mount of conduitPlan.wallMounts) parts.push({ kind: 'mount', bounds: { ...mount } });
    } else {
      const top = Math.max(174, occlusion.y), bottom = Math.min(floorY - 150, top + occlusion.h);
      for (let offset = 0; offset < 3; offset += 1)
        parts.push(...partsForPoints([[x + 20 + offset * 12, top], [x + 20 + offset * 12, bottom - 12], [x + w - 18, bottom - 12]]));
      parts.push({ kind: 'mount', bounds: rect(x + 10, top + 18, 52, 6) },
        { kind: 'mount', bounds: rect(x + w - 28, bottom - 22, 6, 24) });
    }
  } else return null;
  const holes = [...portals, ...clearanceHoles].map(hole => hole?.bounds || hole).filter(valid).map(hole => ({ ...hole }));
  return { schema: 194, id: occlusion.id, art: occlusion.art, nativeSource,
    parts: parts.filter(part => valid(part.bounds)).map(part => ({ ...part,
      visibleRegions: getHubDecorServiceVisibleRegionsV194(part.bounds, holes) })),
    holes, conduitPlan, collidable: false, geometryPreserved: true, physicalGeometryChanged: false };
}

const imageFor = (images, id) => {
  const asset = HUB_DECOR_SERVICE_ASSETS_V194.find(candidate => candidate.id === id), image = asset && images?.get?.(asset.path);
  return image?.complete === true && image.naturalWidth === asset.width && image.naturalHeight === asset.height ? image : null;
};
function repeat(ctx, image, source, target) {
  const scale = target.h / source.h, tileWidth = source.w * scale;
  let drawn = 0;
  for (let x = target.x; x < target.x + target.w - 1e-7; x += tileWidth) {
    const width = Math.min(tileWidth, target.x + target.w - x);
    ctx.drawImage(image, source.x, source.y, width / scale, source.h, x, target.y, width, target.h); drawn += 1;
  }
  return drawn;
}

/** Use in the existing occlusion phase. clearanceHoles must include actual
 * vent/sign/portal bounds and the rendered human bounds for a front pass.
 * Raster painting is clipped to each native primitive minus their union.
 * A missing image returns null before painting so the native fallback works. */
export function paintHubDecorServicesV194(ctx, images, occlusion, clearanceHoles = [], options = {}) {
  const plan = getHubDecorServicePlanV194(occlusion, clearanceHoles, options);
  if (!ctx || !plan) return null;
  const cover = plan.art === 'foregroundPipes', image = imageFor(images, cover ? 'floor-kit' : 'sevastopol-services');
  if (!image) return null;
  let drawn = 0;
  for (const part of plan.parts) {
    if (!part.visibleRegions.length) continue;
    ctx.save();
    try {
      ctx.beginPath(); for (const b of part.visibleRegions) ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
      if (part.kind === 'closed-underfloor-cover') {
        const receipt = paintHubDecorFloorV194(ctx, images, options.room, { bounds: part.bounds }, { phase: 'fascia' });
        drawn += receipt?.drawn || 0;
      } else if (part.kind === 'pipe') {
        const [x, y] = part.from, [tx, ty] = part.to, length = Math.hypot(tx - x, ty - y);
        ctx.translate(x, y); ctx.rotate(Math.atan2(ty - y, tx - x));
        drawn += repeat(ctx, image, HUB_DECOR_SERVICES_V194.cells.tube.source, rect(0, -part.thickness / 2, length, part.thickness));
      } else drawn += repeat(ctx, image, HUB_DECOR_SERVICES_V194.cells.mount.source, part.bounds);
    } finally { ctx.restore(); }
  }
  return { ...plan, drawn, handled: true, exact: false,
    asset: HUB_DECOR_SERVICE_ASSETS_V194.find(candidate => candidate.id === (cover ? 'floor-kit' : 'sevastopol-services')).path,
    retained: [...HUB_DECOR_SERVICES_V194.retained], sourceStatus: 'reference-visible-material-at-native-service-envelope' };
}
