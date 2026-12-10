import { DROPSHIP_HANGAR_ART_V55 } from './hub-art-runtime-v55.js';
import { VEHICLE_BAY_ART_V58 } from './hub-art-runtime-v58.js';
import { getHubDropshipHangarPlacementV139 } from './hub-dropship-hangar-art-v139.js';
import { HUB_DEPTH_ROOMS_V188 } from './hub-depth-rooms-v188.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const rect = (x, y, w, h) => ({ x, y, w, h });
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
export const HUB_DECOR_VEHICLE_ASSETS_V195 = freeze([
  { id: 'ud4l-landed-right', path: '/assets/dlc/aliens-1986/v115/vehicles/ud4l-landed-right.png',
    width: 1920, height: 819, sha256: 'ae4ad902554e91c3991ee6fd14ca577a31093222d82a2fb43db602b058b44b94',
    exact: false, canonExact: false },
  { id: 'm577-side-corrected', path: '/assets/act5/v188/m577-side-corrected.png',
    width: 2172, height: 724, sha256: '55d8bc21f48c11e21cff3d7eeeff9395896e1e1ca4efd03fd44d98232b47553e',
    exact: false, canonExact: false }
]);

/** Every source coordinate below is local to the measured source crop.
 * One-way support tops are inset in opaque alpha192 strips of these actual
 * PNGs; none is inherited from the earlier jet or four-wheel placeholder. */
export const HUB_DECOR_VEHICLES_V195 = freeze({
  'dropship-hangar-ud4l': {
    actorId: DROPSHIP_HANGAR_ART_V55.dropship.id, roomId: 'dropship-hangar', assetId: 'ud4l-landed-right',
    source: rect(19, 99, 1885, 647), footSourceY: 646, parkingX: 150, width: 720,
    projection: 'strict-side-elevation', sourceStatus: 'existing-generated-licensed-replica-and-film-still-derived-sprite;film-exactness-unverified',
    supports: [
      { id: 'ud4l-hull-aft', role: 'dropship-hull', source: rect(411, 203, 500, 220) },
      { id: 'ud4l-hull-forward', role: 'dropship-hull', source: rect(1341, 251, 220, 225) },
      { id: 'ud4l-gear-aft', role: 'dropship-gear', source: rect(481, 621, 330, 25) },
      { id: 'ud4l-gear-forward', role: 'dropship-gear', source: rect(1321, 621, 150, 25) },
      { id: 'ud4l-gear-forward-outboard', role: 'dropship-gear', source: rect(1536, 621, 175, 25) }
    ],
    landingSupports: [
      { id: 'aft-skid', x0: 461, x1: 831, footSourceY: 646, lastRowOpaquePixels: 34 },
      { id: 'forward-skid-inboard', x0: 1306, x1: 1496, footSourceY: 646, lastRowOpaquePixels: 20 },
      { id: 'forward-skid-outboard', x0: 1521, x1: 1741, footSourceY: 646, lastRowOpaquePixels: 47 }
    ]
  },
  'vehicle-bay-m577-apc': {
    actorId: VEHICLE_BAY_ART_V58.vehicle.id, roomId: 'vehicle-bay', assetId: 'm577-side-corrected',
    source: rect(19, 18, 2124, 706), footSourceY: 705, parkingX: 450, width: 360,
    projection: 'strict-side-elevation', sourceStatus: 'existing-generated-filming-miniature-derived-two-wheel-side-sprite;film-exactness-unverified',
    supports: [
      { id: 'm577-hull-main', role: 'vehicle-hull', source: rect(141, 212, 1360, 360) },
      { id: 'm577-roof-turret', role: 'vehicle-turret', source: rect(251, 27, 100, 115) },
      { id: 'm577-nose-hull', role: 'vehicle-hull', source: rect(1581, 282, 280, 300) }
    ],
    landingSupports: [
      { id: 'aft-wheel', x0: 41, x1: 491, footSourceY: 700, lastRowOpaquePixels: 20 },
      { id: 'forward-wheel', x0: 1221, x1: 1661, footSourceY: 705, lastRowOpaquePixels: 21 }
    ]
  }
});

function nativeActor(id) {
  return id === DROPSHIP_HANGAR_ART_V55.dropship.id ? DROPSHIP_HANGAR_ART_V55.dropship
    : id === VEHICLE_BAY_ART_V58.vehicle.id ? VEHICLE_BAY_ART_V58.vehicle : null;
}
function previousInteraction(room, actor) {
  if (actor.id === DROPSHIP_HANGAR_ART_V55.dropship.id)
    return { ...getHubDropshipHangarPlacementV139(room).interactionBounds };
  // The legacy APC's E socket followed its old 360px parking envelope. Keep
  // that same authored approach while changing only the visible hull/supports.
  const start = Number.isFinite(room.xStart) ? room.xStart : 0;
  const oldHeight = actor.renderBounds.h * 360 / actor.renderBounds.w, top = Math.max(400, 624 - oldHeight - 24);
  return rect(start + 418, top, 424, 624 - top);
}

