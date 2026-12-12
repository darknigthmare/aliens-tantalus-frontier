// Opening shots of four Cocyte and Asphodèle missions. All coordinates in this
// module refer to the unscaled source images or to the player's 1280 × 720 frame.
const plate = (name, width, height) => Object.freeze({
  path: '/assets/story/mission-pass10/' + name + '.png', width, height
});
export const MISSION_ART_PASS10 = Object.freeze({
  'aft-quay': plate('aft-quay', 1942, 809),
  'access-frame': plate('access-frame', 1942, 809),
  'north-quay': plate('north-quay', 1939, 811),
  'stretcher': plate('stretcher', 1942, 809),
  'shuttle': plate('shuttle', 1903, 826),
  'basin': plate('basin', 1942, 809),
  'transport': plate('transport', 1902, 827),
  'unloading': plate('unloading', 1900, 828),
  'spokes': plate('spokes', 1944, 809),
});

import { drawQz17AccessStatusV188, QZ17_BOARD_ACCESSES_V188 } from './qz17-end-access-v188.js';

const sets = Object.freeze({
  'cin-10-arriere': ['aft-quay', 'access-frame', 'shuttle'],
  'cin-21': ['north-quay', 'stretcher', 'shuttle'],
  'cin-59': ['basin', 'transport', 'unloading'],
  'cin-73': ['spokes']
});

export function missionSourcesPass10(id) {
  return Object.hasOwn(sets, id) ? sets[id].map(name => MISSION_ART_PASS10[name].path) : null;
}

// Never mix a cached image from another shot with these geometric anchors.
function decoded(images, name) {
  const { path, width, height } = MISSION_ART_PASS10[name];
  const image = images?.[path];
  if (!image?.complete || image.naturalWidth !== width || image.naturalHeight !== height) return null;
  const src = image.currentSrc || image.src;
  const origin = globalThis.location?.origin;
  return src === path || (origin && origin !== 'null' && src === origin + path) ? image : null;
}

const unit = value => Math.min(1, Math.max(0, value));
const ease = t => t * t * (3 - 2 * t);
const circle = Math.PI * 2;

function disc(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, circle);
  ctx.fill();
}

// A rigid hull is drawn once with a single scale. Skids touch the pad at the
// last keyframe. The reflection, shadow and displaced water are separate layers.
function descend(ctx, ship, x, contact, span, travel, fraction, time, jetPositions, hue, skidY, nozzleY) {
  const settled = ease(unit(fraction));
  const width = span * (.91 + .09 * settled);
  const height = width * ship.naturalHeight / ship.naturalWidth;
  const foot = contact - travel * (1 - settled);
  const shadow = width * (.24 + settled * .26);
  ctx.save();
  ctx.translate(x, contact); ctx.scale(1, .12);
  const shade = ctx.createRadialGradient(0, 0, shadow * .25, 0, 0, shadow * 1.1);
  shade.addColorStop(0, 'rgba(0,6,9,' + (.18 + .62 * settled) + ')');
  shade.addColorStop(1, 'rgba(0,6,9,0)');
  disc(ctx, 0, 0, shadow * 1.1, shadow * 1.1, shade);
  ctx.restore();
  const power = .95 - .88 * ease(unit((fraction - .76) / .32));
  for (const pos of jetPositions) {
    const jx = x + width * pos;
    const strength = power * (.94 + .06 * Math.sin(time * 17 + pos));
    glow(ctx, jx, foot - (skidY - nozzleY) * width / ship.naturalWidth, width * .114, 'rgba(' + hue + ',' + strength + ')');
    // Ground shimmer and a radial fan of droplets below each engine.
    for (let i = 0; i < 16; i++) {
      const t = (time * .94 + i * .618) % 1;
      const dx = (i % 2 ? -1 : 1) * width * (.01 + t * .24);
      const y = contact + (i % 6) * 2 - 32 * strength * settled * Math.sin(t * Math.PI);
      disc(ctx, jx + dx, y, (1 + 6 * t) * (1 + settled), 1.1 + t * 1.2,
        'rgba(198,223,227,' + (strength * settled * (1 - t) * .46) + ')');
    }
    disc(ctx, jx, contact + 2, 20, 2, 'rgba(' + hue + ',' + .44 * strength * settled + ')');
  }
  ctx.drawImage(ship, x - width / 2, foot - skidY * width / ship.naturalWidth, width, height);
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Each worker occupies a different place in the procession even at the end of
// the shot. Counter-swing follows distance and feet plant during stance.
function operator(ctx, x, y, height, phase, stride, side) {
  const wave = Math.sin(phase) * stride;
  const bounce = -1.6 * Math.abs(wave);
  ctx.save();
  try {
    ctx.translate(x, y); ctx.scale(side * height / 48, height / 48);
    disc(ctx, 0, 0, 11, 2.2, 'rgba(3,8,11,.66)');
    ctx.lineCap = 'round';
    const limb = (color, width, ax, ay, bx, by, cx, cy) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();
    };
    for (const s of [-1, 1]) {
      const reach = s * wave, px = 2 * s + 6 * reach;
      const py = -2 - 4 * Math.max(0, s * Math.cos(phase)) * stride;
      limb(s < 0 ? '#0a1219' : '#26343d', 5.2, s * 2, -21 + bounce, px * .53 + 2.4, -12 + py * .3, px, py);
      limb('#080d10', 3.4, px - 1, py, px + 1, py, px + 3, py);
    }
    ctx.translate(0, bounce);
    ctx.fillStyle = '#0c141b'; ctx.fillRect(-9, -36, 7, 16);
    disc(ctx, 0, -30, 7.4, 11, '#334247');
    ctx.fillStyle = '#111c23'; ctx.fillRect(-6, -29, 13, 9);
    ctx.fillStyle = '#957955'; ctx.fillRect(-4, -36, 9, 2);
    disc(ctx, 1, -43, 5.4, 5.7, '#13232d');
    ctx.fillStyle = '#91b4ba'; ctx.fillRect(0, -45, 6, 2);
    limb('#111c22', 4.5, -4, -35, -5 - wave * 2, -28, -1 - wave * 6, -22);
    ctx.fillStyle = '#dfb369'; ctx.fillRect(-7, -34, 4, 2);
    ctx.fillStyle = '#faf0c3'; ctx.fillRect(4, -47, 2.4, 1.6);
  } finally { ctx.restore(); }
}

