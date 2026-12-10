import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';

const ready = image => image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
const rectPath = (ctx, bounds) => ctx.rect(bounds.x, bounds.y, bounds.w, bounds.h);

function paintMaterial(ctx, plan, image) {
  const b = plan.panel, source = plan.material.source;
  ctx.fillStyle = plan.material.backing; ctx.fillRect(b.x, b.y, b.w, b.h);
  if (!ready(image) || source.x + source.w > image.naturalWidth || source.y + source.h > image.naturalHeight) return false;
  const scale = Math.min(1, (plan.material.architecturalHeight || b.h) / source.h), tileWidth = source.w * scale, tileHeight = source.h * scale;
  const drawable = resolveSpriteDrawableV134(image);
  ctx.save(); ctx.beginPath(); rectPath(ctx, b); ctx.clip();
  for (let y = b.y; y < b.y + b.h; y += tileHeight) {
    // Sample a central material face at its native aspect, never squeeze a
    // whole illustrated panel into the narrow door pier.
    for (let x = b.x + (b.w - tileWidth) / 2; x < b.x + b.w; x += tileWidth)
      ctx.drawImage(drawable, source.x, source.y, source.w, source.h, x, y, tileWidth, tileHeight);
  }
  ctx.restore(); return true;
}

/** Back phase belongs after wall art and before native traversal/actors. Front
 * phase is limited to the exact face surround and threshold on its support. */
export function drawTantalusDoorMountV193(ctx, plan, { wallAtlasImage = null, phase = 'back' } = {}) {
  if (!ctx || !plan?.geometryPreserved || !['back', 'front'].includes(phase)) return null;
  ctx.save(); ctx.globalAlpha = 1;
  let nativeMaterial = false;
  if (phase === 'back') {
    // Existing nameplates and observation glazing stay in front of this new
    // structural bay, including when a caller paints after room dressing.
    const b = plan.panel;
    const clipBounds = { x: b.x - 48, y: b.y - 30, w: b.w + 60, h: b.h + 34 };
    ctx.beginPath(); rectPath(ctx, clipBounds); ctx.clip();
    for (const hole of plan.protectedRegions) {
      ctx.beginPath(); rectPath(ctx, clipBounds); rectPath(ctx, hole); ctx.clip('evenodd');
    }
    if (plan.returnPolygon) {
      ctx.beginPath(); plan.returnPolygon.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.closePath(); ctx.fillStyle = '#15272c'; ctx.fill();
      ctx.strokeStyle = '#4c6262'; ctx.lineWidth = 1; ctx.stroke();
    }
    nativeMaterial = paintMaterial(ctx, plan, wallAtlasImage);
    ctx.fillStyle = 'rgba(0,8,11,.48)'; ctx.fillRect(b.x, b.y, b.w, b.h);
    for (const stile of plan.stiles) {
      ctx.fillStyle = '#13272d'; ctx.fillRect(stile.x, stile.y, stile.w, stile.h);
      ctx.fillStyle = '#526b6b'; ctx.fillRect(stile.x + 1, stile.y, 1, stile.h);
      for (let y = stile.y + 20; y < stile.y + stile.h - 4; y += 84) {
        ctx.fillStyle = '#8a9b8e'; ctx.fillRect(stile.x + 2, y, 2, 2);
      }
    }
    const h = plan.header;
    ctx.fillStyle = '#263d41'; ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = '#6e8580'; ctx.fillRect(h.x, h.y + 1, h.w, 2);
    ctx.fillStyle = '#0a1a1e'; ctx.fillRect(h.x, h.y + h.h - 3, h.w, 3);
    // A flush recess receives the original frame and moving leaves later.
    const f = plan.frame;
    ctx.fillStyle = '#09171b'; ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeStyle = '#546d6b'; ctx.lineWidth = 1;
    ctx.strokeRect(f.x + .5, f.y + .5, f.w - 1, f.h - 1);
  } else {
    const t = plan.target, f = plan.frame;
    // Only the thin outer perimeter is painted; the live aperture, leaves and
    // character passing through it are never replaced with an opaque block.
    ctx.beginPath(); rectPath(ctx, f); rectPath(ctx, t); ctx.clip('evenodd');
    ctx.fillStyle = '#263e42'; ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeStyle = '#738b82'; ctx.lineWidth = 1;
    ctx.strokeRect(f.x + .5, f.y + .5, f.w - 1, f.h - 1);
  }
  ctx.restore();
  // The actual standing line remains the shared datum for the visible sill
  // and the physical arrival. It has no diagonals in an orthographic room.
  if (phase === 'front') {
    const sill = plan.threshold;
    ctx.save(); ctx.fillStyle = '#78918a'; ctx.fillRect(sill.x, sill.y, sill.w, 1);
    ctx.fillStyle = '#233b3d'; ctx.fillRect(sill.x, sill.y + 1, sill.w, 2); ctx.restore();
  }
  return { roomId: plan.roomId, phase, panel: { ...plan.panel }, target: { ...plan.target },
    standingY: plan.standingY, geometryPreserved: true, nativeMaterial };
}
