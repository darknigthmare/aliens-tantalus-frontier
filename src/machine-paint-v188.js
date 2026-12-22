// V188 — larger models drawn by code (owner request 2026-12-22): P-5000 class mecha, siege boss, Sauria
// creatures, consoles, crates, diving bell, giant fern. No image file, no paid generation. Every painter keeps
// the box, the anchor and the state colours of the flat drawing it replaces; designs stay [PROPOSÉ].
import { boltsV188, glowV188, limbV188, plateV188, polygonV188, sheenV188, toneV188 } from './model-paint-v188.js';

const TAU = Math.PI * 2, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const canPaintV188 = ctx => Boolean(ctx?.arc && ctx.ellipse && ctx.fill && ctx.createLinearGradient?.(0, 0, 0, 1)?.addColorStop);
const disc = (ctx, x, y, r, color) => { ctx.fillStyle = sheenV188(ctx, 0, y - r, 0, y + r, color); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = Math.max(1, r * .12); ctx.stroke(); };
const shape = (ctx, points, color, y0, y1, outline = true) => { ctx.fillStyle = sheenV188(ctx, 0, y0, 0, y1, color); polygonV188(ctx, points); ctx.fill(); if (outline) { ctx.strokeStyle = 'rgba(5,7,7,.85)'; ctx.lineWidth = 1.5; ctx.stroke(); } };
const strut = (ctx, a, b, w, color) => { const n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, c = Math.cos(n) * w / 2, s = Math.sin(n) * w / 2, k = .8; shape(ctx, [[a.x - c, a.y - s], [a.x + c, a.y + s], [b.x + c * k, b.y + s * k], [b.x - c * k, b.y - s * k]], color, Math.min(a.y, b.y) - w / 2, Math.max(a.y, b.y) + w / 2); };
/** Spine, horn or jaw in plain tones: dark body, lit front half. */
const blade = (ctx, points, color) => { ctx.fillStyle = toneV188(color, .55); polygonV188(ctx, points); ctx.fill(); ctx.strokeStyle = 'rgba(5,7,7,.85)'; ctx.lineWidth = 1.2; ctx.stroke(); const mx = points.reduce((n, q) => n + q[0], 0) / points.length, my = points.reduce((n, q) => n + q[1], 0) / points.length; ctx.fillStyle = toneV188(color, 1.05, .8); polygonV188(ctx, points.map(([x, y]) => [mx + (x - mx) * .7, my + (y - my) * .74 - 1])); ctx.fill(); };
/** Knee of a leg between hip and foot. */
const knee = (a, b, long, dir) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy)), bend = Math.sqrt(Math.max(0, long * long - d * d / 4)); return { x: (a.x + b.x) / 2 + dy / d * bend * dir, y: (a.y + b.y) / 2 - dx / d * bend * dir }; };

