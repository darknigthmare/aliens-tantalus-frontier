// V188 — volumetric cloud deck, ray-marched on the CPU into a small buffer.
// One slab of density (tileable value noise, eroded by a second field, shaped by
// height) is crossed by one ray per pixel; every step marches again towards the
// light so thick parts shade themselves and thin edges glow (Beer-Lambert,
// Henyey-Greenstein phase). The same field, the same wind and the same light are
// used for the whole sky, so the deck keeps its perspective down to the horizon.
// The work is cut in rows and spread over frames; two finished frames are blended.
// Presentation only: no actor, no collision, no save.
const SIZE = 256, MASK = SIZE - 1, TAU = Math.PI * 2;

function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const smooth = t => t * t * (3 - 2 * t);
/** Highlights roll off instead of clipping to white. */
const shoulder = v => v < 110 ? v : 110 + 110 * (1 - Math.exp((110 - v) / 110));

/** Tileable fractal value noise in 0..1, SIZE x SIZE. */
export function tileNoiseV188(seed, { base = 4, octaves = 5, gain = .5 } = {}) {
  const out = new Float32Array(SIZE * SIZE); let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const cells = base << o, rnd = random(seed + o * 7919), grid = new Float32Array(cells * cells);
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    const step = cells / SIZE;
    for (let y = 0; y < SIZE; y++) {
      const gy = y * step, y0 = gy | 0, fy = smooth(gy - y0), y1 = (y0 + 1) % cells;
      for (let x = 0; x < SIZE; x++) {
        const gx = x * step, x0 = gx | 0, fx = smooth(gx - x0), x1 = (x0 + 1) % cells;
        const a = grid[y0 * cells + x0], b = grid[y0 * cells + x1], c = grid[y1 * cells + x0], d = grid[y1 * cells + x1];
        out[y * SIZE + x] += amp * (a + (b - a) * fx + (c + (d - c) * fx - a - (b - a) * fx) * fy);
      }
    }
    total += amp; amp *= gain;
  }
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < out.length; i++) { out[i] /= total; if (out[i] < min) min = out[i]; if (out[i] > max) max = out[i]; }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - min) / (max - min);
  return out;
}
let shared = null;
/** The two noise fields shared by clouds, fog and dust (built once). */
export function atmosphereNoiseV188() { return shared ||= Object.freeze({ size: SIZE, shape: tileNoiseV188(188, { base: 4, octaves: 6, gain: .52 }), detail: tileNoiseV188(4261, { base: 14, octaves: 4, gain: .6 }) }); }

function sample(field, x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x0 = xi & MASK, x1 = (xi + 1) & MASK, y0 = (yi & MASK) << 8, y1 = ((yi + 1) & MASK) << 8;
  const a = field[y0 + x0], c = field[y1 + x0];
  const top = a + (field[y0 + x1] - a) * fx; return top + (c + (field[y1 + x1] - c) * fx - top) * fy;
}

export const CLOUD_SLAB_V188 = Object.freeze({ base: 1, top: 1.6, scale: 27, steps: 10, lightSteps: 2, absorption: 6.2 });

/** Density of the deck at (x, height 0..1, z); coverage 0 (clear) .. 1 (overcast). */
export function cloudDensityV188(noise, x, h, z, coverage, drift = 0) {
  const s = CLOUD_SLAB_V188.scale, shape = sample(noise.shape, (x + drift) * s + h * 5, z * s);
  const profile = h < .18 ? h / .18 : 1 - (h - .18) / .82 * .85, body = shape * .8 + .2 - (1 - coverage) * .95 + (profile - 1) * .38;
  if (body <= 0) return 0;
  const erosion = sample(noise.detail, (x + drift * 1.35) * s * 1.3 - h * 21, z * s * 1.3 + h * 13) * .62 * (1.12 - body);
  return Math.max(0, Math.min(1, (body - erosion) * 2.6));
}

/**
 * Progressive renderer. `profile`: { coverage, density, light:[x,y,z] towards the light (y up),
 * sun:[r,g,b], zenith:[r,g,b], horizon:[r,g,b], ground:[r,g,b] } in 0..255.
 */
