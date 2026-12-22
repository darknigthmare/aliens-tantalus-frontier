// V188 — Crawler body drawn with volume. Apart from crawler-caste-v188.js on purpose: that module enters the replay
// identity of Xeno Trials, and a drawing must not invalidate the replays players have saved.
import { CRAWLER_CASTE_V188 } from './crawler-caste-v188.js';
import { sheenV188, toneV188, limbV188 } from './model-paint-v188.js';

/** Drawn by code for slot `enemy.crawler.body.v188` (no image): a crouched xenomorph on all fours — arched back,
 * high shoulders, an elongated domed head low in front, dorsal tubes, digitigrade hind legs and a long bladed tail.
 * The pose follows the travelled distance (no wall clock); reduced motion keeps the limbs still. Fits the 59 px body
 * height (dorsal tubes excepted). World coordinates; the caller owns the camera. */
export function drawCrawlerBodyV188(ctx, enemy, { reducedMotion = false } = {}) {
  if (!ctx?.save || typeof ctx.beginPath !== 'function' || !enemy) return false;
  const f = enemy.facing < 0 ? -1 : 1, cx = enemy.x + enemy.w / 2, feet = enemy.y + enemy.h, h = enemy.h;
  const L = CRAWLER_CASTE_V188.scale.drawnLength * h / CRAWLER_CASTE_V188.scale.height;
  const lunge = enemy.casteV188?.mode === 'lunge' ? .08 : 0, phase = reducedMotion ? 0 : (Number(enemy.x) || 0) / 18;
  // (along the body in L from the centre, toward the facing; height in h above the feet)
  const P = (u, v) => ({ x: cx + f * u * L, y: feet - v * h });
  const hurt = Number(enemy.hurtClock) > 0, shell = hurt ? '#6d777b' : '#2b3236', far = hurt ? '#4a5155' : '#171b1e', bone = '#b9b29a';
  ctx.save();
  if (!enemy.alive) ctx.globalAlpha = Math.max(.25, Math.min(1, (Number(enemy.deathClock) || 0) / 1.2));
  if (enemy.revealed > 0) { ctx.shadowColor = '#8fe7a8'; ctx.shadowBlur = 16; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const swing = offset => reducedMotion ? 0 : Math.sin(phase + offset) * .07, lift = offset => reducedMotion ? 0 : Math.max(0, Math.cos(phase + offset)) * .06;
  const claws = (at, color, reach) => { ctx.strokeStyle = toneV188(color, 1.5); ctx.lineWidth = Math.max(.9, h * .022); for (const d of [-.6, .1, .8]) { ctx.beginPath(); ctx.moveTo(at.x, at.y); ctx.lineTo(at.x + f * reach * L * (1 + d * .3), at.y + h * .02 * (d + 1)); ctx.stroke(); } };
  const fore = (offset, color, k) => { const s = swing(offset), u = lift(offset), hand = P(.35 + lunge + s, .02 + u);
    limbV188(ctx, [P(.15 + lunge, .74), P(.2 + lunge + s * .3, .56), P(.29 + lunge + s * .6, .4 + u)], color, h * .115 * k); limbV188(ctx, [P(.29 + lunge + s * .6, .4 + u), P(.32 + lunge + s, .18 + u), hand], color, h * .07 * k); claws(hand, color, .05); };
  const hind = (offset, color, k) => { const s = swing(offset), u = lift(offset), foot = P(-.2 + s, .015 + u);
    limbV188(ctx, [P(-.24, .6), P(-.09 + s * .5, .42 + u * .5)], color, h * .16 * k); limbV188(ctx, [P(-.09 + s * .5, .42 + u * .5), P(-.27 + s, .2 + u)], color, h * .085 * k); limbV188(ctx, [P(-.27 + s, .2 + u), foot], color, h * .06 * k); claws(foot, color, .045); };
  // Far limbs, then the segmented tail that thins towards its blade.
  fore(Math.PI, far, .9); hind(0, far, .9);
  const wave = reducedMotion ? 0 : Math.sin(phase * .5) * .06, tail = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = (1 - t) ** 2, c = 2 * t * (1 - t), e = t * t; tail.push(P(a * -.28 + c * -.66 + e * -.93, a * .64 + c * (1.02 + wave * .5) + e * (.5 + wave))); }
  for (let i = 0; i < 16; i++) limbV188(ctx, [tail[i], tail[i + 1]], shell, h * (.12 - i * .0058)); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; for (let i = 1; i < 15; i++) { const p = tail[i], q = tail[i + 1], n = Math.hypot(q.x - p.x, q.y - p.y) || 1, r = h * (.058 - i * .0028); ctx.beginPath(); ctx.moveTo(p.x - (q.y - p.y) / n * r, p.y + (q.x - p.x) / n * r); ctx.lineTo(p.x + (q.y - p.y) / n * r, p.y - (q.x - p.x) / n * r); ctx.stroke(); }
  const tip = tail[16], blade = [tip, P(-.99, .5 + wave), P(-1.06, .36 + wave), P(-.96, .43 + wave)]; ctx.fillStyle = sheenV188(ctx, tip.x, tip.y - h * .1, tip.x, tip.y + h * .14, '#6d7a7e'); ctx.beginPath(); blade.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill();
  // Dorsal tubes behind the ridge, swept back.
  for (const [u, v] of [[-.07, .9], [.01, .95], [.09, .94], [.15, .9]]) { const a = P(u, v), c = P(u - .035, v + .13), e = P(u - .12, v + .15); limbV188(ctx, [a, c, e], shell, h * .058); ctx.fillStyle = '#07090a'; ctx.beginPath(); ctx.ellipse(e.x, e.y, h * .022, h * .026, 0, 0, Math.PI * 2); ctx.fill(); }
  // Body: narrow waist, deep chest, arched back; ribs and spine under a wet carapace.
  const body = () => { const at = P(-.33, .62); ctx.beginPath(); ctx.moveTo(at.x, at.y); for (const [c, e] of [[P(-.27, .82), P(-.1, .87)], [P(.06, 1), P(.2 + lunge, .93)], [P(.31 + lunge, .88), P(.31 + lunge, .74)], [P(.28 + lunge, .52), P(.14, .47)], [P(-.02, .5), P(-.1, .57)], [P(-.2, .5), P(-.33, .62)]]) ctx.quadraticCurveTo(c.x, c.y, e.x, e.y); ctx.closePath(); };
  const top = P(0, 1).y, low = P(0, .46).y; body(); ctx.fillStyle = sheenV188(ctx, 0, top, 0, low, shell, [[0, 2.1], [.14, 1.35], [.45, .8], [1, .3]]); ctx.fill(); ctx.save(); body(); ctx.clip();
  for (let i = 0; i < 7; i++) { const u = -.08 + i * .052 + lunge * .6, a = P(u, .88 + Math.sin(i * .5) * .03), c = P(u + .05, .68), e = P(u - .01, .49); for (const [color, dx, lw] of [['rgba(0,0,0,.62)', 0, h * .036], [toneV188(shell, 2.2, .5), f * -1.4, h * .014]]) { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a.x + dx, a.y); ctx.quadraticCurveTo(c.x + dx, c.y, e.x + dx, e.y); ctx.stroke(); } }
  ctx.restore(); for (let i = 0; i < 9; i++) { const u = -.27 + i * .055, p = P(u, .76 + Math.sin((i + 1) / 10 * Math.PI * .8) * .2); ctx.fillStyle = toneV188(shell, 1.7); ctx.beginPath(); ctx.ellipse(p.x, p.y, h * .035, h * .024, f * -.3, 0, Math.PI * 2); ctx.fill(); }
  // Neck, long smooth dome with its glassy reflection, jaw and teeth.
  limbV188(ctx, [P(.27 + lunge, .8), P(.36 + lunge, .73)], shell, h * .15); const head = () => { const a = P(.24 + lunge, .87), order = [[P(.36 + lunge, .99), P(.5 + lunge, .84)], [P(.585 + lunge, .74), P(.575 + lunge, .64)], [P(.52 + lunge, .6), P(.45 + lunge, .64)], [P(.33 + lunge, .7), P(.24 + lunge, .87)]]; ctx.beginPath(); ctx.moveTo(a.x, a.y); for (const [c, e] of order) ctx.quadraticCurveTo(c.x, c.y, e.x, e.y); ctx.closePath(); };
  head(); ctx.fillStyle = sheenV188(ctx, 0, P(0, .95).y, 0, P(0, .6).y, shell, [[0, 2.4], [.2, 1.3], [.55, .7], [1, .34]]); ctx.fill(); ctx.strokeStyle = 'rgba(3,5,6,.8)'; ctx.lineWidth = 1; ctx.stroke(); ctx.strokeStyle = 'rgba(214,232,238,.72)'; ctx.lineWidth = h * .022; ctx.beginPath(); { const a = P(.31 + lunge, .885), c = P(.4 + lunge, .9), e = P(.5 + lunge, .79); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.x, c.y, e.x, e.y); } ctx.stroke();
  const gape = lunge ? .05 : .015; limbV188(ctx, [P(.44 + lunge, .62), P(.54 + lunge, .58 - gape)], shell, h * .05); ctx.strokeStyle = bone; ctx.lineWidth = Math.max(.8, h * .014); for (let i = 0; i < 5; i++) { const u = .475 + i * .02 + lunge, a = P(u, .635 + i * .002), e = P(u + .004, .6); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(e.x, e.y); ctx.stroke(); }
  // Near limbs over the body.
  hind(Math.PI, shell, 1); fore(0, shell, 1);
  ctx.restore();
  if (enemy.alive && enemy.alert) {
    ctx.fillStyle = '#2b1616'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w, 4);
    ctx.fillStyle = '#be5551'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w * (enemy.health / Math.max(1, enemy.maxHealth)), 4);
  }
  return true;
}
