// V188 — painters of the models drawn by code (owner request 2026-12-22: better models, no paid image).
// One light for all: from the upper left, cool rim, warm bounce. Every painter takes a Canvas 2D context
// and world coordinates and keeps the outline, the size and the anchor of the model it replaces.
import { currentLanguageV185 } from './i18n-v185.js';

const TAU = Math.PI * 2, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const rgb = value => { if (Array.isArray(value)) return value; const n = parseInt(String(value).slice(1), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const toneV188 = (color, k = 1, a = 1) => { const c = rgb(color); return `rgba(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0},${a})`; };
/** Vertical metal or armour gradient; a flat colour where the context has none (tests, old browsers). */
export function sheenV188(ctx, x0, y0, x1, y1, color, stops = [[0, 1.55], [.18, 1.12], [.62, .82], [1, .42]]) {
  const g = ctx.createLinearGradient?.(x0, y0, x1, y1); if (!g?.addColorStop) return toneV188(color); for (const [at, k] of stops) g.addColorStop(at, toneV188(color, k)); return g;
}
export function polygonV188(ctx, points) { ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
/** A bevelled plate: body, lit upper edge, dark lower edge. */
export function plateV188(ctx, x, y, w, h, color, { bevel = 2, outline = true } = {}) {
  ctx.fillStyle = sheenV188(ctx, 0, y, 0, y + h, color, [[0, 1.2], [.5, .95], [1, .66]]); ctx.fillRect(x, y, w, h); ctx.fillStyle = toneV188(color, 1.75, .75); ctx.fillRect(x, y, w, Math.min(bevel, h)); ctx.fillRect(x, y, Math.min(1, w), h);
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y + h - bevel, w, bevel); ctx.fillRect(x + w - 1, y, 1, h); if (outline) { ctx.strokeStyle = 'rgba(4,6,7,.85)'; ctx.lineWidth = 1; ctx.strokeRect(x - .5, y - .5, w + 1, h + 1); }
}
export function boltsV188(ctx, points, r = 1.3) { for (const [x, y] of points) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - r + .6, y - r + .8, r * 2, r * 2); ctx.fillStyle = 'rgba(190,200,196,.5)'; ctx.fillRect(x - r, y - r, r * 2 - .6, r * 2 - .6); } }
function glow(ctx, x, y, r, color, alpha) { const g = ctx.createRadialGradient?.(x, y, .5, x, y, r); if (!g?.addColorStop) return; g.addColorStop(0, toneV188(color, 1, alpha)); g.addColorStop(1, toneV188(color, 1, 0)); const old = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = old; }

