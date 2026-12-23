// V188 (bible §38.11) — effects that belong to a scene of the story: the pulse of the hive-world, the projected star map
// whose signs light up as DAVID-8R reads, scanner and camera sweeps, places that give way in dust, floodlights, and the
// « MODEL INTERRUPTED » screen of the archives. Drawing only: nothing here moves a wall, a floor, an actor or a rule, and
// nothing is saved. Every position is a pure function of the mission's own clock, so a pause freezes it. No light covers
// a large part of the screen faster than about once a second. Every shape and value is [PROPOSÉ].
import { decipherMapConfidenceV188, DECIPHER_RULES_V188 } from './decipher-v188.js';

const TAU = Math.PI * 2, W = 1280, H = 720, clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)), smooth = k => { const v = clamp(k); return v * v * (3 - 2 * v); };
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const centre = actor => actor.x + (actor.w || 0) / 2, paintable = ctx => typeof ctx?.createRadialGradient === 'function' && typeof ctx.createLinearGradient === 'function';
const gradient = (g, ...stops) => { if (!g?.addColorStop) return 'rgba(0,0,0,0)'; for (const [at, color] of stops) g.addColorStop(at, color); return g; };
const glow = (c, color, x, y, r) => { c.fillStyle = gradient(c.createRadialGradient(x, y, 0, x, y, r), [0, color], [1, 'rgba(0,0,0,0)']); c.fillRect(x - r, y - r, r * 2, r * 2); };

// —— Dust ——
// One soft puff, painted once per colour: a gradient per puff per frame would be paid at every draw.
const puffs = new Map();
function puff(color) {
  if (puffs.has(color)) return puffs.get(color);
  let canvas = null;
  try { canvas = globalThis.document?.createElement?.('canvas') || null; } catch { canvas = null; }
  if (canvas) { canvas.width = canvas.height = 96; const c = canvas.getContext?.('2d'); if (paintable(c)) { for (let i = 0; i < 9; i++) { const x = 48 + (hash(i) - .5) * 40, y = 48 + (hash(i + 20) - .5) * 40, r = 16 + hash(i + 40) * 14; c.fillStyle = gradient(c.createRadialGradient(x, y, 0, x, y, r), [0, `rgba(${color},.34)`], [1, `rgba(${color},0)`]); c.fillRect(0, 0, 96, 96); } } else canvas = null; }
  puffs.set(color, canvas); return canvas;
}
/** A cloud raised by a fall, `age` seconds ago: it swells, spreads along the ground and settles in about seven seconds. */
export function drawDustV188(ctx, x, y, age, { w = 160, seed = 0, color = '150,138,120', strength = 1, reduced = false } = {}) {
  if (!(age > 0) || age > 7) return 0;
  const image = puff(color), count = reduced ? 5 : 13, fade = smooth(age / .35) * (1 - smooth((age - 1.6) / 5.4)) * strength;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const side = hash(seed + i * 3) * 2 - 1, open = 1 - Math.exp(-age * (1 + hash(seed + i) * .9)), size = (54 + hash(seed + i * 7) * 70) * (.45 + open * 1.1);
    const px = x + side * w * (.32 + open * .55), py = y - 8 - (18 + hash(seed + i * 5) * 116) * open + age * 5;
    ctx.globalAlpha = clamp(fade * (.45 + hash(seed + i * 11) * .45));
    if (image) ctx.drawImage(image, px - size / 2, py - size / 2, size, size);
    else { ctx.fillStyle = `rgba(${color},.25)`; ctx.beginPath(); ctx.arc(px, py, size * .4, 0, TAU); ctx.fill(); }
  }
  ctx.restore(); return count;
}

// —— Places that give way ——
const STONES = 24;
function stone(ctx, x, y, size, turn, seed, body, lit) {
  const points = []; for (let i = 0; i < 7; i++) { const a = turn + i / 7 * TAU, r = size * (.62 + hash(seed + i * 3) * .5); points.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .76]); }
  const trace = list => { ctx.beginPath(); list.forEach((point, i) => i ? ctx.lineTo(...point) : ctx.moveTo(...point)); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = body; trace(points); ctx.fillStyle = lit; // the face turned to the sky is the pale one
  const top = points.filter(point => point[1] < y - size * .08).sort((a, b) => a[0] - b[0]); if (top.length > 1) trace([...top, [top.at(-1)[0] - size * .22, y + size * .02], [top[0][0] + size * .3, y - size * .06]]);
}
/** Behind the lane only: what was overhead comes down in blocks and stays as a heap. The lane keeps its floor, its walls and
 *  its objectives; a floor drawn afterwards hides whatever goes lower. Long after, only the heap remains. */
