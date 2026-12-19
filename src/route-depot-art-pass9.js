// Port-Méridien → Cocyte. Image ownership is per mission, outside saved state.
// The original PNGs are sampled directly. Rectangles exclude transparent margins.
const asset = (key, width, height) => Object.freeze({ path: '/assets/story/route-depot-pass9/' + key + '.png', width, height });
export const DEPOT_MEDIA_PASS9 = Object.freeze({
  cart: asset('cart', 1683, 935),
  truck: asset('truck', 1261, 1247),
  crawler: asset('crawler', 1586, 992),
  pipe: asset('pipe', 1706, 922),
  ladder: asset('ladder', 860, 1828),
  pylon: asset('pylon', 836, 1881),
  gate: asset('gate', 1254, 1254),
  culvert: asset('culvert', 1774, 887),
  horizon: asset('horizon', 1942, 809),
  verge: asset('verge', 1774, 887),
  road: asset('road', 2172, 724),
  drain: asset('drain', 2172, 724),
});

export const DEPOT_FRAMES_PASS9 = Object.freeze({
  'route-depot-wreck-cart': Object.freeze(['cart', 34, 55, 1610, 818]),
  'route-depot-wreck-truck': Object.freeze(['truck', 12, 102, 1236, 998]),
  'route-depot-wreck-crawler': Object.freeze(['crawler', 70, 18, 1450, 947]),
  'route-depot-ditch-shelter': Object.freeze(['pipe', 20, 154, 1667, 632]),
  'route-depot-ditch-ladder': Object.freeze(['ladder', 179, 14, 502, 1797]),
  'route-depot-pylon': Object.freeze(['pylon', 220, 8, 396, 1858]),
  'route-depot-gate': Object.freeze(['gate', 13, 30, 1227, 1187]),
  'route-depot-culvert': Object.freeze(['culvert', 22, 30, 1728, 829]),
  'route-depot-fence-cut': Object.freeze(['verge', 24, 24, 1732, 392]),
  'route-depot-marker': Object.freeze(['verge', 66, 498, 84, 363]),
  'route-depot-vent-grate': Object.freeze(['verge', 722, 724, 1025, 138])
});

// No asynchronous callbacks or blocking of actor loading. Failure is local to each file.
export function loadDepotArtPass9(ImageCtor = globalThis.Image) {
  const images = new Map();
  if (typeof ImageCtor !== 'function') return images;
  for (const [key, { path }] of Object.entries(DEPOT_MEDIA_PASS9)) {
    try {
      const image = new ImageCtor();
      image.decoding = 'async';
      image.src = path;
      images.set(key, image);
    } catch { /* The adjacent Canvas drawing stays available. */ }
  }
  return images;
}

function ready(images, key) {
  const image = images?.get(key), file = DEPOT_MEDIA_PASS9[key];
  if (!file || !image?.complete || image.naturalWidth !== file.width || image.naturalHeight !== file.height) return null;
  const src = image.currentSrc || image.src;
  return src === file.path || src === globalThis.location?.origin + file.path ? image : null;
}

// Spatial anchors use the same baseline as the native terrain. Mirroring is used only
// to point both torn edges of the fence inwards. It never flips a character or labels.
export function drawDepotPropPass9(ctx, images, slot, centre, baseline, width, height, mirror = false) {
  const frame = DEPOT_FRAMES_PASS9[slot];
  if (!frame || !images) return false;
  const [key, x, y, w, h] = frame, image = ready(images, key);
  if (!image) return false;
  ctx.save();
  try {
    ctx.translate(centre, baseline);
    if (mirror) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(image, x, y, w, h, -width / 2, -height, width, height);
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

// One non-repeating panorama. Clamp the source window even at the far ends of the road.
export function drawDepotHorizonPass9(ctx, images, cameraX, cameraY, W, H) {
  const image = ready(images, 'horizon');
  if (!image) return false;
  const scale = Math.max(W / image.naturalWidth, (H + 20) / image.naturalHeight);
  const x = Math.max(W - image.naturalWidth * scale, Math.min(0, -cameraX * .115));
  const y = Math.max(H - image.naturalHeight * scale, Math.min(0, -cameraY * .05));
  try {
    ctx.drawImage(image, x, y, image.naturalWidth * scale, image.naturalHeight * scale);
    return true;
  } catch { return false; }
}

// The tarmac is foreshortened. The drain wall is seen head-on. Only request the
// visible tiles and clip the last one to the bank instead of stretching it.
export function drawDepotStripPass9(ctx, images, key, cameraX, x, y, width, height, span) {
  const image = ready(images, key);
  if (!image) return false;
  const first = Math.max(0, Math.floor((cameraX - x) / span));
  const end = Math.min(x + width, cameraX + (ctx.canvas?.width || 1280) + span);
  try {
    for (let left = x + first * span; left < end; left += span) {
      const w = Math.min(span, x + width - left);
      ctx.drawImage(image, 0, 0, image.naturalWidth * w / span, image.naturalHeight, left, y, w, height);
    }
    return true;
  } catch { return false; }
}
