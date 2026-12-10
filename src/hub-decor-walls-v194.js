import { getHubCompartmentShellPlanV138, getHubCompartmentWallTilesV138 } from './hub-compartment-shell-v138.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
export const HUB_DECOR_WALL_ASSETS_V194 = freeze([
  { id: 'torrens-walls', path: '/assets/openai/hub/fidelity-v194/torrens-walls.png', width: 1774, height: 887,
    sha256: '7b323e897b9889a93e5cc0be700725d8bdbfadf4f625556d78b4c4b09d66f07d', exact: false },
  { id: 'sevastopol-services', path: '/assets/openai/hub/fidelity-v194/sevastopol-services.png', width: 1254, height: 1254,
    sha256: 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3', exact: false }
]);
const material = (id, assetId, source, backing) => ({ id, assetId, source, backing, exact: false,
  architecturalHeight: 190, projection: 'orthographic-wall-elevation', sourceStatus: 'reference-visible-design-frontal-reconstruction' });
export const HUB_DECOR_WALLS_V194 = freeze({
  'torrens-console': material('torrens-console', 'torrens-walls', { x: 38, y: 65, w: 822, h: 753 }, '#373a37'),
  'torrens-lining': material('torrens-lining', 'torrens-walls', { x: 922, y: 65, w: 811, h: 753 }, '#373a37'),
  'sevastopol-service': material('sevastopol-service', 'sevastopol-services', { x: 116, y: 49, w: 1021, h: 1163 }, '#222722')
});

/** Donor designs describe actual published objects, not a canonical Tantalus
 * room or a measured ship plan. Dedicated observation/training/refuge shells
 * retain their authored envelope; the replacement never closes their holes. */
export function getHubDecorWallV194(room) {
  const plan = getHubCompartmentShellPlanV138(room);
  if (!plan || plan.sourcePolicy !== 'original-wall-material') return null;
  const id = ['industrial', 'cargo', 'archive'].includes(plan.family) ? 'sevastopol-service'
    : plan.family === 'command' ? 'torrens-console' : 'torrens-lining';
  const cell = HUB_DECOR_WALLS_V194[id];
  return { ...cell, source: { ...cell.source }, asset: HUB_DECOR_WALL_ASSETS_V194.find(a => a.id === cell.assetId) };
}

export function paintHubDecorWallV194(ctx, images, room, cameraX = 0, options = {}) {
  const cell = getHubDecorWallV194(room), plan = getHubCompartmentShellPlanV138(room, cameraX, options);
  const image = cell && images?.get?.(cell.asset.path);
  if (!ctx || !plan || !image?.complete || image.naturalWidth !== cell.asset.width || image.naturalHeight !== cell.asset.height) return null;
  // Source images contain their own ribs/conduits; the old generic blue
  // stiffeners are not painted a second time across their physical faces.
  const tiles = getHubCompartmentWallTilesV138(image, cell.source, plan.wallBounds, { drift: plan.layers[0].drift, holes: plan.apertures, scale: Math.min(1, cell.architecturalHeight / cell.source.h) });
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(plan.bounds.x, plan.bounds.y, plan.bounds.w, plan.bounds.h); ctx.clip();
    ctx.fillStyle = cell.backing; ctx.fillRect(plan.bounds.x, plan.bounds.y, plan.bounds.w, plan.bounds.h);
    for (const { source: s, target: t } of tiles) ctx.drawImage(image, s.x, s.y, s.w, s.h, t.x, t.y, t.w, t.h);
  } finally { ctx.restore(); }
  return { ...plan, materialScale: Math.min(1, cell.architecturalHeight / cell.source.h),
    moduleWidth: cell.source.w * Math.min(1, cell.architecturalHeight / cell.source.h), handled: true, asset: cell.asset.path, nativeReady: tiles.length > 0, nativeTiles: tiles,
    material: cell.id, solidBacking: cell.backing, paintedSource: cell.asset.path,
    sourceStatus: cell.sourceStatus, exact: false, imageStatus: 'loaded-and-painted', physicalGeometryChanged: false };
}
