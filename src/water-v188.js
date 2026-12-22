// V188 — water of the missions (owner request 2026-12-22). A surface made of linked springs moved by
// steps, falls, shots and rain; under it the scene is bent and darkened with depth, over it the scene is
// reflected. Real Canvas 2D: a side cut of water, not a fluid solver. The rules of the hazard (slow,
// damage, box) are the ones of the level and are not touched here. Every value is [PROPOSÉ].
import { atmosphereNoiseV188 } from './cloud-field-v188.js';

const list = value => Array.isArray(value) ? value : [], finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n)), TAU = Math.PI * 2, W = 1280, H = 720;
const hash = n => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const makeCanvas = (w, h) => { const canvas = globalThis.document?.createElement?.('canvas'); if (!canvas) return null; canvas.width = w; canvas.height = h; return canvas.getContext?.('2d')?.createImageData ? canvas : null; };

export const WATER_V188 = Object.freeze({
  step: 6, tension: 52, spread: 1500, damping: 1.9, limit: 13, tick: 1 / 90, film: 17, taper: 30, droplets: 90,
  /** colour near the surface, colour at depth, light absorbed per 100 px */
  kinds: Object.freeze({
    pool: Object.freeze({ near: [58, 104, 112], deep: [9, 28, 36], absorb: .62 }),
    leak: Object.freeze({ near: [66, 92, 98], deep: [14, 26, 30], absorb: .5 }),
    black: Object.freeze({ near: [34, 44, 44], deep: [4, 7, 8], absorb: 1.3 })
  })
});
const C = WATER_V188;

/** A body of water: rest line, bed and a row of springs. Pure: no canvas. */
export class WaterBodyV188 {
  constructor({ id, x, w, surface, bed, kind = 'leak', closed = false }) {
    this.id = id; this.x = x; this.w = w; this.surface = surface; this.bed = bed; this.kind = kind; this.closed = closed; this.depth = bed - surface;
    this.count = Math.max(3, Math.round(w / C.step) + 1); this.gap = w / (this.count - 1); this.h = new Float32Array(this.count); this.v = new Float32Array(this.count); this.rest = 0; this.time = hash(x) * 40;
    const deep = clamp(this.depth / 40, .22, 1); this.limit = C.limit * deep; this.swell = 1.5 * deep;
  }
  index(x) { return clamp(Math.round((x - this.x) / this.gap), 0, this.count - 1); }
  contains(x, y, slack = 0) { return x > this.x && x < this.x + this.w && y > this.surface - slack && y < this.bed + 8; }
  push(x, speed, radius = 14) { const span = Math.max(1, Math.round(radius / this.gap)), at = this.index(x); for (let d = -span; d <= span; d++) { const i = at + d; if (i >= 0 && i < this.count) this.v[i] += speed * (.5 + .5 * Math.cos(d / (span + 1) * Math.PI)); } this.rest = 0; }
  update(delta) {
    this.time += delta; let left = Math.min(.05, Math.max(0, delta)); if (this.rest > 3) return;
    while (left > 1e-6) {
      const dt = Math.min(C.tick, left), { h, v, count } = this; left -= dt; let energy = 0;
      for (let i = 0; i < count; i++) { const a = h[i ? i - 1 : 0], b = h[i < count - 1 ? i + 1 : i]; v[i] += ((a + b - 2 * h[i]) * C.spread - h[i] * C.tension - v[i] * C.damping) * dt; }
      for (let i = 0; i < count; i++) { h[i] = clamp(h[i] + v[i] * dt, -this.limit, this.limit); if (Math.abs(h[i]) === this.limit) v[i] *= .5; energy = Math.max(energy, Math.abs(h[i]), Math.abs(v[i]) * .05); }
      this.rest = energy < .04 ? this.rest + dt : 0;
    }
  }
  /** Height of the water line at x (negative = up on screen). A film on a floor thins to nothing at its ends. */
  line(x, calm = false) {
    const u = clamp((x - this.x) / this.gap, 0, this.count - 1), i = Math.min(this.count - 2, Math.floor(u)), t = u - i, ripple = this.h[i] + (this.h[i + 1] - this.h[i]) * t;
    const swell = calm ? 0 : (Math.sin(x * .021 + this.time * 1.1) + Math.sin(x * .047 - this.time * 1.7) * .5) * this.swell, y = this.surface - ripple - swell; if (this.closed) return y;
    const edge = clamp(Math.min(x - this.x, this.x + this.w - x) / C.taper, 0, 1); return this.bed - (this.bed - y) * Math.sqrt(edge) * (.86 + .14 * hash(Math.floor(x / 31)));
  }
}