export function drawCollapseV188(ctx, x, ground, age, { w = 190, h = 170, seed = 1, dust = '150,138,120', lit = 'rgba(190,170,140,.26)', reduced = false } = {}) {
  if (!(age >= 0)) return 0;
  const rgb = dust.split(',').map(Number); let down = 0; ctx.save();
  for (let i = 0; i < STONES; i++) {
    const spread = (hash(seed + i * 29) + hash(seed + i * 31)) - 1, size = 6 + hash(seed + i * 23) ** 2 * 25, px = x + spread * w * .62, rest = ground + 6 - (1 - Math.abs(spread)) * 40 * hash(seed + i * 13), t = age - hash(seed + i * 17) * 1.1;
    if (t <= 0) continue;
    const fall = reduced ? h : 420 * t * t, y = Math.min(rest, rest - h * (.7 + hash(seed + i * 5) * .5) + fall), moving = y < rest, shade = .3 + hash(seed + i * 7) * .16; if (!moving) down++;
    stone(ctx, px, y, size, hash(seed + i) * TAU + (moving ? t * (hash(seed + i * 3) - .5) * 6 : 0), seed + i * 41, `rgb(${rgb.map(value => Math.round(value * shade)).join(',')})`, lit);
  }
  ctx.restore(); return down;
}
/** The face of the ground splits under it: thin lines, never a gap in the lane. */
export function drawGroundCrackV188(ctx, x, ground, age, { seed = 1, depth = 74 } = {}) {
  if (!(age >= 0)) return; const open = smooth(age / .7); ctx.save(); ctx.lineJoin = 'round';
  for (let i = 0; i < 4; i++) { let px = x + (i - 1.5) * 34 + (hash(seed + i) - .5) * 20, py = ground + 4; ctx.lineWidth = 1.4 + hash(seed + i * 3) * 2.2; ctx.strokeStyle = 'rgba(4,3,4,.85)'; ctx.beginPath(); ctx.moveTo(px, py); for (let k = 1; k <= 5; k++) { px += (hash(seed + i * 9 + k) - .5) * 26; py += depth / 5 * open * (.5 + hash(seed + i * 5) * .6); ctx.lineTo(px, py); if (k === 3) { ctx.lineTo(px + (i % 2 ? 1 : -1) * 20 * open, py + 7 * open); ctx.moveTo(px, py); } } ctx.stroke(); }
  ctx.restore();
}
/** Where a place of a mission gives way: `at` fractions of the lane, and what sets each of them off. All behind the squad. */
export const STORY_COLLAPSES_V188 = Object.freeze({
  'orig-tr0-1': Object.freeze([{ at: .3, pass: .335 }, { at: .42, pass: .46 }, { at: .63, pass: .665 }, { at: .78, pass: .815 }, { at: .92, step: 's3', w: 300 }].map(Object.freeze)),
  'orig-cocyte-3': Object.freeze([{ at: .36, step: 'seal' }, { at: .43, step: 'seal', delay: .8 }, { at: .52, step: 'seal', delay: 1.6 }, { at: .66, step: 'seal', delay: 2.5 }, { at: .8, step: 'seal', delay: 3.4 }].map(Object.freeze)),
  'orig-palimpste-1': Object.freeze([{ at: .4, step: 'aisle', shelf: true }, { at: .64, step: 'file', shelf: true }, { at: .76, step: 'file', shelf: true, delay: 1.3 }].map(Object.freeze))
});
const LOOKS = Object.freeze({ 'orig-tr0-1': { dust: '126,112,116', lit: 'rgba(176,140,140,.26)' }, 'orig-cocyte-3': { dust: '140,130,112' }, 'orig-palimpste-1': { dust: '176,166,146' }, 'queens-2-2-sol': { dust: '158,128,96', lit: 'rgba(206,166,120,.26)' }, 'hive-world': { dust: '128,92,92', lit: 'rgba(206,110,96,.26)' } });
/** How far a row of shelves has gone down: 0 standing, 1 on the floor. `m.storyFallsV188` is filled by the layer below. */
export function storyShelfFallV188(mission, piece, at, time) {
  if (piece !== 'shelf' || !mission?.storyFallsV188) return 0;
  const index = (STORY_COLLAPSES_V188[mission.id] || []).findIndex(entry => entry.shelf && entry.at === at), start = mission.storyFallsV188[index];
  return index < 0 || !Number.isFinite(start) || time < start ? 0 : clamp((time - start) / .9) ** 2;
}

/** Hive-world, after the core is dead: the ground gives way from the far end towards the lock, never ahead of the clock. */
export const HIVE_FALL_V188 = Object.freeze({ step: 230, from: 5080, to: 760, seconds: 92, total: 100 });
export const hiveFallAgeV188 = (x, remaining) => { const f = HIVE_FALL_V188; return f.total - remaining - (f.from - x) / (f.from - f.to) * f.seconds; };