/** Piloted mecha of the Titan and Morrigan operations: legs that step, cage, cockpit, claw and gun arm. */
export function drawMechaV188(ctx, vehicle, state, profile, time = 0) {
  const { x, y, w, h } = vehicle, moving = Math.abs(vehicle.vx) > 5, phase = time * 5.2, hurt = '#6d4438', dark = '#2f3938', body = profile.color, sys = state.systems, bob = moving ? Math.abs(Math.sin(phase)) * h * .012 : 0;
  ctx.save(); ctx.translate(x + w / 2, y + h); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, 1, w * .46, h * .022, 0, 0, TAU); ctx.fill(); ctx.scale(vehicle.facing < 0 ? -1 : 1, 1);
  const leg = (off, k) => { const p = phase + off, lift = moving ? Math.max(0, Math.sin(p)) * h * .055 : 0, foot = { x: (off ? .17 : -.15) * w + (moving ? Math.cos(p) * w * .15 : 0), y: -h * .055 - lift }, hip = { x: (off ? .09 : -.09) * w, y: -h * .43 - bob }, joint = knee(hip, foot, h * .225, 1), metal = toneArray(sys.hydraulics < 35 ? hurt : '#56625f', k), paint = toneArray(body, k * .9);
    strut(ctx, hip, joint, w * .15, metal); strut(ctx, joint, foot, w * .12, paint); ctx.strokeStyle = toneV188('#c3cbc4', k * .8); ctx.lineWidth = Math.max(1.5, w * .018); ctx.beginPath(); ctx.moveTo(hip.x - w * .06, hip.y + h * .05); ctx.lineTo(joint.x - w * .05, joint.y + h * .05); ctx.stroke(); disc(ctx, joint.x, joint.y, w * .062, metal); disc(ctx, hip.x, hip.y, w * .08, metal);
    shape(ctx, [[foot.x - w * .13, foot.y + h * .055], [foot.x - w * .11, foot.y], [foot.x + w * .06, foot.y - h * .018], [foot.x + w * .17, foot.y + h * .03], [foot.x + w * .19, foot.y + h * .055]], paint, foot.y - h * .02, foot.y + h * .055); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(foot.x - w * .13, foot.y + h * .045, w * .32, h * .01); };
  leg(Math.PI, .6); ctx.translate(0, -bob);
  const reach = state.secondaryClock > 0 ? w * .12 : 0, left = sys.leftArm > 0 ? '#606e65' : hurt; // far arm: claw
  strut(ctx, { x: -w * .1, y: -h * .69 }, { x: w * .06 + reach, y: -h * .52 }, w * .1, toneArray(left, .62)); strut(ctx, { x: w * .06 + reach, y: -h * .52 }, { x: w * .27 + reach, y: -h * .47 }, w * .08, toneArray(left, .66));
  for (const side of [-1, 1]) { ctx.strokeStyle = toneV188(left, .8); ctx.lineWidth = w * .035; ctx.beginPath(); ctx.moveTo(w * .27 + reach, -h * .47); ctx.quadraticCurveTo(w * .36 + reach, -h * .47 + side * h * .05, w * .42 + reach, -h * .47 + side * h * .012); ctx.stroke(); }
  plateV188(ctx, -w * .44, -h * .77, w * .17, h * .31, dark); for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(-w * .42, -h * .74 + i * h * .045, w * .12, h * .018); } // power pack
  plateV188(ctx, -w * .41, -h * .87, w * .05, h * .11, '#3c4644'); plateV188(ctx, -w * .34, -h * .84, w * .04, h * .08, '#3c4644');
  shape(ctx, [[-w * .3, -h * .43], [-w * .2, -h * .37], [w * .2, -h * .37], [w * .27, -h * .45], [w * .23, -h * .5], [-w * .28, -h * .5]], dark, -h * .5, -h * .37); // waist
  shape(ctx, [[-w * .3, -h * .49], [-w * .32, -h * .7], [-w * .24, -h * .8], [w * .18, -h * .8], [w * .31, -h * .68], [w * .29, -h * .55], [w * .22, -h * .47]], body, -h * .8, -h * .46);
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w * .31, -h * .63); ctx.lineTo(w * .3, -h * .6); ctx.moveTo(-w * .02, -h * .8); ctx.lineTo(-w * .02, -h * .62); ctx.moveTo(w * .12, -h * .61); ctx.lineTo(w * .14, -h * .48); ctx.stroke();
  const core = sys.reactor < 35 ? '#f98e61' : '#8fd6d2'; ctx.fillStyle = '#0c1212'; ctx.fillRect(-w * .2, -h * .585, w * .24, h * .06); for (let i = 0; i < 4; i++) { ctx.fillStyle = toneV188(core, .55 + .35 * Math.abs(Math.sin(time * 1.7 + i))); ctx.fillRect(-w * .185 + i * w * .056, -h * .575, w * .04, h * .04); } glowV188(ctx, -w * .08, -h * .555, w * .22, core, .28);
  ctx.save(); polygonV188(ctx, [[-w * .3, -h * .51], [w * .2, -h * .49], [w * .2, -h * .47], [-w * .3, -h * .49]]); ctx.clip(); ctx.fillStyle = '#15170f'; ctx.fillRect(-w * .3, -h * .52, w * .6, h * .05); ctx.fillStyle = '#c69b35'; for (let i = 0; i < 12; i++) { polygonV188(ctx, [[-w * .3 + i * w * .05, -h * .47], [-w * .275 + i * w * .05, -h * .47], [-w * .25 + i * w * .05, -h * .52], [-w * .275 + i * w * .05, -h * .52]]); ctx.fill(); } ctx.restore();
  shape(ctx, [[-w * .2, -h * .79], [-w * .21, -h * .93], [-w * .13, -h * .985], [w * .08, -h * .985], [w * .19, -h * .9], [w * .21, -h * .8]], dark, -h * .985, -h * .79); // cockpit
  const glass = sys.cockpit < 35 ? '#df7860' : '#8ec9c8'; shape(ctx, [[-w * .09, -h * .82], [-w * .09, -h * .945], [w * .055, -h * .95], [w * .15, -h * .89], [w * .165, -h * .82]], glass, -h * 1.02, -h * .76); ctx.fillStyle = 'rgba(12,22,24,.75)'; ctx.beginPath(); ctx.ellipse(w * .01, -h * .875, w * .035, h * .024, 0, 0, TAU); ctx.fill(); ctx.fillRect(-w * .035, -h * .855, w * .09, h * .035);
  ctx.fillStyle = 'rgba(240,255,252,.32)'; polygonV188(ctx, [[-w * .06, -h * .83], [-w * .02, -h * .943], [w * .02, -h * .943], [-w * .02, -h * .83]]); ctx.fill(); ctx.strokeStyle = toneV188(body, .9); ctx.lineWidth = w * .022; for (const px of [-.09, .06, .165]) { ctx.beginPath(); ctx.moveTo(w * px, -h * .81); ctx.lineTo(w * (px * .9), -h * .955); ctx.stroke(); }
  ctx.strokeStyle = toneV188(body, 1.1); ctx.lineWidth = w * .026; ctx.beginPath(); ctx.moveTo(-w * .27, -h * .78); ctx.lineTo(-w * .22, -h * 1.0); ctx.lineTo(w * .1, -h * 1.0); ctx.lineTo(w * .25, -h * .76); ctx.stroke();
  const lamp = '#ffe9b0'; for (const px of [-.12, .05]) { ctx.fillStyle = lamp; ctx.fillRect(w * px, -h * 1.012, w * .06, h * .016); glowV188(ctx, w * px + w * .03, -h * 1.004, w * .12, lamp, .5); } boltsV188(ctx, [[-w * .27, -h * .68], [-w * .27, -h * .53], [w * .2, -h * .74], [w * .24, -h * .56], [w * .07, -h * .77], [-w * .06, -h * .77]], Math.max(1.2, w * .009));
  leg(0, 1);
  const right = sys.rightArm > 0 ? body : hurt, sx = w * .1, sy = -h * .7, ex = w * .24 + reach * .3, ey = -h * .6; // near arm: gun
  strut(ctx, { x: sx, y: sy }, { x: ex, y: ey }, w * .13, right); disc(ctx, sx, sy, w * .095, right); plateV188(ctx, w * .17 + reach, -h * .665, w * .27, h * .115, right); disc(ctx, ex, ey, w * .055, dark);
  const barrels = profile.id === 'cerbere' ? 2 : 1; for (let i = 0; i < barrels; i++) { const by = -h * .64 + i * h * .055; plateV188(ctx, w * .4 + reach, by, w * .13, h * .035, '#2a3231'); plateV188(ctx, w * .5 + reach, by - h * .006, w * .035, h * .047, '#3a4442'); }
  if (profile.id === 'vulcain') glowV188(ctx, w * .54 + reach, -h * .62, w * .09, '#ff9a4a', .5); if (profile.id === 'meduse') { ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w * .47 + reach, -h * .62, w * .05, 0, TAU); ctx.stroke(); }
  if (state.primaryClock > profile.primary.interval * .7) { const flash = profile.id === 'vulcain' ? '#ffc875' : '#abedf0', fx = w * .55 + reach; glowV188(ctx, fx, -h * .62, w * .24, flash, .9); ctx.fillStyle = '#fff6df'; polygonV188(ctx, [[fx, -h * .645], [fx + w * .16, -h * .62], [fx, -h * .595]]); ctx.fill(); }
  if (state.hitClock > 0 || state.corrosion > 0 || state.overheated) { const warn = state.overheated ? '#e99851' : state.corrosion > 0 ? '#a6b842' : '#f4e5be'; glowV188(ctx, -w * .2, -h * .7, w * .3, warn, .45); for (let i = 0; i < 4; i++) { const t = (time * .7 + i / 4) % 1; ctx.fillStyle = toneV188(warn, .8, .35 * (1 - t)); ctx.beginPath(); ctx.arc(-w * .35 + Math.sin(i * 7 + time) * w * .05, -h * .85 - t * h * .22, w * (.03 + t * .06), 0, TAU); ctx.fill(); } }
  ctx.restore();
}
function toneArray(color, k) { const n = Array.isArray(color) ? color : [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)); return n.map(v => Math.min(255, v * k)); }