let caustics = null;
/** Tileable light net: thin bright lines where two folded noises meet. */
function causticTile() {
  if (caustics !== null) return caustics || null; const N = 256, canvas = makeCanvas(N, N); if (!canvas) { caustics = false; return null; } const ctx = canvas.getContext('2d'), image = ctx.createImageData(N, N), { shape } = atmosphereNoiseV188();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const at = (a, b) => shape[((y * 2 + b) & 255) * N + ((x * 2 + a) & 255)], v = Math.max(0, 1 - Math.abs(at(0, 0) - at(97, 41)) * 6.5) ** 3, i = (y * N + x) * 4; image.data[i] = 190; image.data[i + 1] = 236; image.data[i + 2] = 232; image.data[i + 3] = v * 255; }
  ctx.putImageData(image, 0, 0); caustics = canvas; return canvas;
}

export class WaterFieldV188 {
  constructor() { this.bodies = []; this.drops = []; this.memory = new WeakMap(); this.scratch = null; this.reduced = false; this.quality = 'high'; }
  sync(specs) {
    const wanted = new Set(specs.map(s => s.id)); this.bodies = this.bodies.filter(body => wanted.has(body.id)); const known = new Map(this.bodies.map(body => [body.id, body]));
    for (const spec of specs) if (!known.has(spec.id)) this.bodies.push(new WaterBodyV188(spec));
  }
  splash(body, x, force) {
    const n = this.reduced ? 0 : Math.min(16, Math.round(force / 26)); body.push(x, -force * .5, 12);
    for (let i = 0; i < n && this.drops.length < C.droplets; i++) this.drops.push({ x: x + (Math.random() - .5) * 16, y: body.surface - 2, vx: (Math.random() - .5) * (60 + force * .42), vy: -(50 + Math.random() * force * .7), r: .8 + Math.random() * 1.9, life: 1.2 });
  }
  /** actors: {x,y,w,h,vx,vy} boxes; shots: {x,y,w,h,vx,vy}; rain 0..1 on the bodies listed as open. */
  update(delta, { actors = [], shots = [], rain = 0, view = null } = {}) {
    for (const body of this.bodies) {
      if (view && (body.x > view.x + W + 300 || body.x + body.w < view.x - 300)) continue;
      for (const actor of actors) {
        const feet = actor.y + actor.h, cx = actor.x + actor.w / 2, inside = body.contains(cx, feet, 2) && actor.y < body.bed, state = this.memory.get(actor) || {}, was = state[body.id]; state[body.id] = inside; this.memory.set(actor, state);
        if (inside && was === false) this.splash(body, cx, clamp(Math.abs(finite(actor.vy)) * .5 + Math.abs(finite(actor.vx)) * .3, 40, 330));
        else if (inside && Math.abs(finite(actor.vx)) > 20) { const vx = actor.vx, side = Math.sign(vx); body.push(cx + side * actor.w * .4, clamp(Math.abs(vx) * .12, 0, 34), 10); body.push(cx - side * actor.w * .5, -clamp(Math.abs(vx) * .1, 0, 28), 12); if (Math.random() < delta * Math.abs(vx) * .03) this.splash(body, cx + side * 8, 46); }
      }
      for (const shot of shots) { const x = shot.x + finite(shot.w) / 2, y = shot.y + finite(shot.h) / 2, state = this.memory.get(shot) || {}, inside = body.contains(x, y); if (inside && !state[body.id]) { state[body.id] = true; this.splash(body, x, 210); } this.memory.set(shot, state); }
      if (rain > .05 && body.open) for (let n = rain * body.w * delta * .09; n > 0; n--) if (Math.random() < n) body.push(body.x + Math.random() * body.w, -9 - Math.random() * 9, 5);
      if (body.source && !this.reduced) { body.push(body.source.x, -26 * delta * 60 * Math.random(), 7); if (Math.random() < delta * 9) this.splash(body, body.source.x, 38); }
      body.update(delta);
    }
    for (const d of this.drops) { d.vy += 620 * delta; d.x += d.vx * delta; d.y += d.vy * delta; d.life -= delta; for (const body of this.bodies) if (d.vy > 0 && body.contains(d.x, d.y)) { d.life = 0; body.push(d.x, -5, 5); } }
    this.drops = this.drops.filter(d => d.life > 0);
  }
  visible(camera) { return this.bodies.filter(b => b.x < camera.x + W + 30 && b.x + b.w > camera.x - 30 && b.surface < camera.y + H + 40 && b.bed > camera.y - 60); }
  shape(ctx, body, x0, x1) { ctx.beginPath(); ctx.moveTo(x0, body.bed); for (let x = x0; x < x1; x += C.step) ctx.lineTo(x, body.line(x, this.reduced)); ctx.lineTo(x1, body.line(x1, this.reduced)); ctx.lineTo(x1, body.bed); ctx.closePath(); }
  range(body, camera) { return [Math.max(body.x, camera.x - 12), Math.min(body.x + body.w, camera.x + W + 12)]; }

