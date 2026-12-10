import { getHubFurnitureCellV139 } from './hub-furniture-atlas-v139.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const finite = value => Number.isFinite(value);
const prefix = '/assets/openai/hub/fidelity-v194/';

/** Reconstruction of published production models in a new projection. The
 * artist references establish the visible design, not dimensions or hidden
 * faces. Geometry admission is deliberately independent from provenance. */
export const HUB_DECOR_FURNISHING_ASSETS_V194 = freeze([
  { id: 'furnishings-rest', path: `${prefix}furnishings-rest.png`, width: 1983, height: 793, exact: false,
    bytes: 893455, sha256: '73e93f4508de4b3ed61ef6c7b44f51047a3e53cee84e3c46ae107b53cf9f2474' },
  { id: 'furnishings-service', path: `${prefix}furnishings-service.png`, width: 2172, height: 724, exact: false,
    bytes: 1112863, sha256: 'd1c0b28976ccc7f379f1745b4e34cd50609fce79396307a723b735acb3c33239' },
  { id: 'furnishings-cryo', path: `${prefix}furnishings-cryo.png`, width: 2172, height: 724, exact: false,
    bytes: 1724428, sha256: '774ab4f59eb9f0d5f43bc60db3fda6cf19df641159297e61f6006a2b8ce00cb4' }
]);

export const HUB_DECOR_FURNISHINGS_V194 = freeze({
  schema: 194, exact: false, projection: 'orthographic-elevation', interactive: false, collidable: false,
  cells: {
    'mess-round-table': { id: 'mess-round-table', asset: `${prefix}furnishings-rest.png`,
      source: { x: 43, y: 319, w: 866, h: 283 }, footSourceY: 281,
      surface: { x: 3, y: 3, w: 860, h: 1 }, reference: 'tunde-glover-scrapbook-04',
      projection: 'strict-side-elevation', maximumWidthRatio: 1.03 },
    'torrens-banquette': { id: 'torrens-banquette', asset: `${prefix}furnishings-rest.png`,
      source: { x: 1034, y: 242, w: 912, h: 362 }, footSourceY: 359,
      reference: 'tunde-glover-scrapbook-04', projection: 'frontal-elevation', maximumWidthRatio: 1.03 },
    'marshal-control-desk': { id: 'marshal-control-desk', asset: `${prefix}furnishings-service.png`,
      source: { x: 29, y: 353, w: 791, h: 338 }, footSourceY: 334,
      surface: { x: 3, y: 90, w: 785, h: 1 }, reference: 'tunde-glover-environment-17',
      projection: 'frontal-elevation', maximumWidthRatio: 1.16 },
    'marshal-record-cabinet': { id: 'marshal-record-cabinet', asset: `${prefix}furnishings-service.png`,
      source: { x: 910, y: 34, w: 356, h: 657 }, footSourceY: 653,
      reference: 'tunde-glover-environment-17', projection: 'frontal-elevation', maximumWidthRatio: 1.03 },
    'marshal-work-counter': { id: 'marshal-work-counter', asset: `${prefix}furnishings-service.png`,
      source: { x: 1351, y: 440, w: 793, h: 251 }, footSourceY: 247,
      surface: { x: 4, y: 2, w: 785, h: 1 }, reference: 'tunde-glover-environment-17',
      projection: 'frontal-elevation', maximumWidthRatio: 1.03 },
    'torrens-closed-cryobed': { id: 'torrens-closed-cryobed', asset: `${prefix}furnishings-cryo.png`,
      source: { x: 38, y: 89, w: 2078, h: 551 }, footSourceY: 547,
      reference: 'liam-tart-cryobeds-01', projection: 'strict-side-elevation', maximumWidthRatio: 1 }
  }
});

export function getHubDecorFurnishingV194(id) {
  return Object.hasOwn(HUB_DECOR_FURNISHINGS_V194.cells, id) ? HUB_DECOR_FURNISHINGS_V194.cells[id] : null;
}

/** Selection uses the role and real native crop, not a broad image substitution.
 * A cryobed is never a medical treatment bed; an open archive is never a sealed
 * medical cupboard or a secure locker. Unknown designs retain their native art. */
export function resolveHubDecorFurnishingV194(entry, { roomId = null } = {}) {
  if (!entry || entry.projectionDxPerY > 0 || entry.artProjection === 'parallel-oblique' || entry.view === 'parallel-oblique') return null;
  if (entry.fidelityCellV194) return getHubDecorFurnishingV194(entry.fidelityCellV194);
  const cellId = entry.cellId || entry.cell;
  if (cellId === 'dining-table-side') return getHubDecorFurnishingV194('mess-round-table');
  if (cellId === 'workbench-side') return getHubDecorFurnishingV194('marshal-work-counter');
  if (/^main-(bridge|combat-information|sensor-array|science-lab)-console-v142$/.test(cellId || ''))
    return getHubDecorFurnishingV194('marshal-control-desk');
  if (entry.support === 'rear-floor' && entry.kind === 'bench' && !['armory', 'workshop', 'engine-room'].includes(roomId))
    return getHubDecorFurnishingV194('torrens-banquette');
  if (['archive-rack', 'equipment-rack', 'radio-rack'].includes(entry.kind) && entry.support === 'rear-floor')
    return getHubDecorFurnishingV194('marshal-record-cabinet');
  if (entry.kind === 'work-counter' && entry.support === 'rear-floor') return getHubDecorFurnishingV194('marshal-work-counter');
  return null;
}

