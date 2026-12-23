/** V188 spec 024: a weapon without a plate is held as ITS OWN shape. Its relative's plate (held-weapon-standins-v188.js) keeps
 * everything the hands and the shots rest on — grip, support, muzzle, size — and only the pixels change: the shape is painted
 * on a sheet of the plate's size with its bore on the plate's bore and its grip under the plate's grip. */
import { drawWeaponShapeV188, weaponShapeBoundsV188, weaponShapeHoldV188 } from './weapon-shapes-v188.js';

const LIMIT = 6, sheets = new Map();
/** Where the shape goes on the plate: { x, y, scale, angle, flip }. Null when the shape is not one a hand can hold. */
export function heldWeaponShapePlacementV188(weaponId, profile) {
  const hold = weaponShapeHoldV188(weaponId), bounds = weaponShapeBoundsV188(weaponId);
  if (!hold || !bounds || !profile?.sourceWidth) return null;
  const { sourceWidth: w, sourceHeight: h, alphaBounds: [left, top, right, bottom] } = profile;
  if (hold === 'device') {
    const scale = Math.min((right - left) / (bounds[2] - bounds[0]), (bottom - top) / (bounds[3] - bounds[1]));
    return { x: (left + right) / 2 - (bounds[0] + bounds[2]) / 2 * scale, y: (top + bottom) / 2 - (bounds[1] + bounds[3]) / 2 * scale, scale, angle: 0, flip: 1 };
  }
  const grip = [profile.gripPivot.x * w, profile.gripPivot.y * h], muzzle = [profile.muzzlePivot.x * w, profile.muzzlePivot.y * h];
  const angle = profile.axisMeaning === 'bore-axis' ? Math.atan2(profile.boreAxis.y, Math.abs(profile.boreAxis.x)) : 0, flip = profile.sourceFacing < 0 ? -1 : 1;
  // The plate's grip seen from its muzzle, along and across the bore.
  const dx = (grip[0] - muzzle[0]) * flip, dy = grip[1] - muzzle[1];
  const along = dx * Math.cos(angle) + dy * Math.sin(angle), across = dy * Math.cos(angle) - dx * Math.sin(angle);
  // At most a fifth longer than the plate: a bullpup's grip sits so far forward that matching the muzzle alone would swell it.
  const scale = Math.min(Math.abs(along) / Math.max(1, hold.muzzle[0] - hold.grip[0]), (right - left) * 1.2 / (bounds[2] - bounds[0]));
  // The palm lands on the drawn grip: the bore gives way only when the plate's grip is higher or lower than the drawn one.
  const palm = across / scale + hold.muzzle[1], drop = palm - Math.max(hold.grip[1], Math.min(hold.grip[2], palm));
  const ox = along - hold.grip[0] * scale, oy = (drop - hold.muzzle[1]) * scale;
  return { x: muzzle[0] + (ox * Math.cos(angle) - oy * Math.sin(angle)) * flip, y: muzzle[1] + ox * Math.sin(angle) + oy * Math.cos(angle), scale, angle, flip };
}
/** The sheet drawn in place of the relative's image, or null (no canvas here, or not a held shape). Keeps the last six. */
export function heldWeaponShapeImageV188(weaponId, profile, document = globalThis.document) {
  const key = `${weaponId}:${profile?.imageKey}`;
  if (sheets.has(key)) { const sheet = sheets.get(key); sheets.delete(key); sheets.set(key, sheet); return sheet; }
  const place = document?.createElement ? heldWeaponShapePlacementV188(weaponId, profile) : null;
  const canvas = place && document.createElement('canvas'), ctx = canvas?.getContext?.('2d');
  if (!ctx) return null;
  canvas.width = profile.sourceWidth; canvas.height = profile.sourceHeight;
  ctx.translate(place.x, place.y); ctx.scale(place.flip, 1); ctx.rotate(place.angle); ctx.scale(place.scale, place.scale);
  drawWeaponShapeV188(ctx, weaponId);
  Object.assign(canvas, { complete: true, naturalWidth: canvas.width, naturalHeight: canvas.height });
  sheets.set(key, canvas);
  if (sheets.size > LIMIT) sheets.delete(sheets.keys().next().value);
  return canvas;
}
