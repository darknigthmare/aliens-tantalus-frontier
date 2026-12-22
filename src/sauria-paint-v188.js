// V188 — Sauria: each caste is the xenomorph born from ONE dinosaur (owner request 2026-12-22: "closer to the fusion of
// dino and xenomorph"). The host gives the stance, the limbs and the weapon (sickle claw, frill, sail, wing, club,
// fluke, plates); the organism gives the eyeless dome, silver teeth, inner jaw, bare ribs, dorsal tubes and bladed tail.
// Healthy hosts are the same animals, alive. No image file. Original designs of the project [PROPOSÉ].
// Drawing space: feet at the origin, looking right, 100 units = height of the actor, y up.
import { fleshGroupV188 } from './machine-paint-v188.js';
import { polygonV188, toneV188 } from './model-paint-v188.js';

const TAU = Math.PI * 2;
const HOST = { raptor: ['#8a7a48', '#3b2f1c'], horns: ['#85806a', '#4a3a2a'], sail: ['#73824a', '#8c3a24'], wings: ['#8b7763', '#40303a'], spikes: ['#8d6f4b', '#4b3622'], fin: ['#5e8583', '#23413f'], plates: ['#7c8752', '#9a4c2a'] };
const TINT = { raptor: '#48605a', horns: '#5b5648', sail: '#49553f', wings: '#474f5e', spikes: '#5a4d41', fin: '#3c5a61', plates: '#525d66', colossus: '#4b4950', warrior: '#465457' };
const WET = [[1.07, 0, .1, 1], [.96, .05, .42, 1], [.76, .17, .7, .9], [.46, .34, 1.02, .75], [.13, .62, 1, .5, '#b9d2d2']]; // chitin: dark, then one sharp wet line
const HIDE = [[1.06, 0, .2, 1], [.96, .04, .62, 1], [.74, .16, .88, .85], [.46, .32, 1.12, .6], [.16, .55, 1.4, .3]]; // skin: soft, matt
const near = layers => [[1.03, 0, layers[0][2] * 1.9, 1], ...layers.slice(1)], WET_NEAR = near(WET), HIDE_NEAR = near(HIDE); // a limb in front melts into the trunk
const BONE = '#b9bda9';

