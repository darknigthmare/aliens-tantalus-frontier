// V188 — what carries the level (owner request 2026-12-22: decks and people must not float).
// A mission plan only lists walkable decks. This module reads the decks that are really there and builds
// the matter around them: rock with its caves, ground, tunnels and buildings, hull with its ceilings.
// No deck moves, no identifier and no save changes: the walkable geometry stays the one of the plan.
// Painted once per 640 px slice from tileable materials computed here (no image file, no generation).
import { canPaintV188, drawConsoleV188, drawObstacleV188 } from './machine-paint-v188.js';
import { atmosphereNoiseV188 } from './cloud-field-v188.js';
import { insertionWorldProfileV188 } from './insertion-cinematic-v188.js';
import { paintPlaceWallsV188, placeWallsV188 } from './place-walls-v188.js';

const list = value => Array.isArray(value) ? value : [], finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n)), clamp01 = n => clamp(n, 0, 1), TAU = Math.PI * 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hex = value => { const n = parseInt(String(value).slice(1), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, scale = (c, k) => c.map(v => Math.min(255, v * k)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const makeCanvas = (w, h) => { const canvas = globalThis.document?.createElement?.('canvas'); if (!canvas) return null; canvas.width = w; canvas.height = h; return canvas.getContext?.('2d')?.createImageData ? canvas : null; };

export const LEVEL_ARCHITECTURE_V188 = Object.freeze({
  templates: Object.freeze(['planet-exterior', 'colony-multiroute', 'ship-interior-vertical']),
  step: 8, slice: 640, above: 220, below: 260, slices: 5, lip: 260,
  cave: 132, tunnel: 214, room: 276, slab: 44, facade: 540, facadeGap: 280
});
const A = LEVEL_ARCHITECTURE_V188, S = A.step;

/** Pure. Each column of the level: its decks sorted from top to bottom, each with its part (above, ground, below). */
export function levelColumnsV188({ platforms = [], templateId, width = 5200, groundY = 480 }) {
  const count = Math.ceil(width / S), above = new Array(count).fill(null), ground = new Array(count).fill(null), below = new Array(count).fill(null), parts = new Map();
  const planet = templateId === 'planet-exterior', part = p => {
    const zone = String(p.zoneId || '');
    if (planet && /cave/.test(zone)) return 'below'; if (planet && /ridge/.test(zone)) return 'above';
    if (planet && zone) return 'ground';
    return p.y < groundY - 60 ? 'above' : p.y > groundY + 60 ? 'below' : 'ground';
  };
  // A second level of the surface with room to walk under it is a crest, not the ground.
  const surface = planet ? platforms.filter(p => p && p.kind !== 'lift' && p.w > 0 && part(p) === 'ground') : [];
  for (const p of platforms) {
    if (!p || p.kind === 'lift' || p.controlledV130 || !(p.w > 0) || !Number.isFinite(p.y) || p.destroyed) continue;
    const at = planet && part(p) === 'ground' && surface.some(q => q.y > p.y + 90 && q.x <= p.x + p.w / 2 && q.x + q.w >= p.x + p.w / 2) ? 'above' : part(p), row = at === 'above' ? above : at === 'below' ? below : ground; parts.set(p, at);
    for (let i = Math.max(0, Math.round(p.x / S)); i < Math.min(count, Math.round((p.x + p.w) / S)); i++) if (row[i] === null || p.y < row[i]) row[i] = p.y;
  }
  const first = ground.findIndex(v => v !== null), last = ground.findLastIndex(v => v !== null);
  return { count, above, ground, below, parts, first, last, groundY };
}
/** Pure. Vertical openings: ladders and lift shafts. */
export function levelShaftsV188({ ladders = [], lifts = [] }) {
  const out = []; for (const l of list(ladders)) if (Number.isFinite(l.top) && Number.isFinite(l.bottom)) out.push({ x: l.x - 38, w: 76, y0: l.top - 6, y1: l.bottom, lift: false });
  for (const l of list(lifts)) { const stops = list(l.stops).map(s => finite(s.y, NaN)).filter(Number.isFinite), y0 = Math.min(l.y, finite(l.topY, l.y), ...stops), y1 = Math.max(l.y, finite(l.baseY, l.y), ...stops); out.push({ x: l.x - 10, w: l.w + 20, y0: y0 - 150, y1: y1 + 26, lift: true }); }
  return out;
}

// —— Materials: tileable 256 px heights lit from the upper left ——
const materials = new Map();
function material(name, height, { depth = 2.4, base = 118, span = 74 } = {}) {
  if (materials.has(name)) return materials.get(name); const N = 256, canvas = makeCanvas(N, N); if (!canvas) { materials.set(name, null); return null; }
  const { shape, detail } = atmosphereNoiseV188(), h = new Float32Array(N * N), ctx = canvas.getContext('2d'), image = ctx.createImageData(N, N);
  const at = (field, x, y) => field[(y & 255) * N + (x & 255)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = height(x, y, (dx, dy) => at(shape, x + dx, y + dy), (dx, dy, k = 1) => at(detail, x * k + dx, y * k + dy));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = at(h, x, y), light = (at(h, x + 1, y) - at(h, x - 1, y)) * -.5 + (at(h, x, y + 1) - at(h, x, y - 1)) * -.86, i = (y * N + x) * 4, value = base + (v - .5) * span + light * depth * -160;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = clamp(value, 0, 255); image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0); materials.set(name, canvas); return canvas;
}
const crack = v => Math.pow(1 - Math.abs(v - .5) * 2, 7);
const MATERIALS = {
  rock: () => material('rock', (x, y, big, fine) => { const warp = big(40, 0) * 26, strata = .5 + .5 * Math.sin((y + warp) / 256 * TAU * 7); return big(0, 0) * .55 + strata * .16 + fine(0, 0) * .24 - crack(big(90, 30)) * .22 - crack(fine(17, 60)) * .08; }, { depth: 3.1, base: 116, span: 120 }),
  soil: () => material('soil', (x, y, big, fine) => big(0, 0) * .4 + fine(0, 0) * .42 + (fine(11, 7, 3) > .72 ? .3 : 0), { depth: 2.6, base: 108, span: 90 }),
  concrete: () => material('concrete', (x, y, big, fine) => .6 + big(0, 0) * .16 + fine(0, 0, 2) * .1 - (y % 128 < 2 || (x + (y >> 7) * 64) % 128 < 2 ? .28 : 0) - ((x % 64 - 32) ** 2 + (y % 64 - 32) ** 2 < 7 ? .2 : 0), { depth: 1.3, base: 124, span: 80 }),
  plate: () => material('plate', (x, y, big, fine) => { const u = x % 128, v = y % 64, seam = u < 2 || v < 2, bolt = (Math.min(u, 128 - u) - 8) ** 2 + (Math.min(v, 64 - v) - 8) ** 2 < 5; return .6 + big(0, 0) * .15 + fine(0, 0, 4) * .05 - (seam ? .34 : 0) + (bolt ? .16 : 0); }, { depth: 1.5, base: 120, span: 90 })
};
function fillMaterial(ctx, name, color, k = 1, zoom = 1) {
  const tile = MATERIALS[name](); ctx.save(); ctx.fillStyle = css(scale(color, k)); ctx.fillRect(ctx.sliceX, -A.above, A.slice, ctx.sliceH);
  const pattern = tile && ctx.createPattern(tile, 'repeat'); if (pattern) { ctx.globalCompositeOperation = 'overlay'; ctx.scale(zoom, zoom); ctx.fillStyle = pattern; ctx.fillRect(ctx.sliceX / zoom, -A.above / zoom, A.slice / zoom, ctx.sliceH / zoom); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .45; ctx.fillRect(ctx.sliceX / zoom, -A.above / zoom, A.slice / zoom, ctx.sliceH / zoom); }
  ctx.restore();
}

export class LevelArchitectureV188 {
  constructor(options) {
    this.options = options; this.templateId = options.templateId; this.columns = levelColumnsV188(options); this.shafts = levelShaftsV188(options); this.slices = new Map();
    this.height = finite(options.height, 720) + A.above + A.below; const terrain = insertionWorldProfileV188(options.world || {}, { campaign: options.campaign }).terrain.map(hex);
    const lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, lift = (c, target) => scale(c, target / Math.max(8, lum(c)));
    this.rock = lift(mix(terrain[0], [96, 92, 88], .25), 74); this.metal = [78, 88, 94]; this.concrete = lift(mix(terrain[0], [104, 108, 106], .7), 84); this.seed = finite(options.seed, 188) % 9973;
    this.shape(); this.planPosts();
  }
  noise(x, k = .012, s = 0) { const f = n => hash(Math.floor(n) + this.seed + s), a = x * k, t = a - Math.floor(a), u = t * t * (3 - 2 * t); return f(a) + (f(a + 1) - f(a)) * u; }
  /** Ground line everywhere, height of the caves, thickness of the crest. */
  shape() {
    const { count, ground, below, above, first, last, groundY } = this.columns, planet = this.templateId === 'planet-exterior', ship = this.templateId === 'ship-interior-vertical';
    this.top = new Float32Array(count); this.ceiling = new Float32Array(count).fill(NaN); this.under = new Float32Array(count).fill(NaN); this.open = new Uint8Array(count);
    let lastY = first >= 0 ? ground[first] : groundY, next = 0;
    for (let i = 0; i < count; i++) {
      if (ground[i] !== null) { this.top[i] = lastY = ground[i]; continue; }
      if (i < first || i > last) { // the level is closed: a cliff, a perimeter wall or the hull stands at each end
        const edge = i < first ? ground[first] : ground[last], away = (i < first ? first - i : i - last) * S, x = i * S; if (last < 0) { this.top[i] = groundY; continue; }
        this.top[i] = ship ? edge : planet ? edge - Math.min(A.lip + away * .5, away * (3.2 + this.noise(x, .05) * 2.4)) : edge - (away > 8 ? 236 : 0); continue;
      }
      next = i; while (next < count && ground[next] === null) next++;
      this.top[i] = lastY; this.open[i] = 1; // a real gap in the ground: drawn as one
    }
    const spread = (row, i, reach) => { for (let d = 0; d <= reach; d++) { if (row[i - d] != null) return [row[i - d], d]; if (row[i + d] != null) return [row[i + d], d]; } return null; };
    for (let i = 0; i < count; i++) {
      const x = i * S, low = spread(below, i, planet ? 12 : 3);
      if (low) { const [y, away] = low, h = planet ? (A.cave + this.noise(x, .02, 7) * 26) * Math.max(0, 1 - (away / 13) ** 2) : A.tunnel; this.under[i] = planet ? y - 58 * (away / 13) ** 1.3 : y; this.ceiling[i] = Math.max(this.top[i] + (planet ? 20 : 34), y - h); if (this.ceiling[i] > this.under[i] - 6) this.ceiling[i] = NaN; }
    }
    this.crest = above;
  }
  runs(row, join = 3) {
    const out = []; let start = -1, end = -1;
    for (let i = 0; i <= this.columns.count; i++) { const on = i < this.columns.count && row[i] !== null && !Number.isNaN(row[i]); if (on) { if (start < 0) start = i; end = i; } else if (start >= 0 && (i - end > join || i === this.columns.count)) { out.push([start, end]); start = -1; } }
    return out;
  }
  /** Lowest thing overhead at a point: a ceiling, or the underside of the deck above. Null under the sky. */
  roofAt(x, y) {
    const i = clamp(Math.round(x / S), 0, this.columns.count - 1), { above, ground, below } = this.columns; if (this.templateId === 'ship-interior-vertical') return y - A.room;
    if (below[i] !== null && Math.abs(below[i] - y) < 60 && !Number.isNaN(this.ceiling[i])) return this.ceiling[i];
    if (ground[i] !== null && Math.abs(ground[i] - y) < 60 && above[i] !== null) return above[i] + (this.templateId === 'planet-exterior' ? 30 : 36); return null;
  }
  /** Rest line of a basin: just under the roof of its gallery, so that the surface is seen. */
  basinSurface(x, w, surface, bed) { let line = surface; for (let i = Math.max(0, Math.round(x / S)); i < Math.min(this.columns.count, Math.round((x + w) / S)); i++) if (!Number.isNaN(this.ceiling[i])) line = Math.max(line, this.ceiling[i] + 16); return Math.min(line, bed - 74); }
  clipHollow(ctx, x0, x1) { const i0 = Math.max(0, Math.floor(x0 / S) - 2), i1 = Math.min(this.columns.count - 1, Math.ceil(x1 / S) + 2); ctx.beginPath(); this.hollowPath(ctx, i0, i1, 22); for (const s of this.shaftRects(i0, i1)) { ctx.moveTo(s.x + 6, s.y0); ctx.lineTo(s.x + s.w - 6, s.y0); ctx.lineTo(s.x + s.w, s.y1); ctx.lineTo(s.x, s.y1); ctx.closePath(); } ctx.clip('nonzero'); }
  /** Rock in front of the two ends of a deep basin: the water is held by the cave, not cut in the air. */
  drawBanks(ctx, body) {
    this.banks ||= new Map(); let art = this.banks.get(body.id); const top = body.surface - 40, h = body.bed - top + 24, w = 120;
    if (art === undefined) { art = makeCanvas(w * 2, h); this.banks.set(body.id, art); if (art) { const c = art.getContext('2d'); c.sliceX = 0; c.sliceH = h + A.above; for (const side of [0, 1]) { c.save(); c.beginPath(); const at = t => 60 + 44 * Math.abs(t - .42) ** 1.5 * 2 + (this.noise(t * 300 + side * 900, .05, 31) - .5) * 16; c.moveTo(side ? w * 2 : 0, h); for (let k = 0; k <= 16; k++) { const t = k / 16, q = 6 + (1 - (1 - t)) * (h - 6); c.lineTo(side ? w * 2 - at(t) : at(t), k ? q : 0); } c.lineTo(side ? w : w, h); c.lineTo(side ? w * 2 : 0, h); c.lineTo(side ? w * 2 : 0, 0); c.closePath(); c.clip(); fillMaterial(c, 'rock', this.rock, .62, .8); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.1)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, 0, w * 2, h); c.restore(); } } }
    if (art) { ctx.drawImage(art, 0, 0, w, h, body.x - 52, top, w, h); ctx.drawImage(art, w, 0, w, h, body.x + body.w - w + 52, top, w, h); }
  }
  /** Pillars, buildings and columns under the upper decks, kept clear of ladders and lifts. */
  planPosts() {
    this.posts = []; const free = (x0, x1) => !this.shafts.some(s => x1 > s.x - 6 && x0 < s.x + s.w + 6);
    for (const [a, b] of this.runs(this.columns.above, 1)) {
      const x0 = a * S, x1 = (b + 1) * S;
      if (this.templateId === 'colony-multiroute') {
        for (let x = x0 + 6; x < x1 - 60; x += A.facade + A.facadeGap) this.posts.push({ kind: 'building', x, w: Math.min(A.facade, x1 - 6 - x) });
        for (let x = x0 + 6 + A.facade + A.facadeGap / 2; x < x1 - 30; x += A.facade + A.facadeGap) this.posts.push({ kind: 'pylon', x, w: 34 });
      } else if (this.templateId === 'planet-exterior') {
        const n = Math.max(1, Math.round((x1 - x0) / 470)), gap = (x1 - x0) / n;
        for (let k = 0; k <= n; k++) { let x = clamp(x0 + k * gap + (this.noise(k * 90, .02, 3) - .5) * 120, x0 + 46, x1 - 46); for (let t = 0; t < 8 && !free(x - 50, x + 50); t++) x += k === n ? -46 : 46; this.posts.push({ kind: 'pillar', x, w: 62 + this.noise(x, .1, 5) * 46 }); }
      }
    }
  }
  /** Slices are painted one per frame at most, the one in view first. */
  prepare(cameraX) {
    const first = Math.max(0, Math.floor(cameraX / A.slice)), last = Math.min(Math.ceil(this.columns.count * S / A.slice) - 1, Math.floor((cameraX + 1280) / A.slice)); let painted = 0;
    for (let i = first; i <= last; i++) if (!this.slices.has(i)) { this.slices.set(i, this.paint(i)); painted++; }
    if (!painted) for (const i of [last + 1, first - 1]) if (i >= 0 && i * A.slice < this.columns.count * S && !this.slices.has(i)) { this.slices.set(i, this.paint(i)); break; }
    while (this.slices.size > A.slices) { let far = null; for (const key of this.slices.keys()) if (far === null || Math.abs(key - (first + last) / 2) > Math.abs(far - (first + last) / 2)) far = key; const canvas = this.slices.get(far); if (canvas) canvas.width = canvas.height = 1; this.slices.delete(far); }
    return [first, last];
  }
  draw(ctx, camera) { const [first, last] = this.prepare(camera.x); for (let i = first; i <= last; i++) { const canvas = this.slices.get(i); if (canvas) ctx.drawImage(canvas, i * A.slice, -A.above); } }
  /** The ground outline above which the sky is seen (screen space), so rain in front never falls inside the rock. */
  clipSky(ctx, camera) {
    if (this.templateId === 'ship-interior-vertical') return false; const from = Math.max(0, Math.floor(camera.x / S) - 1), to = Math.min(this.columns.count - 1, Math.ceil((camera.x + 1280) / S) + 1);
    ctx.beginPath(); ctx.moveTo(-20, -20); for (let i = from; i <= to; i++) ctx.lineTo(i * S - camera.x, this.top[i] - camera.y + 6); ctx.lineTo(1300, -20); ctx.closePath(); ctx.clip(); return true;
  }
  /** Is this deck drawn as earth (the metal grating is then not laid on it)? */
  /** Decks are merged before they are drawn: the part is read from the place, not from the object. */
  partOf(p) { const known = this.columns.parts.get(p); if (known) return known; const i = clamp(Math.round((p.x + p.w / 2) / S), 0, this.columns.count - 1); for (const part of ['ground', 'above', 'below']) for (const k of [i, i - 1, i + 1]) if (Math.abs((this.columns[part][k] ?? -1e9) - p.y) < 1) return part; return null; }
  isEarth(platform) { const part = p => platform.kind === 'lift' || platform.controlledV130 ? null : this.partOf(p), at = part(platform); return platform.kind === 'lift' || platform.controlledV130 ? false : this.templateId === 'planet-exterior' ? true : this.templateId === 'colony-multiroute' && (at === 'ground' || Math.abs(platform.y - this.columns.groundY) < 40); }
  /** Under an open sky: used for wet ground, snow and splashes. */
  isExposed(platform) { const part = this.columns.parts.get(platform); return !part || part !== 'below' && this.templateId !== 'ship-interior-vertical'; }
  /** Someone who walks in a gallery cut in rock or concrete is stopped by its end, not dropped through it. */
  holdInside(actor) {
    if (this.templateId === 'ship-interior-vertical') return; const feet = actor.y + actor.h, cx = actor.x + actor.w / 2; this.galleries ||= this.runs(this.columns.below, 2);
    for (const [a, b] of this.galleries) { const x0 = a * S, x1 = (b + 1) * S; if (cx < x0 - 40 || cx > x1 + 40) continue; const y = this.columns.below[cx < (x0 + x1) / 2 ? a : b]; if (feet < y - 110 || feet > y + 60) continue; if (this.shafts.some(s => cx > s.x - 20 && cx < s.x + s.w + 20)) continue; if (actor.x < x0) actor.x = x0; else if (actor.x + actor.w > x1) actor.x = x1 - actor.w; }
  }
  /** First support under a point, for contact shadows. */
  supportBelow(x, y) { const i = clamp(Math.round(x / S), 0, this.columns.count - 1), { above, ground, below } = this.columns; let best = null; for (const row of [above, ground, below]) if (row[i] !== null && row[i] >= y - 6 && (best === null || row[i] < best)) best = row[i]; return best; }

  // —— Painting ——
  paint(index) {
    const canvas = makeCanvas(A.slice, this.height); if (!canvas) return null; const ctx = canvas.getContext('2d'); ctx.sliceX = index * A.slice; ctx.sliceH = this.height; ctx.translate(-ctx.sliceX, A.above);
    const i0 = Math.max(0, index * A.slice / S - 28), i1 = Math.min(this.columns.count - 1, (index + 1) * A.slice / S + 28);
    if (this.templateId === 'planet-exterior') this.paintPlanet(ctx, i0, i1); else if (this.templateId === 'colony-multiroute') this.paintColony(ctx, i0, i1); else this.paintShip(ctx, i0, i1);
    return canvas;
  }
  get bottom() { return this.height - A.above; }
  column(ctx, path, paint) { ctx.save(); ctx.beginPath(); path(ctx); ctx.clip('evenodd'); paint(); ctx.restore(); }
  shaded(ctx, y0, y1, a0, a1, color = [0, 0, 0]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, css(color, a0)); g.addColorStop(1, css(color, a1)); ctx.fillStyle = g; ctx.fillRect(ctx.sliceX, y0, A.slice, y1 - y0); }
  massPath(ctx, i0, i1) { ctx.moveTo(i0 * S, this.bottom); for (let i = i0; i <= i1; i++) { ctx.lineTo(i * S, this.top[i]); ctx.lineTo((i + 1) * S, this.top[i]); } ctx.lineTo((i1 + 1) * S, this.bottom); ctx.closePath(); }
  hollowPath(ctx, i0, i1, rough = 0) {
    for (const [a, b] of this.runs(this.ceiling, 0)) { if (b < i0 || a > i1) continue; const from = Math.max(a, i0), to = Math.min(b, i1); ctx.moveTo(from * S, this.under[from]); for (let i = from; i <= to; i++) { const c = this.ceiling[i] + (rough ? (this.noise(i * S, .09, 21) - .5) * rough : 0); ctx.lineTo(i * S, c); if (!rough) ctx.lineTo((i + 1) * S, c); } ctx.lineTo((to + 1) * S, this.under[to]); for (let i = to; i >= from; i--) { ctx.lineTo((i + 1) * S, this.under[i]); ctx.lineTo(i * S, this.under[i]); } ctx.closePath(); }
  }
  shaftRects(i0, i1) {
    const out = []; for (const s of this.shafts) { if (s.x + s.w < i0 * S || s.x > i1 * S) continue; const i = clamp(Math.round((s.x + s.w / 2) / S), 0, this.columns.count - 1), deck = this.columns.ground[i] ?? this.top[i]; if (s.y1 <= deck + 24) continue; const y1 = Number.isNaN(this.under[i]) ? s.y1 : Math.min(s.y1, this.under[i]); out.push({ ...s, y0: deck, y1 }); }
    // Gaps of the ground that no lift explains stay what they are: open pits.
    let start = -1; for (let i = i0; i <= i1 + 1; i++) { const on = i <= i1 && this.open[i]; if (on && start < 0) start = i; if (!on && start >= 0) { const x = start * S, w = (i - start) * S; if (!this.shafts.some(s => s.lift && s.x < x + w && s.x + s.w > x)) out.push({ x, w, y0: this.top[start], y1: this.bottom, pit: true }); else out.push({ x, w, y0: this.top[start], y1: Number.isNaN(this.under[start]) ? this.top[start] + 300 : this.under[start], lift: true }); start = -1; } }
    return out;
  }

  paintPlanet(ctx, i0, i1) {
    const rock = this.rock, bottom = this.bottom, far = mix(rock, [70, 74, 80], .25), { above, ground, below } = this.columns;
    // The crest: a shelf of rock standing on eroded pillars, one plane behind the path.
    const crests = this.runs(above, 1), shelf = path => { for (const [a, b] of crests) { if (b < i0 - 20 || a > i1 + 20) continue; path.moveTo(a * S - 10, above[a] + 8); for (let i = a; i <= b; i++) { path.lineTo(i * S, above[i] ?? above[i - 1]); path.lineTo((i + 1) * S, above[i] ?? above[i - 1]); } path.lineTo((b + 1) * S + 10, above[b] + 8);
      for (let i = b; i >= a; i--) { const x = i * S, end = Math.min(1, Math.min(i - a, b - i) / 9 + .25); let t = (26 + this.noise(x, .014, 11) * 30 + this.noise(x, .07, 12) * 12) * end; for (const p of this.posts) { const d = Math.abs(p.x - x); if (d < 130) t += (1 - d / 130) ** 2 * 60; } path.lineTo(x, (above[i] ?? above[i + 1]) + t); } path.closePath(); } };
    const pillars = path => { for (const p of this.posts) { if (p.x + 200 < i0 * S || p.x - 200 > i1 * S) continue; const i = clamp(Math.round(p.x / S), 0, this.columns.count - 1), y0 = (above[i] ?? this.top[i] - 160) + 18, y1 = this.top[i] + 26; if (y1 - y0 < 50) continue; const side = dir => { const out = []; for (let k = 0; k <= 14; k++) { const t = k / 14, w = p.w / 2 * (.78 + 1.05 * Math.abs(t - .46) ** 1.6 * 2.2) + (this.noise(p.x + dir * 700 + k * 40, .03, 13) - .5) * 16; out.push([p.x + dir * w, y0 + (y1 - y0) * t]); } return out; }; const left = side(-1), right = side(1).reverse(); path.moveTo(...left[0]); for (const q of [...left, ...right]) path.lineTo(...q); path.closePath(); } };
    ctx.save(); ctx.beginPath(); pillars(ctx); ctx.clip(); fillMaterial(ctx, 'rock', far, .62, 1.15); for (const p of this.posts) { const g = ctx.createLinearGradient(p.x - p.w, 0, p.x + p.w, 0); g.addColorStop(0, 'rgba(255,240,220,.1)'); g.addColorStop(.4, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); ctx.fillStyle = g; ctx.fillRect(p.x - p.w * 1.6, -A.above, p.w * 3.2, this.height); } ctx.restore();
    ctx.save(); ctx.beginPath(); shelf(ctx); ctx.clip(); fillMaterial(ctx, 'rock', rock, .86, 1.1); for (let i = i0; i <= i1; i++) if (above[i] !== null) { const g = ctx.createLinearGradient(0, above[i], 0, above[i] + 84); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); ctx.fillStyle = g; ctx.fillRect(i * S, above[i], S, 140); } ctx.restore(); this.groundEdge(ctx, above, i0, i1, rock);
    // The ground: one mass down to the bottom of the view, hollowed by the caves and their shafts.
    this.column(ctx, () => this.massPath(ctx, i0, i1), () => { fillMaterial(ctx, 'rock', rock, .82); for (let i = i0; i <= i1; i++) { const g = ctx.createLinearGradient(0, this.top[i], 0, this.top[i] + 300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,.66)'); ctx.fillStyle = g; ctx.fillRect(i * S, this.top[i], S, bottom - this.top[i]); } });
    const hollow = () => { ctx.beginPath(); this.hollowPath(ctx, i0, i1, 22); for (const s of this.shaftRects(i0, i1)) { const lean = 6; ctx.moveTo(s.x + lean, s.y0); ctx.lineTo(s.x + s.w - lean, s.y0); ctx.lineTo(s.x + s.w, s.y1); ctx.lineTo(s.x, s.y1); ctx.closePath(); } };
    ctx.save(); hollow(); ctx.clip('nonzero'); fillMaterial(ctx, 'rock', mix(rock, [60, 70, 84], .3), .5, 1.6); for (let i = i0; i <= i1; i++) if (!Number.isNaN(this.ceiling[i])) { const g = ctx.createLinearGradient(0, this.ceiling[i], 0, this.under[i]); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(.4, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); ctx.fillStyle = g; ctx.fillRect(i * S, this.ceiling[i] - 16, S, this.under[i] - this.ceiling[i] + 16); } ctx.restore();
    ctx.save(); hollow(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); this.stalactites(ctx, i0, i1, rock);
    this.groundEdge(ctx, ground, i0, i1, rock); this.groundEdge(ctx, below, i0, i1, scale(rock, .8));
  }
  /** Lit rim, gravel and stones of a walkable edge of rock or soil. The line stays exactly at the deck. */
  groundEdge(ctx, row, i0, i1, color) {
    const light = scale(color, 1.5), dark = scale(color, .5);
    for (let i = i0; i <= i1; i++) {
      const y = row[i]; if (y === null) continue; const x = i * S, r = hash(i * 3.7 + this.seed), g = ctx.createLinearGradient(0, y, 0, y + 15); g.addColorStop(0, css(light, .85)); g.addColorStop(.35, css(light, .25)); g.addColorStop(1, css(light, 0)); ctx.fillStyle = g; ctx.fillRect(x, y, S, 15);
      const before = row[i - 1]; if (before != null && before !== y) { const up = Math.min(before, y), down = Math.max(before, y), dir = before < y ? 1 : -1; ctx.fillStyle = css(scale(color, .95)); ctx.beginPath(); ctx.moveTo(x, up); ctx.lineTo(x + dir * 17, down + .5); ctx.lineTo(x, down + .5); ctx.fill(); } // rubble softens each riser
      if (r > .55) { const w = 3 + r * 9, h = 2 + hash(i * 9.1) * 4; ctx.fillStyle = css(dark, .9); ctx.beginPath(); ctx.ellipse(x + r * S, y + 5 + r * 4, w, h, 0, 0, TAU); ctx.fill(); ctx.fillStyle = css(light, .5); ctx.beginPath(); ctx.ellipse(x + r * S - 1, y + 4 + r * 4, w * .7, h * .5, 0, 0, TAU); ctx.fill(); }
      if (r < .3) { ctx.fillStyle = css(scale(color, .8 + r)); ctx.beginPath(); ctx.arc(x, y + .5, 1.2 + r * 6, Math.PI, TAU); ctx.fill(); }
    }
  }
  stalactites(ctx, i0, i1, rock) {
    for (let i = i0; i <= i1; i++) { if (Number.isNaN(this.ceiling[i]) || hash(i * 5.3 + this.seed) < .72 || this.under[i] - this.ceiling[i] < 90) continue; const x = i * S, y = this.ceiling[i] - 6, h = 10 + hash(i * 2.9) * 26, w = 4 + hash(i) * 7; if (this.shafts.some(s => x > s.x - 12 && x < s.x + s.w + 12)) continue; ctx.fillStyle = css(scale(rock, .34)); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + 1, y + h); ctx.fill(); }
  }

  paintColony(ctx, i0, i1) {
    const { above, ground, below, first, last } = this.columns, bottom = this.bottom, concrete = this.concrete;
    for (const post of this.posts) if (post.x + post.w > i0 * S && post.x < i1 * S) post.kind === 'building' ? this.building(ctx, post) : this.pylon(ctx, post);
    // Parapet and roof beam under every upper deck.
    for (const [a, b] of this.runs(above, 0)) { const from = Math.max(a, i0), to = Math.min(b, i1); if (from > to) continue; const x = from * S, w = (to - from + 1) * S, y = above[from]; ctx.fillStyle = css(scale(concrete, .5)); ctx.fillRect(x, y + 14, w, 22); ctx.fillStyle = css(scale(concrete, .85)); ctx.fillRect(x, y + 14, w, 3); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x, y + 36, w, 7); }
    this.column(ctx, () => this.massPath(ctx, i0, i1), () => { fillMaterial(ctx, 'rock', mix(this.rock, [66, 60, 54], .5), .8, 1.7); this.shaded(ctx, this.columns.groundY, bottom, .15, .72); });
    // Perimeter walls at both ends, paving and its kerb.
    for (let i = i0; i <= i1; i++) { const x = i * S, y = this.top[i]; if (i < first || i > last) { ctx.fillStyle = css(scale(concrete, .62)); ctx.fillRect(x, y, S, ground[clamp(i, first, last)] - y + 26); ctx.fillStyle = css(scale(concrete, 1.05)); ctx.fillRect(x, y, S, 4); } }
    ctx.save(); ctx.beginPath(); for (let i = i0; i <= i1; i++) if (ground[i] !== null) ctx.rect(i * S, ground[i], S + .5, 26); ctx.clip(); fillMaterial(ctx, 'concrete', concrete, .95); ctx.restore();
    for (let i = i0; i <= i1; i++) if (ground[i] !== null) { const x = i * S, y = ground[i]; ctx.fillStyle = css(scale(concrete, 1.45), .8); ctx.fillRect(x, y, S, 2); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y + 24, S, 5); if (i % 20 === 0) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y, 2, 24); } }
    // Service gallery and shafts: lined with concrete, with pipes and lamps.
    const hollow = () => { ctx.beginPath(); this.hollowPath(ctx, i0, i1); for (const s of this.shaftRects(i0, i1)) ctx.rect(s.x, s.y0, s.w, s.y1 - s.y0); };
    ctx.save(); hollow(); ctx.strokeStyle = css(scale(concrete, .7)); ctx.lineWidth = 22; ctx.stroke(); ctx.clip(); fillMaterial(ctx, 'concrete', mix(concrete, [50, 66, 70], .4), .44);
    for (const [a, b] of this.runs(this.ceiling, 0)) { const from = Math.max(a, i0), to = Math.min(b, i1); if (from > to) continue; const x = from * S, w = (to - from + 1) * S, c = this.ceiling[from], u = this.under[from]; if (this.options.walls) { this.lining(ctx, x, c, w, u - c, u); continue; } this.shaded(ctx, c, u, .55, .15); this.pipes(ctx, x, w, c + 20); for (let k = Math.floor(x / 260) * 260 - 260; k < x + w + 200; k += 260) if (k + 40 > a * S && k + 40 < (b + 1) * S) this.lamp(ctx, k + 40, c + 6, u, [255, 214, 150]); for (let k = Math.ceil(x / 190) * 190; k < x + w; k += 190) this.rib(ctx, k, c, u, concrete); }
    ctx.restore();
    for (const s of this.shaftRects(i0, i1)) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(s.x, s.y0, s.w, s.y1 - s.y0); }
  }
  building(ctx, { x, w }) {
    const i = clamp(Math.round((x + w / 2) / S), 0, this.columns.count - 1), top = (this.columns.above[i] ?? 160) + 30, ground = this.top[i], h = ground - top; if (h < 80) return;
    const seed = Math.round(x), wall = mix(this.concrete, this.metal, .5 + hash(seed) * .3); ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, h); ctx.clip(); fillMaterial(ctx, hash(seed + 1) > .4 ? 'plate' : 'concrete', wall, .82); this.shaded(ctx, top, ground, .42, .05); { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(210,225,230,.12)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(x, top, w, h); }
    if (this.options.walls) { paintPlaceWallsV188(ctx, this.options.walls, x, top, w, h, { shift: x - (seed * 13 % 700), tone: .24 }); ctx.restore(); for (const px of [x - 4, x + w - 2]) { ctx.fillStyle = css(scale(wall, .5)); ctx.fillRect(px, top, 8, h); } return; }
    const floors = Math.max(1, Math.round(h / 165)), fh = h / floors, bays = Math.max(2, Math.round(w / 128)), bw = w / bays;
    for (let f = 0; f < floors; f++) { const y = top + f * fh; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y + fh - 7, w, 7); ctx.fillStyle = css(scale(wall, .95), .7); ctx.fillRect(x, y + fh - 9, w, 2);
      for (let b = 0; b < bays; b++) { const bx = x + b * bw, r = hash(seed + f * 31 + b * 7), lit = r > .8; if (f === floors - 1) { if (r > .5) { const dw = 62, dh = 118, dx = bx + (bw - dw) / 2; ctx.fillStyle = css(scale(wall, .75)); ctx.fillRect(dx - 7, ground - dh - 8, dw + 14, dh + 8); ctx.fillStyle = '#0d1314'; ctx.fillRect(dx, ground - dh, dw, dh); ctx.fillStyle = css(scale(wall, .42)); ctx.fillRect(dx + 2, ground - dh + 3, dw / 2 - 3, dh); ctx.fillRect(dx + dw / 2 + 1, ground - dh + 3, dw / 2 - 3, dh); ctx.fillStyle = lit ? '#e0b368' : '#64301f'; ctx.fillRect(dx + dw / 2 - 5, ground - dh - 5, 10, 3); continue; } }
        const ww = bw * .52, wh = fh * .3, wx = bx + (bw - ww) / 2, wy = y + fh * .26; ctx.fillStyle = css(scale(wall, .8)); ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(wx - 6, wy + wh + 6, ww + 12, 4);
        const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh); if (lit) { g.addColorStop(0, '#e2b56c'); g.addColorStop(1, '#8a5b2c'); } else { g.addColorStop(0, '#26363d'); g.addColorStop(.5, '#0e1619'); g.addColorStop(1, '#17242a'); } ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh); ctx.fillStyle = 'rgba(0,0,0,.55)'; for (let k = 1; k < 3; k++) ctx.fillRect(wx + ww * k / 3 - 1, wy, 3, wh); if (r < .3) for (let k = 0; k < 6; k++) ctx.fillRect(wx, wy + k * wh / 6, ww, 3); } }
    this.pipes(ctx, x, w, top + 14, .8); for (const px of [x + 12, x + w - 20]) { ctx.fillStyle = css(scale(wall, .34)); ctx.fillRect(px, top, 9, h); ctx.fillStyle = css(scale(wall, .9), .6); ctx.fillRect(px + 1, top, 2, h); } ctx.restore();
    ctx.fillStyle = css(scale(wall, .3)); ctx.fillRect(x - 4, top, 6, h); ctx.fillRect(x + w - 2, top, 6, h);
  }
  pylon(ctx, { x, w }) {
    const i = clamp(Math.round(x / S), 0, this.columns.count - 1), top = (this.columns.above[i] ?? 160) + 34, ground = this.top[i], dark = css(scale(this.metal, .42)), lit = css(scale(this.metal, .85)); if (ground - top < 60 || this.shafts.some(s => x + w > s.x && x - w < s.x + s.w)) return;
    ctx.lineWidth = 4; ctx.strokeStyle = dark; for (let y = top; y < ground - 20; y += 58) { const e = Math.min(ground, y + 58); ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, e); ctx.moveTo(x + w / 2, y); ctx.lineTo(x - w / 2, e); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke(); }
    for (const px of [x - w / 2 - 4, x + w / 2 - 4]) { ctx.fillStyle = dark; ctx.fillRect(px, top, 9, ground - top); ctx.fillStyle = lit; ctx.fillRect(px, top, 2, ground - top); } ctx.fillStyle = css(scale(this.concrete, .7)); ctx.fillRect(x - w / 2 - 14, ground - 12, w + 28, 12);
  }
  pipes(ctx, x, w, y, k = 1) { for (const [dy, r, tone] of [[0, 7, .62], [18, 4, .5], [29, 5, .7]]) { const c = scale(this.metal, tone), g = ctx.createLinearGradient(0, y + dy, 0, y + dy + r * 2 * k); g.addColorStop(0, css(scale(c, .7))); g.addColorStop(.3, css(scale(c, 1.5))); g.addColorStop(1, css(scale(c, .3))); ctx.fillStyle = g; ctx.fillRect(x, y + dy, w, r * 2 * k); ctx.fillStyle = css(scale(c, .5)); for (let q = Math.ceil(x / 118) * 118 + dy * 3; q < x + w; q += 118) ctx.fillRect(q, y + dy - 2, 8, r * 2 * k + 4); } }
  rib(ctx, x, c, u, color) { const g = ctx.createLinearGradient(x, 0, x + 18, 0); g.addColorStop(0, css(scale(color, .72))); g.addColorStop(.35, css(scale(color, .5))); g.addColorStop(1, css(scale(color, .2))); ctx.fillStyle = g; ctx.fillRect(x, c, 18, u - c); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x + 18, c, 8, u - c); }
  lamp(ctx, x, y, floor, color) { ctx.fillStyle = '#12181a'; ctx.fillRect(x - 16, y, 32, 7); ctx.fillStyle = css(color); ctx.fillRect(x - 12, y + 6, 24, 3); const g = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 190); g.addColorStop(0, css(color, .3)); g.addColorStop(1, css(color, 0)); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 190, y, 380, Math.min(200, floor - y)); ctx.globalCompositeOperation = 'source-over'; }

  /** Painted wall of the place (place-walls-v188.js), with a frame where two stretches meet. */
  lining(ctx, x, top, w, h, y) { paintPlaceWallsV188(ctx, this.options.walls, x, top, w, h, { shift: -(Math.round(y) * 7 % 900), seam: at => this.rib(ctx, at - 9, top, top + h, scale(this.metal, .9)) }); }
  /** A ship is closed: every deck has its structure below it and a ceiling above, the rest is machinery and hull. */
  paintShip(ctx, i0, i1) {
    const { above, ground, below } = this.columns, rows = [above, ground, below], metal = this.metal, bottom = this.bottom, rooms = [];
    for (const row of this.shipRows()) for (const [a, b] of this.runs(row, 1)) { const from = Math.max(a, i0), to = Math.min(b, i1); if (from > to) continue; const cuts = [from, to + 1]; for (const z of this.options.spaceZones || []) for (const edge of [z.x, z.x + z.w]) { const i = Math.round(edge / S); if (i > from && i <= to) cuts.push(i); } cuts.sort((p, q) => p - q); for (let c = 1; c < cuts.length; c++) { const p = cuts[c - 1], q = cuts[c]; if (q > p) rooms.push({ a, b, from: p, to: q - 1, y: row[p], x: p * S, w: (q - p) * S, top: row[p] - A.room, windowed: Boolean(this.options.spaceZones?.some(z => (p + .5) * S >= z.x && (p + .5) * S < z.x + z.w)), wall: c > 1 }); } }
    const wells = this.wells().filter(s => s.x + s.w > i0 * S && s.x < i1 * S), holes = this.shafts.filter(s => s.x + s.w > i0 * S && s.x < i1 * S);
    this.column(ctx, () => { ctx.rect(ctx.sliceX, -A.above, A.slice, this.height); }, () => {
      ctx.beginPath(); ctx.rect(ctx.sliceX, -A.above, A.slice, this.height); ctx.clip();
      const open = new Path2D(); for (const r of rooms) open.rect(r.x, r.top, r.w, A.room); for (const s of [...holes, ...wells]) open.rect(s.x, s.y0, s.w, s.y1 - s.y0);
      fillMaterial(ctx, 'plate', metal, .46); this.shaded(ctx, -A.above, bottom, .35, .5);
      // Machinery inside the thickness of the hull.
      for (let cell = Math.floor((ctx.sliceX - 400) / 230); cell * 230 < ctx.sliceX + A.slice; cell++) for (let row = 0; row * 170 < this.height; row++) {
        const r = hash(cell * 13.7 + row * 71.3 + this.seed), x = cell * 230 + r * 60, y = -A.above + row * 170 + hash(r * 91) * 60, w = 90 + hash(r * 57) * 260;
        if (r < .34) this.pipes(ctx, x, w, y, .8); else if (r < .5) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x, y, 96, 70); ctx.fillStyle = css(scale(metal, .42)); ctx.fillRect(x + 4, y + 4, 88, 62); ctx.fillStyle = 'rgba(0,0,0,.6)'; for (let k = 0; k < 6; k++) ctx.fillRect(x + 12, y + 12 + k * 8, 72, 4); } else if (r > .93) { ctx.fillStyle = 'rgba(210,140,60,.5)'; ctx.fillRect(x, y, 5, 3); }
      }
      for (let k = Math.floor(ctx.sliceX / 420) * 420; k < ctx.sliceX + A.slice + 30; k += 420) this.rib(ctx, k, -A.above, bottom, scale(metal, .8));
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.fill(open); ctx.globalCompositeOperation = 'source-over';
      for (const s of wells) { for (const [y0, y1] of this.solidParts(s, rooms)) { this.column(ctx, () => ctx.rect(s.x, y0, s.w, y1 - y0), () => { fillMaterial(ctx, 'plate', metal, .3); this.shaded(ctx, s.y0, s.y1, .5, .15); }); } ctx.fillStyle = css(scale(metal, .8)); for (const x of [s.x - 6, s.x + s.w]) ctx.fillRect(x, s.deck + 16, 6, s.y1 - s.deck - 16); }
      for (const r of rooms) this.room(ctx, r, metal);
      for (const s of holes) { ctx.fillStyle = 'rgba(5,9,11,.8)'; for (const [y0, y1] of this.solidParts(s, rooms)) { ctx.fillRect(s.x, y0, s.w, y1 - y0); ctx.fillStyle = css(scale(metal, .75)); ctx.fillRect(s.x - 5, y0, 5, y1 - y0); ctx.fillRect(s.x + s.w, y0, 5, y1 - y0); ctx.fillStyle = 'rgba(5,9,11,.8)'; } }
    });
  }
  /** Between two decks of the same level the hull is open: whoever steps off falls to the next deck, and it shows. */
  wells() {
    if (this.wellCache) return this.wellCache; const out = [], rows = this.shipRows();
    rows.forEach((row, n) => { const runs = this.runs(row, 1); for (let k = 1; k < runs.length; k++) { const a = runs[k - 1][1] + 1, b = runs[k][0], y = row[a - 1], mid = (a + b) >> 1; let floor = null; for (const lower of rows.slice(n + 1)) for (const i of [mid, a, b]) if (lower[i] != null && lower[i] > y + 60) floor = floor === null ? lower[i] : Math.min(floor, lower[i]); if (floor === null || (b - a) * S > 900 || this.shafts.some(s => s.lift && s.x < b * S && s.x + s.w > a * S)) continue; out.push({ x: a * S, w: (b - a) * S, y0: y - A.room, y1: floor, deck: y }); } });
    return this.wellCache = out;
  }
  shipRows() { const { above, ground, below } = this.columns; if (this.rowsCache) return this.rowsCache; const middle = new Array(this.columns.count).fill(null), high = [...above]; for (const p of this.columns.parts.keys()) if (this.columns.parts.get(p) === 'above') { for (let i = Math.max(0, Math.round(p.x / S)); i < Math.min(high.length, Math.round((p.x + p.w) / S)); i++) if (above[i] !== null && p.y > above[i] + 120) middle[i] = middle[i] === null ? p.y : Math.min(middle[i], p.y); } return this.rowsCache = [high, middle, ground, below]; }
  solidParts(s, rooms) { let parts = [[s.y0, s.y1]]; for (const r of rooms) { if (r.x > s.x + s.w || r.x + r.w < s.x) continue; parts = parts.flatMap(([a, b]) => { const c = r.top, d = r.y; return c >= b || d <= a ? [[a, b]] : [[a, c], [d, b]].filter(([p, q]) => q - p > 2); }); } return parts; }
  room(ctx, r, metal) {
    const { x, w, y, top } = r, dress = this.options.walls, windowed = r.windowed && !dress?.[0].organic, walls = !windowed && dress; // no human port in an Engineer hull
    if (walls) this.lining(ctx, x, top, w, y - top, y); else
    if (windowed) { // open space is seen through ports, not through a missing wall
      ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, y - top); for (let k = Math.floor(x / 420) - 1; k * 420 < x + w + 420; k++) { const wx = k * 420 + 70, wy = top + 66, ww = 280, wh = 118, c = 26; ctx.moveTo(wx + c, wy); ctx.lineTo(wx, wy + c); ctx.lineTo(wx, wy + wh - c); ctx.lineTo(wx + c, wy + wh); ctx.lineTo(wx + ww - c, wy + wh); ctx.lineTo(wx + ww, wy + wh - c); ctx.lineTo(wx + ww, wy + c); ctx.lineTo(wx + ww - c, wy); ctx.closePath(); } ctx.save(); ctx.clip('evenodd'); fillMaterial(ctx, 'plate', metal, .52); this.shaded(ctx, top, y, .45, .2); ctx.restore(); const frame = new Path2D(); frame.rect(x, top, w, y - top); ctx.clip(frame); ctx.strokeStyle = css(scale(metal, .95)); ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    } else this.shaded(ctx, top, top + 90, .6, 0);
    if (windowed) this.shaded(ctx, top, top + 60, .5, 0); ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, y - top); ctx.clip();
    if (!walls) for (let k = Math.ceil((x - 30) / 420) * 420; k < x + w; k += 420) { this.rib(ctx, k, top, y, scale(metal, 1.15)); ctx.fillStyle = css(scale(metal, .5)); ctx.beginPath(); ctx.moveTo(k + 18, top); ctx.lineTo(k + 74, top); ctx.lineTo(k + 18, top + 56); ctx.fill(); ctx.beginPath(); ctx.moveTo(k, top); ctx.lineTo(k - 56, top); ctx.lineTo(k, top + 56); ctx.fill(); }
    if (!walls) this.pipes(ctx, x, w, top + 8, .7); if (!walls) for (let k = Math.floor(x / 420) * 420 - 210; k < x + w + 200; k += 420) if (k > r.a * S && k < (r.b + 1) * S) this.lamp(ctx, k, top, y, [190, 222, 236]); ctx.restore(); if (r.wall) this.rib(ctx, x - 9, top, y, scale(metal, 1.5));
    // Floor beam under the grating, ceiling edge, and the end bulkheads of the deck.
    ctx.fillStyle = css(scale(metal, .32)); ctx.fillRect(x, y + 16, w, A.slab - 16); ctx.fillStyle = css(scale(metal, .75)); ctx.fillRect(x, y + A.slab - 3, w, 3); ctx.fillRect(x, top - 4, w, 4); for (let k = Math.ceil(x / 70) * 70; k < x + w; k += 70) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(k, y + 18, 24, A.slab - 24); }
    for (const [i, edge] of [[r.a, r.a * S], [r.b, (r.b + 1) * S]]) if (i >= r.from && i <= r.to && !this.wells().some(s => Math.abs(s.x + s.w - edge) < 12 || Math.abs(s.x - edge) < 12) && !this.shafts.some(s => s.lift && Math.abs(edge - (i === r.a ? s.x + s.w : s.x)) < 90)) { ctx.fillStyle = css(scale(metal, .8)); ctx.fillRect(edge - 7, top, 14, y - top); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(edge - 2, top, 9, y - top); }
  }
}

