/** Referenced raster skins for native Tantalus supports. Pixel crops come
 * from the untouched imagegen originals; no physical geometry is inferred
 * from their silhouettes. Unready images return null for the native fallback.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const rect = (x, y, w, h) => ({ x, y, w, h });
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
const asset = (id, name, sha256) => ({ id, path: `/assets/openai/hub/fidelity-v194/${name}.png`,
  width: 1536, height: 1024, sha256, exact: false, reconstruction: 'reference-visible-material-and-frontal-projection' });

export const HUB_DECOR_SURFACE_ASSETS_V194 = freeze([
  asset('floor-kit', 'floor-kit', '1e331b2b3c03617864a10f4ebbf125122e59939248936f57f8d31463094c58b1'),
  asset('circulation-kit', 'circulation-kit', 'd68a8335c96a8aa87e456d5a191b89ff7da4971c83530c98570ef35b825c4526')
]);
const cell = (assetId, x, y, w, h, role) => ({ assetId, source: rect(x, y, w, h), role, exact: false });
export const HUB_DECOR_SURFACES_V194 = freeze({
  schema: 194, assets: HUB_DECOR_SURFACE_ASSETS_V194, exact: false,
  alphaPolicy: 'untouched-original-rgba; crops-measured-at-alpha16; max-alpha254',
  cells: {
    'floor-grating': cell('floor-kit', 63, 81, 655, 439, 'nostromo-visible-fine-industrial-grating'),
    'floor-torrens': cell('floor-kit', 818, 82, 655, 439, 'torrens-visible-oblong-anti-slip-slots'),
    'floor-service': cell('floor-kit', 63, 591, 657, 365, 'gray-service-plate-project-reconstruction'),
    fascia: cell('floor-kit', 801, 759, 677, 77, 'frontal-deck-edge'),
    'deck-dark': cell('circulation-kit', 29, 224, 453, 112, 'frontal-dark-steel-catwalk-beam'),
    'deck-warm': cell('circulation-kit', 541, 224, 454, 112, 'frontal-warm-steel-catwalk-beam'),
    'deck-top-dark': cell('circulation-kit', 29, 224, 453, 16, 'visible-steel-top-edge'),
    'deck-top-warm': cell('circulation-kit', 541, 224, 454, 16, 'visible-steel-top-edge'),
    'guard-dark': cell('circulation-kit', 1059, 194, 442, 172, 'dark-tubular-three-post-guardrail'),
    'guard-warm': cell('circulation-kit', 1059, 706, 443, 173, 'warm-tubular-three-post-guardrail'),
    'ladder-left-dark': cell('circulation-kit', 191, 539, 17, 456, 'dark-ladder-left-rail'),
    'ladder-right-dark': cell('circulation-kit', 305, 539, 17, 456, 'dark-ladder-right-rail'),
    'ladder-rung-dark': cell('circulation-kit', 208, 570, 97, 14, 'dark-ladder-first-rung'),
    'ladder-left-warm': cell('circulation-kit', 703, 539, 17, 456, 'warm-ladder-left-rail'),
    'ladder-right-warm': cell('circulation-kit', 817, 539, 17, 456, 'warm-ladder-right-rail'),
    'ladder-rung-warm': cell('circulation-kit', 720, 570, 97, 14, 'warm-ladder-first-rung')
  }
});

export function getHubDecorSurfaceV194(id) {
  return Object.hasOwn(HUB_DECOR_SURFACES_V194.cells, id) ? HUB_DECOR_SURFACES_V194.cells[id] : null;
}
const assetFor = c => HUB_DECOR_SURFACE_ASSETS_V194.find(candidate => candidate.id === c?.assetId);
const imageFor = (images, c) => {
  const definition = assetFor(c), image = definition && images?.get?.(definition.path);
  return image?.complete === true && image.naturalWidth === definition.width && image.naturalHeight === definition.height ? image : null;
};
const warmRooms = new Set(['bridge', 'briefing', 'combat-information', 'crew-quarters', 'mess', 'personal-refuge',
  'frontier-civil-counter', 'flight-control-cockpit', 'galley-service', 'sensor-array']);
const industrialRooms = new Set(['dropship-hangar', 'reactor', 'workshop', 'vehicle-bay', 'engine-room',
  'maintenance-spine', 'logistics', 'proving-ground']);
const roomId = room => typeof room === 'string' ? room : room?.id || room?.roomId;
const toneFor = room => warmRooms.has(roomId(room)) ? 'warm' : 'dark';

/** Uniform horizontal repetition, with the last partial tile cropped in
 * source space. Target rectangles never enlarge to fill a leftover gap.
 */