// —— The pulse of the hive-world ——
/** Beats per second: about one every two seconds at rest, never above 1.1. `stress` 0..1: noise on the skin, or pressure. */
export const hiveBeatRateV188 = (stress = 0) => .48 + .62 * clamp(stress);
const wave = phase => { const k = ((phase % 1) + 1) % 1; return k < .16 ? smooth(k / .16) : (1 - smooth((k - .16) / .62)); };
const VEIN_STEP = 170, veins = new Map();
/** One length of the network, in the thickness of the crust: [x, depth] points, a main vessel and what leaves it. */
function vein(index) {
  if (veins.has(index)) return veins.get(index);
  const line = (x, y, dx, dy, n, seed) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [x + dx * k + Math.sin(k * 7 + seed) * 7, y + dy * k + Math.sin(k * 11 + seed * 2) * 5]; });
  const x = index * VEIN_STEP + hash(index) * 46, y = 24 + hash(index + 3) * 20, paths = [line(x, y, VEIN_STEP + 60, (hash(index + 9) - .5) * 26, 9, index)];
  for (let b = 0; b < 4; b++) { const at = paths[0][1 + b * 2], side = hash(index * 5 + b) > .5 ? 1 : -1, up = b % 3 === 1; paths.push(line(at[0], at[1], side * (24 + hash(index * 7 + b) * 62), up ? -at[1] + 9 : 24 + hash(index * 3 + b) * 62, 6, index + b * 3)); }
  if (veins.size > 90) veins.clear();
  veins.set(index, paths); return paths;
}
/** Vessels under the crust, on the cut face of the ground, below the feet: the light runs through them and the skin over
 *  them warms. `beat` is an integrated phase: a change of rate never makes the light jump. */
export function drawHivePulseV188(ctx, { x0, x1, groundAt, beat = 0, thickness = 1, reduced = false } = {}) {
  if (!paintable(ctx)) return 0;
  let drawn = 0; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  const light = x => reduced ? .4 : wave(beat - x / 1500), at = ([x, depth]) => [x, groundAt(x) + 6 + (depth - 6) * thickness], tone = k => `rgb(${96 + 154 * k | 0},${30 + 84 * k | 0},${34 + 42 * k | 0})`;
  for (let index = Math.floor(x0 / VEIN_STEP) - 2; index * VEIN_STEP < x1; index++) {
    const [main, ...leaves] = vein(index), middle = main[5][0], swell = 1 + light(middle) * .5, all = [main, ...leaves].map(points => points.map(at));
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, `rgba(190,54,40,${.05 + .28 * light(middle)})`, middle, groundAt(middle) + 34 * thickness, 125 * thickness); ctx.globalCompositeOperation = 'source-over';
    all.forEach((points, i) => { ctx.strokeStyle = 'rgba(16,4,7,.72)'; ctx.lineWidth = (i ? 4.4 : 9) * thickness * swell + 2.5; ctx.beginPath(); points.forEach((point, k) => k ? ctx.lineTo(...point) : ctx.moveTo(...point)); ctx.stroke(); });
    leaves.forEach((leaf, i) => { const points = all[i + 1]; ctx.strokeStyle = tone(light(leaf[0][0]) * .85); for (const [from, to, width] of [[0, 3, 3.4], [3, 6, 1.9]]) { ctx.lineWidth = width * thickness * swell; ctx.beginPath(); for (let k = from; k <= to; k++) k === from ? ctx.moveTo(...points[k]) : ctx.lineTo(...points[k]); ctx.stroke(); } });
    for (let i = 1; i < main.length; i++) { ctx.strokeStyle = tone(light(main[i][0])); ctx.lineWidth = (6.4 - i * .3) * thickness * swell; ctx.beginPath(); ctx.moveTo(...all[0][i - 1]); ctx.lineTo(...all[0][i]); ctx.stroke(); }
    drawn++;
  }
  ctx.restore(); return drawn;
}

// —— The pilot's star map ——
export const STAR_MAP_V188 = Object.freeze({ mission: 'builders-1-4-pilote', step: 'map', signs: 12, radius: 168, rise: 222 });
/** Pure: what the projection shows. The signs follow the reading; each blow taken puts some out; the last sign, beside the
 *  green world, only shows when the confidence allows DAVID-8R to read it. After the reading the map stays as it was read. */
export function starMapStateV188(mission) {
  if (mission?.id !== STAR_MAP_V188.mission) return null;
  const read = mission.progress?.counts?.[`read-${STAR_MAP_V188.step}`], defence = mission.runtime?.defence, n = STAR_MAP_V188.signs;
  const step = mission.spec?.phases?.flatMap(phase => phase.steps).find(entry => entry.key === STAR_MAP_V188.step);
  if (!Number.isFinite(read) && !defence) return null;
  const done = Number.isFinite(read), confidence = done ? read : decipherMapConfidenceV188(defence.hits || 0), progress = done ? 1 : clamp(1 - defence.remaining / Math.max(1, step?.seconds || 40));
  const readable = Math.round(n * clamp(confidence / DECIPHER_RULES_V188.map)), reached = Math.floor(n * progress + 1e-6);
  return Object.freeze({ done, progress, confidence, reached, lit: Math.min(reached, readable), lost: Math.max(0, reached - readable), fourth: done && confidence >= DECIPHER_RULES_V188.high, held: done || defence.inside !== false });
}
const SPHERE = Array.from({ length: 170 }, (_, i) => { const y = 1 - 2 * (i + .5) / 170, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r, .6 + hash(i) * 1.5, .74 + hash(i + 50) * .5]; });
const SIGNS = Array.from({ length: 13 }, (_, i) => Array.from({ length: 4 }, (_, s) => [hash(i * 9 + s) * 14 - 7, hash(i * 9 + s + 4) * 20 - 10]));
function sign(c, index, x, y, s) { const points = SIGNS[index]; c.beginPath(); c.moveTo(x - 5 * s, y - 11 * s); c.lineTo(x - 5 * s, y + 11 * s); points.forEach(([px, py], i) => { if (i === 0) c.moveTo(x - 5 * s, y + py * .8 * s); c.lineTo(x + px * s, y + py * s); }); c.stroke(); if (index % 3 === 0) { c.beginPath(); c.arc(x + 6 * s, y + 7 * s, 2.4 * s, 0, TAU); c.stroke(); } }
/** (x, ground) is the foot of the projection. Real reference of the room: a central data sphere, rings, smaller worlds in
 *  orbit and an outer layer of stars (Fuel VFX, « Prometheus », 2012). The signs themselves are ours. */
