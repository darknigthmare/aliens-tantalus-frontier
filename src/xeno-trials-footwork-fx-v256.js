import { getXenoTrialsGeometryV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsRoomV255 } from './xeno-trials-soundscape-v255.js';
import { getXenoTrialsFootworkV256 } from './xeno-trials-footwork-v256.js';

// Room classification is shared with the native footstep mixer. A wet plate
// throws droplets, resin stretches, grit tumbles and hot fragments leave trails.
const floors = {
  deck:    { surface: 'wet',   dust: '#a3cacf', chip: '#84c9da', light: '#e5ffff', mist: .45, motes: 16 },
  furnace: { surface: 'hot',   dust: '#be8161', chip: '#ff7232', light: '#ffed99', mist: .4, motes: 18 },
  hive:    { surface: 'resin', dust: '#baa575', chip: '#bfa660', light: '#ffefac', mist: .22, motes: 13 },
  wind:    { surface: 'sand',  dust: '#f0c382', chip: '#ab7650', light: '#ffe2ae', mist: .68, motes: 22 },
  bridge:  { surface: 'glass', dust: '#9ec4dd', chip: '#a7dcf5', light: '#effaff', mist: .22, motes: 7 },
  hangar:  { surface: 'grit',  dust: '#b6aea0', chip: '#827b71', light: '#f3e4ba', mist: .46, motes: 13 },
  rail:    { surface: 'slag',  dust: '#baa389', chip: '#e58f56', light: '#ffda94', mist: .38, motes: 15 }
};
const actions = {
  step:  { ticks: 25, size: .74, spread: 48, lift: 25 },
  brake: { ticks: 33, size: .83, spread: 60, lift: 27 },
  evade: { ticks: 35, size: .88, spread: 69, lift: 29 },
  jump:  { ticks: 40, size: .91, spread: 56, lift: 44 },
  land:  { ticks: 46, size: 1, spread: 80, lift: 36 }
};
const tau = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
function noise(seed) {
  const n = Math.imul(seed ^ (seed >>> 11), 0x9e3779b1);
  return (Math.imul(n ^ (n >>> 16), 0x85ebca6b) >>> 0) / 4294967296;
}

// Resolve scale and world positions once for both planes. The frozen native
// history is the sole clock. No emitters, render counters or random state.
export function getXenoTrialsFootworkViewV256(match, stageId, zoom = 1, reducedMotion = false) {
  if (reducedMotion) return null;
  const rows = getXenoTrialsFootworkV256(match);
  if (!rows?.length) return null;
  const material = floors[getXenoTrialsRoomV255(stageId)];
  let list;
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i], action = actions[row.kind], elapsed = match.tick - row.tick;
    if (elapsed < 0 || elapsed >= action.ticks) continue;
    const body = getXenoTrialsGeometryV105(row.fighterId, row.variant);
    const weight = clamp((body.height + body.width * .55) / 215, .72, 1.8);
    const scale = clamp(weight * zoom, .56, 1.45) / zoom * action.size * (.65 + .35 * row.strength);
    const age = elapsed / action.ticks, spread = 1 - (1 - age) ** 2;
    const stance = row.kind === 'step' ? 0 : clamp(body.width * .28 / scale, 12, 28);
    let slide = 0;
    if (row.kind === 'evade') {
      // The trail outlives recovery. Leave it at the braking contact when
      // the actor regains control, even if they are already walking away.
      const stop = rows.find(r => r.kind === 'brake' && r.tick > row.tick && r.instanceId === row.instanceId);
      let end = stop?.x;
      if (end === undefined) {
        const actor = match.fighters.find(f => (f.instanceIdV232 ?? f.instanceIdV180 ?? f.side) === row.instanceId);
        if (actor?.movesetV207?.evade?.origin !== row.x) continue;
        end = actor.x;
      }
      slide = clamp((end - row.x) * row.direction / scale, 0, 110);
    }
    (list ??= []).push({ row, action, material, age, spread, slide, stance, scale,
      opacity: (1 - age ** 1.5) * (row.kind === 'step' ? .8 : 1) });
    if (list.length >= (match.hordeV180 ? 3 : 5)) break;
  }
  return list;
}

// Reuse a normalized brush per material and Canvas. A camera transform
// changes only the fill, never the stops of this small fixed palette.
const brushes = new WeakMap();
function brush(ctx, color) {
  let palette = brushes.get(ctx);
  if (!palette) { palette = new Map(); brushes.set(ctx, palette); }
  if (palette.has(color)) return palette.get(color);
  const gradient = ctx.createRadialGradient?.(0, 0, 0, 0, 0, 1);
  if (!gradient?.addColorStop) return null;
  gradient.addColorStop(0, color);
  gradient.addColorStop(.46, color + '99');
  gradient.addColorStop(1, color + '00');
  palette.set(color, gradient);
  return gradient;
}

function haze(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(rx, ry);
  const gradient = brush(ctx, color);
  if (gradient) {
    ctx.globalAlpha = alpha; ctx.fillStyle = gradient; ctx.fillRect(-1, -1, 2, 2);
  } else {
    ctx.globalAlpha = alpha * .4; ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, .8, .8, 0, 0, tau); ctx.fill();
  }
  ctx.restore();
}

// Project along the existing floor, leaving the sprite pivot and hitbox alone.
// A rising character loses its hard contact core before the soft penumbra.
export function drawXenoTrialsAirShadowV256(ctx, body, floor) {
  const height = clamp(body.bottom / Math.max(70, body.height), 0, 1.6);
  const half = body.width * .68;
  haze(ctx, body.center, floor + 4, half * (1.35 + height * .2), 14 + 4 * height, '#020609', .5 / (1 + height * 1.25));
  if (height < .33) haze(ctx, body.center, floor + 3, half, 8, '#000000', .58 * (1 - height / .33));
}

