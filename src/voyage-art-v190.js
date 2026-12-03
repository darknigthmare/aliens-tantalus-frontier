// V190: presentation of existing voyage shots. No trip, actor or clock writes.
// Sources are requested only when the corresponding native shot is drawn.
import { resetVoyageCanopyFailuresV191 } from './voyage-canopy-art-v191.js';
export const VOYAGE_ART_V190 = Object.freeze({
  ship: Object.freeze({ id: 'tantalus-reused', path: '/assets/openai/ui/title/v79/orbitals/orbitals-01-tantalus-transport.png',
    width: 1600, height: 900, crop: Object.freeze([92, 219, 1411, 411]), mirror: true }),
  base: Object.freeze({ id: 'cryopod-base', path: '/assets/story/voyage-v190/cryopod-base.png',
    width: 2172, height: 724, crop: Object.freeze([84, 208, 2008, 390]), mirror: false })
});

export function voyageArtForSceneV190(scene) {
  if (scene === 'departure' || scene === 'crossing') return VOYAGE_ART_V190.ship;
  if (scene === 'hypersleep' || scene === 'wake' || scene === 'alarm-wake') return VOYAGE_ART_V190.base;
  return null;
}

const ready = (image, asset) => image?.complete === true
  && image.naturalWidth === asset.width && image.naturalHeight === asset.height;

/** Image itself owns decode state. There is deliberately no onload/onerror
 * callback, timer or RAF: a late decode cannot draw or advance an old shot. */
export function voyageArtImageV190(images, scene, ImageCtor = globalThis.Image) {
  const asset = voyageArtForSceneV190(scene);
  if (!asset || !images || typeof images !== 'object') return null;
  if (!Object.hasOwn(images, asset.path)) {
    if (typeof ImageCtor !== 'function' || !Object.isExtensible(images)) return null;
    try {
      const image = new ImageCtor();
      images[asset.path] = image;
      image.decoding = 'async';
      image.src = asset.path;
    } catch { images[asset.path] = null; }
  }
  return ready(images[asset.path], asset) ? images[asset.path] : null;
}

/** A new native play may retry failed sources, without eagerly requesting any. */
export function resetVoyageArtFailuresV190(images) {
  if (!images || typeof images !== 'object') return;
  resetVoyageCanopyFailuresV191(images);
  for (const asset of Object.values(VOYAGE_ART_V190)) {
    const image = images[asset.path];
    if (Object.hasOwn(images, asset.path) && (image === null || image?.complete && !ready(image, asset))) delete images[asset.path];
  }
}

function paint(ctx, image, asset, box, topAligned = false) {
  if (!ready(image, asset)) return false;
  const [sx, sy, sw, sh] = asset.crop, [x, y, w, h] = box;
  const scale = Math.min(w / sw, h / sh), dw = sw * scale, dh = sh * scale;
  const dx = x + (w - dw) / 2, dy = topAligned ? y : y + (h - dh) / 2;
  ctx.save();
  try {
    if (asset.mirror) { ctx.translate(dx + dw, dy); ctx.scale(-1, 1); ctx.drawImage(image, sx, sy, sw, sh, 0, 0, dw, dh); }
    else ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
    return true;
  } catch { return false; }
  finally { ctx.restore(); }
}

/** Fits inside the exact historical glyph envelope; native trajectory and plume
 * stay outside this painter. The original source faces left, hence the mirror. */
export function drawVoyageShipV190(ctx, image, x, y, scale = 1) {
  return paint(ctx, image, VOYAGE_ART_V190.ship, [x - 38 * scale, y - 10 * scale, 68 * scale, 18 * scale]);
}

/** Only the old lower-body rectangle is illustrated. The final source ratio
 * aligns its deck and feet to that rectangle without stretching its pixels. */
export function drawVoyagePodBaseV190(ctx, image, x, y, w, h) {
  return paint(ctx, image, VOYAGE_ART_V190.base, [x, y + h * .55, w, h * .45], true);
}