/** A muscle, a tail or a neck: a smooth tube through [x, y, radius] points, shaded in four layers. Pixels, y down. */
export const fleshV188 = (ctx, points, color, { rim = .5, end = true } = {}) => fleshGroupV188(ctx, [points], color, { end, layers: [[1.06, 0, .16, 1], [.95, .04, .5, 1], [.74, .16, .78, .85], [.5, .3, 1.08, .7], [.17, .56, 1.9, rim]] });
/** Several tubes shaded as one body: each layer is laid over all of them, so the joints melt together. */
export function fleshGroupV188(ctx, tubes, color, { layers, end = true } = {}) {
  const rings = tubes.map(points => fleshRing(ctx, points, end));
  for (const [k, shift, tone, alpha, own = color] of layers) for (const ring of rings) { ring(k, shift); ctx.fillStyle = toneV188(own, tone, alpha); ctx.fill(); }
}
function fleshRing(ctx, points, end) {
  const line = [], last = points.length - 1, at = i => points[clamp(i, 0, last)];
  for (let i = 0; i < last; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), n = 7; for (let k = 0; k < n + (i === last - 1 ? 1 : 0); k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); line.push([f(0), f(1), Math.max(.5, f(2))]); } }
  return (k, shift) => { const left = [], right = []; line.forEach((q, i) => { const u = line[Math.max(0, i - 1)], v = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / d, ny = (v[0] - u[0]) / d, r = q[2] * k, cx = q[0] - q[2] * shift * .35, cy = q[1] - q[2] * shift; left.push([cx + nx * r, cy + ny * r]); right.push([cx - nx * r, cy - ny * r]); });
    ctx.beginPath(); left.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); const z = line.at(-1), y = line[0]; if (end) { const a = Math.atan2(left.at(-1)[1] - right.at(-1)[1], left.at(-1)[0] - right.at(-1)[0]); ctx.arc(z[0] - z[2] * shift * .35, z[1] - z[2] * shift, z[2] * k, a, a - Math.PI, true); } right.reverse().forEach(q => ctx.lineTo(...q)); const b = Math.atan2(right.at(-1)[1] - left[0][1], right.at(-1)[0] - left[0][0]); ctx.arc(y[0] - y[2] * shift * .35, y[1] - y[2] * shift, y[2] * k, b, b - Math.PI, true); ctx.closePath(); };
}
/** Siege boss: a biomechanical queen under plate armour. The core and the wind-up keep their warning colours. */
export function drawSiegeBossV188(ctx, enemy, { titan = false, finish = false, windup = false } = {}, time = 0) {
  const { x, y, w, h } = enemy, skin = titan ? '#3a4442' : '#34474b', shell = titan ? '#7a8279' : '#4c6167', breath = Math.sin(time * 1.6) * .006, walk = Math.abs(enemy.vx || 0) > 3 ? time * 4 : 0;
  ctx.save(); ctx.translate(x + w / 2, y + h); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.ellipse(0, 1, w * .52, h * .025, 0, 0, TAU); ctx.fill(); ctx.scale(enemy.facing < 0 ? 1 : -1, 1); // drawn looking left
  const P = (px, py, r) => [px * w, -(py + (py > .3 ? breath : 0)) * h, r * w], arm = (points, k) => fleshV188(ctx, points.map(q => P(...q)), toneArray(skin, k));
  const claws = (px, py, n, len, k) => { for (let i = 0; i < n; i++) { const f = i - (n - 1) / 2; fleshV188(ctx, [P(px, py, .014), P(px - .03 + f * .035, py - len * .55, .011), P(px - .015 + f * .045, py - len, .003)], toneArray(shell, k), { rim: .8 }); } };
  fleshV188(ctx, [P(.16, .44, .1), P(.36, .5, .066), P(.6, .44, .05), P(.84, .46, .038), P(1, .64, .026), P(1.02, .84 + Math.sin(time * 1.3) * .02, .014)], skin); for (let i = 0; i < 7; i++) { const k = i / 7, tx = (.3 + k * .62) * w, ty = -(.53 - Math.sin(k * 3) * .05) * h; shape(ctx, [[tx - w * .015, ty], [tx + w * .02, ty - h * .035], [tx + w * .025, ty + h * .006]], shell, ty - h * .035, ty); }
  shape(ctx, [[w * 1.0, -h * .82], [w * .985, -h * .9], [w * 1.05, -h * 1.03], [w * 1.055, -h * .88], [w * 1.035, -h * .82]], shell, -h * 1.03, -h * .82);
  const leg = (dx, k, phase) => { const s = walk ? Math.sin(walk + phase) * .07 : 0, up = walk ? Math.max(0, Math.cos(walk + phase)) * .03 : 0; arm([[.1 + dx, .44, .1], [-.02 + dx + s * .4, .33, .085], [-.05 + dx + s * .7, .27 + up, .05]], k); arm([[-.05 + dx + s * .7, .28 + up, .052], [.08 + dx + s, .2 + up, .046], [.13 + dx + s, .13 + up, .028]], k); arm([[.13 + dx + s, .14 + up, .03], [.05 + dx + s, .06 + up, .024], [.0 + dx + s, .025 + up, .024]], k); for (const f of [-.1, -.03, .06]) fleshV188(ctx, [P(.0 + dx + s, .02 + up, .02), P(f + dx + s, .008 + up, .008)], toneArray(shell, k)); };
  leg(.16, .55, Math.PI); arm([[.0, .68, .05], [-.16, .6, .036], [-.3, .5, .026], [-.4, .58, .018]], .55); claws(-.4, .585, 3, .07, .6);
  for (let i = 0; i < 4; i++) fleshV188(ctx, [P(.06 + i * .035, .72 - i * .045, .034), P(.2 + i * .05, .84 - i * .06, .03), P(.31 + i * .065, .98 - i * .105, .014)], toneArray(skin, .75)); // dorsal tubes
  arm([[.16, .43, .1], [.12, .52, .115], [.04, .62, .14], [-.04, .7, .12], [-.1, .77, .075]], 1); // body
  for (let i = 0; i < 6; i++) { const k = i / 5; ctx.strokeStyle = toneV188(shell, 1.3, .55); ctx.lineWidth = w * .013; ctx.beginPath(); ctx.moveTo(w * (.2 - k * .17), -h * (.5 + k * .2)); ctx.quadraticCurveTo(w * (.1 - k * .13), -h * (.44 + k * .19), w * (-.0 - k * .11), -h * (.5 + k * .16)); ctx.stroke(); }
  if (titan) { shape(ctx, [[w * .21, -h * .45], [w * .25, -h * .6], [w * .12, -h * .76], [-w * .02, -h * .77], [w * .05, -h * .62], [w * .1, -h * .46]], shell, -h * .77, -h * .44); boltsV188(ctx, [[w * .19, -h * .5], [w * .2, -h * .6], [w * .1, -h * .71]], w * .008); }
  leg(-.02, 1, 0); const core = finish ? '#ddec9b' : '#8eaa81'; glowV188(ctx, -w * .03, -h * .58, w * (finish ? .3 : .16), core, finish ? .8 : .4); disc(ctx, -w * .03, -h * .58, w * .042, core);
  arm([[-.02, .7, .06], [-.18, .72, .046], [-.33, .62, .034]], 1); arm([[-.33, .63, .035], [-.44, .5, .03], [-.5, .4, .02]], 1); claws(-.5, .4, 4, .1, 1);
  const crown = [[-.16, .83], [-.12, .93], [.02, 1.03], [.2, 1.11], [.42, 1.12], [.33, 1.045], [.42, 1.0], [.31, .955], [.34, .9], [.16, .86], [-.02, .79]].map(([a, b]) => [a * w, -b * h]); shape(ctx, crown, shell, -h * 1.12, -h * .78);
  for (const [ex, ey] of [[.4, 1.112], [.4, 1.0], [.32, .905]]) { ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = w * .02; ctx.beginPath(); ctx.moveTo(-w * .1, -h * .85); ctx.quadraticCurveTo(w * .08, -h * (ey - .03), w * ex, -h * ey); ctx.stroke(); ctx.strokeStyle = toneV188(shell, 1.7, .55); ctx.lineWidth = w * .008; ctx.stroke(); }
  fleshV188(ctx, [P(-.06, .8, .075), P(-.2, .815, .062), P(-.34, .785, .042), P(-.43, .755, .022)], skin, { rim: .9 }); const gape = windup ? .055 : .022; fleshV188(ctx, [P(-.12, .755, .035), P(-.26, .74 - gape * .5, .026), P(-.4, .735 - gape, .014)], toneArray(skin, .7));
  ctx.fillStyle = '#d9e2d4'; for (let i = 0; i < 8; i++) { const tx = -w * (.42 - i * .026); polygonV188(ctx, [[tx - w * .006, -h * .752], [tx, -h * .722], [tx + w * .007, -h * .752]]); ctx.fill(); }
  if (windup) glowV188(ctx, -w * .42, -h * .75, w * .3, '#eb935f', .8); ctx.restore();
}