export function drawStarMapV188(ctx, x, ground, state, { time = 0, reduced = false } = {}) {
  if (!state || !paintable(ctx)) return;
  const R = STAR_MAP_V188.radius, y = ground - STAR_MAP_V188.rise, t = reduced ? 0 : time, born = state.done ? 1 : smooth(state.progress * 12), dim = (state.held ? 1 : .45) * (.35 + .65 * born), spin = t * .16, tilt = .34;
  const world = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r * tilt, Math.sin(a)];
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = dim;
  // The beam that carries it, from the floor of the chamber.
  ctx.fillStyle = gradient(ctx.createLinearGradient(x, ground, x, y), [0, 'rgba(120,226,214,.26)'], [1, 'rgba(120,226,214,0)']); ctx.beginPath(); ctx.moveTo(x - 26, ground); ctx.lineTo(x - R * .8, y); ctx.lineTo(x + R * .8, y); ctx.lineTo(x + 26, ground); ctx.closePath(); ctx.fill();
  glow(ctx, 'rgba(110,214,206,.24)', x, y, R * 1.5);
  // Data sphere, then the stars around it.
  for (const [px, py, pz, size, far] of SPHERE) { const cos = Math.cos(spin), sin = Math.sin(spin), rx = px * cos + pz * sin, rz = pz * cos - px * sin, r = R * .5 * far; ctx.fillStyle = `rgba(190,250,238,${.3 + .65 * (rz + 1) / 2})`; ctx.fillRect(x + rx * r - size, y + py * r - size, size * 1.7, size * 1.7); }
  for (let i = 0; i < 70; i++) { const a = hash(i + 300) * TAU + spin * .4, r = R * (1.02 + hash(i + 400) * .55); ctx.fillStyle = `rgba(214,240,236,${.2 + hash(i + 500) * .45})`; ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * .72, 1.6, 1.6); }
  ctx.strokeStyle = 'rgba(150,232,222,.42)'; ctx.lineWidth = 1.2;
  for (const [r, lean] of [[.74, -.24], [.92, .16], [1.12, -.08]]) { ctx.beginPath(); ctx.ellipse(x, y, R * r, R * r * tilt, lean, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const [wx, wy, depth] = world(i * 1.27 + t * (.1 + i * .03), R * (.72 + i * .1)), r = 4 + i % 3 * 2.4; ctx.fillStyle = `rgba(150,226,220,${.45 + .3 * depth})`; ctx.beginPath(); ctx.arc(wx, wy, r, 0, TAU); ctx.fill(); }
  // The green world: it comes up in the last third of the reading.
  const green = smooth((state.progress - .66) / .3), [gx, gy] = [x + R * .3, y - R * .2];
  if (green > 0) { ctx.globalAlpha = dim * green; glow(ctx, 'rgba(110,226,130,.5)', gx, gy, 46); ctx.fillStyle = gradient(ctx.createRadialGradient(gx - 6, gy - 6, 2, gx, gy, 19), [0, 'rgba(206,255,206,.95)'], [1, 'rgba(48,140,74,.9)']); ctx.beginPath(); ctx.arc(gx, gy, 18, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(180,255,190,.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(gx, gy, 26, 0, TAU); ctx.stroke(); }
  // The ring of signs: read ones bright, lost ones reduced to a dull stroke, the others waiting.
  const n = STAR_MAP_V188.signs, breathe = reduced ? 1 : .88 + .12 * Math.sin(time * 1.7);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i + .5) / n * TAU, sx = x + Math.cos(a) * R * 1.3, sy = y + Math.sin(a) * R * .94, on = i < state.lit, lost = !on && i < state.reached;
    const key = on && i % 4 === 3; ctx.globalAlpha = dim * (on ? breathe : 1); // three key signs: sow, return, end
    if (on) glow(ctx, key ? 'rgba(255,206,120,.34)' : 'rgba(140,236,222,.3)', sx, sy, key ? 30 : 24);
    ctx.lineWidth = on ? 2.2 : 1.3; ctx.strokeStyle = on ? key ? '#ffd58a' : '#c9fff4' : lost ? 'rgba(196,92,74,.5)' : 'rgba(140,210,204,.2)'; sign(ctx, i, sx, sy, key ? 1.4 : 1.15);
  }
  if (state.fourth) { ctx.globalAlpha = dim * breathe; glow(ctx, 'rgba(255,206,120,.34)', gx + 46, gy - 12, 26); ctx.strokeStyle = '#ffd58a'; ctx.lineWidth = 2; sign(ctx, 12, gx + 46, gy - 12, .9); }
  ctx.restore();
}