const actorsOf = engine => [engine.player, engine.coopEnabled ? engine.coop : null, ...(engine.activeSquadActors?.() || []), ...list(engine.enemies)].filter(actor => actor && actor.alive !== false && !actor.dormant && !actor.inVehicle && !actor.ventTransit && !actor.burrowed);
export function withLevelArchitectureV188(Base) {
  if (Base.levelArchitectureV188) return Base;
  return class LevelArchitectureEngineV188 extends Base {
    static levelArchitectureV188 = true;

    start(options = {}) {
      this.levelArchitectureV188 = null; this.levelArchitectureOffV188 = options.levelArchitectureV188 === false || Boolean(options.editorProject) || Boolean(options.forgeJourneyV141);
      return super.start(options);
    }
    /** Missions that paint their own place (road, train, hive body, film set) keep it. */
    ownsArchitectureV188() { return Boolean(this.isAct5RaceV188?.() || this.isApcConvoyV121?.() || this.routeDepotExteriorV188?.() || this.isAlien3MissionV102?.() || this.legacyMissionV131?.kind === 'abyss' || (this.isBlackCocoonV121?.() && this.blackCocoonV121?.boarded) || this.isArchiveRelayV122?.()); }
    architectureV188() {
      const plan = this.missionLevelRuntime; if (!plan || this.levelArchitectureOffV188 || !LEVEL_ARCHITECTURE_V188.templates.includes(plan.templateId) || this.ownsArchitectureV188()) return null;
      const decks = list(this.platforms), dress = placeWallsV188(this), stamp = `${plan.signature}|${dress?.key || ''}|${this.annexIndoorsV188?.() ? 'in' : ''}|${decks.length}|${decks.reduce((sum, p) => sum + (p.kind === 'lift' || p.controlledV130 ? 0 : p.x * 3 + p.y * 7 + p.w + (p.destroyed ? 1 : 0)), 0)}`, known = this.levelArchitectureV188;
      if (known?.stamp === stamp) return known;
      const built = new LevelArchitectureV188({ walls: dress?.walls || null, platforms: decks, ladders: this.ladders, lifts: this.lifts, templateId: this.isC12HordeV121?.() || this.annexIndoorsV188?.() ? 'ship-interior-vertical' : plan.templateId, width: finite(this.missionLevelBounds?.width, 5200), height: finite(this.missionLevelBounds?.height, 720), groundY: finite(plan.anchors?.spawn?.y, 480), world: this.world, campaign: this.campaign, seed: finite(this.world?.number, 7) * 37 + 11,
        spaceZones: list(plan.biomeZones).filter(zone => /docking|extraction/.test(zone.id)) });
      built.stamp = stamp; return this.levelArchitectureV188 = built;
    }
    initializeMissionVentRuntimeV62(plan) {
      const result = super.initializeMissionVentRuntimeV62(plan); if (plan?.templateId !== 'planet-exterior' || !result || this.levelArchitectureOffV188) return result;
      const decks = list(plan.geometry?.platforms).filter(p => p.w > 60), seat = entry => { const { x, y } = entry.worldPosition, zone = decks.filter(p => p.zoneId === entry.zoneId), best = [...(zone.length ? zone : decks)].sort((a, b) => gap(a, x) - gap(b, x) || Math.abs(a.y - y) - Math.abs(b.y - y))[0]; return best ? { ...entry, worldPosition: { ...entry.worldPosition, x: clamp(x, best.x + 44, Math.max(best.x + 44, best.x + best.w - 44)), y: best.y } } : entry; }, gap = (p, x) => Math.max(p.x - x, 0, x - p.x - p.w);
      return this.missionVentNetworkV62 = { ...result, entrances: list(result.entrances).map(seat), exits: list(result.exits).map(seat) };
    }
    drawBackdrop(ctx) {
      const result = super.drawBackdrop(ctx), built = this.architectureV188(); if (!built || !this.camera) return result;
      ctx.save(); ctx.translate(-this.camera.x, -this.camera.y); built.draw(ctx, this.camera); if (built.options.walls) this.drawAnnexWallArtV188?.(ctx); ctx.restore(); if (this.isC12HordeV121?.()) this.drawC12FittingsV121?.(ctx); return result;
    }
    /** Props of the cocoon operation: a console or the reviewed sheet, standing on the deck. */
    drawBlackCocoonPropV121(ctx, prop, label, color = '#9bbda9', sheetKey = null, readyCell = false) {
      if (this.levelArchitectureOffV188 || !canPaintV188(ctx)) return super.drawBlackCocoonPropV121(ctx, prop, label, color, sheetKey, readyCell);
      const image = sheetKey && this.images.get(`bc121-${sheetKey}`); ctx.save();
      if (image?.complete && image.naturalWidth) ctx.drawImage(image, readyCell ? 256 : 0, 0, 256, 256, prop.x - 36, prop.groundY - 72, 72, 72);
      else if (label === 'SAC') drawObstacleV188(ctx, { x: prop.x - prop.w / 2, y: prop.groundY - Math.min(34, prop.h), w: prop.w, h: Math.min(34, prop.h), material: 'crate' });
      else drawConsoleV188(ctx, prop.x - Math.min(44, prop.w) / 2, prop.groundY - Math.min(84, prop.h), Math.min(44, prop.w), Math.min(84, prop.h), { floor: prop.groundY, light: color, time: finite(this.animationTime) });
      ctx.font = '700 11px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = color; ctx.fillText(label, prop.x, prop.groundY - prop.h - 12); ctx.restore();
    }
    drawCeilingCables(ctx) { return this.levelArchitectureV188 ? 0 : super.drawCeilingCables(ctx); }
    drawForegroundPipes(ctx) { return this.levelArchitectureV188 ? 0 : super.drawForegroundPipes(ctx); }
    /** The painted foreground stays a frame: never over the galleries where people walk and fight. */
    drawMissionLevelCover(ctx, image, factor, alpha, ...rest) { return super.drawMissionLevelCover(ctx, image, factor, factor > 1 && !this.levelArchitectureOffV188 ? Math.min(alpha, .16) : alpha, ...rest); }
    /** On a planet the built floor is a slab laid on the soil, not a dark band down to the bottom. */
    drawFloors(ctx) {
      if (!this.levelArchitectureV188 || this.missionLevelRuntime?.templateId !== 'planet-exterior') return super.drawFloors(ctx);
      const floors = list(this.platforms).filter(p => p.floor && p.h > 52), high = floors.map(p => p.h); floors.forEach(p => { p.h = 52; }); try { return super.drawFloors(ctx); } finally { floors.forEach((p, i) => { p.h = high[i]; }); }
    }
    drawPlatform(ctx, platform) { if (this.levelArchitectureV188?.isEarth(platform) && this.architectureV188()) return; return super.drawPlatform(ctx, platform); }
    /** A soft shadow at the feet of everyone, on whatever is really under them. */
    drawWeaponPickup(ctx) {
      const built = this.levelArchitectureV188; if (built) { ctx.save(); for (const actor of actorsOf(this)) { const cx = actor.x + actor.w / 2, feet = actor.y + actor.h; if (cx < this.camera.x - 200 || cx > this.camera.x + 1480) continue; const floor = built.supportBelow(cx, feet - 14); if (floor === null || floor - feet > 260) continue; const fall = clamp01((floor - feet) / 260), r = actor.w * (.72 + fall * .5); ctx.globalAlpha = .5 * (1 - fall); const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.6, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(cx, floor + 3); ctx.scale(1, .16); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); } ctx.restore(); }
      return super.drawWeaponPickup(ctx);
    }
    /** The rock or the wall drawn at each end stops the operators: nobody walks off the level into nothing. */
    update(delta) {
      const result = super.update(delta), built = this.levelArchitectureV188; if (!built || built.columns.first < 0 || !this.running) return result;
      const left = built.columns.first * S, right = (built.columns.last + 1) * S;
      for (const actor of [this.player, this.coopEnabled ? this.coop : null]) if (actor?.alive && !actor.inVehicle && !this.handoverV188 && actor.y + actor.h > Math.min(built.top[0], built.top.at(-1)) - 40) { if (actor.x < left) actor.x = left; else if (actor.x + actor.w > right) actor.x = right - actor.w; built.holdInside(actor); }
      return result;
    }
  };
}
