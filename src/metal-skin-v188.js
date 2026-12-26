// V188 — worn metal over a machine drawn with shapes (TALOS loaders, Titan; bible §18.6, §38.5). The machine is drawn on
// a layer of its own, takes the grain and the wear of a plate the game already owns, a light from above and a shade at its
// feet, and goes back in place. Outline, moves and hit areas do not change. Without a canvas or before the plate is
// loaded, the machine is drawn as it was.
const PLATE = { src: '/assets/insertion/v188/moon-limb.png', rect: [340, 340, 560, 560] }; let plate = null; const layers = [], grains = new Map(); // the plate, tiled and lit, is painted once per size
function plateReady() {
  if (!plate) { if (typeof globalThis.Image !== 'function') return false; plate = new globalThis.Image(); plate.decoding = 'async'; plate.src = PLATE.src; }
  return Boolean(plate.complete && plate.naturalWidth);
}
function layer(i, w, h) {
  const c = layers[i] ||= globalThis.document?.createElement?.('canvas'); if (!c?.getContext) return null;
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); return g;
}
function grainOf(W, H, k) {
  const key = `${W}x${H}`; if (grains.has(key)) return grains.get(key);
  const c = globalThis.document?.createElement?.('canvas'); if (!c?.getContext) return null; c.width = W; c.height = H; const grain = c.getContext('2d');
  const [sx, sy, sw, sh] = PLATE.rect, side = 170 * k; for (let y = 0, r = 0; y < H; y += side, r++) for (let x = 0, c = 0; x < W; x += side, c++) { grain.save(); grain.translate(x + (c & 1 ? side : 0), y + (r & 1 ? side : 0)); grain.scale(c & 1 ? -1 : 1, r & 1 ? -1 : 1); grain.drawImage(plate, sx, sy, sw, sh, 0, 0, side + 1, side + 1); grain.restore(); } // mirrored tiles: no seam
  const g = grain.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,250,236,.08)'); g.addColorStop(.45, 'rgba(20,22,24,.28)'); g.addColorStop(1, 'rgba(6,9,11,.62)'); grain.fillStyle = g; grain.fillRect(0, 0, W, H);
  if (grains.size >= 6) grains.delete(grains.keys().next().value); grains.set(key, c); return c;
}
/** `box`: { x, y, w, h } of everything the machine may cover, in the units of ctx. `draw(target)` paints it. */
export function drawMetalSkinV188(ctx, box, draw, { strength = .78 } = {}) {
  const m = ctx?.getTransform?.(), k = m ? Math.min(2, Math.hypot(m.a, m.b)) : 0, W = Math.ceil(box.w * k), H = Math.ceil(box.h * k);
  if (!(W > 0 && H > 0) || W > 2400 || H > 1800 || !plateReady()) { draw(ctx); return false; }
  const body = layer(0, W, H), grain = layer(1, W, H), skin = grainOf(W, H, k); if (!body || !grain || !skin) { draw(ctx); return false; }
  body.save(); body.setTransform(k, 0, 0, k, -box.x * k, -box.y * k); try { draw(body); } finally { body.restore(); }
  grain.drawImage(skin, 0, 0);
  grain.globalCompositeOperation = 'destination-in'; grain.drawImage(body.canvas, 0, 0, W, H, 0, 0, W, H);
  body.globalCompositeOperation = 'overlay'; body.globalAlpha = strength; body.drawImage(grain.canvas, 0, 0, W, H, 0, 0, W, H); body.globalAlpha = 1; body.globalCompositeOperation = 'source-over';
  ctx.drawImage(body.canvas, 0, 0, W, H, box.x, box.y, W / k, H / k); return true;
}