function horizontal(ctx, image, c, bounds) {
  if (!valid(bounds)) return 0;
  const s = c.source, scale = bounds.h / s.h, tileWidth = s.w * scale;
  if (!(scale > 0) || !(tileWidth > 0)) return 0;
  let count = 0;
  for (let x = bounds.x; x < bounds.x + bounds.w - 1e-7; x += tileWidth) {
    const w = Math.min(tileWidth, bounds.x + bounds.w - x);
    ctx.drawImage(image, s.x, s.y, w / scale, s.h, x, bounds.y, w, bounds.h); count += 1;
  }
  return count;
}
function vertical(ctx, image, c, bounds) {
  if (!valid(bounds)) return 0;
  const s = c.source, scale = bounds.w / s.w, tileHeight = s.h * scale;
  if (!(scale > 0) || !(tileHeight > 0)) return 0;
  let count = 0;
  for (let y = bounds.y; y < bounds.y + bounds.h - 1e-7; y += tileHeight) {
    const h = Math.min(tileHeight, bounds.y + bounds.h - y);
    ctx.drawImage(image, s.x, s.y, s.w, h / scale, bounds.x, y, bounds.w, h); count += 1;
  }
  return count;
}
const sourceReceipt = (c, target) => ({ asset: assetFor(c).path, source: { ...c.source }, target: { ...target } });

/** geometry is the native floor model (bounds/mode/dxPerY/walkY), or the
 * V193 depth section (paintBounds/projection/railY). The clip is authoritative.
 */
export function paintHubDecorFloorV194(ctx, images, room, geometry, { phase = 'surface', cameraX = null, width = 1280 } = {}) {
  const b = geometry?.paintBounds || geometry?.bounds;
  if (!ctx || !valid(b)) return null;
  const id = phase === 'fascia' ? 'fascia' : industrialRooms.has(roomId(room)) ? 'floor-grating'
    : warmRooms.has(roomId(room)) ? 'floor-torrens' : 'floor-service';
  const c = getHubDecorSurfaceV194(id), image = imageFor(images, c);
  if (!image) return null;
  const visible = cameraX === null ? { ...b } : { x: Math.max(b.x, cameraX), y: b.y,
    w: Math.min(b.x + b.w, cameraX + width) - Math.max(b.x, cameraX), h: b.h };
  if (!valid(visible)) return null;
  const shear = geometry.mode === 'parallel-oblique' ? Number(geometry.dxPerY) || 0 : 0;
  const railY = Number.isFinite(geometry.walkY) ? geometry.walkY : geometry.railY ?? b.y;
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
    if (shear) ctx.transform(1, 0, shear, 1, -shear * railY, 0);
    // Keep a world-fixed tile origin when the camera moves. Overscan covers
    // the oblique return; the native room clip still owns the outside edge.
    const tileWidth = c.source.w * b.h / c.source.h, shift = Math.abs(shear * b.h);
    const left = b.x + Math.floor((visible.x - b.x - shift) / tileWidth) * tileWidth;
    const target = { x: left, y: b.y, w: visible.x + visible.w - left + shift, h: b.h };
    const drawn = horizontal(ctx, image, c, target);
    return { schema: 194, family: 'floor', cell: id, phase, drawn, bounds: { ...b },
      projectionDxPerY: shear, physicalGeometryChanged: false, ...sourceReceipt(c, b) };
  } finally { ctx.restore(); }
}

/** Raster skins respect the native split front faces and guard spans. Native
 * rear consoles, destination plaques and opening markers remain separate
 * functional layers; callers may keep those native passes around this skin.
 */
