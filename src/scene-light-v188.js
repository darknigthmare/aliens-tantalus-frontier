// V188 — dynamic light with one-bounce-per-frame indirect light, on a coarse world grid.
// A 2D stand-in for global illumination: every lamp, fire, flash and door light is traced
// cell by cell against the decks, walls and closed doors (soft shadows); what it hits is
// re-emitted with the colour of the surface and spreads to the neighbouring cells, frame
// after frame, so light turns corners and fades out instead of stopping. Open sky lights
// from above and is blocked by the decks; the painted backdrop lends its own colour.
// The result is laid over the finished scene: one multiply pass (shade), one additive pass (glow).
// It never goes below a readable floor and never feeds stealth, detection or combat.
const CELL = 16, MARGIN = 6, COLS = 1280 / CELL + MARGIN * 2, ROWS = 720 / CELL + MARGIN * 2, COUNT = COLS * ROWS;
export const SCENE_LIGHT_V188 = Object.freeze({ cell: CELL, margin: MARGIN, cols: COLS, rows: ROWS, maxSources: 28, indirectDecay: .9, bounce: .34, airScatter: .035 });
const clamp01 = n => n < 0 ? 0 : n > 1 ? 1 : n;

export class SceneLightV188 {
  constructor({ createCanvas = () => globalThis.document?.createElement?.('canvas') } = {}) {
    this.occlusion = new Float32Array(COUNT); this.sky = new Float32Array(COUNT); this.seen = new Uint8Array(COUNT);
    this.direct = new Float32Array(COUNT * 3); this.indirect = new Float32Array(COUNT * 3); this.scratch = new Float32Array(COUNT * 3);
    this.ambient = new Float32Array(COUNT * 3); this.originX = null; this.originY = null; this.sources = 0; this.serial = 0;
    this.layers = ['shade', 'glow'].map(() => { const canvas = createCanvas(); if (canvas) { canvas.width = COLS; canvas.height = ROWS; } const ctx = canvas?.getContext?.('2d') || null; return { canvas, ctx, image: ctx?.createImageData?.(COLS, ROWS) || null }; });
    this.shade = this.layers[0].image?.data || new Uint8ClampedArray(COUNT * 4); this.glow = this.layers[1].image?.data || new Uint8ClampedArray(COUNT * 4);
  }
  /** Aligns the grid on the world; what was accumulated moves with it. */
  anchor(camera) {
    const ox = Math.floor(camera.x / CELL) - MARGIN, oy = Math.floor(camera.y / CELL) - MARGIN;
    if (ox === this.originX && oy === this.originY) return;
    const dx = this.originX === null ? COLS : ox - this.originX, dy = this.originY === null ? ROWS : oy - this.originY; this.originX = ox; this.originY = oy;
    if (Math.abs(dx) >= COLS || Math.abs(dy) >= ROWS) { this.indirect.fill(0); return; }
    const from = this.indirect, to = this.scratch; to.fill(0);
    for (let y = 0; y < ROWS; y++) { const sy = y + dy; if (sy < 0 || sy >= ROWS) continue; for (let x = 0; x < COLS; x++) { const sx = x + dx; if (sx < 0 || sx >= COLS) continue; const a = (y * COLS + x) * 3, b = (sy * COLS + sx) * 3; to[a] = from[b]; to[a + 1] = from[b + 1]; to[a + 2] = from[b + 2]; } }
    this.indirect = to; this.scratch = from;
  }
  /** `solids`: { x, y, w, h, opacity }. A grated deck lets part of the light through. */
  setSolids(solids) {
    const grid = this.occlusion; grid.fill(0);
    for (const s of solids) {
      const x0 = Math.max(0, Math.floor(s.x / CELL) - this.originX), x1 = Math.min(COLS - 1, Math.ceil((s.x + s.w) / CELL) - 1 - this.originX), y0 = Math.max(0, Math.floor(s.y / CELL) - this.originY), y1 = Math.min(ROWS - 1, Math.max(Math.floor(s.y / CELL), Math.ceil((s.y + s.h) / CELL) - 1) - this.originY);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * COLS + x; if (s.opacity > grid[i]) grid[i] = s.opacity; }
    }
  }
  trace(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy)); let light = 1;
    for (let i = 1; i < n; i++) { light *= 1 - this.occlusion[Math.round(y0 + dy * i / n) * COLS + Math.round(x0 + dx * i / n)]; if (light < .02) return 0; }
    return light;
  }
  /** source: { x, y, radius, color:[r,g,b] 0..1, power, cone?: { angle, spread } } in world pixels. */
  addSource(source) {
    const sx = source.x / CELL - this.originX, sy = source.y / CELL - this.originY, reach = source.radius / CELL;
    if (!(source.power > 0) || !(reach > 0) || sx + reach < 0 || sy + reach < 0 || sx - reach > COLS || sy - reach > ROWS) return false;
    const cx = Math.round(sx - .5), cy = Math.round(sy - .5), inside = cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS, cone = source.cone, [r, g, b] = source.color;
    for (let y = Math.max(0, Math.floor(sy - reach)); y <= Math.min(ROWS - 1, sy + reach); y++) for (let x = Math.max(0, Math.floor(sx - reach)); x <= Math.min(COLS - 1, sx + reach); x++) {
      const dx = x + .5 - sx, dy = y + .5 - sy, d = Math.hypot(dx, dy) / reach; if (d >= 1) continue;
      let k = (1 - d) * (1 - d) / (1 + d * d * 3) * source.power;
      if (cone && d > .02) { const turn = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - cone.angle), Math.cos(Math.atan2(dy, dx) - cone.angle))); k *= .1 + .9 * clamp01((cone.spread - turn) / (cone.spread * .55)); }
      if (k < .004) continue; if (inside) k *= this.trace(cx, cy, x, y); if (k < .004) continue;
      const at = (y * COLS + x) * 3; this.direct[at] += r * k; this.direct[at + 1] += g * k; this.direct[at + 2] += b * k;
    }
    return true;
  }
  /** Light of the open sky: comes from above, stopped by each deck, softened sideways. */
  castSky() {
    const { sky, occlusion } = this;
    for (let x = 0; x < COLS; x++) sky[x] = 1 - occlusion[x];
    for (let y = 1; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const i = y * COLS + x, up = i - COLS, l = x ? up - 1 : up, r = x < COLS - 1 ? up + 1 : up; sky[i] = (sky[up] * .56 + (sky[l] + sky[r]) * .22) * (1 - occlusion[i] * .72); }
  }
  /** One bounce: surfaces next to the light re-emit it, everything spreads by one cell. */
  propagate(albedo) {
    const { direct, indirect, scratch, occlusion } = this, D = SCENE_LIGHT_V188.indirectDecay / 4;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = y * COLS + x, at = i * 3, l = x ? i - 1 : i, r = x < COLS - 1 ? i + 1 : i, u = y ? i - COLS : i, d = y < ROWS - 1 ? i + COLS : i;
      const through = 1 - occlusion[i] * .8, wall = Math.min(1, occlusion[i] + occlusion[l] + occlusion[r] + occlusion[u] + occlusion[d]), k = SCENE_LIGHT_V188.airScatter + SCENE_LIGHT_V188.bounce * wall;
      for (let c = 0; c < 3; c++) scratch[at + c] = (indirect[l * 3 + c] + indirect[r * 3 + c] + indirect[u * 3 + c] + indirect[d * 3 + c]) * D * through + direct[at + c] * k * albedo[c];
    }
    this.indirect = scratch; this.scratch = indirect;
  }
  /**
   * One light frame. `env`: { ambient:[r,g,b], sky:[r,g,b]|null, albedo:[r,g,b], floor, backdrop: { data, width, height, x, y, w, h, gain }|null }.
   */
  compute({ camera, solids, sources, env }) {
    this.anchor(camera); this.setSolids(solids); this.direct.fill(0); this.sources = 0;
    for (const source of sources) if (this.sources < SCENE_LIGHT_V188.maxSources && this.addSource(source)) this.sources++;
    this.propagate(env.albedo); if (env.sky) this.castSky(); this.serial++;
    const { shade, glow, direct, indirect, sky } = this, floor = env.floor, back = env.backdrop, ox = this.originX * CELL - camera.x, oy = this.originY * CELL - camera.y;
    const lit = this.lit = { x0: COLS, y0: ROWS, x1: -1, y1: -1 };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = y * COLS + x, at = i * 3, to = i * 4; let br = 0, bg = 0, bb = 0;
      if (back) { const u = Math.max(0, Math.min(back.width - 1, Math.floor((ox + (x + .5) * CELL - back.x) / back.w * back.width))), v = Math.max(0, Math.min(back.height - 1, Math.floor((oy + (y + .5) * CELL - back.y) / back.h * back.height))), p = (v * back.width + u) * 4; br = back.data[p] / 255 * back.gain; bg = back.data[p + 1] / 255 * back.gain; bb = back.data[p + 2] / 255 * back.gain; }
      const s = env.sky ? sky[i] : 0, dr = direct[at] + indirect[at] * 1.5, dg = direct[at + 1] + indirect[at + 1] * 1.5, db = direct[at + 2] + indirect[at + 2] * 1.5;
      const r = env.ambient[0] + br + dr + (env.sky ? env.sky[0] * s : 0), g = env.ambient[1] + bg + dg + (env.sky ? env.sky[1] * s : 0), b = env.ambient[2] + bb + db + (env.sky ? env.sky[2] * s : 0);
      // Soft shoulder: 1 is reached smoothly, the floor keeps every actor readable.
      shade[to] = 255 * (floor + (1 - floor) * clamp01(1 - Math.exp(-r * 1.9))); shade[to + 1] = 255 * (floor + (1 - floor) * clamp01(1 - Math.exp(-g * 1.9))); shade[to + 2] = 255 * (floor + (1 - floor) * clamp01(1 - Math.exp(-b * 1.9))); shade[to + 3] = 255;
      glow[to] = 118 * (1 - Math.exp(-dr * .7)); glow[to + 1] = 118 * (1 - Math.exp(-dg * .7)); glow[to + 2] = 118 * (1 - Math.exp(-db * .7)); glow[to + 3] = 255;
      if (dr + dg + db > .05) { if (x < lit.x0) lit.x0 = x; if (x > lit.x1) lit.x1 = x; if (y < lit.y0) lit.y0 = y; if (y > lit.y1) lit.y1 = y; }
    }
    for (const layer of this.layers) if (layer.image) layer.ctx.putImageData(layer.image, 0, 0);
  }
  /** Screen space, over the finished scene and under the interface. */
  composite(ctx, camera, strength = 1) {
    if (!this.serial || !this.layers[0].canvas) return false; const x = this.originX * CELL - camera.x, y = this.originY * CELL - camera.y, w = COLS * CELL, h = ROWS * CELL;
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.globalAlpha = strength; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(this.layers[0].canvas, x, y, w, h);
    // The glow is only laid where something shines.
    const { x0, y0, x1, y1 } = this.lit;
    if (x1 >= x0) { ctx.globalCompositeOperation = 'lighter'; const gx = Math.max(0, x0 - 1), gy = Math.max(0, y0 - 1), gw = Math.min(COLS, x1 + 2) - gx, gh = Math.min(ROWS, y1 + 2) - gy; ctx.drawImage(this.layers[1].canvas, gx, gy, gw, gh, x + gx * CELL, y + gy * CELL, gw * CELL, gh * CELL); }
    ctx.restore(); return true;
  }
  /** Light received at a world point (0 = none), for tests and the developer overlay. */
  levelAt(x, y) { const cx = Math.floor(x / CELL) - this.originX, cy = Math.floor(y / CELL) - this.originY; if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return null; const i = (cy * COLS + cx) * 3; return { direct: this.direct[i + 1], indirect: this.indirect[i + 1] }; }
}

const thumbnails = new WeakMap();
/** Colour of a backdrop picture, reduced once to a few cells (its painted lamps then tint the air in front of them). */
export function backdropLightV188(image, { createCanvas = () => globalThis.document?.createElement?.('canvas') } = {}) {
  if (!image) return null; if (thumbnails.has(image)) return thumbnails.get(image);
  let result = null; try {
    const canvas = createCanvas(), ctx = canvas?.getContext?.('2d', { willReadFrequently: true });
    if (ctx?.getImageData) { canvas.width = 32; canvas.height = 18; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(image, 0, 0, 32, 18); result = { data: ctx.getImageData(0, 0, 32, 18).data, width: 32, height: 18 }; }
  } catch { result = null; }
  thumbnails.set(image, result); return result;
}