/** Free-standing or wall console. `floor` is the deck under it: the base reaches it, nothing hangs in the air. */
export function drawConsoleV188(ctx, x, y, w, h, { floor = null, light = '#7fd6c0', used = false, time = 0 } = {}) {
  ctx.save(); const foot = floor ?? y + h, cx = x + w / 2, on = used ? '#43605a' : light, top = Math.min(y, foot - 30), body = Math.min(h, foot - top), ground = floor !== null && foot - (top + body) < 90;
  if (ground && foot > top + body + 1) { plateV188(ctx, cx - w * .22, top + body, w * .44, foot - top - body, '#343e3f'); }
  if (ground) { plateV188(ctx, x - 4, foot - 5, w + 8, 5, '#39433f'); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(cx, foot + 1, w * .75, 3, 0, 0, TAU); ctx.fill(); } else if (floor !== null) { // moored: a chain down to a sinker on the bottom, a float above
    ctx.strokeStyle = '#6f8b8c'; ctx.lineWidth = 3; ctx.setLineDash?.([6, 3]); ctx.beginPath(); ctx.moveTo(cx, top + body); ctx.lineTo(cx, floor - 12); ctx.stroke(); ctx.setLineDash?.([]); plateV188(ctx, cx - 15, floor - 14, 30, 14, '#47524e'); fleshV188(ctx, [[cx - w * .55, top - 7, 8], [cx + w * .55, top - 7, 8]], '#b8722e'); }
  plateV188(ctx, x, top, w, body, '#46534f'); const sh = Math.min(body * .44, w * .7); ctx.fillStyle = '#060b0b'; ctx.fillRect(x + 4, top + 4, w - 8, sh); ctx.fillStyle = toneV188(on, .35); ctx.fillRect(x + 5, top + 5, w - 10, sh - 2);
  if (!used) { ctx.fillStyle = toneV188(on, 1, .85); for (let i = 0; i < Math.floor((sh - 6) / 4); i++) ctx.fillRect(x + 7, top + 7 + i * 4, (w - 14) * (.35 + .6 * Math.abs(Math.sin(i * 2.4 + x + Math.floor(time * 1.5) * .7))), 1.4); glowV188(ctx, cx, top + sh / 2, w * .9, on, .3); }
  ctx.fillStyle = 'rgba(255,255,255,.1)'; polygonV188(ctx, [[x + 5, top + 5], [x + w * .5, top + 5], [x + w * .28, top + 3 + sh], [x + 5, top + 3 + sh]]); ctx.fill();
  const ky = top + sh + 8; if (body > sh + 16) { plateV188(ctx, x + 3, ky, w - 6, 6, '#2a3433', { bevel: 1 }); for (let i = 0; i < 4; i++) { ctx.fillStyle = i === 3 ? '#c27a3a' : 'rgba(190,206,198,.55)'; ctx.fillRect(x + 6 + i * (w - 12) / 4, ky + 2, (w - 12) / 4 - 2, 2); } boltsV188(ctx, [[x + 4, top + body - 5], [x + w - 4, top + body - 5]]); } ctx.restore();
}

