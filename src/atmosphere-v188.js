// V188 — sky and weather of the outdoor zones: one state per mission (world profile,
// wind, wetness, storm) drives the clouds, the light direction, the precipitation, the
// fog and the lightning, so they always agree. The profile is the one the insertion
// cinematic already announces (insertionWorldProfileV188): the weather seen on the way
// down is the weather on the ground. Values of intensity, colour and wind are [PROPOSÉ].
// Presentation only: nothing here changes an actor, a hit, a detection or a save.
import { insertionWorldProfileV188 } from './insertion-cinematic-v188.js';
import { CloudFieldV188, noiseMaskCanvasV188 } from './cloud-field-v188.js';
import { skylineHeightV188 } from './skyline-v188.js';

const W = 1280, H = 720, SKY_W = 640, SKY_H = 360, TAU = Math.PI * 2;
const clamp01 = n => Math.max(0, Math.min(1, n)), lerp = (a, b, t) => a + (b - a) * t;
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hex = value => { const n = parseInt(String(value).slice(1), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const scale = (c, k) => c.map(v => Math.min(255, v * k)), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const makeCanvas = (width, height) => { const canvas = globalThis.document?.createElement?.('canvas'); if (!canvas) return null; canvas.width = width; canvas.height = height; return canvas.getContext?.('2d') ? canvas : null; };

const weather = (coverage, density, wind, rest = {}) => Object.freeze({ coverage, density, wind, rain: 0, snow: 0, dust: 0, fog: 0, lightning: 0, tint: [255, 255, 255], ...rest });
export const WEATHER_V188 = Object.freeze({
  storm: weather(.8, 1.5, 1.5, { rain: 1, fog: .3, lightning: 1, tint: [205, 225, 235] }),
  rain: weather(.78, 1.25, .8, { rain: .72, fog: .3, lightning: .12, tint: [215, 228, 235] }),
  'acid-rain': weather(.8, 1.2, .7, { rain: .6, fog: .42, tint: [235, 220, 150], acid: true }),
  // Mission « La pluie noire » (pathogen-v188.js): the drops carry the black fluid.
  'black-rain': weather(.86, 1.35, .7, { rain: .8, fog: .4, tint: [168, 176, 180], black: true }),
  snow: weather(.8, .95, .9, { snow: 1, fog: .42, tint: [150, 160, 172], air: .62 }),
  dust: weather(.55, .8, 1.7, { dust: 1, fog: .22, tint: [255, 205, 160] }),
  haze: weather(.72, 1, .35, { fog: 1, tint: [225, 235, 175] }),
  overcast: weather(.74, 1.1, .6, { fog: .18, tint: [225, 230, 235] }),
  none: weather(0, 0, 0, { airless: true })
});
const TIME = Object.freeze({
  night: { sun: [112, 130, 156], light: [-.34, .5, .8], k: 1.75 }, dawn: { sun: [214, 158, 124], light: [.42, .2, .88], k: 1.2 },
  dusk: { sun: [226, 136, 86], light: [-.4, .16, .9], k: 1.2 }, day: { sun: [196, 194, 182], light: [.28, .62, .73], k: 1.35 }
});

/** Pure: everything the sky needs to know about a world. */
export function atmosphereProfileV188(world = {}, campaign = null, forced = null) {
  // `forced`: a mission whose own script states its weather and hour ({ weather, timeOfDay, sky }).
  const place = { ...insertionWorldProfileV188(world || {}, { campaign }), ...(forced ? { placeType: 'atmosphere', ...forced } : {}) }, key = WEATHER_V188[place.weather] ? place.weather : 'overcast';
  const w = WEATHER_V188[key], time = TIME[place.timeOfDay] || TIME.day, length = Math.hypot(...time.light);
  const tint = w.tint.map(v => v / 255), zenith = scale(hex(place.sky[0]), place.timeOfDay === 'night' ? 2.9 : 1.9), horizon = scale(hex(place.sky[1]), time.k * (w.air || 1));
  return Object.freeze({ worldId: place.worldId, weather: key, timeOfDay: place.timeOfDay, place: place.placeType, ...w,
    light: Object.freeze(time.light.map(v => v / length)), sun: Object.freeze(time.sun.map((v, i) => v * tint[i] * (forced?.dim || 1))),
    zenith: Object.freeze(zenith), horizon: Object.freeze(horizon), ground: Object.freeze(scale(hex(place.terrain[0]), .8)) });
}

/** Rain streaks or flakes as a tile that wraps in both directions. */
function precipitationTile(kind, count, seed, color) {
  const size = 512, canvas = makeCanvas(size, size); if (!canvas) return null;
  const ctx = canvas.getContext('2d'); ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = hash(seed + i * 3.1) * size, y = hash(seed + i * 5.7) * size, r = hash(seed + i * 9.3), alpha = .16 + r * .5;
    for (const oy of [0, -size]) {
      if (kind === 'snow') { for (const ox of [0, -size]) { ctx.fillStyle = css(color, alpha); ctx.beginPath(); ctx.arc(x + ox, y + oy, .7 + r * r * 2.1, 0, TAU); ctx.fill(); } continue; }
      const length = 22 + r * 50, gradient = ctx.createLinearGradient(0, y + oy, 0, y + oy + length);
      gradient.addColorStop(0, css(color, 0)); gradient.addColorStop(.75, css(color, alpha)); gradient.addColorStop(1, css(color, alpha * .4));
      ctx.strokeStyle = gradient; ctx.lineWidth = .7 + r * .9; ctx.beginPath(); ctx.moveTo(x, y + oy); ctx.lineTo(x, y + oy + length); ctx.stroke();
    }
  }
  return canvas;
}

export const ATMOSPHERE_QUALITY_V188 = Object.freeze({
  low: Object.freeze({ cloudWidth: 128, cloudHeight: 56, rows: 1, rainLayers: 1, splashes: 10, fogLayers: 1 }),
  high: Object.freeze({ cloudWidth: 224, cloudHeight: 96, rows: 5, rainLayers: 3, splashes: 34, fogLayers: 2 }),
  ultra: Object.freeze({ cloudWidth: 320, cloudHeight: 136, rows: 8, rainLayers: 4, splashes: 60, fogLayers: 2 })
});

export class AtmosphereV188 {
  constructor({ world, campaign = null, forced = null, seed = 188, quality = 'high' } = {}) {
    this.profile = atmosphereProfileV188(world, campaign, forced); this.quality = ATMOSPHERE_QUALITY_V188[quality] || ATMOSPHERE_QUALITY_V188.high;
    this.time = (seed % 997) * .37; this.outdoor = 0; this.seen = false; this.storm = this.profile.weather === 'storm' ? .7 : 0; this.wet = this.profile.rain ? .55 : 0; this.snowed = this.profile.snow ? .5 : 0;
    this.gust = 1; this.flash = 0; this.bolt = null; this.nextBolt = 4 + hash(seed) * 6; this.thunder = []; this.seed = seed; this.boltSerial = 0;
    this.clouds = null; this.skyCanvas = null; this.masks = new Map(); this.tiles = null; this.skyKey = null; this.skyAge = 0;
    this.gpu = null; this.gpuScale = 1; this.gpuDrift = hash(seed) * 9; // optional WebGL2 drawing (gpu-atmosphere-v188.js)
  }
  get airless() { return Boolean(this.profile.airless); }
  get wind() { return this.profile.wind * this.gust * (1 + this.storm * .5); }
  get rain() { return this.profile.rain * (.75 + this.storm * .25) || (this.profile.weather === 'overcast' ? this.storm * .8 : 0); }

  /** One simulation step of the air. `storm`: the level raised its storm event. */
  update(dt, { storm = false, reduced = false, speed = 1 } = {}) {
    if (!(dt > 0)) return; dt = Math.min(.1, dt); this.time += dt; this.reduced = reduced;
    this.outdoor += (Number(this.seen) - this.outdoor) * Math.min(1, dt * 5); this.seen = false; if (this.outdoor < .004) this.outdoor = 0;
    const target = this.airless ? 0 : storm ? 1 : this.profile.weather === 'storm' ? .55 : 0; this.storm += (target - this.storm) * Math.min(1, dt * .35);
    const t = this.time; this.gust = reduced ? 1 : 1 + .22 * Math.sin(t * .31) + .16 * Math.sin(t * .83 + 1.7) + .12 * Math.sin(t * 2.1 + .4);
    this.wet += ((this.rain > .05 ? 1 : 0) - this.wet) * dt * .05; this.snowed = clamp01(this.snowed + (this.profile.snow ? dt * .006 : 0));
    this.gpuDrift = (this.gpuDrift + this.wind * .011 * dt) % (256 / 27);
    if (this.outdoor > 0 && !this.airless && !this.gpu?.ready) {
      this.ensureClouds(); this.clouds.advance(dt, this.wind * .011);
      this.clouds.step(this.cloudProfile(), { rows: Math.max(1, Math.round(this.quality.rows * speed)) });
    }
    this.flash = Math.max(0, this.flash - dt * 3.4);
    const activity = Math.max(this.profile.lightning * .6, this.storm);
    if (this.bolt && (this.bolt.age += dt) > .55) this.bolt = null;
    else if (this.bolt && !this.bolt.second && this.bolt.age > .14) { this.bolt.second = true; this.flash = Math.max(this.flash, this.bolt.strength * .7); }
    if (activity > .05 && this.outdoor > .5 && !reduced && (this.nextBolt -= dt * activity) <= 0) this.strike();
    for (const entry of this.thunder) entry.delay -= dt;
  }
  strike() {
    const serial = ++this.boltSerial, r = i => hash(this.seed + serial * 17.3 + i * 3.7), x0 = .1 + r(1) * .8, distance = r(2), points = [];
    let x = x0, y = .08 + r(3) * .1; const end = .62;
    for (let i = 0; y < end; i++) { points.push(x, y); x += (r(10 + i) - .5) * .06; y += .02 + r(40 + i) * .035; }
    const branches = [2, 5, 8].filter(i => i * 2 < points.length && r(70 + i) > .35).map(i => { const list = [points[i * 2], points[i * 2 + 1]]; const side = r(80 + i) > .5 ? 1 : -1; for (let k = 0; k < 5; k++) list.push(list.at(-2) + side * (.008 + r(90 + i * 7 + k) * .03), list.at(-1) + .012 + r(120 + i * 5 + k) * .02); return list; });
    this.bolt = { age: 0, points, branches, x: x0, strength: .55 + .45 * (1 - distance), second: false, distance };
    this.flash = Math.max(this.flash, this.bolt.strength); this.nextBolt = 5 + r(4) * 9;
    this.thunder.push({ delay: .5 + distance * 3.2, strength: 1 - distance * .65 });
  }
  /** Thunder claps now due (the caller plays them). */
  takeThunder() { const due = this.thunder.filter(entry => entry.delay <= 0); if (due.length) this.thunder = this.thunder.filter(entry => entry.delay > 0); return due; }
  cloudProfile() {
    const p = this.profile, k = 1 - this.storm * .28;
    return { coverage: clamp01(p.coverage + this.storm * .06), density: p.density * (1 + this.storm * .3), light: p.light, sun: scale(p.sun, k), zenith: scale(p.zenith, k), horizon: scale(p.horizon, .92 * k), ground: p.ground };
  }
  ensureClouds() {
    if (this.clouds) return; const q = this.quality;
    this.clouds = new CloudFieldV188({ width: q.cloudWidth, height: q.cloudHeight }); this.clouds.drift = hash(this.seed) * 9;
    this.clouds.step(this.cloudProfile()); // one whole frame so the first picture already has its deck
  }
  setQuality(id) { const next = ATMOSPHERE_QUALITY_V188[id] || ATMOSPHERE_QUALITY_V188.high; if (next === this.quality) return; this.quality = next; this.clouds = null; }

  mask(points) {
    let canvas = this.masks.get(points); if (canvas !== undefined) return canvas;
    canvas = makeCanvas(SKY_W, SKY_H); const ctx = canvas?.getContext('2d');
    if (!ctx?.createImageData) { this.masks.set(points, null); return null; }
    const image = ctx.createImageData(SKY_W, SKY_H); let low = 0;
    for (let x = 0; x < SKY_W; x++) {
      const edge = skylineHeightV188(points, x / (SKY_W - 1)) * SKY_H; low = Math.max(low, edge);
      for (let y = 0; y < Math.min(SKY_H, edge + 2); y++) image.data[(y * SKY_W + x) * 4 + 3] = 255 * clamp01((edge + 1 - y) / 26);
    }
    ctx.putImageData(image, 0, 0); canvas.horizonV188 = low / SKY_H; this.masks.set(points, canvas); return canvas;
  }
  stars() {
    if (this.starCanvas !== undefined) return this.starCanvas; const canvas = this.starCanvas = makeCanvas(SKY_W, SKY_H); if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < 420; i++) { const m = hash(this.seed + i * 1.7) ** 5; ctx.fillStyle = `rgba(${205 + hash(i) * 50 | 0},${215 + hash(i + 9) * 30 | 0},240,${.2 + m * .8})`; const s = .5 + m * 1.1; ctx.fillRect(hash(this.seed + i * 7.9) * SKY_W, hash(this.seed + i * 11.3) * SKY_H, s, s); }
    return canvas;
  }
  /**
   * The sky as a picture with the proportions of the far layer: clouds behind the painted relief,
   * and the colour of the air laid over the distance. It answers like an image to the cover renderer.
   */
  skyLayer(points) {
    this.seen = true; const mask = this.mask(points); if (!mask) return null;
    const canvas = this.skyCanvas ||= makeCanvas(SKY_W, SKY_H), ctx = canvas?.getContext('2d'); if (!ctx) return null;
    if (this.skyKey === points && ++this.skyAge % 2 && this.flash <= 0) return canvas;
    this.skyKey = points; const fine = this.gpu?.ready ? 2 : 1; if (canvas.width !== SKY_W * fine) { canvas.width = SKY_W * fine; canvas.height = SKY_H * fine; } ctx.setTransform(fine, 0, 0, fine, 0, 0);
    const p = this.profile, horizon = mask.horizonV188 * SKY_H, dim = 1 - this.storm * .28, flash = this.reduced ? 0 : this.flash;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, SKY_W, SKY_H);
    const sky = ctx.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, css(scale(p.zenith, dim))); sky.addColorStop(.7, css(scale(mix(p.zenith, p.horizon, .55), dim))); sky.addColorStop(1, css(scale(p.horizon, dim * 1.12)));
    ctx.fillStyle = this.airless ? '#010203' : sky; ctx.fillRect(0, 0, SKY_W, SKY_H);
    if (this.airless || p.timeOfDay === 'night') { ctx.globalAlpha = this.airless ? .9 : .5 * (1 - p.coverage * .6); if (this.stars()) ctx.drawImage(this.starCanvas, 0, 0); ctx.globalAlpha = 1; }
    if (!this.airless) {
      const sx = SKY_W * (.5 + p.light[0] * .62), sy = horizon * (1 - p.light[1] * 1.05), glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, SKY_W * .42);
      glow.addColorStop(0, css(p.sun, .75 * dim)); glow.addColorStop(.16, css(p.sun, .3 * dim)); glow.addColorStop(1, css(p.sun, 0));
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = glow; ctx.fillRect(0, 0, SKY_W, horizon); ctx.globalCompositeOperation = 'source-over';
      if (!(fine > 1 && this.gpu.drawClouds(ctx, this.cloudProfile(), this.gpuDrift, 0, 0, SKY_W, horizon + 4, this.gpuScale))) { this.ensureClouds(); this.clouds.draw(ctx, 0, 0, SKY_W, horizon + 4); }
      if (flash > .01) this.drawFlash(ctx, horizon, flash);
      if (this.rain > .2) this.drawFarRain(ctx, horizon);
    }
    ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0);
    // Aerial perspective: the relief takes the colour of the air with the distance.
    ctx.globalCompositeOperation = 'destination-over';
    if (!this.airless) {
      const air = scale(p.horizon, dim * (1 + flash * .8)), thick = .07 + p.fog * .2 + p.dust * .2, veil = ctx.createLinearGradient(0, horizon - 40, 0, SKY_H);
      veil.addColorStop(0, css(air, Math.min(.5, thick + .08))); veil.addColorStop(.3, css(air, thick * .6)); veil.addColorStop(1, css(air, thick * .1));
      ctx.fillStyle = veil; ctx.fillRect(0, 0, SKY_W, SKY_H);
    }
    ctx.globalCompositeOperation = 'source-over';
    canvas.complete = true; canvas.naturalWidth = canvas.width; canvas.naturalHeight = canvas.height; canvas.src = 'atmosphere-v188'; return canvas;
  }
  drawFlash(ctx, horizon, flash) {
    const bolt = this.bolt, x = (bolt?.x ?? .5) * SKY_W, glow = ctx.createRadialGradient(x, horizon * .3, 0, x, horizon * .3, SKY_W * .4);
    glow.addColorStop(0, `rgba(185,215,255,${.5 * flash})`); glow.addColorStop(.4, `rgba(120,155,205,${.2 * flash})`); glow.addColorStop(1, 'rgba(90,120,170,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = glow; ctx.fillRect(0, 0, SKY_W, horizon);
    if (bolt && bolt.distance < .75) {
      const trace = list => { ctx.beginPath(); for (let i = 0; i < list.length; i += 2) ctx.lineTo(list[i] * SKY_W, Math.min(horizon, list[i + 1] / .62 * horizon)); ctx.stroke(); };
      for (const [width, alpha] of [[5, .12], [2.2, .35], [.9, .95]]) { ctx.lineWidth = width; ctx.strokeStyle = `rgba(205,225,255,${alpha * Math.min(1, flash * 1.4)})`; trace(bolt.points); if (width < 4) { ctx.globalAlpha = .55; bolt.branches.forEach(trace); ctx.globalAlpha = 1; } }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  /** Shafts of rain hanging under the deck, far away. */
  drawFarRain(ctx, horizon) {
    const color = scale(this.profile.horizon, .6);
    for (let i = 0; i < 6; i++) {
      const x = ((hash(this.seed + i) + this.time * .0016 * this.wind) % 1.2 - .1) * SKY_W, w = 40 + hash(i + 31) * 90, lean = this.wind * 16;
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, css(color, 0)); g.addColorStop(.5, css(color, .3 * this.rain)); g.addColorStop(1, css(color, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, horizon * .35); ctx.lineTo(x + w, horizon * .35); ctx.lineTo(x + w - lean, horizon); ctx.lineTo(x - lean, horizon); ctx.fill();
    }
  }
  ensureTiles() {
    if (this.tiles) return this.tiles; const p = this.profile, drop = mix(scale(p.sun, 1.2), [200, 215, 225], .55), tiles = this.tiles = {};
    if (p.rain || p.weather === 'overcast') tiles.rain = precipitationTile('rain', 150, this.seed, p.acid ? [214, 206, 130] : p.black ? [9, 10, 14] : drop);
    // Black drops are lost on a dark street: each carries a thin cold glint on its edge.
    if (p.black && tiles.rain) { const pair = makeCanvas(tiles.rain.width, tiles.rain.height), both = pair?.getContext('2d'), glint = precipitationTile('rain', 150, this.seed, [176, 194, 204]);
      if (both && glint) { both.drawImage(glint, 1.8, 0); both.globalAlpha = .5; both.drawImage(glint, 1.8, 0); both.globalAlpha = 1; for (const dx of [-1.2, 0, 0, .5, -.6]) both.drawImage(tiles.rain, dx, 0); tiles.rain = pair; } }
    if (p.snow) tiles.snow = precipitationTile('snow', 210, this.seed, [232, 240, 248]);
    tiles.fog = noiseMaskCanvasV188({ color: scale(p.horizon, 1.15), contrast: 1.7, floor: .4 });
    if (p.dust) tiles.dust = noiseMaskCanvasV188({ field: 'detail', color: scale(p.horizon, 1.45), contrast: 1.6, floor: .45 });
    return tiles;
  }
  /** Fog and precipitation are painted at half size and laid over in one pass: far fewer pixels to blend. */
  weatherPass(ctx, name, paint) {
    const canvas = (this.passes ||= {})[name] ||= makeCanvas(W / 2, H / 2), half = canvas?.getContext('2d'); if (!half) return;
    half.setTransform(1, 0, 0, 1, 0, 0); half.clearRect(0, 0, W / 2, H / 2); half.scale(.5, .5); paint(half); ctx.drawImage(canvas, 0, 0, W, H);
  }
  fillTile(ctx, tile, alpha, { sx = 1, sy = 1, x = 0, y = 0, angle = 0 }) {
    if (!tile || alpha < .01) return; const pattern = ctx.createPattern(tile, 'repeat'); if (!pattern) return;
    const tw = tile.width * sx, th = tile.height * sy;
    ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.fillStyle = pattern;
    if (angle) { ctx.translate(W / 2, H / 2); ctx.rotate(angle); ctx.translate(-W / 2, -H / 2); }
    const ox = ((x % tw) + tw) % tw, oy = ((y % th) + th) % th, padX = angle ? 180 : 0, padY = angle ? 320 : 0;
    ctx.translate(ox, oy); ctx.scale(sx, sy); ctx.fillRect((-ox - padX) / sx, (-oy - padY) / sy, (W + padX * 2) / sx, (H + padY * 2) / sy); ctx.restore();
  }
  drawGpuWeather(ctx, camera, front) {
    if (!this.gpu?.ready) return false; const p = this.profile, o = this.outdoor;
    return this.gpu.drawWeather(ctx, { camera: [camera.x, camera.y], time: this.time % 4096, wind: this.wind, rain: p.black ? 0 : this.rain * o, snow: p.snow * o, fog: (p.fog + this.storm * .1) * o, dust: p.dust * (1 + this.storm * .5) * o, front: Number(front), still: this.reduced ? 0 : 1,
      fogColor: scale(p.horizon, 1.15 / 255), dustColor: scale(p.horizon, 1.45 / 255), dropColor: p.acid ? [.84, .81, .51] : p.snow ? [.91, .94, .97] : [.72, .8, .85] }, this.gpuScale);
  }
  /** Between the relief and the decks: fog banks, distant precipitation. */
  drawBehind(ctx, camera) {
    if (this.outdoor <= .01 || this.airless) return; const p = this.profile, tiles = this.ensureTiles(), t = this.time, o = this.outdoor, still = this.reduced ? .15 : 1;
    if (this.drawGpuWeather(ctx, camera, false)) { if (p.black) this.weatherPass(ctx, 'behind', half => this.precipitation(half, camera, [0, 1], o)); return; }
    const drift = this.wind * t * 14 * still, fog = p.fog + this.storm * .1;
    this.weatherPass(ctx, 'behind', half => {
      if (fog > .05) this.fillTile(half, tiles.fog, fog * .24 * o, { sx: 7, sy: 1.9, x: -camera.x * .22 - drift, y: 330 - camera.y * .12 });
      if (p.dust) this.fillTile(half, tiles.dust, (.3 + this.storm * .16) * o, { sx: 7, sy: 1.5, x: -camera.x * .3 - t * 90 * this.wind * still, y: 90 - camera.y * .15 });
      this.precipitation(half, camera, [0, 1].slice(0, this.quality.rainLayers > 2 ? 2 : 1), o);
    });
  }
  /** In front of the decks and actors: near precipitation, blown dust, ground mist. Kept thin: the play stays readable. */
  drawFront(ctx, camera) {
    if (this.outdoor <= .01 || this.airless) return; const p = this.profile, tiles = this.ensureTiles(), t = this.time, o = this.outdoor, still = this.reduced ? .15 : 1;
    if (this.quality.rainLayers > 1 && this.drawGpuWeather(ctx, camera, true)) { if (p.black) this.blackRain(ctx, camera, o); return; }
    // The subject of its mission: this rain keeps one near layer at every quality.
    if (p.black && this.quality.rainLayers < 2) { this.blackRain(ctx, camera, o); return; }
    // Nothing to lay in front at this quality: the pass itself is what costs.
    if (this.quality.rainLayers < 2 && !p.dust && !(this.quality.fogLayers > 1 && p.fog > .1)) return;
    this.weatherPass(ctx, 'front', half => {
      if (this.quality.rainLayers > 1) this.precipitation(half, camera, this.quality.rainLayers > 3 ? [2, 3] : [2], o);
      if (p.dust) this.fillTile(half, tiles.dust, (.13 + this.storm * .09) * o, { sx: 9, sy: 1.1, x: -camera.x * 1.15 - t * 260 * this.wind * still, y: -camera.y * .8 });
      if (this.quality.fogLayers > 1 && p.fog > .1) this.fillTile(half, tiles.fog, p.fog * .11 * o, { sx: 9, sy: 1.6, x: -camera.x * 1.1 - this.wind * t * 26 * still, y: 520 - camera.y });
    });
  }
  blackRain(ctx, camera, outdoor) { this.weatherPass(ctx, 'front', half => this.precipitation(half, camera, [2], outdoor)); }
  precipitation(ctx, camera, layers, outdoor) {
    const tiles = this.tiles, rain = this.rain, wind = this.wind, t = this.time;
    for (const layer of layers) {
      const depth = [.5, .8, 1.25, 1.9][layer], alpha = [.34, .42, .4, .22][layer] * outdoor * (this.profile.black ? 2.6 : 1);
      if (rain > .03 && tiles.rain) this.fillTile(ctx, tiles.rain, alpha * rain * (this.reduced ? .5 : 1), { sx: depth * .8, sy: depth, angle: Math.min(.5, .05 + wind * .16), x: -camera.x * depth * .6 + layer * 97, y: t * (this.reduced ? 260 : 900) * depth - camera.y * depth * .6 });
      if (this.profile.snow && tiles.snow) this.fillTile(ctx, tiles.snow, alpha * 1.5, { sx: depth, sy: depth, x: -camera.x * depth * .6 - t * wind * 62 * depth + Math.sin(t * .7 + layer) * 18, y: t * (this.reduced ? 26 : 66) * depth - camera.y * depth * .6 });
    }
  }
  /** World space: what the weather leaves on the decks under open sky (film of water, impacts, snow caps). */
  drawOnSurfaces(ctx, camera, surfaces = []) {
    if (this.outdoor <= .05 || this.airless) return; const rain = this.rain * this.outdoor, snow = this.snowed * this.outdoor, wet = this.wet * this.outdoor;
    if (rain < .03 && snow < .03) return;
    const open = this.openSpans(camera, surfaces); if (!open.length) return; ctx.save();
    if (snow > .03 && this.profile.snow) {
      ctx.fillStyle = 'rgba(214,226,236,.86)'; ctx.beginPath();
      for (const s of open) { ctx.moveTo(s.x0, s.y + 2); for (let x = s.x0; x <= s.x1; x += 9) { const edge = Math.min(1, (x - s.x0) / 14, (s.x1 - x) / 14), k = Math.floor(x / 9); ctx.lineTo(x, s.y + 1 - (2 + hash(k) * 5) * snow * clamp01(edge)); } ctx.lineTo(s.x1, s.y + 2); }
      ctx.fill();
    } else if (wet > .05) {
      // A film of water reflects the sky: a broken bright line, not a stripe.
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = css(scale(this.profile.horizon, 1.1 + this.flash), .3 * wet);
      for (const s of open) for (let x = Math.ceil(s.x0 / 23) * 23; x < s.x1 - 6; x += 23) { const r = hash(x * .37 + s.y); if (r < .38) continue; ctx.fillRect(x, s.y + 1, Math.min(s.x1 - x, 8 + r * 22), 1.6); }
      const n = Math.round(this.quality.splashes * rain * (this.reduced ? .3 : 1)), acid = this.profile.acid; ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 1;
      for (let i = 0; i < n; i++) {
        const phase = this.time * 3.4 + i * .618, cycle = Math.floor(phase), life = phase - cycle, s = open[Math.floor(hash(i * 3.3 + cycle * 7.1) * open.length)], x = s.x0 + hash(i * 1.9 + cycle * 2.3) * (s.x1 - s.x0), a = (1 - life) * .55;
        ctx.strokeStyle = acid ? `rgba(222,214,140,${a})` : this.profile.black ? `rgba(8,9,13,${Math.min(1, a * 1.7)})` : `rgba(205,222,232,${a})`; ctx.beginPath(); ctx.ellipse(x, s.y + 1, 1.5 + life * 6, .6 + life * 1.3, 0, Math.PI, TAU); ctx.moveTo(x - 2 - life * 3, s.y - life * 7 * (1 - life) * 2); ctx.lineTo(x - 2.6 - life * 3, s.y - 1 - life * 8 * (1 - life) * 2); ctx.moveTo(x + 2 + life * 3, s.y - life * 6 * (1 - life) * 2); ctx.lineTo(x + 2.6 + life * 3, s.y - 1 - life * 7 * (1 - life) * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }
  /** Visible top edges that no other deck shelters. */
  openSpans(camera, surfaces) {
    const left = camera.x - 20, right = camera.x + W + 20, top = camera.y - 20, bottom = camera.y + H + 20, spans = [];
    for (const s of surfaces) {
      if (!(s?.w > 12) || s.destroyed || s.y < top || s.y > bottom || s.x > right || s.x + s.w < left) continue;
      let parts = [[Math.max(left, s.x), Math.min(right, s.x + s.w)]];
      for (const o of surfaces) if (o !== s && o.y < s.y - 30 && o.w > 12) parts = parts.flatMap(([a, b]) => { if (o.x >= b || o.x + o.w <= a) return [[a, b]]; const out = []; if (o.x > a) out.push([a, o.x]); if (o.x + o.w < b) out.push([o.x + o.w, b]); return out; });
      for (const [a, b] of parts) if (b - a > 10) spans.push({ x0: a, x1: b, y: s.y });
    }
    return spans;
  }
  snapshot() {
    return { worldId: this.profile.worldId, weather: this.profile.weather, timeOfDay: this.profile.timeOfDay, outdoor: +this.outdoor.toFixed(3), storm: +this.storm.toFixed(3), wind: +this.wind.toFixed(3), rain: +this.rain.toFixed(3),
      wet: +this.wet.toFixed(3), cloudFrames: this.clouds?.completed || 0, bolts: this.boltSerial };
  }
}