export class CloudFieldV188 {
  constructor({ width = 224, height = 96, createCanvas = () => globalThis.document?.createElement?.('canvas') } = {}) {
    this.width = width; this.height = height; this.noise = atmosphereNoiseV188();
    this.frames = [0, 1].map(() => { const canvas = createCanvas(); if (canvas) { canvas.width = width; canvas.height = height; } return { canvas, ctx: canvas?.getContext?.('2d') || null }; });
    this.image = this.frames[0].ctx?.createImageData?.(width, height) || null;
    this.pixels = this.image?.data || new Uint8ClampedArray(width * height * 4);
    this.row = 0; this.front = 0; this.completed = 0; this.blend = 0; this.drift = 0; this.rowDrift = 0;
  }
  /** One row of rays. Row 0 is the zenith side, the last row grazes the horizon. */
  marchRow(row, profile, drift) {
    const { width, height, pixels, noise } = this, S = CLOUD_SLAB_V188, light = profile.light;
    const up = (1 - (row + .5) / height), dy = .035 + up * up * .35 + up * .75;
    const near = S.base / dy, reach = Math.min((S.top - S.base) / dy, 2.6), step = reach / S.steps;
    const haze = Math.exp(-Math.max(0, near - 1.2) * .17), lightStep = .17;
    const cosSunY = light[1], extinction = S.absorption * profile.density;
    for (let col = 0; col < width; col++) {
      const dx = ((col + .5) / width - .5) * 2.1, inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const mu = (dx * light[0] + dy * cosSunY + light[2]) * inv, g = .55;
      const phase = .32 + .5 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * mu, 1.5);
      // Rows are jittered along the ray (interleaved pattern) so few steps do not band.
      const jitter = .35 + ((col * 5 + row * 3) % 8) / 8 * .3;
      let through = 1, r = 0, gr = 0, b = 0;
      for (let i = 0; i < S.steps && through > .04; i++) {
        const t = near + (i + jitter) * step, h = (t * dy - S.base) / (S.top - S.base); if (h >= 1) break;
        const x = dx * t, z = t, d = cloudDensityV188(noise, x, h, z, profile.coverage, drift); if (d <= .01) continue;
        let depth = 0;
        for (let l = 1; l <= S.lightSteps; l++) {
          const k = l * lightStep, lh = h + light[1] * k * 1.3; if (lh >= 1 || lh < 0) break;
          depth += cloudDensityV188(noise, x + light[0] * k, lh, z + light[2] * k, profile.coverage, drift) * lightStep;
        }
        const absorbed = 1 - Math.exp(-d * extinction * step), sun = Math.exp(-depth * extinction * 1.25) * phase, ambient = .3 + .7 * h;
        const w = through * absorbed;
        r += w * (profile.sun[0] * sun + profile.zenith[0] * ambient + profile.ground[0] * (1 - h) * .6);
        gr += w * (profile.sun[1] * sun + profile.zenith[1] * ambient + profile.ground[1] * (1 - h) * .6);
        b += w * (profile.sun[2] * sun + profile.zenith[2] * ambient + profile.ground[2] * (1 - h) * .6);
        through *= 1 - absorbed;
      }
      const alpha = 1 - through, at = (row * width + col) * 4, inverse = alpha > .001 ? 1 / alpha : 0;
      // Distance: the deck takes the colour of the air near the horizon.
      pixels[at] = shoulder(r * inverse) * haze + profile.horizon[0] * (1 - haze); pixels[at + 1] = shoulder(gr * inverse) * haze + profile.horizon[1] * (1 - haze);
      pixels[at + 2] = shoulder(b * inverse) * haze + profile.horizon[2] * (1 - haze); pixels[at + 3] = alpha * 255 * (.35 + .65 * haze);
    }
  }
  /** Advances `rows` rows (a whole frame when `rows` is omitted). Returns true when a frame was completed. */
  step(profile, { rows = this.height, wind = 0 } = {}) {
    if (this.row === 0) this.rowDrift = this.drift;
    const end = Math.min(this.height, this.row + rows);
    for (; this.row < end; this.row++) this.marchRow(this.row, profile, this.rowDrift);
    this.blend = this.row / this.height;
    if (this.row < this.height) return false;
    this.row = 0; this.blend = 0; this.front ^= 1; this.completed++;
    const target = this.frames[this.front]; if (target.ctx && this.image) target.ctx.putImageData(this.image, 0, 0);
    if (this.completed === 1 && this.frames[0].ctx && this.image) this.frames[this.front ^ 1].ctx.putImageData(this.image, 0, 0);
    return true;
  }
  advance(dt, wind) { this.drift = (this.drift + wind * dt) % (SIZE / CLOUD_SLAB_V188.scale); }
  /** Draws the deck: the older frame, then the newer one fading in while the next is computed. */
  draw(ctx, x, y, w, h, alpha = 1) {
    if (!this.completed) return false;
    const base = ctx.globalAlpha;
    ctx.globalAlpha = base * alpha; ctx.drawImage(this.frames[this.front ^ 1].canvas, x, y, w, h);
    ctx.globalAlpha = base * alpha * this.blend; if (this.blend > .01) ctx.drawImage(this.frames[this.front].canvas, x, y, w, h);
    ctx.globalAlpha = base; return true;
  }
}
/** Noise as a tileable white mask (fog and dust banks). */
export function noiseMaskCanvasV188({ contrast = 1.8, floor = .42, field = 'shape', createCanvas = () => globalThis.document?.createElement?.('canvas'), color = [255, 255, 255] } = {}) {
  const canvas = createCanvas(), ctx = canvas?.getContext?.('2d'); if (!ctx?.createImageData) return null;
  canvas.width = canvas.height = SIZE; const image = ctx.createImageData(SIZE, SIZE), src = atmosphereNoiseV188()[field];
  for (let i = 0; i < src.length; i++) { const at = i * 4; image.data[at] = color[0]; image.data[at + 1] = color[1]; image.data[at + 2] = color[2]; image.data[at + 3] = Math.max(0, Math.min(1, (src[i] - floor) * contrast)) * 255; }
  ctx.putImageData(image, 0, 0); return canvas;
}
export { TAU as CLOUD_TAU_V188 };