function disembark(ctx, fraction) {
  // Door sill, ramp end, then the wet concrete. Separate paths keep the last
  // pair and the second cart visible through the cut to the radio exchange.
  for (let i = 5; i >= 0; i--) {
    const d = (fraction * 1.03 - i * .12);
    if (d <= 0) continue;
    const ramp = unit(d / .39), ground = Math.max(0, d - .39);
    const y = 436 + 129 * ramp + 167 * ground;
    const x = 56 + 44 * ramp + 498 * ground;
    const height = 50 + 21 * ramp + 42 * ground;
    const stride = unit(d * 10) * unit((1 - fraction) * 12);
    for (const side of [-1, 1]) operator(ctx, 971 + side * x, y, height, d * 60, stride, side);
  }
  for (const lag of [.53, .25]) {
    const d = fraction - lag;
    if (d <= 0) continue;
    const y = 436 + 129 * unit(d / .39) + 243 * Math.max(0, d - .39);
    const s = .65 + d * .72;
    ctx.save();
    ctx.translate(971, y); ctx.scale(s, s);
    disc(ctx, 0, 0, 50, 5, 'rgba(0,0,0,.7)');
    ctx.fillStyle = '#090f15'; ctx.fillRect(-42, -38, 84, 34);
    for (const x of [-36, 24]) ctx.fillRect(x, -6, 12, 8);
    ctx.fillStyle = '#79898b'; ctx.fillRect(-40, -42, 80, 31);
    ctx.fillStyle = '#394748'; ctx.fillRect(-36, -36, 72, 21);
    ctx.fillStyle = '#d1ae6d'; ctx.fillRect(-39, -41, 78, 4);
    for (const x of [-28, 21]) ctx.fillRect(x, -41, 7, 29);
    ctx.restore();
  }
}

const trusses = [
  [78, 628, 825, 314], [405, 634, 880, 315], [712, 636, 931, 328],
  [1230, 636, 1010, 328], [1538, 634, 1060, 315], [1863, 628, 1116, 314]
];