export function paintHubDecorPlatformV194(ctx, images, plan, { phase = 'back', room = plan?.roomId } = {}) {
  if (!ctx || !valid(plan?.sourceBounds) || !['back', 'front', 'all'].includes(phase)) return null;
  const tone = toneFor(room), deck = getHubDecorSurfaceV194(`deck-${tone}`), guard = getHubDecorSurfaceV194(`guard-${tone}`);
  const image = imageFor(images, deck);
  if (!image || !imageFor(images, guard)) return null;
  const paints = []; let drawn = 0;
  ctx.save();
  try {
    if (plan.roomBounds) { ctx.beginPath(); ctx.rect(plan.roomBounds.x, 0, plan.roomBounds.w, 720); ctx.clip(); }
    if (phase !== 'front') {
      for (const span of plan.railSpans || []) {
        const target = rect(span.left, plan.railY - plan.railHeight, span.right - span.left, plan.railHeight);
        if (!valid(target)) continue;
        drawn += horizontal(ctx, image, guard, target); paints.push({ part: 'guard', ...sourceReceipt(guard, target) });
      }
      if (plan.depthY > 0) {
        const top = getHubDecorSurfaceV194(`deck-top-${tone}`);
        for (const polygon of plan.topSurfaces || []) {
          const x = polygon[0][0], right = polygon[1][0], target = rect(x, plan.footY, right - x, plan.depthY);
          if (!valid(target)) continue;
          ctx.save();
          ctx.beginPath(); polygon.forEach(([px, py], index) => index ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.clip();
          ctx.transform(1, 0, plan.depthDx / plan.depthY, 1, -plan.footY * plan.depthDx / plan.depthY, 0);
          drawn += horizontal(ctx, image, top, target); ctx.restore();
          paints.push({ part: 'top-surface', ...sourceReceipt(top, target) });
        }
      }
    }
    if (phase !== 'back') for (const target of plan.frontFaces || []) {
      if (!valid(target)) continue;
      drawn += horizontal(ctx, image, deck, target); paints.push({ part: 'front-face', ...sourceReceipt(deck, target) });
    }
    return { schema: 194, family: 'platform', id: plan.id, phase, drawn, paints,
      supportY: plan.footY, openings: (plan.openings || []).map(opening => ({ left: opening.left, right: opening.right })),
      handledParts: ['guard', 'top-surface', 'front-face'], retainedNativeParts: ['rear-consoles', 'destination-plaques', 'opening-markers'],
      physicalGeometryChanged: false };
  } finally { ctx.restore(); }
}

/** Each rung uses the measured sprite crop at the existing V139 rung y.
 * Rails keep their native six-pixel width and upper/lower physical extents.
 */
export function paintHubDecorLadderV194(ctx, images, mount, { room = null } = {}) {
  if (!ctx || !mount || ![mount.left, mount.width, mount.railTop, mount.railBottom].every(Number.isFinite)
    || mount.width < 18 || !(mount.railBottom > mount.railTop) || !Array.isArray(mount.rungs)) return null;
  const tone = toneFor(room), left = getHubDecorSurfaceV194(`ladder-left-${tone}`),
    right = getHubDecorSurfaceV194(`ladder-right-${tone}`), rung = getHubDecorSurfaceV194(`ladder-rung-${tone}`);
  const image = imageFor(images, left);
  if (!image) return null;
  const bounds = rect(mount.left, mount.railTop, mount.width, mount.railBottom - mount.railTop);
  let drawn = 0;
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(bounds.x, bounds.y, bounds.w, bounds.h); ctx.clip();
    drawn += vertical(ctx, image, left, rect(mount.left, mount.railTop, 6, bounds.h));
    drawn += vertical(ctx, image, right, rect(mount.left + mount.width - 6, mount.railTop, 6, bounds.h));
    for (const step of mount.rungs) {
      const target = rect(mount.left + 6, step.y, mount.width - 12, rung.source.h * (mount.width - 12) / rung.source.w);
      drawn += horizontal(ctx, image, rung, target);
    }
    return { schema: 194, family: 'ladder', bounds, drawn, rungYs: mount.rungs.map(step => step.y),
      sourceAssets: [assetFor(left).path], supportTop: mount.physicalTop, supportBottom: mount.physicalBottom,
      physicalGeometryChanged: false };
  } finally { ctx.restore(); }
}