/** Road wheel of an armoured vehicle: tyre with its lugs, rim, hub and bolts, centre (x, y). */
export function wheelV188(ctx, x, y, r, turn = 0) {
  ctx.fillStyle = '#0b0c0b'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#23261f';
  for (let i = 0; i < 18; i++) { const a = turn + i / 18 * TAU, c = Math.cos(a), s = Math.sin(a), b = .085; ctx.beginPath(); ctx.moveTo(x + Math.cos(a - b) * r, y + Math.sin(a - b) * r); ctx.lineTo(x + Math.cos(a + b) * r, y + Math.sin(a + b) * r); ctx.lineTo(x + c * r * .82 - s * r * .06, y + s * r * .82 + c * r * .06); ctx.lineTo(x + c * r * .82 + s * r * .06, y + s * r * .82 - c * r * .06); ctx.fill(); }
  const g = ctx.createRadialGradient?.(x - r * .25, y - r * .35, r * .1, x, y, r * .78); if (g?.addColorStop) { g.addColorStop(0, '#33372f'); g.addColorStop(1, '#141612'); } ctx.fillStyle = g?.addColorStop ? g : '#22251f'; ctx.beginPath(); ctx.arc(x, y, r * .79, 0, TAU); ctx.fill();
  ctx.fillStyle = sheenV188(ctx, 0, y - r * .5, 0, y + r * .5, '#59604f'); ctx.beginPath(); ctx.arc(x, y, r * .5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#0c0e0a'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = sheenV188(ctx, 0, y - r * .22, 0, y + r * .22, '#3d4337'); ctx.beginPath(); ctx.arc(x, y, r * .22, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = turn + i / 6 * TAU; ctx.fillStyle = '#12140f'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * .36, y + Math.sin(a) * r * .36, r * .055, 0, TAU); ctx.fill(); }
}

/** Service hatch used by contacts coming from the rear plane: a heavy frame set in a base, its leaf slid aside. */
export function drawRearHatchV188(ctx, { x, y, w, h }, { open = false, rock = false } = {}) {
  ctx.save(); const steel = '#4c565a', m = 9;
  if (rock) { ctx.fillStyle = sheenV188(ctx, 0, y - 16, 0, y + h, '#4d4238', [[0, 1.2], [.4, .75], [1, .4]]); polygonV188(ctx, [[x - 34, y + h + 3], [x - 27, y + h * .55], [x - 17, y + h * .16], [x + 4, y - 13], [x + w * .6, y - 18], [x + w + 12, y - 4], [x + w + 22, y + h * .38], [x + w + 36, y + h + 3]]); ctx.fill(); ctx.strokeStyle = 'rgba(150,130,110,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 17, y + h * .16); ctx.lineTo(x + 4, y - 13); ctx.lineTo(x + w * .6, y - 18); ctx.lineTo(x + w + 12, y - 4); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.moveTo(x - 25, y + h * .6); ctx.lineTo(x - 12, y + h * .72); ctx.moveTo(x + w + 20, y + h * .4); ctx.lineTo(x + w + 12, y + h * .66); ctx.stroke(); }
  const inner = ctx.createLinearGradient?.(0, y, 0, y + h); if (inner?.addColorStop) { inner.addColorStop(0, '#020303'); inner.addColorStop(1, '#10171a'); } ctx.fillStyle = inner?.addColorStop ? inner : '#070a0b'; ctx.fillRect(x + m, y + m, w - m * 2, h - m);
  ctx.fillStyle = 'rgba(120,150,158,.12)'; for (let i = 0; i < 4; i++) ctx.fillRect(x + m + 3 + i * 3, y + h - 6 - i * 5, w - m * 2 - 6 - i * 6, 1.5);
  const leaf = open ? .22 : .46, lw = (w - m * 2) * leaf; for (const side of [0, 1]) { const lx = side ? x + w - m - lw : x + m; plateV188(ctx, lx, y + m, lw, h - m, '#3b4549'); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(lx + lw * .2, y + m + 12, lw * .6, h * .3); ctx.fillRect(lx + lw * .2, y + h * .56, lw * .6, h * .32); }
  plateV188(ctx, x, y, m, h, steel); plateV188(ctx, x + w - m, y, m, h, steel); plateV188(ctx, x - 3, y - 5, w + 6, m + 5, steel); boltsV188(ctx, [[x + 4, y + 26], [x + 4, y + h * .5], [x + 4, y + h - 14], [x + w - 5, y + 26], [x + w - 5, y + h * .5], [x + w - 5, y + h - 14]]);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y + h - 7, w, 5); ctx.clip(); ctx.fillStyle = '#1a1a16'; ctx.fillRect(x, y + h - 7, w, 5); ctx.fillStyle = '#8d742c'; for (let i = -1; i < w / 9; i++) polygonV188(ctx, [[x + i * 9, y + h], [x + i * 9 + 4.5, y + h], [x + i * 9 + 9.5, y + h - 7], [x + i * 9 + 5, y + h - 7]]), ctx.fill(); ctx.restore();
  const lamp = open ? '#ff8a52' : '#6fb9b4'; ctx.fillStyle = lamp; ctx.fillRect(x + w / 2 - 9, y - 1, 18, 3); glow(ctx, x + w / 2, y + 2, open ? 46 : 26, lamp, open ? .5 : .22); ctx.restore();
}

/** Evidence case (to pick up) or residue under a survey lamp (to scan). Same box as before. */
export function drawEvidenceV188(ctx, item, time = 0, calm = false) {
  const { x, y, w, h } = item, scan = Boolean(item.requiresAction), cx = x + w / 2, foot = y + h, pulse = calm ? .7 : .62 + Math.sin(time * 2.6 + x) * .22, light = scan ? '#b6d97c' : '#7fd6c0', english = currentLanguageV185() === 'en'; ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(cx, foot + .5, w * .5, 3, 0, 0, TAU); ctx.fill();
  if (scan) { ctx.fillStyle = '#20241d'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(cx - 15 + i * 6, foot - 2 - i % 2, 5 + i % 3, 2.4 + i % 2 * 1.4, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = toneV188(light, .8, .4 * pulse); for (let i = 0; i < 5; i++) ctx.fillRect(cx - 14 + i * 6.5, foot - 4 - i % 2 * 2, 3, 1); for (const side of [-1, 1]) { ctx.strokeStyle = '#6c746c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx + side * 19, foot); ctx.lineTo(cx + side * 17, foot - 17); ctx.stroke(); plateV188(ctx, cx + side * 17 - 4, foot - 23, 8, 7, '#59625c'); ctx.fillStyle = light; ctx.fillRect(cx + side * 17 - 2.5, foot - 18, 5, 1.6); } glow(ctx, cx, foot - 8, 30, light, .3 * pulse); }
  else { plateV188(ctx, cx - 17, foot - 19, 34, 18, '#59655f'); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(cx - 17, foot - 12, 34, 1.5); plateV188(ctx, cx - 5, foot - 22, 10, 4, '#38413e'); for (const side of [-1, 1]) plateV188(ctx, cx + side * 11 - 2.5, foot - 14, 5, 5, '#8b9288'); boltsV188(ctx, [[cx - 14, foot - 16], [cx + 14, foot - 16], [cx - 14, foot - 4], [cx + 14, foot - 4]], 1); ctx.fillStyle = '#d8b25a'; ctx.fillRect(cx - 13, foot - 8, 10, 3); ctx.fillStyle = light; ctx.fillRect(cx + 4, foot - 8, 7, 2); glow(ctx, cx + 7, foot - 7, 20, light, .36 * pulse); }
  ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(4,8,8,.62)'; const text = scan ? (english ? 'SCAN' : 'SCANNER') : english ? 'EVIDENCE' : 'PREUVE', half = text.length * 2.9 + 4; ctx.fillRect(cx - half, y - 13, half * 2, 12); ctx.fillStyle = toneV188(light, 1.08); ctx.fillText(text, cx, y - 4); ctx.restore();
}

/** Wall power relay: cabinet, cable trunk, breaker and its light. */
export function drawPowerRelayV188(ctx, { x, y, w, h, active }, time = 0, calm = false) {
  const cx = x + w / 2, cw = Math.min(38, w * .74), left = cx - cw / 2, top = y + 2, high = h - 2, on = active ? '#7be39c' : '#ff6a4d', pulse = active || calm ? 1 : .55 + .45 * Math.max(0, Math.sin(time * 4)); ctx.save();
  plateV188(ctx, left, top, cw, high, '#4b5450'); plateV188(ctx, left + 4, top + 5, cw - 8, high * .34, '#2c3432'); ctx.fillStyle = '#0a0f0e'; ctx.fillRect(left + 7, top + 8, cw - 14, high * .34 - 7); ctx.strokeStyle = toneV188(on, .9, .85 * pulse); ctx.lineWidth = 1.2; ctx.beginPath(); const mid = top + 5 + high * .17; for (let i = 0; i <= 8; i++) { const px = left + 8 + i * (cw - 16) / 8, py = mid + (active ? Math.sin(i * 1.5 + (calm ? 0 : time * 6)) * 3.4 : 0); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
  const by = top + high * .46; ctx.fillStyle = '#121716'; ctx.fillRect(cx - 5, by, 10, high * .3); ctx.fillStyle = sheenV188(ctx, 0, by, 0, by + 12, '#b2612f'); ctx.fillRect(cx - 7, active ? by - 1 : by + high * .3 - 7, 14, 8); for (let i = 0; i < 3; i++) { ctx.fillStyle = sheenV188(ctx, left + 5 + i * 9, 0, left + 11 + i * 9, 0, '#2b3130', [[0, .7], [.4, 1.7], [1, .5]]); ctx.fillRect(left + 5 + i * 9, top + high * .82, 6, high * .18); } boltsV188(ctx, [[left + 3, top + 3], [left + cw - 3, top + 3], [left + 3, top + high - 3], [left + cw - 3, top + high - 3]], 1);
  ctx.fillStyle = toneV188(on, 1, pulse); ctx.beginPath(); ctx.arc(cx + cw * .3, by + 4, 2.8, 0, TAU); ctx.fill(); glow(ctx, cx + cw * .3, by + 4, 26, on, .5 * pulse); ctx.restore();
}

/** Lift call post of the vertical levels. */
export function drawLiftPostV188(ctx, x, y, state = 'ready') {
  const on = state === 'blocked' ? '#e5ac67' : '#92d3ba'; ctx.save(); plateV188(ctx, x, y, 22, 48, '#3f4a4d'); plateV188(ctx, x + 3, y + 5, 16, 14, '#1c2527'); ctx.fillStyle = on; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText('E', x + 11, y + 16); for (const [dy, up] of [[27, 1], [38, -1]]) { ctx.fillStyle = '#141b1c'; ctx.beginPath(); ctx.arc(x + 11, y + dy, 5, 0, TAU); ctx.fill(); ctx.fillStyle = on; polygonV188(ctx, [[x + 11, y + dy - 3 * up], [x + 14, y + dy + 2 * up], [x + 8, y + dy + 2 * up]]); ctx.fill(); } glow(ctx, x + 11, y + 14, 22, on, .25); ctx.restore();
}

const soft = (ctx, points, color, width) => { // limb: tapered tube with a dark side and a wet highlight
  for (const [k, w, dy] of [[.45, 1, 0], [1, .74, -.5], [2.3, .2, -1.4]]) { ctx.strokeStyle = toneV188(color, k, k > 2 ? .55 : 1); ctx.lineWidth = Math.max(.8, width * w); ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y + dy * width * .1) : ctx.moveTo(p.x, p.y + dy * width * .1)); ctx.stroke(); }
};
export { soft as limbV188, glow as glowV188 };