/** Loading gantry of the mecha operations: two posts, a beam, chains; the player and the machine pass in front. */
export function drawGantryV188(ctx, { x, y, w, h }, label, light = '#e2b04c') {
  ctx.save(); const top = y - 26, foot = y + h; ctx.fillStyle = 'rgba(6,12,13,.45)'; ctx.fillRect(x + 8, top + 20, w - 16, foot - top - 20);
  for (const px of [x - 6, x + w - 8]) { plateV188(ctx, px, top + 8, 14, foot - top - 8, '#465350'); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.beginPath(); for (let yy = top + 26; yy < foot - 12; yy += 22) { ctx.moveTo(px + 2, yy); ctx.lineTo(px + 12, yy + 18); } ctx.stroke(); plateV188(ctx, px - 4, foot - 7, 22, 7, '#39433f'); }
  plateV188(ctx, x - 10, top, w + 20, 22, '#535f58'); ctx.save(); ctx.beginPath(); ctx.rect(x - 9, top + 16, w + 18, 5); ctx.clip(); ctx.fillStyle = '#16170f'; ctx.fillRect(x - 9, top + 16, w + 18, 5); ctx.fillStyle = '#c69b35'; for (let i = 0; i < w / 10 + 4; i++) { polygonV188(ctx, [[x - 14 + i * 10, top + 21], [x - 9 + i * 10, top + 21], [x - 4 + i * 10, top + 16], [x - 9 + i * 10, top + 16]]); ctx.fill(); } ctx.restore();
  for (const k of [.25, .75]) { ctx.strokeStyle = '#0d1211'; ctx.lineWidth = 3; ctx.setLineDash?.([4, 3]); ctx.beginPath(); ctx.moveTo(x + w * k, top + 21); ctx.lineTo(x + w * k, top + 44); ctx.stroke(); ctx.setLineDash?.([]); }
  for (const px of [x - 2, x + w - 6]) { ctx.fillStyle = light; ctx.fillRect(px, top - 4, 8, 4); glowV188(ctx, px + 4, top - 2, 26, light, .5); } ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#e5ead9'; ctx.fillText(label, x + w / 2, top + 13); ctx.restore();
}

