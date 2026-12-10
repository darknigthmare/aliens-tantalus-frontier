/** Reference-specific reconstructions. Native V142 sockets, support and arrival
 * remain authoritative; source pixels are only cropped and uniformly scaled. */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const valid = b => b && ['x', 'y', 'w', 'h'].every(k => Number.isFinite(b[k])) && b.w > 0 && b.h > 0;
const ready = (image, asset) => image?.complete && image.naturalWidth === asset.width && image.naturalHeight === asset.height;
const clamp = p => Math.max(0, Math.min(1, Number(p) || 0));

export const HUB_DECOR_PASSAGE_ASSETS_V194 = freeze({
  hatch: {
    id: 'maintenance-iris', sha256: '2616c489f8282672d4b5a94202641cacdf420b51320ef0e7dc3cd55cf3152113', asset: '/assets/openai/hub/fidelity-v194/maintenance-hatches.png', width: 1466, height: 1073,
    closed: { x: 52, y: 159, w: 658, h: 720 }, open: { x: 756, y: 159, w: 658, h: 720 },
    // Measured connected transparent region, not a presumed half-grid cell.
    openingLocal: { x: 150, y: 214, w: 347, h: 361 },
    sourceApertureAspect: 347 / 361, openState: 'unverified-opening-reconstruction', exact: false
  },
  door: {
    id: 'technical-inboard-door', sha256: '55163bc42abddde3565cca4340ab971ebd2856f1980e79aa50185df15f61786a', asset: '/assets/openai/hub/fidelity-v194/inboard-doors.png', width: 1415, height: 1111,
    closed: { x: 57, y: 62, w: 621, h: 1001 }, open: { x: 738, y: 62, w: 620, h: 1001 },
    opening: { x: 784, y: 178, w: 522, h: 830 }, closedOpening: { x: 103, y: 178, w: 522, h: 830 },
    openState: 'unverified-empty-frame-reconstruction', leafMode: 'single-slide', exact: false
  }
});

/** A 132x58 socket is not a request to stretch a circular image to 132x58.
 * Fit its aperture height and center to the socket, with the original aspect.
 * The outer hardware reaches around it and is occluded by the support line. */
export function getHubDecorHatchPlanV194(vent, { open = false } = {}) {
  if (!valid(vent)) return null;
  const asset = HUB_DECOR_PASSAGE_ASSETS_V194.hatch;
  const aperture = asset.openingLocal, scale = vent.h / aperture.h;
  const source = open ? asset.open : asset.closed;
  const opening = { x: vent.x + vent.w / 2 - aperture.w * scale / 2, y: vent.y, w: aperture.w * scale, h: vent.h };
  return { asset: asset.asset, source: { ...source }, socket: { x: vent.x, y: vent.y, w: vent.w, h: vent.h }, opening,
    target: { x: opening.x - aperture.x * scale, y: opening.y - aperture.y * scale, w: source.w * scale, h: source.h * scale },
    scaleX: scale, scaleY: scale, floorY: vent.y + vent.h, geometryPreserved: true, exact: false };
}

export function drawHubDecorHatchV194(ctx, image, vent, options = {}) {
  const plan = getHubDecorHatchPlanV194(vent, options), asset = HUB_DECOR_PASSAGE_ASSETS_V194.hatch;
  if (!ctx || !plan || !ready(image, asset)) return null;
  const s = plan.source, t = plan.target;
  ctx.save();
  // The sill, upper landing and actor feet share the native datum. The lower
  // housing is behind that deck, rather than painted over a walkable surface.
  ctx.beginPath(); ctx.rect(t.x - 1, t.y - 1, t.w + 2, plan.floorY - t.y + 1); ctx.clip();
  ctx.drawImage(image, s.x, s.y, s.w, s.h, t.x, t.y, t.w, t.h);
  ctx.restore(); return plan;
}

/** Center-crop a material/leaf to a target without changing its aspect ratio. */
function cover(ctx, image, source, target) {
  if (!(target.w > 0 && target.h > 0)) return;
  const scale = Math.max(target.w / source.w, target.h / source.h);
  const sourceWidth = target.w / scale, sourceHeight = target.h / scale;
  ctx.drawImage(image, source.x + (source.w - sourceWidth) / 2, source.y + (source.h - sourceHeight) / 2,
    sourceWidth, sourceHeight, target.x, target.y, target.w, target.h);
}

export function getHubDecorDoorPlanV194(face, { progress = 0 } = {}) {
  if (!valid(face?.target) || !valid(face?.opening) || !valid(face?.socket)) return null;
  const target = { ...face.target }, opening = { ...face.opening }, asset = HUB_DECOR_PASSAGE_ASSETS_V194.door;
  if (opening.x < target.x || opening.y < target.y || opening.x + opening.w > target.x + target.w + .01
    || opening.y + opening.h > target.y + target.h + .01) return null;
  const right = target.x + target.w, bottom = target.y + target.h;
  // Four material bands preserve the authoritative native clear aperture.
  // They use isotropic source crops; the central window/keypad never stretches.
  const framePatches = [
    { source: { x: 738, y: 62, w: 620, h: 116 }, target: { x: target.x, y: target.y, w: target.w, h: opening.y - target.y } },
    { source: { x: 738, y: 1008, w: 620, h: 55 }, target: { x: target.x, y: opening.y + opening.h, w: target.w, h: bottom - opening.y - opening.h } },
    { source: { x: 738, y: 178, w: 46, h: 830 }, target: { x: target.x, y: opening.y, w: opening.x - target.x, h: opening.h } },
    { source: { x: 1306, y: 178, w: 52, h: 830 }, target: { x: opening.x + opening.w, y: opening.y, w: right - opening.x - opening.w, h: opening.h } }
  ];
  return { target, opening, socket: { ...face.socket }, progress: clamp(progress), framePatches,
    leafSource: { ...asset.closedOpening }, asset: asset.asset, leafMode: asset.leafMode, geometryPreserved: true, exact: false };
}

export function drawHubDecorDoorFaceV194(ctx, image, face, { progress = 0, active = false } = {}) {
  const asset = HUB_DECOR_PASSAGE_ASSETS_V194.door, plan = getHubDecorDoorPlanV194(face, { progress });
  if (!ctx || !plan || !ready(image, asset)) return null;
  const o = plan.opening;
  ctx.save();
  ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h); ctx.clip();
  if (plan.progress < 1) cover(ctx, image, plan.leafSource, { x: o.x - o.w * plan.progress, y: o.y, w: o.w, h: o.h });
  ctx.restore();
  for (const patch of plan.framePatches) cover(ctx, image, patch.source, patch.target);
  ctx.restore();
  return { ...face, progress: plan.progress, active: Boolean(active), asset: asset.asset,
    framePolicy: 'stationary-native-aperture-raster-bands', leafPolicy: 'single-clipped-sliding-leaf', geometryPreserved: true, exact: false };
}