  /** Behind the actors: the lit volume, the shafts of light and the net of light on the bed. */
  drawBack(ctx, camera) {
    for (const body of this.visible(camera)) {
      if (body.depth < 30) continue; const [x0, x1] = this.range(body, camera), kind = C.kinds[body.kind], t = body.time; ctx.save(); body.clip?.(ctx, x0, x1); this.shape(ctx, body, x0, x1); ctx.clip();
      const g = ctx.createLinearGradient(0, body.surface, 0, body.bed); g.addColorStop(0, css(kind.near, .34)); g.addColorStop(1, css(kind.deep, .72)); ctx.fillStyle = g; ctx.fillRect(x0, body.surface - 20, x1 - x0, body.depth + 24);
      if (body.kind !== 'black') {
        ctx.globalCompositeOperation = 'lighter'; const tile = causticTile(), pattern = tile && ctx.createPattern(tile, 'repeat');
        if (pattern) for (const [k, dx, a] of [[1, t * 9, .3], [1.35, -t * 7, .24]]) { ctx.save(); ctx.translate(this.reduced ? 0 : dx, body.bed); ctx.scale(k, k * .34); ctx.globalAlpha = a; ctx.fillStyle = pattern; ctx.fillRect((x0 - (this.reduced ? 0 : dx)) / k, -110, (x1 - x0) / k, 110); ctx.restore(); }
        for (let i = Math.floor(x0 / 90); i * 90 < x1; i++) { const r = hash(i), lean = 34, x = i * 90 + r * 50 + (this.reduced ? 0 : Math.sin(t * .5 + i) * 9), wide = 9 + r * 20, s = ctx.createLinearGradient(0, body.surface, 0, body.bed); s.addColorStop(0, css([150, 214, 214], .09 + r * .06)); s.addColorStop(1, css([150, 214, 214], 0)); ctx.fillStyle = s; ctx.beginPath(); ctx.moveTo(x, body.surface); ctx.lineTo(x + wide, body.surface); ctx.lineTo(x + wide * 1.7 - lean, body.bed); ctx.lineTo(x - lean, body.bed); ctx.fill(); }
      }
      ctx.restore();
    }
  }
  copy(ctx, sx, sy, w, h) {
    const source = ctx.canvas; if (!source?.width || !(w > 0) || !(h > 0)) return null; const k = source.width / W, cw = Math.ceil(w * k), ch = Math.ceil(h * k); if (!this.scratch) this.scratch = makeCanvas(cw, ch); if (!this.scratch) return null;
    if (this.scratch.width < cw || this.scratch.height < ch) { this.scratch.width = Math.max(this.scratch.width, cw); this.scratch.height = Math.max(this.scratch.height, ch); }
    const c = this.scratch.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(source, sx * k, sy * k, cw, ch, 0, 0, cw, ch); c.globalCompositeOperation = 'source-over'; return k;
  }
  /** Over the actors: bent scene, reflection, colour of the depth, bright line, foam and drops. World space. */
  drawFront(ctx, camera) {
    for (const body of this.visible(camera)) {
      const [x0, x1] = this.range(body, camera), w = x1 - x0; if (w < 4) continue; const kind = C.kinds[body.kind], t = this.reduced ? 0 : body.time, film = body.depth < 30, low = this.quality === 'low'; ctx.save(); body.clip?.(ctx, x0, x1); ctx.save(); this.shape(ctx, body, x0, x1); ctx.clip();
      const sx0 = Math.max(0, x0 - camera.x), sw = Math.min(W, x1 - camera.x) - sx0;
      if (!low && sw > 4) {
        // What stands in the water is seen through a moving surface: strips shifted by the slope of the waves.
        if (!film) { const sy0 = Math.max(0, body.surface - 12 - camera.y), sh = Math.min(H, body.bed - camera.y) - sy0, k = this.copy(ctx, sx0, sy0, sw, sh); if (k) for (let y = 0; y < sh; y += 4) { const depth = (y + sy0 + camera.y - body.surface) / body.depth, shift = Math.sin(y * .16 + t * 2.3) * 2.4 * clamp(depth * 3, 0, 1) + Math.sin(y * .052 - t * 1.3) * 2.2; ctx.drawImage(this.scratch, 0, y * k, sw * k, 4 * k, sx0 + camera.x + shift, y + sy0 + camera.y, sw, 4.4); } }
        // Mirror of what stands above, squeezed by the low angle of view.
        const band = film ? body.depth : 30, tall = film ? 96 : 120, sy = body.surface - tall - camera.y, top = Math.max(0, sy), sh = body.surface - camera.y - top;
        if (sh > 12) { const k = this.copy(ctx, sx0, top, sw, sh); if (k) { const rows = Math.max(3, Math.round(band / 2)); for (let r = 0; r < rows; r++) { const u = r / rows, src = sh - (r + 1) / rows * sh, shift = Math.sin(r * .9 + t * 3.1) * (1 + u * 5) + Math.sin(r * .37 - t * 2) * 2; ctx.globalAlpha = (film ? .62 : .5) * (1 - u * (film ? .45 : 1)); ctx.drawImage(this.scratch, 0, Math.max(0, src) * k, sw * k, Math.max(1, sh / rows * k), sx0 + camera.x + shift, body.surface + u * band, sw, band / rows + .6); } ctx.globalAlpha = 1; } }
      }
      const g = ctx.createLinearGradient(0, body.surface, 0, body.bed), haze = clamp(kind.absorb * body.depth / 100, .1, .8); g.addColorStop(0, css(kind.near, film ? .2 : .16)); g.addColorStop(1, css(kind.deep, film ? .5 : haze)); ctx.fillStyle = g; ctx.fillRect(x0, body.surface - 16, w, body.depth + 20);
      if (!film && !this.reduced) for (let i = 0; i < w / 44; i++) { const seed = Math.floor(x0 / 44) + i, r = hash(seed * 3.1), rise = (t * (12 + r * 16) + r * 300) % (body.depth + 40); if (rise > body.depth) continue; ctx.fillStyle = css([190, 224, 226], .3); ctx.beginPath(); ctx.arc(seed * 44 + r * 40 + Math.sin(t * 2 + seed) * 3, body.bed - rise, .8 + r * 1.5, 0, TAU); ctx.fill(); }
      ctx.restore(); ctx.save();
      // The lip: a dark band under a bright broken line, whiter where the water moves.
      const path = dy => { ctx.beginPath(); for (let x = x0; x <= x1; x += C.step) { const y = body.line(x, this.reduced) + dy; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } };
      ctx.lineJoin = 'round'; path(2.6); ctx.strokeStyle = css(kind.deep, .4); ctx.lineWidth = 3; ctx.stroke(); path(.6); ctx.strokeStyle = css([184, 214, 218], film ? .34 : .5); ctx.lineWidth = 1.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(236,248,250,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let x = x0; x < x1 - C.step; x += C.step) { const slope = body.line(x + C.step, this.reduced) - body.line(x, this.reduced), glint = Math.sin(x * .09 + t * 2.1) + Math.sin(x * .23 - t * 3.3); if (glint > 1.25 || Math.abs(body.v[body.index(x)]) > 34) { ctx.moveTo(x, body.line(x, this.reduced)); ctx.lineTo(x + C.step, body.line(x, this.reduced) + slope); } } ctx.stroke();
      ctx.fillStyle = 'rgba(226,240,242,.62)'; for (let x = x0; x < x1; x += C.step) { const speed = Math.abs(body.v[body.index(x)]); if (speed > 26) { ctx.beginPath(); ctx.arc(x + hash(x) * 4, body.line(x, this.reduced) + 1, Math.min(2.6, speed * .03), 0, TAU); ctx.fill(); } }
      ctx.restore(); if (body.source) this.drawSource(ctx, body, t); ctx.restore();
    }
    ctx.fillStyle = 'rgba(208,230,234,.82)'; for (const d of this.drops) { ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * .8, d.r * (1 + Math.min(1.6, Math.abs(d.vy) / 260)), Math.atan2(d.vx, d.vy || 1) * -.6, 0, TAU); ctx.fill(); }
  }
  /** Where the water comes from: a cracked pipe overhead and its falling thread. */
  drawSource(ctx, body, t) {
    const { x, y } = body.source, end = body.line(x, this.reduced), g = ctx.createLinearGradient(0, y, 0, end); g.addColorStop(0, 'rgba(196,222,228,.5)'); g.addColorStop(.7, 'rgba(196,222,228,.24)'); g.addColorStop(1, 'rgba(226,240,244,.62)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 2.4, y); for (let q = y; q < end; q += 12) ctx.lineTo(x - 2 - Math.sin(q * .05 - t * 13) * 1.2 - (q - y) * .006, q); ctx.lineTo(x - 5, end); ctx.lineTo(x + 5, end); for (let q = end; q > y; q -= 12) ctx.lineTo(x + 2 + Math.sin(q * .06 - t * 12) * 1.2 + (q - y) * .006, q); ctx.lineTo(x + 2.4, y); ctx.fill();
    ctx.fillStyle = 'rgba(240,250,252,.6)'; for (let i = 0; i < 5; i++) { const q = y + ((t * 420 + i * 71) % Math.max(1, end - y)); ctx.fillRect(x - 1 + Math.sin(i * 3) * 2, q, 1.6, 12); }
    if (body.source.pipe) { ctx.fillStyle = '#20292c'; ctx.fillRect(x - 26, y - 15, 52, 14); ctx.fillStyle = '#5c6b70'; ctx.fillRect(x - 26, y - 14, 52, 3); ctx.fillStyle = '#39464a'; ctx.fillRect(x - 32, y - 18, 8, 20); ctx.fillRect(x + 24, y - 18, 8, 20); ctx.fillStyle = '#080c0d'; ctx.beginPath(); ctx.moveTo(x - 7, y - 2); ctx.lineTo(x - 2, y - 7); ctx.lineTo(x + 2, y - 4); ctx.lineTo(x + 7, y - 2); ctx.lineTo(x + 6, y); ctx.lineTo(x - 7, y); ctx.fill(); }
  }
}