/** Destructible crate stack or bulkhead panel, in the box of the obstacle. */
export function drawObstacleV188(ctx, { x, y, w, h, material }, tint = '#8fa39b') {
  if (material === 'crate') { const n = Math.max(1, Math.round(h / Math.max(28, w * .95))), ch = h / n; for (let i = 0; i < n; i++) { const cy = y + i * ch, color = i % 2 ? '#525a45' : '#5d5a41'; plateV188(ctx, x, cy, w, ch, color, { bevel: 3 }); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x + 6, cy + 7, w - 12, ch - 14); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(x + 6, cy + ch - 8, w - 12, 1); for (const px of [x + w * .28, x + w * .72 - 4]) plateV188(ctx, px, cy + 1, 4, ch - 2, '#3a3f33', { bevel: 1, outline: false }); ctx.fillStyle = '#b2a267'; ctx.fillRect(x + w * .4, cy + ch * .32, w * .2, 3); ctx.fillStyle = 'rgba(214,220,196,.45)'; ctx.fillRect(x + w * .4, cy + ch * .32 + 6, w * .14, 2); boltsV188(ctx, [[x + 4, cy + 5], [x + w - 4, cy + 5], [x + 4, cy + ch - 5], [x + w - 4, cy + ch - 5]]); } return; }
  plateV188(ctx, x, y, w, h, '#435150', { bevel: 3 }); const n = Math.max(1, Math.round(h / 44)), ch = (h - 6) / n; for (let i = 0; i < n; i++) { const cy = y + 3 + i * ch; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + 3, cy + ch - 2, w - 6, 2); if (w > 18) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x + 6, cy + 7, w - 12, ch - 16); ctx.fillStyle = toneV188(tint, .9, .35); ctx.fillRect(x + 6, cy + 7, w - 12, 1.5); if (i % 2) for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + 9, cy + 12 + k * 6, w - 18, 2.5); } } }
  boltsV188(ctx, Array.from({ length: n + 1 }, (_, i) => [[x + 3.5, y + 6 + i * (h - 12) / n], [x + w - 3.5, y + 6 + i * (h - 12) / n]]).flat());
}