/** Shared by the normal scene, obstacle factory, depth repaint and tie-downs.
 * Native actor/vehicle IDs, action, parking X/width, floor624 and E socket are
 * retained. Image morphology determines height and the new physical strips;
 * hub widths are project layout values, not certified franchise dimensions. */
export function getHubDecorVehiclePlacementV195(room, actorOrId = null) {
  const id = typeof actorOrId === 'string' ? actorOrId : actorOrId?.id
    || (room?.id === 'dropship-hangar' ? DROPSHIP_HANGAR_ART_V55.dropship.id
      : room?.id === 'vehicle-bay' ? VEHICLE_BAY_ART_V58.vehicle.id : null);
  const def = Object.hasOwn(HUB_DECOR_VEHICLES_V195, id) ? HUB_DECOR_VEHICLES_V195[id] : null;
  if (!def || room?.id !== def.roomId) return null;
  const actor = nativeActor(id), asset = HUB_DECOR_VEHICLE_ASSETS_V195.find(a => a.id === def.assetId);
  const start = Number.isFinite(room.xStart) ? room.xStart : 0, scale = def.width / def.source.w, supportY = 624;
  const renderBounds = rect(start + def.parkingX, supportY - def.footSourceY * scale,
    def.source.w * scale, def.source.h * scale);
  const project = s => rect(renderBounds.x + s.x * scale, renderBounds.y + s.y * scale, s.w * scale, s.h * scale);
  const collisionSegments = def.supports.map(({ source, ...part }) => ({ ...part, ...project(source),
    source: { ...source }, actorId: actor.id, physicalPlane: 'rear', collisionMode: 'one-way-top' }));
  const left = Math.min(...collisionSegments.map(p => p.x)), top = Math.min(...collisionSegments.map(p => p.y));
  const right = Math.max(...collisionSegments.map(p => p.x + p.w)), bottom = Math.max(...collisionSegments.map(p => p.y + p.h));
  const landingSupports = def.landingSupports.map(s => ({ ...s, sourceX0: s.x0, sourceX1: s.x1,
    x0: renderBounds.x + s.x0 * scale, x1: renderBounds.x + s.x1 * scale,
    y: renderBounds.y + s.footSourceY * scale }));
  const depth = room.id === 'dropship-hangar' ? HUB_DEPTH_ROOMS_V188['dropship-hangar'].dropship : null;
  return { schema: 195, actorId: actor.id, vehicleId: actor.vehicleId, roomId: room.id, action: actor.action,
    asset: asset.path, source: { ...def.source }, sourceRenderBounds: rect(0, 0, def.source.w, def.source.h),
    renderBounds, scale, scaleX: scale, scaleY: scale, supportY, opaqueFoot: { y: supportY, sourceY: def.footSourceY },
    landingSupports, collisionSegments, collisionBounds: { ...rect(left, top, right - left, bottom - top), physicalPlane: 'rear', collisionMode: 'one-way-top' },
    interactionBounds: previousInteraction(room, actor),
    depthFootprint: depth ? { ...depth.footprint } : null, depthZ: depth?.z ?? 0,
    projection: def.projection, artProjection: def.projection, view: 'strict-side',
    physicalPlane: 'rear', collisionMode: 'one-way-top', admitted: true, exact: false, canonExact: false,
    sourceStatus: def.sourceStatus, geometryAdmission: 'new-alpha-inset-hull-and-gear-strips;native-parking-actions-sockets-and-depth-footprint-retained' };
}

/** Optional target may shift the same complete placement for the native
 * depth compositor. It may not independently stretch or resize the source. */
export function drawHubDecorVehicleV195(ctx, images, placement, { target = placement?.renderBounds, resolveDrawable = image => image } = {}) {
  const def = placement && HUB_DECOR_VEHICLES_V195[placement.actorId], asset = def && HUB_DECOR_VEHICLE_ASSETS_V195.find(a => a.id === def.assetId);
  const image = asset && images?.get?.(asset.path), source = placement?.source;
  if (!ctx || !def || placement.schema !== 195 || placement.asset !== asset.path
    || !image?.complete || image.naturalWidth !== asset.width || image.naturalHeight !== asset.height
    || !valid(target) || !valid(source) || Math.abs(target.w / source.w - target.h / source.h) > 1e-7
    || ['x', 'y', 'w', 'h'].some(key => source[key] !== def.source[key])
    || Math.abs(target.w - placement.renderBounds.w) > 1e-7 || Math.abs(target.h - placement.renderBounds.h) > 1e-7) return null;
  ctx.drawImage(resolveDrawable(image), source.x, source.y, source.w, source.h, target.x, target.y, target.w, target.h);
  return { ...placement, target: { ...target }, handled: true, sourceStatus: def.sourceStatus };
}