function nativeGeometry(entry) {
  const b = entry?.renderBounds || entry?.target || entry;
  if (![b?.x, b?.y, b?.w, b?.h].every(finite) || b.w <= 0 || b.h <= 0) return null;
  const original = getHubFurnitureCellV139(entry.cellId || entry.cell);
  const oldScale = b.w / (entry.source?.w || original?.source?.w || b.w);
  const footY = entry.contactYV139 ?? entry.opaqueFoot?.y ?? entry.pivot?.y ??
    (finite(entry.footSourceYV139) ? b.y + entry.footSourceYV139 * oldScale :
      original ? b.y + original.footSourceY * oldScale : b.y + b.h);
  const useful = entry.usefulSurfaceV139 || entry.usefulSurface;
  const surfaceY = useful?.supportY ?? useful?.bounds?.y ??
    (original?.usefulSurfaceSource ? b.y + original.usefulSurfaceSource.y * oldScale :
      entry.kind === 'work-counter' ? b.y : null);
  return { bounds: b, footY, surfaceY, original };
}

/** Isotropic projection that keeps both the opaque foot and functional worktop.
 * Incompatible sockets return null before drawing; no non-uniform stretch and
 * no silent movement of a collider, supported prop or saved placement. */
export function getHubDecorFurnishingPlacementV194(entry, cell = resolveHubDecorFurnishingV194(entry)) {
  const native = nativeGeometry(entry);
  if (!native || !cell) return null;
  const { bounds: b, footY, surfaceY } = native;
  let scale;
  if (cell.surface && finite(surfaceY)) {
    const gap = footY - surfaceY, sourceGap = cell.footSourceY - cell.surface.y;
    if (!(gap > 0 && sourceGap > 0)) return null;
    scale = gap / sourceGap;
  } else scale = Math.min(b.w / cell.source.w, b.h / cell.footSourceY);
  const w = cell.source.w * scale, h = cell.source.h * scale;
  if (!(scale > 0 && finite(scale)) || scale > 1 || w > b.w * cell.maximumWidthRatio + 1e-6 || h > b.h * 1.03 + 1e-6) return null;
  const x = b.x + (b.w - w) / 2, y = footY - cell.footSourceY * scale;
  const surface = cell.surface ? { x: x + cell.surface.x * scale, y: y + cell.surface.y * scale,
    w: cell.surface.w * scale, h: cell.surface.h * scale } : null;
  if (surface && (entry.colliders || []).some(collider => collider.collisionMode === 'one-way-top' &&
    (Math.abs(collider.y-surface.y)>1e-6 || collider.x<surface.x-.5 || collider.x+collider.w>surface.x+surface.w+.5))) return null;
  return { cellId: cell.id, source: { ...cell.source }, bounds: { x, y, w, h }, scale,
    footY, surface, originalBounds: { ...b }, exact: false, collidable: false, interactive: false };
}

function ready(images, cell) {
  const image = images?.get?.(cell.asset);
  const descriptor = HUB_DECOR_FURNISHING_ASSETS_V194.find(asset => asset.path === cell.asset);
  return image?.complete && image.naturalWidth === descriptor.width && image.naturalHeight === descriptor.height ? image : null;
}

export function drawHubDecorFurnishingV194(ctx, images, entry, { roomId = null, resolveDrawable = image => image } = {}) {
  const cell = resolveHubDecorFurnishingV194(entry, { roomId });
  if (!ctx || !cell) return null;
  const placement = getHubDecorFurnishingPlacementV194(entry, cell), image = ready(images, cell);
  if (!placement || !image) return null;
  const { source: s, bounds: b } = placement;
  ctx.save();
  if (entry.mirroredV139) {
    ctx.translate(b.x + b.w, b.y); ctx.scale(-1, 1);
    ctx.drawImage(resolveDrawable(image), s.x, s.y, s.w, s.h, 0, 0, b.w, b.h);
  } else ctx.drawImage(resolveDrawable(image), s.x, s.y, s.w, s.h, b.x, b.y, b.w, b.h);
  ctx.restore();
  return { ...placement, asset: cell.asset, reference: cell.reference, nativeCell: entry.cellId || entry.cell || null,
    role: entry.role || null, status: 'painted-reconstructed-production-design' };
}

/** The three front capsules have no physical platform or collider. Their real
 * world feet and 2.3m length stay fixed; the published bed silhouette decides
 * height, rather than stretching a side elevation into the former placeholder.
 * Open capsule03 retains its separate native opening/interaction renderer. */
export function drawHubDecorCryoCapsuleV194(ctx, images, capsule, { resolveDrawable = image => image } = {}) {
  if (!ctx || !capsule || capsule.open || capsule.row === 'rail' || ![capsule.x, capsule.w, capsule.feetY].every(finite) || capsule.w <= 0) return null;
  const cell = getHubDecorFurnishingV194('torrens-closed-cryobed'), image = ready(images, cell);
  if (!image) return null;
  const scale = capsule.w / cell.source.w, h = cell.source.h * scale;
  const b = { x: capsule.x, y: capsule.feetY - cell.footSourceY * scale, w: capsule.w, h };
  const s = cell.source;
  ctx.save(); ctx.drawImage(resolveDrawable(image), s.x, s.y, s.w, s.h, b.x, b.y, b.w, b.h); ctx.restore();
  return { cellId: cell.id, asset: cell.asset, bounds: b, source: { ...s }, scale,
    footY: capsule.feetY, number: capsule.number, exact: false, collidable: false, interactive: false };
}
