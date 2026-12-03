// V192: only the physical body of the existing bridge navigation table.
// Projection, contact geometry, actor order and voyage state remain native.
export const VOYAGE_NAVIGATION_ART_V192 = Object.freeze({
  path: '/assets/story/voyage-v192/navigation-table-body.png', width: 2172, height: 724,
  crop: Object.freeze([57, 44, 2058, 649])
});

const ready = image => image?.complete === true
  && image.naturalWidth === VOYAGE_NAVIGATION_ART_V192.width && image.naturalHeight === VOYAGE_NAVIGATION_ART_V192.height;
const cacheLike = cache => cache && ['has', 'get', 'set', 'delete'].every(key => typeof cache[key] === 'function');

/** Called only while drawing the actual bridge prop. No decode callbacks,
 * timers or RAF are installed: a late decode cannot address a previous room. */
export function voyageNavigationImageV192(cache, ImageCtor = globalThis.Image) {
  if (!cacheLike(cache)) return null;
  const { path } = VOYAGE_NAVIGATION_ART_V192;
  if (!cache.has(path)) {
    if (typeof ImageCtor !== 'function') return null;
    try { const image = new ImageCtor(); cache.set(path, image); image.decoding = 'async'; image.src = path; }
    catch { cache.set(path, null); }
  }
  return ready(cache.get(path)) ? cache.get(path) : null;
}

/** A later hub start may retry a failed image, without requesting it early. */
export function resetVoyageNavigationFailuresV192(cache) {
  if (!cacheLike(cache)) return;
  const { path } = VOYAGE_NAVIGATION_ART_V192, image = cache.get(path);
  if (cache.has(path) && (image === null || image?.complete && !ready(image))) cache.delete(path);
}

/** Uniform fit inside the historical body box, anchored to its floor.
 * At native 170x54, the original visible top is inset less than 0.4 pixel. */
export function drawVoyageNavigationBodyV192(ctx, image, { x, w, h, floorY }) {
  if (!ready(image)) return false;
  const [sx, sy, sw, sh] = VOYAGE_NAVIGATION_ART_V192.crop;
  const scale = Math.min(w / sw, h / sh), width = sw * scale, height = sh * scale;
  ctx.save();
  try { ctx.drawImage(image, sx, sy, sw, sh, x + (w - width) / 2, floorY - height, width, height); return true; }
  catch { return false; }
  finally { ctx.restore(); }
}