export function drawSauriaV188(ctx, actor, { shape = 'raptor', healthy = false, target = false, boss = false, windup = false } = {}, time = 0) {
  const s = actor.h / 100, X = n => n * s, Y = n => -n * s;
  const plan = target ? 'nest' : boss ? shape === 'core' ? 'core' : 'colossus' : shape;
  const tint = healthy ? (HOST[plan] || HOST.raptor)[0] : TINT[plan] || TINT.raptor, mark = (HOST[plan] || HOST.raptor)[1], wet = !healthy;
  const run = Math.abs(actor.vx || 0) > 4, step = run ? time * (boss ? 4 : plan === 'raptor' ? 10 : 7.5) : 0, breath = Math.sin(time * 1.7), gape = windup ? 1 : .22 + Math.max(0, Math.sin(time * 1.3)) * .16;
  const px = tube => tube.map(([x, y, r]) => [X(x), Y(y), r * s]);
  const mass = (tubes, k = 1, layers = k === 1 ? wet ? WET_NEAR : HIDE_NEAR : wet ? WET : HIDE) => fleshGroupV188(ctx, tubes.map(px), shade(tint, k), { layers });
  const line = (points, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = Math.max(.7, width * s); ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); };
  const arc = (a, c, b, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = Math.max(.7, width * s); ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.quadraticCurveTo(X(c[0]), Y(c[1]), X(b[0]), Y(b[1])); ctx.stroke(); };
  const horn = (points, color, k = 1) => { const at = points.map(([x, y]) => [X(x), Y(y)]); ctx.fillStyle = toneV188(color, .42 * k); polygonV188(ctx, at); ctx.fill(); ctx.strokeStyle = 'rgba(3,5,6,.85)'; ctx.lineWidth = Math.max(.7, .9 * s); ctx.stroke(); const n = at.length, mx = at.reduce((t, q) => t + q[0], 0) / n, my = at.reduce((t, q) => t + q[1], 0) / n; ctx.fillStyle = toneV188(color, 1.05 * k, .8); polygonV188(ctx, at.map(([x, y]) => [mx + (x - mx) * .68 + s * .3, my + (y - my) * .8 - s * .4])); ctx.fill(); };
  const claw = (x, y, reach, drop, k = 1) => horn([[x, y + 1.6], [x + reach * .6, y + 1.5], [x + reach, y - drop], [x + reach * .45, y - 1]], wet ? '#8b938d' : '#5b4a34', k);
  /** Vertebrae of the organism on a tail: rings and a row of hooks, then the blade. */
  const tail = (points, { blade = 13, hooks = 3.4 } = {}) => {
    const at = along(points, 22); if (healthy) { for (let i = 3; i < 21; i += 2) { const [x, y, r] = at[i]; arc([x - 1, y + r * .95], [x + 1.5, y + r * .2], [x, y - r * .25], toneV188(mark, 1, .5), r * .34); } return; }
    for (let i = 2; i < 22; i++) { const [x, y, r, nx, ny] = at[i]; arc([x + nx * r, y + ny * r], [x + r * .5, y], [x - nx * r * .9, y - ny * r * .9], 'rgba(2,5,6,.72)', 1); if (hooks && i % 2) { const k = hooks * (.45 + r / 12); horn([[x + nx * r * .8 + 1.7, y + ny * r * .8], [x + nx * (r + k) - 2, y + ny * (r + k)], [x + nx * r * .8 - 1.7, y + ny * r * .8]], tint, 1.1); } }
    if (blade) { const [x, y] = at[22], [u, v] = at[19], d = Math.hypot(x - u, y - v) || 1, a = (x - u) / d, b = (y - v) / d, q = (f, g) => [x + a * f * blade - b * g * blade, y + b * f * blade + a * g * blade]; horn([q(-.1, .12), q(.35, .3), q(1.1, .05), q(.4, -.16), q(-.1, -.12)], '#87938f'); }
  };
  /** Bare rib cage over a trunk line, from station a to b. */
  const ribs = (points, a, b, n) => { const at = along(points, 40); for (let i = 0; i < n; i++) { const [x, y, r, nx, ny] = at[Math.round(a + (b - a) * i / Math.max(1, n - 1))], from = [x + nx * r * .5, y + ny * r * .5], mid = [x + r * .42, y - r * .1], to = [x - nx * r * .92 - r * .12, y - ny * r * .92]; arc(from, mid, to, 'rgba(2,4,5,.8)', 2.5); arc([from[0] - .9, from[1]], [mid[0] - .9, mid[1]], [to[0] - .6, to[1]], toneV188(tint, 2, .6), .85); } };
  /** Cables of the organism running on a limb or a neck. */
  const cable = (points, k = 1) => { line(points, 'rgba(2,4,5,.7)', 2.1); line(points.map(([x, y]) => [x - .3, y + .55]), toneV188(tint, 1.9 * k, .55), .7); };
  const tubes = (list, k = 1) => { mass(list.map(([x, y, len, a = 2.45]) => [[x, y, 2.8], [x + Math.cos(a) * len * .5, y + Math.sin(a) * len * .62, 3], [x + Math.cos(a) * len, y + Math.sin(a) * len * .8, 2.4]]), k); for (const [x, y, len, a = 2.45] of list) { ctx.fillStyle = '#030506'; ctx.beginPath(); ctx.arc(X(x + Math.cos(a) * len * 1.03), Y(y + Math.sin(a) * len * .82), 1.5 * s, 0, TAU); ctx.fill(); } };
  const spots = (points, from, to, n) => { const at = along(points, 40); for (let i = 0; i < n; i++) { const [x, y, r] = at[Math.round(from + (to - from) * i / (n - 1))]; arc([x - 1.5, y + r * .92], [x + 1.8, y + r * .4], [x - .5, y + r * (.05 - (i % 2) * .2)], toneV188(mark, 1, .55), r * .24); } };

  /** Skull. Host: living head. Sauria: the dome runs back over the neck, the snout keeps the length of the host. */
  const head = ({ x, y, a = 0, back = 26, front = 24, high = 11, teeth = 9, beak = false, small = 1 }) => {
    ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate(-a); const open = gape * (beak ? 3.5 : 5.5), H = high, F = front, B = back;
    if (!healthy) {
      fleshGroupV188(ctx, [px([[-3, -H * .35, H * .34], [F * .4, -H * .42 - open * .5, H * .2], [F * .9, -H * .3 - open, H * .1]])], shade(tint, .62), { layers: WET });
      ctx.fillStyle = '#12090b'; polygonV188(ctx, [[X(F * .1), Y(-H * .1)], [X(F * .94), Y(-H * .06)], [X(F * .88), Y(-H * .22 - open)], [X(F * .3), Y(-H * .32 - open * .4)]]); ctx.fill();
      if (windup) { mass([[[F * .35, -H * .25, 2.3 * small], [F * 1.12, -H * .22, 2 * small]]], 1.4); for (const v of [-1, 1]) horn([[F * 1.12, -H * .22 + v * 1.5], [F * 1.12 + 3, -H * .22 + v * .5], [F * 1.12, -H * .22 + v * .3]], '#cfd6d2', 1.3); }
      const dome = (k, up) => { const q = (u, v) => [X(u), Y(v * k + up)]; ctx.beginPath(); ctx.moveTo(...q(-B, H * .42)); ctx.bezierCurveTo(...q(-B * .78, H * 1.02), ...q(-B * .15, H * 1.22), ...q(F * .22, H * .78)); ctx.bezierCurveTo(...q(F * .5, H * .5), ...q(F * .9, H * .42), ...q(F, H * .1)); ctx.lineTo(...q(F * .97, -H * .1)); ctx.bezierCurveTo(...q(F * .66, 0), ...q(F * .3, -H * .2), ...q(0, -H * .4)); ctx.bezierCurveTo(...q(-B * .3, -H * .42), ...q(-B * .82, 0), ...q(-B, H * .42)); };
      dome(1, 0); ctx.fillStyle = toneV188(tint, .46); ctx.fill(); ctx.strokeStyle = 'rgba(2,4,5,.95)'; ctx.lineWidth = Math.max(1, 1.5 * s); ctx.stroke();
      ctx.save(); dome(1, 0); ctx.clip(); dome(.72, H * .4); ctx.fillStyle = toneV188(tint, .84, .9); ctx.fill(); dome(.42, H * .72); ctx.fillStyle = toneV188(tint, 1.3, .7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = toneV188('#cfe6e6', 1, .8); ctx.lineWidth = Math.max(.8, 1.15 * s); ctx.beginPath(); ctx.moveTo(X(-B * .72), Y(H * .74)); ctx.quadraticCurveTo(X(-B * .15), Y(H * 1.12), X(F * .3), Y(H * .56)); ctx.stroke();
      for (let i = 0; i < 6; i++) { const u = -B * .72 + i * (B * .72 + F * .16) / 6; arc([u, H * .16 - i * .35], [u + 1.6, -H * .02], [u + .6, -H * .2], 'rgba(2,4,5,.75)', 1.1); } cable([[-B * .82, H * .2], [-B * .3, -H * .02], [F * .2, H * .04], [F * .55, H * .14]]);
      for (let i = 0; i < teeth; i++) { const u = F * (.32 + .62 * i / teeth), w = F * .035, v = -H * .13 + u / F * H * .06, long = H * (i % 3 ? .2 : .32); for (const [base, tip] of [[v, v - long], [v - H * .2 - open * u / F, v - H * .05 - open * u / F]]) { ctx.fillStyle = '#dfe6e0'; polygonV188(ctx, [[X(u - w), Y(base)], [X(u + w * .2), Y(tip)], [X(u + w), Y(base)]]); ctx.fill(); } }
      if (gape > .3) for (const u of [.5, .72]) line([[F * u, -H * .2], [F * u + .4, -H * .3 - open * .9]], 'rgba(214,232,230,.5)', .5); // strands of saliva
    } else {
      const jaw = beak ? .26 : .3; mass([[[-2, -H * .2, H * .4], [F * .45, -H * .34 - open * .35, H * .22], [F * .94, -H * .26 - open * .6, H * .1]]], .72);
      mass([[[-4, H * .06, H * .62], [F * .2, H * .2, H * .56], [F * .6, H * .06, H * jaw], [F, beak ? -H * .16 : 0, H * (beak ? .08 : .15)]]]);
      if (!beak) for (let i = 0; i < teeth; i++) { const u = F * (.4 + .54 * i / teeth); ctx.fillStyle = '#e6e2cd'; polygonV188(ctx, [[X(u - .7), Y(-H * .14)], [X(u), Y(-H * .3)], [X(u + .7), Y(-H * .14)]]); ctx.fill(); } else if (F > 16) line([[F * .42, -H * .16], [F * .95, -H * .2]], 'rgba(20,14,8,.75)', .9);
      arc([-H * .1, H * .55], [F * .25, H * .7], [F * .42, H * .42], toneV188(mark, 1, .8), H * .13); ctx.fillStyle = '#e8b23a'; ctx.beginPath(); ctx.arc(X(F * .2), Y(H * .3), Math.max(1.1, H * .13 * s), 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0a06'; ctx.fillRect(X(F * .2) - Math.max(.4, H * .035 * s), Y(H * .42), Math.max(.8, H * .07 * s), H * .24 * s);
      ctx.fillStyle = 'rgba(18,12,8,.7)'; ctx.fillRect(X(F * .86), Y(H * .12), 1.3 * s, 1.1 * s);
    } ctx.restore();
  };
  /** Hind leg of a biped: thigh, shank, long foot on its toes. */
  const hind = (x, y, off, k, { r = 12, sickle = false, stride = 13 } = {}) => {
    const c = run ? Math.sin(step + off) * stride : off ? 7 : -3, up = run ? Math.max(0, Math.cos(step + off)) * 11 : 0, kx = x + 11 + c * .45, ky = y * .56 + up * .7, hx = x - 6 + c * .95, hy = y * .33 + up, fx = x + 3 + c * 1.25, fy = 3.2 + up * .8;
    mass([[[x, y, r], [x + 6 + c * .2, y * .78 + up * .2, r * .88], [kx, ky, r * .46]], [[kx, ky, r * .47], [(kx + hx) / 2 - 1, (ky + hy) / 2 + 1, r * .38], [hx, hy, r * .24]], [[hx, hy, r * .25], [(hx + fx) / 2, (hy + fy) / 2, r * .19], [fx, fy, r * .21]], [[fx, fy, r * .2], [fx + r * .5, fy - .9, r * .17], [fx + r * .95, 1.6 + up * .7, r * .12]]], k);
    if (wet) { cable([[x + r * .1, y - r * .7], [x + 7 + c * .3, y * .7 + up * .3], [kx + r * .1, ky]], k); cable([[kx - 2, ky - 2], [hx - r * .12, hy + 1.5], [fx - 1.5, fy + 2]], k); horn([[kx - 1, ky + r * .34], [kx + r * .66, ky + r * .5], [kx + r * .3, ky - r * .22]], tint, k); }
    for (const d of [0, r * .34]) claw(fx + r * .62 + d, 2.2 + up * .7, r * .52, 1.6, k); if (sickle) horn([[fx + 1, fy + 1], [fx + 4, fy + 8], [fx + 9.5, fy + 6], [fx + 6, fy + 4.4], [fx + 4.6, fy]], wet ? '#c6cec8' : '#4a3a26', k);
  };
  /** Pillar or crawling leg of a quadruped. */
  const post = (x, y, off, k, { r = 8, bend = 3, stride = 8, web = false, foot = 0 } = {}) => {
    const c = (run ? Math.sin(step + off) * stride : 0) + foot, up = run ? Math.max(0, Math.cos(step + off)) * 5 : 0, jx = x + bend + c * .4, jy = y * .5 + up * .6;
    mass([[[x, y, r], [(x + jx) / 2, (y + jy) / 2, r * .85], [jx, jy, r * .58]], [[jx, jy, r * .58], [x + c * .8 - bend * .2, y * .24 + up, r * .46], [x + c, 3.4 + up, r * .5]], [[x + c - 1, 2.8 + up, r * .42], [x + c + r * .7, 2 + up, r * .26]]], k);
    if (wet) { cable([[x - r * .2, y - 2], [jx - r * .1, jy + 1], [x + c - r * .1, 5 + up]], k); if (!web) horn([[jx - r * .5, jy + 3], [jx - r * 1.05, jy + 7], [jx - r * .5, jy - 2]], tint, k); }
    if (web) { ctx.fillStyle = toneV188(tint, .9 * k); polygonV188(ctx, [[X(x + c - 3), Y(4 + up)], [X(x + c + r * 1.9), Y(2.6 + up)], [X(x + c + r * 1.7), Y(.4 + up)], [X(x + c + r * .9), Y(1.4 + up)], [X(x + c), Y(.2 + up)]]); ctx.fill(); } for (const d of [-.1, .4, .85]) claw(x + c + r * d, 1.9 + up, r * (web ? 1 : .55), 1.3, k);
  };
  const arm = (x, y, k, { long = 1, claws = 6 } = {}) => { const g = run ? Math.sin(step) * 2 : breath * .7, e = [x + 5 * long, y - 13 * long + g], f = [x + 17 * long, y - 11 * long + g * 1.6]; mass([[[x, y, 4.6], [x + 1, y - 7 * long, 3.8], [...e, 2.9]], [[...e, 3], [...f, 1.9]]], k); if (wet) cable([[x + .5, y - 1], [e[0] - .8, e[1] + 1], [f[0], f[1] + .4]], k); for (const d of [-2.4, 0, 2.4]) { mass([[[...f, 1.1], [f[0] + claws * .6, f[1] + d * .9, .8]]], k); claw(f[0] + claws * .5, f[1] + d, claws * .9, 2.4, k); } };
  /** Bony frill of a ceratopsian; on a Sauria it hardens into the fan of a royal crest. */
  const frill = (x, y, R, k = 1, a0 = 1, span = 1.75) => { const n = 7, tip = i => { const a = a0 + i * span / (n - 1), r = R * (wet ? 1 + (i % 2) * .16 : 1 + (i % 2) * .05); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }, edge = []; for (let i = 0; i < n; i++) { edge.push(tip(i)); if (i < n - 1) { const p = tip(i), q = tip(i + 1), g = wet ? .8 : .97; edge.push([x + ((p[0] + q[0]) / 2 - x) * g, y + ((p[1] + q[1]) / 2 - y) * g]); } } horn([[x + 5, y - 4], ...edge, [x - R * .5, y - R * .16]], tint, k * 1.05); for (let i = 0; i < n; i++) { const t = tip(i); line([[x, y], [x + (t[0] - x) * .93, y + (t[1] - y) * .93]], wet ? 'rgba(2,4,5,.7)' : toneV188(mark, 1, .6), wet ? 1.9 : 1.3); if (wet) line([[x - .6, y + .6], [x + (t[0] - x) * .9 - .6, y + (t[1] - y) * .9 + .6]], toneV188(tint, 2, .5), .7); } };
  const fan = (stations, heights, color, { torn = false, lean = -3 } = {}) => { const tips = stations.map(([x, y], i) => [x + lean * (heights[i] / 20), y + heights[i]]), skin = []; tips.forEach((t, i) => { skin.push(t); if (i < tips.length - 1) { const u = tips[i + 1]; skin.push([(t[0] + u[0]) / 2, (t[1] + u[1]) / 2 - (torn ? 4 + (i * 7 % 5) * 1.5 : 1.2)]); } }); ctx.fillStyle = toneV188(color, torn ? .62 : .85, torn ? .84 : .96); polygonV188(ctx, [[stations[0][0], stations[0][1] - 4], ...skin, [stations.at(-1)[0], stations.at(-1)[1] - 4]].map(([x, y]) => [X(x), Y(y)])); ctx.fill(); tips.forEach((t, i) => { line([[stations[i][0], stations[i][1] - 3], t], 'rgba(3,5,5,.8)', 2.3); line([[stations[i][0] - .4, stations[i][1] - 3], [t[0] - .4, t[1]]], toneV188(wet ? tint : color, wet ? 1.9 : 1.25, .75), .9); if (torn) horn([[t[0] - 1.2, t[1] - 2], [t[0] - 1.5, t[1] + 5], [t[0] + 1.2, t[1] - 2]], tint, 1.2); }); };
  const plate = (x, y, tall, wide, k = 1) => horn(wet ? [[x - wide * .5, y - 2], [x - wide * .75, y + tall * .5], [x - wide * .35, y + tall * 1.12], [x + wide * .1, y + tall * .66], [x + wide * .42, y + tall * .42], [x + wide * .5, y - 2]] : [[x - wide * .4, y - 2], [x - wide * .62, y + tall * .5], [x, y + tall], [x + wide * .6, y + tall * .5], [x + wide * .4, y - 2]], healthy ? mark : tint, k * (healthy ? 1.2 : 1.15));
  const shadow = width => { ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(0, 0, width * s, 3 * s, 0, 0, TAU); ctx.fill(); };
  const sway = breath * (run ? 0 : 1.5) + (run ? Math.sin(step) * 4 : 0);

  if (plan === 'nest' || plan === 'core') return organ();
  shadow(plan === 'colossus' ? 58 : 52);
  if (plan === 'colossus') { // tyrannosaur host, royal crest, and the hive it carries
    const back = [[-20, 58, 15], [0, 60, 19], [20, 62, 16], [31, 69, 10]], rear = [[-14, 58, 14], [-38, 56, 9], [-60, 47 + sway * .4, 5.5], [-80, 46 + sway, 3], [-94, 56 + sway * 1.5, 1.5]];
    hind(-6, 54, Math.PI, .55, { r: 15, stride: 10 }); arm(26, 56, .6, { long: .62, claws: 4 }); hive(-12, 80);
    mass([rear, back]); tail(rear, { blade: 12, hooks: 4 }); ribs(back, 14, 34, 8); cable([[-26, 66], [-6, 73], [16, 74], [30, 77]]); frill(35, 78, 40, 1, 1.35, 1.5); head({ x: 36, y: 77, a: -.12, back: 22, front: 30, high: 14, teeth: 11, small: 1.4 }); hind(-14, 54, 0, 1, { r: 17, stride: 10 }); arm(30, 58, 1, { long: .7, claws: 5 }); return;
  }
  if (plan === 'warrior') { // the plain organism of the living world, no dinosaur in it
    const back = [[-9, 48, 7], [-4, 58, 7], [5, 70, 9.5], [12, 78, 6]], rear = [[-9, 48, 6], [-26, 40, 4], [-44, 42 + sway, 3], [-60, 58 + sway * 1.4, 1.6]];
    hind(-6, 46, Math.PI, .55, { r: 7.5 }); arm(8, 72, .6, { long: 1.25 }); tubes([[-1, 70, 17], [3, 75, 19], [7, 79, 18]]); mass([rear, back]); tail(rear, { blade: 14 }); ribs(back, 16, 34, 6); head({ x: 17, y: 82, a: -.18, back: 24, front: 15, high: 9, teeth: 7 }); hind(-9, 46, 0, 1, { r: 8.5 }); arm(6, 72, 1, { long: 1.35 }); return;
  }
  if (plan === 'horns') { // triceratops
    const back = [[-34, 42, 13], [-14, 48, 19], [10, 45, 18], [26, 45, 13]], rear = [[-34, 42, 11], [-52, 36, 6], [-68, 25 + sway * .5, 3], [-82, 22 + sway, 1.4]];
    post(-26, 34, Math.PI, .55, { r: 9.5 }); post(20, 32, 0, .55, { r: 8 }); mass([rear, back]); tail(rear, { blade: 13 }); wet ? ribs(back, 12, 32, 8) : spots(back, 4, 34, 7);
    if (wet) tubes([[-14, 64, 16], [-4, 65, 18], [6, 63, 16]]); frill(33, 52, 31); horn([[40, 55], [54, 72], [76, 80], [60, 66], [47, 51]], wet ? '#8d958f' : BONE, .75); head({ x: 34, y: 46, a: -.34, back: wet ? 15 : 0, front: 25, high: 13, teeth: 7, beak: healthy }); horn([[36, 55], [48, 75], [70, 86], [55, 69], [45, 51]], wet ? '#a9b1ab' : BONE); horn([[50, 45], [59, 58], [57, 41]], wet ? '#a9b1ab' : BONE);
    post(-32, 36, 0, 1, { r: 11 }); post(15, 34, Math.PI, 1, { r: 9 }); return;
  }
  if (plan === 'sail') { // spinosaur: low, long crocodile snout, acid behind the sail
    const back = [[-20, 50, 10], [-2, 54, 13], [16, 56, 11], [29, 66, 7], [36, 76, 5.5]], rear = [[-20, 50, 9], [-42, 47, 6.5], [-62, 42 + sway * .5, 4], [-86, 44 + sway, 1.6]];
    hind(-10, 47, Math.PI, .55, { r: 9.5 }); arm(18, 52, .6, { long: 1.1, claws: 8 }); fan([[-28, 56], [-19, 60], [-9, 64], [1, 66], [11, 66], [20, 66]], [12, 27, 36, 38, 30, 15], healthy ? mark : '#8f9c3a', { torn: wet });
    mass([rear, back]); tail(rear, { blade: 13 }); wet ? ribs(back, 10, 24, 6) : spots(back, 4, 26, 7); if (wet) { for (const [x, y, r] of [[29, 60, 3], [33, 67, 2.4], [25, 54, 2.4]]) { ctx.fillStyle = `rgba(158,186,70,${windup ? .95 : .5 + breath * .1})`; ctx.beginPath(); ctx.arc(X(x), Y(y), r * s * (windup ? 1.25 : 1), 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(10,16,4,.7)'; ctx.lineWidth = Math.max(.6, s * .7); ctx.stroke(); } }
    head({ x: 39, y: 79, a: -.16, back: wet ? 22 : 0, front: 33, high: 9, teeth: 13 }); hind(-14, 47, 0, 1, { r: 11 }); arm(15, 52, 1, { long: 1.2, claws: 9 }); return;
  }
  if (plan === 'wings') { // pterosaur standing on its folded wings
    const air = windup || run, lift = air ? 26 + Math.sin(time * 11) * 10 : 0, back = [[-22, 42, 6.5], [-6, 50, 9.5], [8, 58, 9], [16, 70, 4.5], [22, 80, 4.2]], rear = wet ? [[-22, 42, 5], [-40, 34, 3], [-58, 34 + sway, 2.2], [-74, 46 + sway * 1.4, 1.3]] : [[-22, 42, 4.5], [-34, 36, 1.6]];
    const wing = (k, off) => { const root = [8 + off, 60], wrist = air ? [-6 + off, 82 + lift * .5] : [24 + off, 30], tip = air ? [-74 + off, 74 + lift] : [-46 + off, 84], mid = [root[0] * .3 + wrist[0] * .3 + tip[0] * .4, air ? 60 + lift * .3 : 50], low = [-26 + off, 36], P = q => [X(q[0]), Y(q[1])];
      ctx.fillStyle = toneV188(healthy ? mark : tint, (healthy ? 1.5 : .85) * k, .93); ctx.beginPath(); ctx.moveTo(...P(root)); ctx.lineTo(...P(wrist)); ctx.lineTo(...P(tip)); ctx.quadraticCurveTo(...P([mid[0] - 6, mid[1] + 2]), ...P(low)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(3,5,6,.7)'; ctx.lineWidth = Math.max(.7, s); ctx.stroke();
      for (let i = 1; i < 6; i++) { const t = i / 6, e = [tip[0] + (low[0] - tip[0]) * t, tip[1] + (low[1] - tip[1]) * t - Math.sin(t * Math.PI) * 6]; arc(wrist, [(wrist[0] + e[0]) / 2 - 3, (wrist[1] + e[1]) / 2 + 6], e, toneV188(tint, (wet ? 1.7 : .7) * k, .5), .9); }
      mass([[[...root, 4.4], [(root[0] + wrist[0]) / 2 - 2, (root[1] + wrist[1]) / 2 + 1, 3.4], [...wrist, 2.9]], [[...wrist, 2.7], [(wrist[0] + tip[0]) / 2, (wrist[1] + tip[1]) / 2 + 3, 1.7], [...tip, .5]]], k); if (!air) { mass([[[...wrist, 2.8], [wrist[0] + 1, 14, 2], [wrist[0] + 3, 3, 1.9]]], k); for (const d of [0, 2.4]) claw(wrist[0] + 3 + d, 2.4, 6, 1.6, k); } else for (const d of [0, 3]) claw(wrist[0] + d, wrist[1] + 1, 7, 4, k); };
    wing(.55, 5); post(-16, 36, Math.PI, .55, { r: 5, bend: 5 }); mass([rear, back]); if (wet) { tail(rear, { blade: 13, hooks: 2.4 }); ribs(back, 10, 24, 6); } else spots(back, 4, 22, 5); head({ x: 25, y: 84, a: -.2, back: wet ? 34 : 4, front: 32, high: 8, teeth: 10, beak: healthy }); if (healthy) horn([[22, 88], [-8, 106], [16, 84]], mark, 1.4); post(-19, 37, 0, 1, { r: 5.5, bend: 5 }); wing(1, 0); return;
  }
  if (plan === 'spikes') { // ankylosaur: a low shield, digging arms, a mace
    const back = [[-32, 32, 12], [-10, 38, 18], [14, 36, 17], [30, 32, 10]], rear = [[-32, 32, 10], [-50, 28, 6], [-68, 27 + sway * .5, 4.4], [-82, 31 + sway, 4]];
    post(-26, 24, Math.PI, .55, { r: 8 }); post(24, 24, 0, .55, { r: 7.5, foot: 5 }); mass([rear, back]); tail(rear, { blade: 0, hooks: 5 }); mass([[[-81, 31 + sway, 6.5], [-90, 33 + sway, 7]]], 1.05); for (const [a, b] of [[-97, 45], [-103, 33], [-96, 22], [-84, 45]]) horn([[-89 - 3, 33 + sway + 3], [a, b + sway], [-89 + 3, 33 + sway - 3]], wet ? '#8b938d' : BONE);
    const at = along(back, 40); for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) { const [x, y, r] = at[3 + i * 4 + row], v = y + r * (.86 - row * .42), k = (row ? 5.5 : 12) * (.6 + r / 40); horn([[x - 3.6, v - 1], [x - 4.5 - row, v + k], [x + 3.4, v - 1]], wet ? tint : BONE, wet ? 1.3 : .85); }
    if (wet) ribs(back, 16, 32, 5); head({ x: 33, y: 33, a: -.2, back: wet ? 20 : 0, front: 20, high: 10.5, teeth: 7, beak: healthy }); post(-31, 25, 0, 1, { r: 9 }); post(18, 26, Math.PI, 1, { r: 9, foot: 6 }); for (const d of [0, 5, 10]) horn([[25 + d, 5], [31 + d, 6], [40 + d, .4], [30 + d, 1.4]], wet ? '#b3bbb5' : '#5b4a34'); return;
  }
  if (plan === 'fin') { // mosasaur that can drag itself ashore: paddles, dorsal fin, fluke
    const wave = Math.sin(time * (run ? 8 : 2)) * (run ? 5 : 2), back = [[-30, 26, 9], [-10, 28, 13], [12, 29, 13], [28, 33, 9], [36, 37, 7]], rear = [[-30, 26, 8.5], [-50, 24 + wave * .4, 5.5], [-70, 29 + wave, 3.6], [-84, 37 + wave * 1.5, 2]];
    post(-22, 20, Math.PI, .55, { r: 6, web: true, foot: 4 }); post(18, 20, 0, .55, { r: 6.5, web: true, foot: 6 }); const end = [-82, 36 + wave * 1.5]; for (const [a, b] of [[-108, 66], [-104, 16]]) horn([[end[0] + 6, end[1] + (b > 36 ? 3 : -3)], [a + 8, b + wave * 1.5], [a, b + wave * 1.5 - 2], [end[0] - 9, end[1]]], tint, 1.2);
    fan([[-22, 34], [-13, 38], [-3, 40], [7, 41], [16, 41]], [9, 21, 25, 18, 7], healthy ? mark : '#4fa3ad', { torn: wet, lean: -8 }); mass([rear, back]); tail(rear, { blade: 0, hooks: 3.2 }); wet ? ribs(back, 10, 28, 7) : spots(back, 3, 32, 8); for (let i = 0; i < 4; i++) arc([25 + i * 2.8, 38 + i], [23.5 + i * 2.8, 33 + i], [26 + i * 2.8, 28 + i], wet ? toneV188('#7fe0e0', 1, .55) : 'rgba(12,28,28,.7)', 1.2); // gills
    head({ x: 38, y: 39, a: -.06, back: wet ? 24 : 0, front: 35, high: 9.5, teeth: 13 }); post(-26, 21, 0, 1, { r: 7, web: true, foot: 4 }); post(13, 22, Math.PI, 1, { r: 7.5, web: true, foot: 7 }); return;
  }
  if (plan === 'plates') { // stegosaur: high hips, two rows of plates, four tail spikes
    const back = [[-34, 46, 13], [-14, 54, 18], [10, 44, 16], [27, 34, 9], [38, 31, 6]], rear = [[-34, 46, 11], [-54, 46, 6.5], [-72, 50 + sway * .5, 4], [-88, 58 + sway, 2.4]], at = along(back, 40);
    post(-24, 42, Math.PI, .55, { r: 9 }); post(18, 28, 0, .55, { r: 7 }); const row = (dx, k) => { for (let i = 0; i < 7; i++) { const [x, y, r] = at[1 + i * 5]; plate(x + dx, y + r * .8, 13 + Math.sin((i + 1) / 8 * Math.PI) * 17, 12, k); } const far = along(rear, 10); for (const i of [2, 4, 6]) plate(far[i][0] + dx, far[i][1] + far[i][2] * .7, 12 - i, 8, k); }; row(-5, .6); mass([rear, back]); tail(rear, { blade: 0, hooks: 0 }); wet ? ribs(back, 12, 28, 7) : spots(back, 4, 30, 7); row(0, 1);
    for (const [a, b, c] of [[-88, 57, .7], [-80, 54, .7], [-91, 59, 1], [-83, 55, 1]]) horn([[a - 2.4, b + sway - 1], [a - 15, b + sway + 19 * c], [a + 2.4, b + sway + 1]], wet ? '#a9b1ab' : BONE, c); head({ x: 40, y: 32, a: -.16, back: wet ? 21 : 0, front: healthy ? 16 : 20, high: healthy ? 7 : 8.5, teeth: 7, beak: healthy }); post(-30, 44, 0, 1, { r: 11 }); post(13, 30, Math.PI, 1, { r: 8 }); return;
  }
  { // dromaeosaur
    const back = [[-20, 57, 8], [-4, 60, 10.5], [11, 62, 10], [21, 71, 5.6], [27, 82, 5]], rear = [[-20, 57, 7], [-42, 58, 4.6], [-64, 60 + sway * .6, 3], [-88, 68 + sway * 1.4, 1.4]];
    hind(-9, 53, Math.PI, .55, { r: 10, sickle: true }); arm(13, 59, .6, { long: 1.05, claws: 7 }); if (wet) tubes([[-3, 67, 17], [4, 69, 19], [11, 71, 18]]); mass([rear, back]); tail(rear, { blade: 15 }); wet ? ribs(back, 10, 24, 7) : spots(back, 3, 25, 8); if (wet) cable([[8, 66], [17, 72], [23, 81]]);
    head({ x: 30, y: 86, a: -.2, back: wet ? 33 : 0, front: 27, high: 9.5, teeth: 10 }); if (healthy) for (let i = 0; i < 4; i++) horn([[19 + i * 2.4, 78 + i * 4], [9 + i * 2, 84 + i * 5], [22 + i * 2, 82 + i * 4]], mark, 1.3); hind(-12, 53, 0, 1, { r: 11.5, sickle: true }); arm(10, 59, 1, { long: 1.15, claws: 8 });
  }

  function hive(x, y) { // resin mound with its open cells, held by cords
    mass([[[x - 28, y - 7, 9], [x - 16, y + 3, 15], [x + 2, y + 9, 18], [x + 18, y + 1, 12]], [[x - 18, y + 8, 6], [x - 23, y + 20, 3]], [[x - 3, y + 18, 7], [x - 5, y + 30, 3]], [[x + 10, y + 12, 6], [x + 14, y + 21, 2.6]]], .72); for (const [a, b, r] of [[-24, 0, 4.4], [-14, 8, 5.4], [-1, 15, 5.8], [11, 9, 5], [-3, 4, 4.8], [20, 1, 4]]) { ctx.fillStyle = '#080507'; ctx.beginPath(); ctx.arc(X(x + a), Y(y + b), r * s, 0, TAU); ctx.fill(); ctx.strokeStyle = toneV188(tint, 1.5, .8); ctx.lineWidth = Math.max(.8, 1.1 * s); ctx.stroke(); ctx.fillStyle = `rgba(196,124,62,${.55 + breath * .12})`; ctx.beginPath(); ctx.arc(X(x + a), Y(y + b - r * .22), r * .58 * s, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,214,150,.55)'; ctx.fillRect(X(x + a - r * .2), Y(y + b + r * .2), r * .3 * s, r * .3 * s); }
    for (const [a, b] of [[-27, -20], [-12, -28], [8, -27], [22, -18]]) arc([x + a * .8, y - 4], [x + a * 1.1, y - 12], [x + a, y + b], toneV188(tint, 1.5, .7), 1.6);
  }
  function organ() { // nest, organ or planetary core: a living sac in its resin, never an animal
    const w = actor.w / s, big = plan === 'core', k = 1 + Math.sin(time * 2.2) * .02, flesh = big ? '#7a4a52' : '#80505c', body = (points, c, layers = HIDE) => fleshGroupV188(ctx, points.map(px), c, { layers });
    body([-1, -.6, .6, 1].map(d => [[d * w * .22, 46, w * .1], [d * w * .5, 20, w * .06], [d * w * .74, 1.5, w * .025]]).concat(big ? [-.9, -.35, .3, .85].map(d => [[d * w * .3, 72, w * .06], [d * w * .55, 96, w * .035], [d * w * .72, 118, w * .012]]) : []), '#3d3338', WET);
    ctx.save(); ctx.scale(k, k); body([[[0, w * .3, w * .3], [0, 46, w * .46], [0, 68, w * .38], [0, 84, w * .18]]], flesh); for (let i = 0; i < 9; i++) { const d = (i - 4) / 4; arc([d * w * .1, 92], [d * w * .6, 58], [d * w * .3, 14], 'rgba(58,14,26,.55)', 1.8 - Math.abs(d)); }
    ctx.fillStyle = '#1d070c'; polygonV188(ctx, [[X(-w * .15), Y(88)], [0, Y(95)], [X(w * .15), Y(88)], [0, Y(83)]]); ctx.fill(); for (const [a, b] of [[-.2, .02], [.2, -.02], [-.09, .12], [.09, -.12]]) horn([[a * w - b * w, 82], [a * w * 1.5, 99 - Math.abs(b) * 30], [a * w * .55, 91]], '#8d5a5e', 1 - Math.abs(b));
    if (big) for (const [a, b, r] of [[-.2, 58, 7], [.18, 66, 5.5], [.1, 38, 8], [-.24, 34, 5]]) { ctx.fillStyle = '#160609'; ctx.beginPath(); ctx.arc(X(a * w), Y(b), r * s, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(236,120,72,${windup ? .95 : .55 + Math.sin(time * 2.2) * .2})`; ctx.beginPath(); ctx.arc(X(a * w), Y(b), r * .62 * s, 0, TAU); ctx.fill(); } ctx.restore();
  }
}
const shade = (color, k) => [1, 3, 5].map(i => Math.min(255, parseInt(color.slice(i, i + 2), 16) * k));
/** n + 1 stations on the smooth line through [x, y, r]: position, radius and upward normal. */
function along(points, n) {
  const last = points.length - 1, get = i => points[Math.max(0, Math.min(last, i))], out = [];
  for (let i = 0; i <= n; i++) { const p = i / n * last, b = Math.min(last - 1, Math.floor(p)), t = p - b, f = j => .5 * (2 * get(b)[j] + (get(b + 1)[j] - get(b - 1)[j]) * t + (2 * get(b - 1)[j] - 5 * get(b)[j] + 4 * get(b + 1)[j] - get(b + 2)[j]) * t * t + (3 * get(b)[j] - get(b - 1)[j] - 3 * get(b + 1)[j] + get(b + 2)[j]) * t * t * t); out.push([f(0), f(1), Math.max(.4, f(2)), 0, 1]); }
  out.forEach((q, i) => { const u = out[Math.max(0, i - 1)], v = out[Math.min(n, i + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, flip = v[0] < u[0] ? -1 : 1; q[3] = -(v[1] - u[1]) / d * flip; q[4] = (v[0] - u[0]) / d * flip; }); return out;
}