function streak(ctx, x, y, dx, dy, w, color) {
  const len = Math.hypot(dx, dy) || 1, u = x + dx * .68, v = y + dy * .68;
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(u - dy / len * w, v + dx / len * w);
  ctx.lineTo(x + dx, y + dy);
  ctx.lineTo(u + dy / len * w, v - dx / len * w); ctx.fill();
}

function floorPress(ctx, { row, action, material, slide, stance, spread, age, opacity }) {
  const radius = 10 + stance + action.spread * spread, wet = material.surface === 'wet' || material.surface === 'resin';
  const paired = row.kind === 'land' || row.kind === 'jump';
  ctx.globalAlpha = opacity * .54;
  if (wet && paired) {
    ctx.strokeStyle = material.chip; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.ellipse(0, 1, radius, 1.5 + spread * 4, 0, .14, Math.PI - .14); ctx.stroke();
  }
  const end = row.kind === 'brake' ? radius * .63 : slide;
  const start = paired ? -radius : -radius * .58;
  const run = paired ? radius * 2 : end - start;
  streak(ctx, start, .5, run, .4, 2.5, material.chip);
  streak(ctx, start + run * .1, 1.8, run * .78, .6, .8, material.light);
  if (slide > 2) {
    ctx.globalAlpha = opacity * (1 - age);
    streak(ctx, 0, -6, slide, 4, 2.5, material.chip);
    streak(ctx, slide * .32, -1, slide * .68, -3, 1.1, material.light);
  }
  if (material.surface === 'glass' || material.surface === 'hot' || wet)
    haze(ctx, end * .5, 1.5, 18 + run * .46, 5, material.chip, opacity * .46);
}

function plume(ctx, { row, action, material, age, stance, slide, spread, opacity }) {
  const paired = row.kind === 'land' || row.kind === 'jump';
  const count = paired ? 8 : 5;
  for (let i = 0; i < count; i++) {
    const side = paired ? (i % 2 ? 1 : -1) : (row.kind === 'brake' ? 1 : -1);
    const n = noise(row.id * 47 + i * 11), reach = .28 + n * .72;
    const x = side * (stance + 4 + reach * action.spread * spread) + slide * n;
    const rise = action.lift * (.32 + (1 - n) * .66) * age;
    const r = 11 + (27 + n * 16) * spread;
    haze(ctx, x, -4 - rise, r * 1.22, r * (.38 + (i % 3) * .14), material.dust, material.mist * opacity * (.73 + n * .24));
  }
}

// Projected grains have independent flight lengths. Gravity brings them back
// to the plane. A warm ember has a tail, a wet fleck a specular tip.
function spray(ctx, { row, material, action, stance, slide, opacity, age }) {
  const paired = row.kind === 'land' || row.kind === 'jump';
  const count = Math.ceil(material.motes * action.size);
  const resin = material.surface === 'resin', wet = material.surface === 'wet';
  for (let i = 0; i < count; i++) {
    const seed = row.id * 173 + i * 27;
    const n = noise(seed), z = noise(seed * 5 + 21), t = age / (.5 + noise(seed * 13) * .5);
    if (t >= 1) continue;
    const side = paired ? (i % 2 ? -1 : 1) : (row.kind === 'brake' ? 1 : -1) * (i % 5 ? 1 : -.42);
    const speed = (n * .98 + .46) * action.spread;
    const lift = (z * .9 + .17) * action.lift;
    const root = side * (stance + 4) + slide * z;
    const x = root + side * speed * t, y = -1 - lift * 4 * t * (1 - t);
    const radius = .72 + n * 1.38;
    ctx.globalAlpha = opacity * (1 - t * .6);
    if (resin && t < .56) {
      streak(ctx, root, 0, x - root, y, 2.4 * (1 - t), material.chip);
    }
    if (wet || resin) {
      if (wet && i % 2 === 0) {
        const dx = side * speed * .085, dy = lift * (2 * t - 1) * .35;
        streak(ctx, x - dx, Math.min(0, y - dy), dx, Math.max(y, dy), radius * .68, material.chip);
      }
      ctx.fillStyle = material.chip; ctx.beginPath();
      ctx.ellipse(x, y, radius * .82, radius * (resin ? 1.8 : 1.25), side * .4, 0, tau); ctx.fill();
      ctx.fillStyle = material.light; ctx.fillRect(x - .8, y - radius, 1.65, 1.4);
    } else if (material.surface === 'hot' || (material.surface === 'slag' && i % 3 === 0)) {
      const dx = side * speed * .16, dy = lift * (2 * t - 1) * .55;
      streak(ctx, x - dx, Math.min(0, y - dy), dx, Math.max(y, dy), radius * .8, material.chip);
      ctx.fillStyle = material.light; ctx.fillRect(x - .8, y - .9, 1.6, 1.6);
    } else {
      const u = Math.cos(n + t * 7) * radius, v = Math.sin(n + t * 7) * radius;
      streak(ctx, x - u, y - v, u * 2.6, v * 2.6, radius, material.chip);
      ctx.fillStyle = material.light; ctx.fillRect(x + u, y + v, 1.15, .9);
    }
  }
}

export function drawXenoTrialsFootworkV256(ctx, list, plane, floor) {
  if (!list) return;
  for (let i = list.length - 1; i >= 0; i--) {
    const cue = list[i];
    ctx.save();
    ctx.translate(cue.row.x, floor);
    ctx.scale(cue.row.direction * cue.scale, cue.scale);
    if (plane === 'rear') {
      floorPress(ctx, cue);
      plume(ctx, cue);
    } else spray(ctx, cue);
    ctx.restore();
  }
}
