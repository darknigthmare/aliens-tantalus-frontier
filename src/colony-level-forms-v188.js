// V188 — drawn forms of the colony street places (bible §43.3), replacing the flat boxes: painted steel, seams, bolts, wear and
// light from above, in the palette of the street template. No picture is generated; the two doctors use their committed figures.
import { drawSteelSkinV188, drawSurroundV188 } from './level-slot-pictures-v188.js';
import { PROLOGUE_ART_V188, PROLOGUE_ART_SOURCE_RECTS_V188, PROLOGUE_ART_ANCHORS_V188 } from './prologue-art-v188.js';
export const STEEL = Object.freeze({ hi: '#4c5558', mid: '#343c3f', lo: '#1f2527', edge: '#101415' });
export const shade = (ctx, x, y, w, h, top, bottom) => { const g = ctx.createLinearGradient?.(0, y, 0, y + h); if (g?.addColorStop) { g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; } else ctx.fillStyle = top; ctx.fillRect(x, y, w, h); };
/** One plate: lit upper edge, dark lower edge, bolts at the corners. */
export function steelPlateV188(ctx, x, y, w, h, { top = STEEL.mid, bottom = STEEL.lo, bolts = true } = {}) {
  shade(ctx, x, y, w, h, top, bottom); drawSteelSkinV188(ctx, x, y, w, h);
  ctx.fillStyle = 'rgba(190,206,204,.22)'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x + w - 1, y, 1, h);
  if (bolts && w > 14 && h > 14) for (const [bx, by] of [[4, 4], [w - 5, 4], [4, h - 5], [w - 5, h - 5]]) { ctx.fillStyle = '#0d1112'; ctx.fillRect(x + bx - 1, y + by - 1, 3, 3); ctx.fillStyle = '#6d797b'; ctx.fillRect(x + bx - 1, y + by - 1, 2, 1); }
}
/** Fixed wear: streaks under the seams and a dirty foot. Same marks on every frame. */
export function wear(ctx, x, y, w, h, seed = 1) {
  for (let i = 0; i < w / 14; i++) { const n = ((i + 1) * 7919 * seed) % 997 / 997, sx = x + n * (w - 3); ctx.fillStyle = i % 3 ? 'rgba(10,8,6,.16)' : 'rgba(122,72,38,.18)'; ctx.fillRect(sx, y + h * (.1 + .5 * ((i * 37) % 10) / 10), 1 + i % 2, h * (.15 + .25 * n)); }
  const g = ctx.createLinearGradient?.(0, y + h - 22, 0, y + h); if (g?.addColorStop) { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,5,4,.6)'); ctx.fillStyle = g; ctx.fillRect(x, y + h - 22, w, 22); }
}
export const lamp = (ctx, x, y, r, rgb, a = .5) => { const g = ctx.createRadialGradient?.(x, y, 0, x, y, r); if (!g?.addColorStop) return; g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
export const hazard = (ctx, x, y, w, h) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#16171a'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#b98f2f'; for (let i = -h; i < w; i += 12) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 6, y + h); ctx.lineTo(x + i + 6 + h, y); ctx.lineTo(x + i + h, y); ctx.fill(); } ctx.restore(); };

const FORMS = {
  'colony-infirmary-front'(ctx, x, y, w, h) {
    // A colony module: painted panels gone grey, a long window with the lit ward behind, a sliding door.
    const col = w / 4;
    for (let i = 0; i < 4; i++) { steelPlateV188(ctx, x + i * col, y + 8, col, h * .58, { top: '#7c8580', bottom: '#5b6460' }); steelPlateV188(ctx, x + i * col, y + 8 + h * .58, col, h * .42 - 8, { top: '#4f5a56', bottom: '#2d3532' }); }
    steelPlateV188(ctx, x - 4, y, w + 8, 9, { top: '#3f484a', bottom: '#23292b', bolts: false });
    ctx.fillStyle = '#8d2f2a'; ctx.fillRect(x, y + 8 + h * .58 - 3, w, 4);
    ctx.fillStyle = '#c9cfc7'; ctx.fillRect(x + 14, y + 16, 34, 34); ctx.fillStyle = '#a5322c'; ctx.fillRect(x + 19, y + 29, 24, 8); ctx.fillRect(x + 27, y + 21, 8, 24);
    const wx = x + 62, wy = y + 24, ww = w - 82, wh = 46;
    ctx.fillStyle = STEEL.edge; ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6); shade(ctx, wx, wy, ww, wh, '#8fa79a', '#3f5450');
    ctx.fillStyle = 'rgba(20,28,27,.75)'; for (const bx of [10, 62]) { ctx.fillRect(wx + bx, wy + 32, 40, 4); ctx.fillRect(wx + bx, wy + 26, 9, 6); ctx.fillRect(wx + bx + 2, wy + 36, 3, 10); ctx.fillRect(wx + bx + 35, wy + 36, 3, 10); }
    ctx.fillRect(wx + 54, wy + 4, 2, 30); ctx.fillRect(wx + 51, wy + 6, 8, 11);
    ctx.fillStyle = 'rgba(235,250,240,.7)'; ctx.fillRect(wx + 14, wy + 3, 32, 2); ctx.fillRect(wx + 72, wy + 3, 32, 2);
    ctx.fillStyle = STEEL.edge; ctx.fillRect(wx + ww / 2 - 1, wy, 3, wh); ctx.fillStyle = 'rgba(220,240,235,.12)'; ctx.beginPath(); ctx.moveTo(wx + 8, wy + wh); ctx.lineTo(wx + 30, wy); ctx.lineTo(wx + 42, wy); ctx.lineTo(wx + 20, wy + wh); ctx.fill();
    wear(ctx, x, y + 8, w, h - 8, 3); lamp(ctx, wx + ww / 2, wy + wh, 74, '170,215,195', .16);
  },
  'colony-north-airlock'(ctx, x, y, w, h) {
    steelPlateV188(ctx, x, y, w, h, { top: STEEL.hi, bottom: STEEL.lo }); hazard(ctx, x + 8, y + 5, w - 16, 6);
    ctx.fillStyle = STEEL.edge; ctx.fillRect(x + 9, y + 14, w - 18, h - 14);
    const half = (w - 22) / 2; for (const dx of [11, 12 + half]) { steelPlateV188(ctx, x + dx, y + 16, half - 1, h - 16, { top: '#454e50', bottom: '#23292b' }); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + dx + 5, y + 58, half - 11, 3); ctx.fillRect(x + dx + 5, y + 92, half - 11, 3); }
    ctx.fillStyle = '#0a0f10'; ctx.fillRect(x + w / 2 - 9, y + 28, 18, 16); ctx.fillStyle = 'rgba(120,160,170,.35)'; ctx.fillRect(x + w / 2 - 7, y + 30, 14, 12);
    ctx.strokeStyle = '#899395'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + w / 2, y + 76, 9, 0, Math.PI * 2); ctx.moveTo(x + w / 2 - 9, y + 76); ctx.lineTo(x + w / 2 + 9, y + 76); ctx.moveTo(x + w / 2, y + 67); ctx.lineTo(x + w / 2, y + 85); ctx.stroke();
    wear(ctx, x, y + 12, w, h - 12, 5); ctx.fillStyle = '#d9843a'; ctx.fillRect(x + w - 8, y + 50, 4, 6); lamp(ctx, x + w - 6, y + 53, 16, '230,140,60', .4);
  },
  'colony-scanner-arch'(ctx, x, y, w, h, o) {
    const rgb = o.tone === 'alarm' ? '225,91,79' : o.tone === 'clear' ? '125,255,154' : '143,200,190', busy = o.tone === 'scan';
    ctx.fillStyle = `rgba(${rgb},${o.tone === 'alarm' ? .3 : .13})`; ctx.fillRect(x + 14, y + 16, w - 28, h - 16);
    const frame = drawSurroundV188(ctx, x - 3, y - 2, w + 6, h + 2, 17, 19);
    for (const px of [x, x + w - 15]) { if (!frame) steelPlateV188(ctx, px, y + 6, 15, h - 6, { top: '#5a6466', bottom: '#272e30' }); ctx.fillStyle = `rgba(${rgb},.85)`; for (let i = 0; i < 7; i++) ctx.fillRect(px + (px === x ? 11 : 1), y + 24 + i * 15, 3, 8); if (!frame) steelPlateV188(ctx, px - 3, y + h - 7, 21, 7, { bolts: false }); }
    if (!frame) steelPlateV188(ctx, x - 2, y, w + 4, 17, { top: '#5a6466', bottom: '#2c3335' }); ctx.fillStyle = '#06100c'; ctx.fillRect(x + w / 2 - 22, y + 4, 44, 9); ctx.fillStyle = `rgb(${rgb})`; for (let i = 0; i < 9; i++) ctx.fillRect(x + w / 2 - 19 + i * 4, y + 9 - (i * 5 % 4), 2, 2 + (i * 5 % 4));
    if (busy) { ctx.fillStyle = `rgba(${rgb},.5)`; ctx.fillRect(x + 14, y + h * .45, w - 28, 2); }
  },
  'colony-breaker'(ctx, x, y, w, h, o) {
    ctx.fillStyle = '#15191b'; ctx.fillRect(x + 5, y - 26, 3, 26); ctx.fillRect(x + w - 9, y - 26, 3, 26);
    steelPlateV188(ctx, x, y, w, h, { top: '#5b5f50', bottom: '#33362d' }); ctx.fillStyle = '#0d1011'; ctx.fillRect(x + 7, y + 17, w - 14, h - 24);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#23292b'; ctx.fillRect(x + 9, y + 20 + i * 9, w - 18, 6); ctx.fillStyle = '#a7afa9'; ctx.fillRect(o.done ? x + w - 14 : x + 10, y + 21 + i * 9, 4, 4); }
    const rgb = o.done ? '125,255,154' : '225,91,79'; ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(x + w / 2 - 3, y + 7, 6, 5); lamp(ctx, x + w / 2, y + 9, 16, rgb, .45);
  },
  'colony-restart-console'(ctx, x, y, w, h, o) {
    steelPlateV188(ctx, x + 8, y + h * .55, w - 16, h * .45, { top: '#343c3f', bottom: '#171c1e' });
    ctx.fillStyle = '#3f484a'; ctx.beginPath(); ctx.moveTo(x, y + h * .62); ctx.lineTo(x + w, y + h * .62); ctx.lineTo(x + w - 6, y + h * .5); ctx.lineTo(x + 6, y + h * .5); ctx.fill();
    steelPlateV188(ctx, x + 3, y, w - 6, h * .5, { top: '#4c5558', bottom: '#2a3133' }); ctx.fillStyle = o.done ? '#0c2a14' : '#06140b'; ctx.fillRect(x + 8, y + 5, w - 16, h * .5 - 10);
    ctx.fillStyle = 'rgba(125,255,154,.10)'; for (let yy = y + 6; yy < y + h * .5 - 6; yy += 2) ctx.fillRect(x + 8, yy, w - 16, 1);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = o.ready ? '#7dff9a' : i % 4 ? '#56625c' : '#c98a3a'; ctx.fillRect(x + 9 + i * ((w - 20) / 9), y + h * .54, 4, 3); }
    if (o.ready) lamp(ctx, x + w / 2, y + h * .3, 40, '125,255,154', .18);
  },
  'colony-lore-cache'(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h, w / 2, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4d4632'; ctx.beginPath(); ctx.moveTo(x + 2, y + h); ctx.quadraticCurveTo(x - 1, y + 12, x + 12, y + 8); ctx.quadraticCurveTo(x + w / 2, y + 3, x + w - 11, y + 8); ctx.quadraticCurveTo(x + w + 1, y + 13, x + w - 2, y + h); ctx.fill();
    ctx.strokeStyle = '#2b2619'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 8, y + 13); ctx.quadraticCurveTo(x + w / 2, y + 18, x + w - 8, y + 13); ctx.stroke(); ctx.strokeStyle = '#6a6145'; ctx.beginPath(); ctx.arc(x + w / 2, y + 9, 8, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#cfc8b2'; ctx.fillRect(x + w * .3, y + 5, 11, 6);
  },
  // The north quay (story-quai-nord).
  'quay-coldroom'(ctx, x, y, w, h, o) {
    steelPlateV188(ctx, x, y, w, h, { top: '#5c686a', bottom: '#2f383a' }); ctx.fillStyle = STEEL.edge; ctx.fillRect(x + 8, y + 10, w - 16, h - 10);
    if (o.opened) { shade(ctx, x + 10, y + 12, w - 20, h - 12, '#13202a', '#05090c'); ctx.fillStyle = 'rgba(120,150,160,.25)'; for (const yy of [40, 72, 104]) ctx.fillRect(x + 14, y + yy, w - 28, 3); ctx.fillStyle = 'rgba(200,225,235,.16)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - 3, w * .7, 9, 0, 0, Math.PI * 2); ctx.fill(); return; }
    steelPlateV188(ctx, x + 10, y + 12, w - 20, h - 12, { top: '#7e8b8c', bottom: '#465052' }); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + 10, y + 46, w - 20, 2); ctx.fillRect(x + 10, y + 92, w - 20, 2);
    ctx.fillStyle = '#20272a'; ctx.fillRect(x + w - 26, y + 58, 9, 26); ctx.fillStyle = '#b4bfc0'; ctx.fillRect(x + w - 24, y + 60, 4, 22); for (const yy of [24, 102]) { ctx.fillStyle = '#20272a'; ctx.fillRect(x + 7, y + yy, 10, 14); }
    // Frost on the seal, and the names painted on the door by those who shut themselves in.
    ctx.fillStyle = 'rgba(225,238,242,.35)'; for (let i = 0; i < 22; i++) ctx.fillRect(x + 11 + (i * 17) % (w - 24), y + 12 + (i % 3), 3 + i % 4, 2 + i % 3);
    ctx.fillStyle = '#ddd8c6'; for (let i = 0; i < 4; i++) { let cx = x + 20; for (let k = 0; k < 7 - i; k++) { const lw = 3 + (k * 5 + i * 3) % 5; ctx.fillRect(cx, y + 54 + i * 9 + (k % 2), lw, 3); cx += lw + 2; } }
    wear(ctx, x, y + 12, w, h - 12, 7);
  },
  'quay-generator'(ctx, x, y, w, h, o) {
    ctx.fillStyle = '#111516'; ctx.fillRect(x + 3, y + h - 6, w - 6, 6); ctx.fillRect(x + 8, y - 14, 5, 14);
    steelPlateV188(ctx, x, y, w, h - 5, { top: '#6b6440', bottom: '#38351f' }); ctx.fillStyle = '#14150d'; for (let i = 0; i < 6; i++) ctx.fillRect(x + 7, y + 26 + i * 6, w * .5, 3);
    ctx.strokeStyle = '#a3a797'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + w - 14, y + 44, 8, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#0c1210'; ctx.fillRect(x + 8, y + 7, w - 16, 12);
    const rgb = o.power ? '95,209,139' : '225,91,79'; ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(x + w - 18, y + 10, 6, 5); ctx.fillStyle = o.power ? '#9fe8bb' : '#4a4d44'; for (let i = 0; i < 5; i++) ctx.fillRect(x + 12 + i * 5, y + 16 - (o.power ? 3 + i % 3 : 1), 3, o.power ? 3 + i % 3 : 1);
    wear(ctx, x, y, w, h - 5, 11); lamp(ctx, x + w - 15, y + 12, 26, rgb, .4);
  },
  'quay-stretcher'(ctx, x, y, w, h) {
    ctx.strokeStyle = '#7d8683'; ctx.lineWidth = 2; ctx.beginPath(); for (const sx of [12, w - 12]) { ctx.moveTo(x + sx - 7, y + h - 3); ctx.lineTo(x + sx + 7, y + 8); ctx.moveTo(x + sx + 7, y + h - 3); ctx.lineTo(x + sx - 7, y + 8); } ctx.stroke();
    ctx.fillStyle = '#9aa39f'; ctx.fillRect(x, y + 6, w, 3); ctx.fillStyle = '#5a6350'; ctx.fillRect(x + 5, y + 2, w - 10, 5); ctx.fillStyle = '#c8c9bd'; ctx.fillRect(x + 7, y - 1, 14, 5); ctx.fillStyle = '#23292b'; ctx.fillRect(x + 32, y + 1, 4, 8); ctx.fillRect(x + 54, y + 1, 4, 8);
  },
  // The rebuilt wall (Act V): salvaged container sides and beams, opened from the foot as the gate gives way.
  'siege-wall'(ctx, x, y, w, h, o) {
    ctx.globalAlpha = o.breached ? .6 : 1; const rows = 7, rh = h / rows, tones = [['#6a4a33', '#3d2b1f'], ['#4a5558', '#262d2f'], ['#5b5a43', '#33321f']];
    for (let i = 0; i < rows; i++) { const [top, bottom] = tones[i % 3]; steelPlateV188(ctx, x + (i % 2 ? 2 : 0), y + i * rh, w - (i % 2 ? 0 : 2), rh, { top, bottom }); ctx.fillStyle = 'rgba(0,0,0,.22)'; for (let r = x + 8; r < x + w - 4; r += 8) ctx.fillRect(r, y + i * rh + 6, 3, rh - 12); }
    steelPlateV188(ctx, x - 3, y, 6, h, { top: '#5d686a', bottom: '#20262a', bolts: false }); steelPlateV188(ctx, x + w - 3, y, 6, h, { top: '#5d686a', bottom: '#20262a', bolts: false }); wear(ctx, x, y, w, h, 13);
    hazard(ctx, x, y + h - 146, w, 7);
    if (o.open > 0) { const oh = 132 * Math.min(1, o.open), cx = x + w / 2; ctx.globalAlpha = 1; ctx.fillStyle = '#060807'; ctx.beginPath(); ctx.moveTo(x + 3, y + h); for (let i = 0; i <= 6; i++) ctx.lineTo(cx - (w / 2 - 4) + i * (w - 8) / 6, y + h - oh * (i % 2 ? 1 : .78)); ctx.lineTo(x + w - 3, y + h); ctx.fill(); }
  }
};
Object.assign(FORMS, {
  'siege-breach'(ctx, x, y, w, h, o) {
    // The patched stretch of the north wall: mismatched plates on two beams, torn from the foot.
    ctx.fillStyle = STEEL.edge; ctx.fillRect(x - 3, y - 3, w + 6, h + 3); steelPlateV188(ctx, x, y, w * .55, h * .5, { top: '#6a4a33', bottom: '#46311f' }); steelPlateV188(ctx, x + w * .5, y + 4, w * .5, h * .42, { top: '#525d60', bottom: '#30393b' });
    steelPlateV188(ctx, x, y + h * .48, w * .45, h * .52, { top: '#4b5046', bottom: '#292c25' }); steelPlateV188(ctx, x + w * .42, y + h * .44, w * .58, h * .56, { top: '#5b4a33', bottom: '#33291c' });
    for (const bx of [x + 6, x + w - 14]) steelPlateV188(ctx, bx, y - 6, 8, h + 6, { top: '#7a8587', bottom: '#30393b', bolts: false }); wear(ctx, x, y, w, h, 17); hazard(ctx, x, y - 9, w, 6);
    ctx.fillStyle = '#c98a3a'; for (let i = 0; i < 10; i++) ctx.fillRect(x + w * .45 + (i % 2), y + 8 + i * 6, 2, 4);
    if (o.open > 0) { const oh = (h - 30) * Math.min(1, o.open); ctx.fillStyle = '#050706'; ctx.beginPath(); ctx.moveTo(x + 18, y + h); for (let i = 0; i <= 8; i++) ctx.lineTo(x + 18 + i * (w - 36) / 8, y + h - oh * (i % 2 ? 1 : .74)); ctx.lineTo(x + w - 18, y + h); ctx.fill(); ctx.strokeStyle = 'rgba(180,190,185,.35)'; ctx.lineWidth = 1; ctx.stroke(); }
  },
  'siege-ammo'(ctx, x, y, w, h, o) {
    steelPlateV188(ctx, x, y + 7, w, h - 7, { top: '#55583c', bottom: '#2d2f1f' }); steelPlateV188(ctx, x - 1, y, w + 2, 9, { top: '#686c4a', bottom: '#44472f', bolts: false }); ctx.fillStyle = '#1b1c13'; ctx.fillRect(x + 8, y + 7, 5, 6); ctx.fillRect(x + w - 13, y + 7, 5, 6);
    ctx.fillStyle = '#c9b56a'; for (let b = 0; b < Math.min(5, o.count || 0); b++) for (let r = 0; r < 3; r++) ctx.fillRect(x + 6 + b * 9 + r * 2, y + 18, 1, 8); wear(ctx, x, y + 8, w, h - 8, 19);
  },
  'siege-flares'(ctx, x, y, w, h, o) {
    for (let i = 0; i < Math.min(3, o.count || 0); i++) { ctx.fillStyle = '#9c3a2a'; ctx.fillRect(x + 5 + i * 9, y - 11, 5, 14); ctx.fillStyle = '#d9d3bd'; ctx.fillRect(x + 5 + i * 9, y - 13, 5, 3); }
    steelPlateV188(ctx, x, y, w, h, { top: '#7a3027', bottom: '#3d1a16' }); ctx.fillStyle = '#d9d3bd'; ctx.fillRect(x + 6, y + 9, w - 12, 5);
  },
  'siege-link'(ctx, x, y, w, h, o) {
    const rgb = o.alarm ? '225,91,79' : '95,209,139'; steelPlateV188(ctx, x, y, w, h, { top: '#46525a', bottom: '#1f282d' }); ctx.fillStyle = '#05100b'; ctx.fillRect(x + 5, y + 9, w - 10, 18); ctx.fillStyle = `rgb(${rgb})`; for (let i = 0; i < 4; i++) ctx.fillRect(x + 7, y + 12 + i * 4, w - 16 - (i * 7) % 9, 1);
    ctx.fillStyle = '#0e1416'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(x + 9 + c * 7, y + 36 + r * 6, 5, 4); ctx.strokeStyle = '#14191b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w - 5, y + 34); ctx.quadraticCurveTo(x + w + 8, y + 60, x + w - 7, y + 74); ctx.stroke(); lamp(ctx, x + w / 2, y + 18, 34, rgb, .3);
  },
  'boarding-line'(ctx, x, y, w, h) { hazard(ctx, x, y, w, h); }
});
/** Draws a form in its box; false when this place keeps its own drawing. */
export function drawColonyFormV188(ctx, id, x, y, w, h, options = {}) { const form = FORMS[id]; if (!form) return false; ctx.save(); try { form(ctx, x, y, w, h, options); } finally { ctx.restore(); } return true; }
export const COLONY_FORM_IDS_V188 = Object.freeze(Object.keys(FORMS));

/** The two doctors at their posts: the figures the port visit and the squad already use. */
const FIGURES = Object.freeze({
  'colony-npc-lucia': Object.freeze({ path: PROLOGUE_ART_V188['lucia-ferro-standing'].path, rect: PROLOGUE_ART_SOURCE_RECTS_V188['lucia-ferro-standing'], foot: PROLOGUE_ART_ANCHORS_V188['lucia-ferro-standing'].foot }),
  'colony-npc-noor': Object.freeze({ path: '/assets/openai/sprites/normalized/npcs/noor-okafor-locomotion-sheet.png', rect: Object.freeze([86, 17, 84, 223]), foot: Object.freeze([128, 240]) })
});
export const colonyFigureV188 = id => FIGURES[id] || null;