/** Diving bell hung on its cable: dome, portholes, ballast ring, breathable air under it. */
export function drawDiveBellV188(ctx, { x, y, w, h }, label, time = 0) {
  ctx.save(); const cx = x + w / 2, dome = h * .3, steel = '#4d6a70'; ctx.strokeStyle = '#1a2a2e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, y - 20); ctx.lineTo(cx, -400); ctx.stroke(); ctx.strokeStyle = 'rgba(150,190,196,.35)'; ctx.lineWidth = 1.5; ctx.stroke(); plateV188(ctx, cx - 14, y - 22, 28, 20, '#3a4c50');
  const inside = ctx.createLinearGradient(0, y, 0, y + h); inside.addColorStop(0, 'rgba(126,190,196,.42)'); inside.addColorStop(1, 'rgba(40,96,108,.26)'); ctx.fillStyle = inside; ctx.beginPath(); ctx.moveTo(x, y + h - 14); ctx.lineTo(x, y + dome); ctx.quadraticCurveTo(x, y, cx, y); ctx.quadraticCurveTo(x + w, y, x + w, y + dome); ctx.lineTo(x + w, y + h - 14); ctx.fill();
  ctx.strokeStyle = steel; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = 'rgba(190,226,228,.45)'; ctx.lineWidth = 1.6; ctx.stroke(); for (const k of [.28, .72]) { plateV188(ctx, x + w * k - 3, y + 10, 6, h - 26, '#3f565b', { bevel: 1 }); }
  plateV188(ctx, x - 9, y + h - 16, w + 18, 16, '#5a6f70', { bevel: 3 }); boltsV188(ctx, Array.from({ length: 8 }, (_, i) => [x + 4 + i * (w - 8) / 7, y + h - 8]), 1.8); for (const k of [.12, .88]) { disc(ctx, x + w * k, y + h * .5, 10, '#6d8688'); ctx.fillStyle = '#c9f3ee'; ctx.beginPath(); ctx.arc(x + w * k, y + h * .5, 6, 0, TAU); ctx.fill(); }
  glowV188(ctx, cx, y + 30, w * .6, '#bff4ea', .35); for (let i = 0; i < 7; i++) { const t = (time * .16 + i / 7) % 1; ctx.strokeStyle = `rgba(200,240,240,${.45 * (1 - t)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + w * (.05 + (i * .37) % 1) + Math.sin(time + i) * 6, y + h - t * 130 + 20, 2 + i % 3 * 1.6, 0, TAU); ctx.stroke(); }
  ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#d3f1ea'; ctx.fillText(label, cx, y + 26); ctx.restore();
}

/** Prehistoric tree fern of the far plane: trunk and crown of fronds. Foot at (x, floor). */
export function drawFernV188(ctx, x, floor, high, seed, time = 0, color = '#2f4a33') {
  const lean = Math.sin(seed * 7.1) * high * .09 + Math.sin(time * .5 + seed) * 2, tx = x + lean, ty = floor - high; limbV188(ctx, [{ x, y: floor + 12 }, { x: x + lean * .3, y: floor - high * .5 }, { x: tx, y: ty }], '#33312a', Math.max(5, high * .055));
  for (let i = 0; i < 11; i++) { const side = i / 10 * 2 - 1, long = high * (.34 + .1 * Math.sin(seed * 3 + i * 2.3)), ex = tx + side * long, ey = ty - high * .1 + side * side * high * .27 + Math.sin(time * .8 + i + seed) * 2, mx = tx + side * long * .5, my = ty - high * .2 + side * side * high * .08, tone = .7 + (i % 3) * .22;
    ctx.strokeStyle = toneV188(color, tone * 1.15); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke(); ctx.lineWidth = 1.1; ctx.beginPath(); for (let k = 2; k < 13; k++) { const t = k / 13, u = 1 - t, px = u * u * tx + 2 * u * t * mx + t * t * ex, py = u * u * ty + 2 * u * t * my + t * t * ey, leaf = high * .085 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 2; ctx.moveTo(px, py); ctx.lineTo(px + side * leaf * .5, py + leaf); ctx.moveTo(px, py); ctx.lineTo(px + (side < 0 ? -1 : 1) * leaf * .8, py - leaf * .35); } ctx.stroke(); }
}
