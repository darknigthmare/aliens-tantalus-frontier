// V188 — the M577 of the missions drawn from the game's own side picture (already shipped for the Act V sequences) instead of the
// code-drawn stand-in: wheels turned from the picture itself, wreck and command variants made from it. Hitbox and scale: m577-scale-v188.js.
const PATH = '/assets/act5/v188/m577-side-corrected.png';
const RECT = Object.freeze([19, 18, 2124, 706]), GROUND = 720.5, OUT = 2; // source crop, tyre line, prepared pixels per game pixel
export const M577_PICTURE_WHEELS_V188 = Object.freeze([Object.freeze([285, 504, 212]), Object.freeze([1466, 520, 201])]);
let image = null, failed = false; const sheets = new Map();
function source() {
  if (failed || typeof Image === 'undefined' || typeof globalThis.document?.createElement !== 'function') return null;
  if (!image) { image = new Image(); image.decoding = 'async'; image.onerror = () => { failed = true; }; image.src = PATH; }
  return image.complete && image.naturalWidth > 0 ? image : null;
}
function sheet(width, wreck) {
  const key = `${width}:${wreck}`, ready = sheets.get(key); if (ready) return ready;
  const picture = source(); if (!picture) return null;
  const canvas = document.createElement('canvas'); canvas.width = Math.round(width * OUT); canvas.height = Math.round(canvas.width * RECT[3] / RECT[2]);
  const c = canvas.getContext('2d'); if (!c) return null; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(picture, ...RECT, 0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'source-atop';
  // Same light as the levels: lit from above, the skirt in shade.
  const shade = c.createLinearGradient(0, 0, 0, canvas.height); shade.addColorStop(0, 'rgba(214,222,210,.1)'); shade.addColorStop(.45, 'rgba(10,14,12,.04)'); shade.addColorStop(1, 'rgba(6,9,8,.4)');
  c.fillStyle = shade; c.fillRect(0, 0, canvas.width, canvas.height);
  if (wreck) {
    c.fillStyle = 'rgba(12,9,7,.66)'; c.fillRect(0, 0, canvas.width, canvas.height);
    for (const [u, v, r] of [[.27, .55, .05], [.62, .42, .034], [.5, .62, .028]]) { const x = u * canvas.width, y = v * canvas.height, R = r * canvas.width, hole = c.createRadialGradient(x, y, 0, x, y, R); hole.addColorStop(0, '#020202'); hole.addColorStop(.55, 'rgba(4,3,3,.95)'); hole.addColorStop(.75, 'rgba(120,62,28,.5)'); hole.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = hole; c.fillRect(x - R, y - R, R * 2, R * 2); }
  }
  if (sheets.size > 5) sheets.clear(); sheets.set(key, canvas); return canvas;
}
/** Draws the vehicle, tyres on `footY`, from x to x + w. `turn`: metres rolled in pixels. False while the picture is not there. */
export function drawM577PictureV188(ctx, x, footY, facing, { w, turn = 0, hurt = 0, recoil = 0, command = false, wreck = false, hitchHeight = 24 } = {}) {
  const canvas = ctx?.drawImage && sheet(w, Boolean(wreck)); if (!canvas) return false;
  const k = w / RECT[2], h = RECT[3] * k, top = -(GROUND - RECT[1]) * k, at = (sx, sy) => [(sx - RECT[0]) * k, top + (sy - RECT[1]) * k], px = canvas.width / w;
  ctx.save(); ctx.translate(facing < 0 ? x + w : x, footY); ctx.scale(facing < 0 ? -1 : 1, 1); ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(w * .5, 0, w * .49, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (command) { ctx.strokeStyle = '#1e1c18'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(w * .3, top + h * .25); ctx.lineTo(w * .285, top - 46); ctx.moveTo(w * .34, top + h * .25); ctx.lineTo(w * .332, top - 28); ctx.stroke(); } // [PROPOSÉ] whip antennas
  ctx.drawImage(canvas, 0, top, w, h);
  for (const [sx, sy, sr] of M577_PICTURE_WHEELS_V188) {
    if (!turn || wreck) break;
    const [cx, cy] = at(sx, sy), r = sr * k; ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.arc(0, 0, r - .5, 0, Math.PI * 2); ctx.clip(); ctx.rotate(turn / r);
    ctx.drawImage(canvas, (cx - r) * px, (cy - r - top) * px, r * 2 * px, r * 2 * px, -r, -r, r * 2, r * 2); ctx.restore();
  }
  // Drop hitch from the high bumper to the trailers' drawbar height.
  const [mx, my] = at(44, 326); ctx.strokeStyle = '#4d4a42'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(2, -hitchHeight); ctx.stroke();
  if (!wreck) { const [lx, ly] = at(2100, 560), glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 34); glow.addColorStop(0, 'rgba(255,238,190,.5)'); glow.addColorStop(1, 'rgba(255,238,190,0)'); ctx.fillStyle = glow; ctx.fillRect(lx - 34, ly - 34, 68, 68); ctx.fillStyle = '#fff0c4'; ctx.fillRect(lx - 3, ly - 2, 5, 4); }
  if (recoil > 0) { const [gx, gy] = at(705, 98), flash = ctx.createRadialGradient(gx, gy, 0, gx, gy, 22); flash.addColorStop(0, 'rgba(255,240,180,.95)'); flash.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = flash; ctx.fillRect(gx - 22, gy - 22, 44, 44); }
  if (hurt > 0) { ctx.fillStyle = 'rgba(255,190,90,.8)'; for (const [u, v] of [[.2, .5], [.44, .36], [.71, .48]]) ctx.fillRect(w * u, top + h * v, 3, 3); } // sparks
  ctx.restore(); return true;
}