/** Pure: the bodies of water of a level, read from its hazards. */
export function waterSpecsV188(hazards, { templateId = null } = {}) {
  return list(hazards).filter(h => h?.kind === 'flood' && h.active !== false && h.w > 30 && h.h > 0).map(h => {
    const deep = h.h >= 60, bed = h.y + h.h; return { id: h.id, x: h.x, w: h.w, bed, surface: deep ? h.y : bed - C.film, kind: deep ? 'pool' : /black/.test(String(h.id)) ? 'black' : 'leak', closed: deep, templateId };
  });
}

export function withWaterV188(Base) {
  if (Base.waterV188) return Base;
  return class WaterEngineV188 extends Base {
    static waterV188 = true;
    start(options = {}) { this.waterFieldV188 = null; this.waterOffV188 = options.waterV188 === false; return super.start(options); }
    waterV188() {
      if (this.waterOffV188 || !this.missionLevelRuntime && !list(this.hazards).some(h => h?.kind === 'flood')) return null; const field = this.waterFieldV188 ||= new WaterFieldV188();
      field.sync(waterSpecsV188(this.hazards)); field.reduced = this.reducedRenderV188?.() || false; field.quality = this.renderQualityV188?.() || 'high';
      for (const body of field.bodies) if (body.source === undefined) { // a leak has an origin when something hangs over it
        const roof = body.closed || body.kind === 'black' ? null : this.levelArchitectureV188?.roofAt(body.x + body.w * .62, body.bed); body.source = roof === null || roof === undefined ? null : { x: body.x + body.w * .62, y: roof + 34, pipe: this.missionLevelRuntime?.templateId !== 'planet-exterior' }; body.open = !this.levelArchitectureV188 || roof === null || roof === undefined;
        const rock = this.levelArchitectureV188; if (body.closed && rock?.templateId === 'planet-exterior') { body.surface = rock.basinSurface(body.x, body.w, body.surface, body.bed); body.depth = body.bed - body.surface; body.clip = (ctx, x0, x1) => rock.clipHollow(ctx, x0, x1); body.open = false; }
      }
      return field;
    }
    update(delta) {
      const result = super.update(delta); if (!this.running || this.paused) return result; const field = this.waterV188(); if (!field?.bodies.length) return result;
      const actors = [this.player, this.coopEnabled ? this.coop : null, this.vehicle?.active ? this.vehicle : null, ...(this.activeSquadActors?.() || []), ...list(this.enemies)].filter(a => a && a.alive !== false && !a.dormant && !a.inVehicle && !a.ventTransit);
      const air = this.atmosphereV188; field.update(Math.min(.05, finite(delta)), { actors, shots: list(this.bullets), rain: finite(air?.outdoor) > .2 && !air?.airless ? finite(air?.profile?.weather && air.rain) : 0, view: this.camera }); return result;
    }
    drawHazard(ctx, hazard) {
      if (hazard?.kind !== 'flood' || !hazard.active) return super.drawHazard(ctx, hazard); const field = this.waterV188(); if (!field?.bodies.some(body => body.id === hazard.id)) return super.drawHazard(ctx, hazard);
      if (field.bodies[0].id === hazard.id) field.drawBack(ctx, this.camera); return undefined;
    }
    drawWorld(ctx) {
      const result = super.drawWorld(ctx), field = this.waterFieldV188; if (!field?.bodies.length || this.waterOffV188) return result;
      field.drawFront(ctx, this.camera); for (const body of field.visible(this.camera)) if (body.closed) this.levelArchitectureV188?.drawBanks?.(ctx, body); return result;
    }
  };
}
