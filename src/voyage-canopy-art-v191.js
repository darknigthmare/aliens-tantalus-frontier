// V191: the existing pod's detachable canopy rim. Glass, sleeper and motion
// remain native; the large source opening is transparent, with no glass pixels.
export const VOYAGE_CANOPY_V191 = Object.freeze({
  path: '/assets/story/voyage-v191/cryopod-canopy-rim.png', width: 2172, height: 724,
  crop: Object.freeze([117, 144, 1935, 451])
});

const ready = image => image?.complete === true
  && image.naturalWidth === VOYAGE_CANOPY_V191.width && image.naturalHeight === VOYAGE_CANOPY_V191.height;
const hasCanopy = scene => scene === 'hypersleep' || scene === 'wake' || scene === 'alarm-wake';

/** Decode state is polled only by the active native frame. No callbacks,
 * timers or RAF are installed, so a late decode cannot address an old shot. */
export function voyageCanopyImageV191(images, scene, ImageCtor = globalThis.Image) {
  if (!hasCanopy(scene) || !images || typeof images !== 'object') return null;
  const { path } = VOYAGE_CANOPY_V191;
  if (!Object.hasOwn(images, path)) {
    if (typeof ImageCtor !== 'function' || !Object.isExtensible(images)) return null;
    try {
      const image = new ImageCtor();
      images[path] = image; image.decoding = 'async'; image.src = path;
    } catch { images[path] = null; }
  }
  return ready(images[path]) ? images[path] : null;
}

/** Retry only a failed owned source on a later play, with no eager request. */
export function resetVoyageCanopyFailuresV191(images) {
  if (!images || typeof images !== 'object') return;
  const { path } = VOYAGE_CANOPY_V191, image = images[path];
  if (Object.getOwnPropertyDescriptor(images, path)?.configurable
      && (image === null || image?.complete && !ready(image))) delete images[path];
}

/** Called inside the original hinge transform. The lower-left crop corner
 * stays at the native pivot; uniform width fit keeps both rail endpoints.
 * At 1280x720 the painted outer rim rises 6.24 px above the native glass. */
export function drawVoyageCanopyRimV191(ctx, image, podWidth) {
  if (!ready(image)) return false;
  const [sx, sy, sw, sh] = VOYAGE_CANOPY_V191.crop, width = podWidth * .96, height = width * sh / sw;
  ctx.save();
  try { ctx.drawImage(image, sx, sy, sw, sh, 0, -height, width, height); return true; }
  catch { return false; }
  finally { ctx.restore(); }
}