function station(ctx, dark, time) {
  // First four cuts coincide with the door-close cues. The fifth coincides
  // with the cut to the last shot. Only the core remains lit during the call.
  const out = dark ? 5 : Math.min(4, Math.floor(time / 2.5));
  ctx.fillStyle = 'rgba(0,6,14,' + out * .123 + ')';
  ctx.fillRect(0, 0, 1944, 809);
  ctx.strokeStyle = '#ffdb91'; ctx.shadowColor = '#ffba59'; ctx.shadowBlur = 9;
  for (const [x, y, u, v] of trusses) {
    for (let k = out; k < 5; k++) {
      const a = (k + .05) / 5, b = (k + .95) / 5;
      ctx.lineWidth = 6 - 4 * a;
      ctx.beginPath(); ctx.moveTo(x + (u - x) * a, y + (v - y) * a);
      ctx.lineTo(x + (u - x) * b, y + (v - y) * b); ctx.stroke();
    }
  }
  ctx.shadowBlur = 0;
  glow(ctx, 970, 269, 63 + 13 * Math.sin(time * 3), 'rgba(255,57,32,.49)');
  disc(ctx, 970, 269, 4, 4, '#ffd0a8');
}

const views = Object.freeze({
  'qz17-aft-quay': ['aft-quay', 'shuttle'],
  'qz17-access-board': ['access-frame'],
  'north-quay-landing': ['north-quay', 'shuttle'],
  'north-quay-stretcher': ['stretcher'],
  'recovery-transport': ['basin', 'transport'],
  'recovery-commandos': ['basin', 'unloading'],
  'recovery-ridge': ['basin', 'unloading'],
  'hub-spokes': ['spokes'],
  'hub-spokes-dark': ['spokes']
});

export function drawMissionArtPass10(ctx, scene, { images, local, progress, reducedMotion, lang, W, H }) {
  if (!Object.hasOwn(views, scene)) return false;
  const [background, vehicle] = views[scene];
  const art = decoded(images, background), ship = vehicle && decoded(images, vehicle);
  if (!art || (vehicle && !ship)) return false;
  const time = reducedMotion ? 0 : local;
  const p = reducedMotion ? 1 : unit(progress);
  const aperture = H - 2 * Math.round((H - W / 2.39) / 2);
  const scale = Math.max(W / art.naturalWidth, aperture / art.naturalHeight);
  ctx.save();
  try {
    ctx.translate((W - art.naturalWidth * scale) / 2, (H - art.naturalHeight * scale) / 2);
    ctx.scale(scale, scale); ctx.drawImage(art, 0, 0);
    if (background === 'aft-quay') {
      ctx.globalAlpha = .72;
      ctx.drawImage(ship, 1540 - 92 * p, 98 + 36 * p, 220, 220 * ship.naturalHeight / ship.naturalWidth);
      ctx.globalAlpha = 1;
      ctx.transform(1, .17, 0, 1, 532, 314);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 28px monospace';
      ctx.fillStyle = '#1f190e'; ctx.fillText(lang === 'en' ? 'MANUAL' : 'MANUEL', 0, 0);
      glow(ctx, -56, -30, 20, 'rgba(248,179,73,' + (.51 + .25 * Math.sin(4 * time)) + ')');
    } else if (background === 'access-frame') {
      ctx.translate(480, 84); ctx.scale(4.50, 4.65);
      drawQz17AccessStatusV188(ctx, { x: 0, y: 0, w: 218, h: 118 }, lang === 'en', null);
      if (p * 6 >= QZ17_BOARD_ACCESSES_V188.length) {
        ctx.lineWidth = 1; ctx.strokeStyle = '#ffbf68'; ctx.strokeRect(5, 62, 208, 13);
      }
    } else if (background === 'north-quay') {
      ctx.save(); ctx.translate(0, 603); ctx.scale(1, .35);
      ctx.fillStyle = 'rgba(233,197,124,.78)'; ctx.font = '900 114px monospace'; ctx.textAlign = 'center';
      ctx.fillText('1', 516, 0); ctx.fillText('2', 1422, 0); ctx.restore();
      descend(ctx, ship, 516, 555, 570, 285, p * 1.26, time, [-.22, .296], '241,194,117', 763, 587);
    } else if (background === 'basin') {
      const open = vehicle === 'unloading';
      descend(ctx, ship, 971, 535, 946, 260, open ? 1.15 : p * 1.15, time,
        [-.416, -.298, .298, .416], '141,222,255', 750, 540);
      if (open) disembark(ctx, scene === 'recovery-ridge' ? 1 : p);
    } else if (background === 'spokes') {
      station(ctx, scene === 'hub-spokes-dark', reducedMotion ? 7.5 : time);
    }
    return true;
  } catch {
    // An image may have been evicted between decode and draw.
    return false;
  } finally { ctx.restore(); }
}