// —— Scanner and cameras ——
/** Pure: height of the scan line, from the head (1) to the feet (0) and back, for a test done at `k`. */
export const bodyScanLineV188 = k => { const v = clamp(k) * 2; return v <= 1 ? 1 - v : v - 1; };
export function drawBodyScanV188(ctx, x, feetY, k, { w = 64, h = 112, reduced = false } = {}) {
  if (!paintable(ctx)) return;
  const level = reduced ? .5 : bodyScanLineV188(k), y = feetY - level * h, down = clamp(k) < .5, trail = reduced ? 0 : 34;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (trail) { const from = down ? y - trail : y + trail, top = clamp(Math.min(from, y), feetY - h, feetY), bottom = clamp(Math.max(from, y), feetY - h, feetY); ctx.fillStyle = gradient(ctx.createLinearGradient(0, from, 0, y), [0, 'rgba(110,236,216,0)'], [1, 'rgba(110,236,216,.4)']); ctx.fillRect(x - w / 2, top, w, bottom - top); }
  ctx.fillStyle = 'rgba(214,255,246,.92)'; ctx.fillRect(x - w / 2, y - 1, w, 2); glow(ctx, 'rgba(120,240,220,.42)', x, y, w * .62);
  // Marks on both sides: what has been read so far.
  ctx.fillStyle = 'rgba(150,240,226,.75)'; for (let i = 0; i <= 8; i++) if (i / 8 <= clamp(k)) for (const side of [-1, 1]) ctx.fillRect(x + side * (w / 2 + 5) - (side < 0 ? 5 : 0), feetY - h * i / 8 - 1, 5, 2);
  ctx.restore();
}
/** Which cameras watch the lane, per mission: `off` is the step that blinds one, `follow` the one that never lets go. */
export const STORY_CAMERAS_V188 = Object.freeze({
  'synth-2-2-ouvriers': Object.freeze([{ at: .24, off: 'cam1', dx: 74, head: true }, { at: .5, off: 'cam2', dx: 74, head: true }].map(Object.freeze)),
  'site-mire9': Object.freeze([{ at: .2, off: 'k1' }, { at: .5, off: 'k2' }, { at: .78, off: 'k3', follow: true }].map(Object.freeze))
});
/** Pure: slope of the beam (dx for one unit down). A free camera takes nine seconds to come back; the third one follows. */
export function cameraAimV188(time, index, { follow = false, dx = 0, dy = 180, reduced = false } = {}) {
  return follow ? clamp(dx / Math.max(60, dy), -3.2, 3.2) : reduced ? .8 : Math.sin(time * TAU / 9 + index * 2.1) * 1.7;
}
export function drawCameraBeamV188(ctx, x, y, ground, aim, { alert = false } = {}) {
  if (!paintable(ctx)) return;
  const drop = ground - y, foot = x + aim * drop, half = 34 + Math.abs(aim) * 26, tone = alert ? '236,92,72' : '236,150,104';
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gradient(ctx.createLinearGradient(x, y, foot, ground), [0, `rgba(${tone},.42)`], [1, `rgba(${tone},.08)`]);
  ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(foot - half, ground); ctx.lineTo(foot + half, ground); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(${tone},.26)`; ctx.beginPath(); ctx.ellipse(foot, ground - 1, half, 6, 0, 0, TAU); ctx.fill(); glow(ctx, `rgba(${tone},.7)`, x, y, 13); ctx.restore();
}

// —— Floodlights ——
/** Pure: where a floodlight looks, in radians from straight right; it takes `period` seconds to come back. */
export const floodlightAngleV188 = (time, index, period = 15, reduced = false) => .42 + (reduced ? 0 : Math.sin(time * TAU / period + index * 2.6) * .2);
/** One beam, screen or world coordinates: a soft cone that thins with distance and stops at the `floor`, and the lamp. */
export function drawFloodlightV188(ctx, x, y, angle, { length = 760, spread = .12, strength = .3, tone = '222,232,226', floor = Infinity } = {}) {
  if (!paintable(ctx)) return;
  const ex = x + Math.cos(angle) * length, ey = y + Math.sin(angle) * length;
  ctx.save(); if (Number.isFinite(floor)) { ctx.beginPath(); ctx.rect(x - length, y - length, length * 2, floor - y + length); ctx.clip(); } ctx.globalCompositeOperation = 'lighter';
  for (const [k, a] of [[1, .16], [.82, .18], [.64, .2], [.46, .22], [.28, .24], [.12, .2]]) { ctx.fillStyle = gradient(ctx.createLinearGradient(x, y, ex, ey), [0, `rgba(${tone},${strength * a})`], [.45, `rgba(${tone},${strength * a * .42})`], [1, `rgba(${tone},0)`]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(angle - spread * k) * length, y + Math.sin(angle - spread * k) * length); ctx.lineTo(x + Math.cos(angle + spread * k) * length, y + Math.sin(angle + spread * k) * length); ctx.closePath(); ctx.fill(); }
  glow(ctx, `rgba(${tone},.85)`, x, y, 26); ctx.restore();
}
/** Under water a round leaves a thread of bubbles behind it. */
export function drawBubbleWakeV188(ctx, bullet, reduced = false) {
  const vx = bullet.vx || 0, vy = bullet.vy || 0, speed = Math.hypot(vx, vy); if (!speed) return;
  const x = bullet.x + (bullet.w || 0) / 2, y = bullet.y + (bullet.h || 0) / 2, run = Math.min(150, Math.abs(x - (bullet.wakeFromV188 ??= x)));
  ctx.save(); ctx.lineWidth = 1;
  for (let i = 1; i <= (reduced ? 4 : 11); i++) { const back = i * (reduced ? 30 : 13); if (back > run) break; ctx.strokeStyle = `rgba(214,246,242,${.62 * (1 - back / 165)})`; ctx.beginPath(); ctx.arc(x - vx / speed * back, y - vy / speed * back - back * .05 + (hash(i * 3 + Math.floor(x / 40)) - .5) * (3 + i * .6), 1.2 + hash(i) * 2.2, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

// —— An archive that stops where its sources stop ——
/** §26.1 rule 2. `k` 0..1: the rebuilt place freezes, its cells go dark one by one, then only the notice remains. */
export function drawModelInterruptedV188(ctx, k, { lang = 'fr', width = W, height = H } = {}) {
  const cut = smooth((k - .12) / .38), cell = 80; ctx.save(); ctx.fillStyle = '#04090a'; ctx.fillRect(0, 0, width, height);
  // The place as the model holds it: floor, bays and a corridor in bare lines.
  ctx.strokeStyle = `rgba(132,206,214,${.5 * (1 - cut * .5)})`; ctx.lineWidth = 1.4; const vx = width / 2, vy = height * .46; ctx.beginPath();
  for (const s of [1, .66, .42, .26, .16]) { const w = width * .52 * s, h = height * .5 * s; ctx.rect(vx - w, vy - h * .9, w * 2, h * 1.9); }
  for (const [sx, sy] of [[-1, -.9], [1, -.9], [-1, 1], [1, 1]]) { ctx.moveTo(vx + sx * width * .52, vy + sy * height * .5); ctx.lineTo(vx + sx * width * .083, vy + sy * height * .08); }
  for (let i = -4; i <= 4; i++) { ctx.moveTo(vx + i * width * .11, vy + height * .5); ctx.lineTo(vx + i * width * .018, vy + height * .08); } ctx.stroke();
  for (let y = 0; y * cell < height; y++) for (let x = 0; x * cell < width; x++) { const gone = clamp((cut - hash(x * 17 + y * 31) * .75) / .22); if (!gone) continue; ctx.fillStyle = `rgba(0,0,0,${gone})`; ctx.fillRect(x * cell, y * cell, cell, cell); if (gone < 1) { ctx.strokeStyle = `rgba(150,226,232,${.6 * (1 - gone)})`; ctx.lineWidth = 1; ctx.strokeRect(x * cell + .5, y * cell + .5, cell - 1, cell - 1); } }
  const shown = smooth((k - .4) / .12); if (shown) { ctx.globalAlpha = shown; ctx.textAlign = 'center'; ctx.fillStyle = '#dfe9e6'; ctx.font = '700 44px ui-monospace, monospace'; ctx.fillText(lang === 'en' ? 'MODEL INTERRUPTED' : 'MODÈLE INTERROMPU', width / 2, height * .47);
    ctx.fillStyle = '#84ced6'; ctx.font = '600 19px ui-monospace, monospace'; ctx.fillText(lang === 'en' ? 'INSUFFICIENT DATA' : 'DONNÉES INSUFFISANTES', width / 2, height * .47 + 40); ctx.fillStyle = 'rgba(132,206,214,.7)'; ctx.fillRect(width / 2 - 190, height * .47 + 62, 380, 1); }
  ctx.restore();
}

/** The layer that places them. It reads the missions and never writes in their state, except two display notes. */
export function withStoryVfxV188(Base) {
  if (Base.storyVfxV188) return Base;
  return class StoryVfxV188 extends Base {
    static storyVfxV188 = true;
    start(options = {}) { this.storyFxV188 = { beat: 0, falls: null, breaches: null, known: null }; return super.start(options); }
    storyReducedV188() { return Boolean(this.reducedMotion || this.accessibilityRuntime?.reducedMotion); }
    storyViewV188() { const x = this.camera?.x || 0; return { x0: x - 120, x1: x + W + 120 }; }
    /** Null where nothing beats. TR-0 after its fall is one of those places. */
    storyPulseV188() {
      const queens = this.queensLevelV188, eco = this.ecosystemV131;
      if (queens?.campaignId === 'queens-3-1-peau') return { stress: queens.noise ? Math.max((Number(queens.noise.level) || 0) / 100, queens.noise.alertClock > 0 ? 1 : 0) : 0, groundAt: x => this.queensFloorAtV188(x), thickness: .5 };
      if (eco?.operationId === 'hive-world' && !eco.bossDefeated) return { stress: (Number(eco.pressure) || 0) / 100, groundAt: () => 570 };
      return null;
    }
    update(delta) {
      const result = super.update(delta), fx = this.storyFxV188; if (!fx || this.paused || this.mission?.state !== 'active') return result;
      const pulse = this.storyPulseV188(); if (pulse) fx.beat += Math.min(.1, Math.max(0, Number(delta) || 0)) * hiveBeatRateV188(pulse.stress);
      this.updateStoryFallsV188(fx); return result;
    }
    /** Start times only. What had already given way before a resume is shown fallen, without dust. */
    updateStoryFallsV188(fx) {
      const m = this.annexMissionV188, time = Number(this.animationTime) || 0, spots = m && STORY_COLLAPSES_V188[m.id];
      if (spots) {
        if (fx.known !== m) { fx.known = m; fx.falls = null; }
        const first = !fx.falls, falls = fx.falls ||= spots.map(() => null), lead = Math.max(...[this.player, this.coopEnabled ? this.coop : null].filter(actor => actor?.alive).map(centre), -Infinity);
        spots.forEach((spot, index) => { if (falls[index] !== null || !(spot.step ? m.progress.done.includes(spot.step) : lead > m.places.at(spot.pass))) return;
          falls[index] = first ? -1e4 : time + (spot.delay || 0); if (!first) this.storyFallDustV188(m.places.at(spot.at), m.places.groundAt(m.places.at(spot.at))); });
        m.storyFallsV188 = falls;
      }
      const queens = this.queensLevelV188;
      if (queens?.campaignId === 'queens-2-2-sol') { const breaches = queens.progress.breaches || [], first = !fx.breaches, list = fx.breaches ||= []; while (list.length < breaches.length) { const breach = breaches[list.length]; list.push(first ? -1e4 : time); if (!first) this.storyFallDustV188(breach.x, this.queensFloorAtV188(breach.x)); } if (list.length > breaches.length) list.length = breaches.length; }
    }
    /** Loose grit in front, from the shared (and capped) pool of the game's particles. */
    storyFallDustV188(x, ground) { this.vfxEmitV188?.('dust', x, ground - 10, { count: 6, angle: -Math.PI / 2, spread: 2.4, speed: 90 }); this.vfxEmitV188?.('debris', x, ground - 40, { count: 7, angle: -Math.PI / 2, spread: 1.6, speed: 160, floorY: ground }); }
    /** Everything giving way in view, oldest first: [x, ground, age, options]. */
    storyCollapsesV188() {
      const time = Number(this.animationTime) || 0, { x0, x1 } = this.storyViewV188(), list = [], m = this.annexMissionV188, fx = this.storyFxV188, reduced = this.storyReducedV188();
      const add = (x, ground, age, id, extra) => { if (age >= 0 && x > x0 - 200 && x < x1 + 200) list.push([x, ground, age, { seed: Math.round(x), reduced, ...LOOKS[id], ...extra }]); };
      if (m && fx?.falls && fx.known === m) STORY_COLLAPSES_V188[m.id].forEach((spot, index) => { if (fx.falls[index] !== null) { const x = m.places.at(spot.at); add(x, m.places.groundAt(x), time - fx.falls[index], m.id, { shelf: spot.shelf, ...(spot.w ? { w: spot.w } : {}) }); } });
      if (this.queensLevelV188?.campaignId === 'queens-2-2-sol') (this.queensLevelV188.progress.breaches || []).forEach((breach, index) => add(breach.x, this.queensFloorAtV188(breach.x), time - (fx?.breaches?.[index] ?? -1e4), 'queens-2-2-sol', { shelf: true }));
      const eco = this.ecosystemV131;
      if (eco?.operationId === 'hive-world' && eco.bossDefeated) for (let x = HIVE_FALL_V188.from; x > HIVE_FALL_V188.to; x -= HIVE_FALL_V188.step) add(x, 570, hiveFallAgeV188(x, eco.collapseRemaining), 'hive-world', { w: 210 });
      return list;
    }
    drawWorld(ctx) {
      if (paintable(ctx) && this.storyFxV188) for (const [x, ground, age, options] of this.storyCollapsesV188()) if (!options.shelf) drawCollapseV188(ctx, x, ground, age, options);
      return super.drawWorld(ctx);
    }
    drawForgeNpcsV158(ctx) {
      super.drawForgeNpcsV158?.(ctx); if (!paintable(ctx) || !this.storyFxV188) return;
      const pulse = this.storyPulseV188(); if (pulse) drawHivePulseV188(ctx, { ...this.storyViewV188(), groundAt: pulse.groundAt, thickness: pulse.thickness, beat: this.storyFxV188.beat, reduced: this.storyReducedV188() });
      const m = this.annexMissionV188, time = Number(this.animationTime) || 0, reduced = this.storyReducedV188(), { x0, x1 } = this.storyViewV188(), seen = (x, pad = 0) => x > x0 - pad && x < x1 + pad;
      if (m) {
        const map = starMapStateV188(m); if (map) { const x = m.places.at(.76); if (seen(x, 320)) drawStarMapV188(ctx, x, m.places.groundAt(x), map, { time, reduced }); }
        for (const [index, eye] of (STORY_CAMERAS_V188[m.id] || []).entries()) { const foot = m.places.at(eye.at) + (eye.dx || 0); if (!seen(foot, 500)) continue; const ground = m.places.groundAt(foot), x = foot + 23, y = ground - 197;
          if (eye.head) { ctx.fillStyle = '#4b5559'; ctx.fillRect(foot - 9, ground - 192, 5, 192); ctx.fillStyle = '#5b656a'; ctx.fillRect(foot - 7, ground - 200, 9, 6); ctx.fillStyle = '#7d888c'; ctx.fillRect(foot - 1, ground - 204, 26, 15); ctx.fillStyle = '#3a4346'; ctx.fillRect(foot - 1, ground - 194, 26, 5); }
          if (m.progress.done.includes(eye.off)) { ctx.fillStyle = '#14181a'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); continue; }
          const target = this.player; drawCameraBeamV188(ctx, x, y, ground, cameraAimV188(time, index, { follow: eye.follow, dx: centre(target) - x, dy: ground - 60 - y, reduced }), { alert: Boolean(eye.follow) }); }
        const holding = m.runtime.holding, person = holding?.person && !holding.paused && m.progress.queue.find(entry => entry.id === holding.person);
        if (person && person.state === 'waiting') drawBodyScanV188(ctx, person.x, m.places.groundAt(person.x), m.progress.holdProgress[holding.key] || 0, { reduced });
      }
      const colony = this.colonyLevelV188;
      if (colony?.campaignId === 'colony-c3' && colony.runtime.scanClock > 0 && colony.progress.civilians?.some(entry => entry.state === 'scan')) drawBodyScanV188(ctx, colony.places.scanner, colony.places.floorY, colony.runtime.scanClock / STORY_SCAN_SECONDS_V188, { w: 74, h: 116, reduced });
      for (const [x, ground, age, options] of this.storyCollapsesV188()) { if (!options.shelf) drawGroundCrackV188(ctx, x, ground, age, options); drawDustV188(ctx, x, ground, age, { w: options.w || 170, seed: options.seed, color: options.dust, reduced }); }
    }
    drawVehicle(ctx) {
      const manta = this.legacyMissionV131?.kind === 'abyss' && this.legacyMissionV131.aboard && this.vehicle?.active && !this.vehicle.destroyed && paintable(ctx);
      if (manta) { const v = this.vehicle, right = v.facing >= 0; for (const [dx, dy, tilt] of [[.86, .52, .05], [.78, .74, .2]]) drawFloodlightV188(ctx, v.x + v.w * (right ? dx : 1 - dx), v.y + v.h * dy, right ? tilt : Math.PI - tilt, { length: 620, spread: .15, strength: .34, tone: '190,236,226' }); }
      return super.drawVehicle(ctx);
    }
    drawBullet(ctx, bullet) { if (this.legacyMissionV131?.kind === 'abyss' && paintable(ctx)) drawBubbleWakeV188(ctx, bullet, this.storyReducedV188()); return super.drawBullet(ctx, bullet); }
    drawForeground(ctx) {
      const result = super.drawForeground(ctx), siege = this.colonySiegeV188;
      if (siege?.campaignId !== 'act5-port-walls' || !paintable(ctx) || !this.camera || this.colonySiegePhaseIdV188?.() === 'dawn') return result;
      // On the east wall, turned to where they come from. Drawn after the night that the mission lays on the picture.
      const time = this.mission?.elapsed || 0, reduced = this.storyReducedV188(), y = siege.places.floorY - 262 - this.camera.y, floor = siege.places.floorY + 3 - this.camera.y;
      for (const [index, dx] of [-14, 14].entries()) { const x = siege.places.wallX + dx - this.camera.x; if (x > -900 && x < W + 60) drawFloodlightV188(ctx, x, y, floodlightAngleV188(time, index, 15 + index * 4, reduced), { length: 940, spread: .15, strength: .42, floor }); }
      return result;
    }
  };
}
/** Same length as COLONY rules `scanSeconds` (checked by the test): this file must not import a level. */
export const STORY_SCAN_SECONDS_V188 = 2.5;
