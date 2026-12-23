// Objects of the added missions, drawn where the player uses them (display only, no rule, no collision).
// The Company guards use the armoured Weyland-Yutani commando already in the bestiary.
import { steelPlateV188, wear, lamp, hazard, STEEL } from './colony-level-forms-v188.js';
import { resinMassV188 } from './outer-level-forms-v188.js';

const COMMANDO = '/assets/openai/sprites/static-enemy-v96/armored-weyland-yutani-commando.png', COMMANDO_BOX = [321, 149, 669, 1001];
let commando;
function commandoImage() {
  if (commando === undefined) { if (typeof globalThis.Image !== 'function') return null; commando = new globalThis.Image(); commando.decoding = 'async'; commando.src = COMMANDO; }
  return commando.complete && commando.naturalWidth > 0 ? commando : null;
}
const box = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const poly = (ctx, color, ...points) => { ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
const light = (ctx, x, y, done) => { box(ctx, x - 2, y - 2, 5, 4, done ? '#5fd18b' : '#e0a94a'); lamp(ctx, x, y, 14, done ? '95,209,139' : '224,169,74', .45); };
const sheet = (ctx, x, y, w, h, tilt = 0, tone = '#cfc9b4') => { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); box(ctx, 0, 0, w, h, tone); for (let i = 3; i < h - 2; i += 3) box(ctx, 2, i, (w - 4) * (i % 2 ? .9 : .6), .8, 'rgba(40,42,40,.55)'); ctx.restore(); };
const legs = (ctx, x, y, w, h, color = '#2c3234') => { box(ctx, x, y, 4, h, color); box(ctx, x + w - 4, y, 4, h, color); };
const desk = (ctx, x, y) => { steelPlateV188(ctx, x - 44, y - 42, 88, 7); steelPlateV188(ctx, x + 12, y - 35, 28, 33); legs(ctx, x - 42, y - 35, 84, 35); };

const FORMS = {
  hatch(ctx, x, y, done) { steelPlateV188(ctx, x - 34, y - 96, 68, 96); ctx.strokeStyle = '#151a1b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 50, 25, 0, 7); ctx.stroke(); box(ctx, x - 24, y - 51, 48, done ? 20 : 2, '#070a0b'); ctx.strokeStyle = '#a58a3e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 50, 11, 0, 7); ctx.moveTo(x - 11, y - 50); ctx.lineTo(x + 11, y - 50); ctx.moveTo(x, y - 61); ctx.lineTo(x, y - 39); ctx.stroke(); hazard(ctx, x - 34, y - 8, 68, 8); light(ctx, x + 26, y - 88, done); },
  core(ctx, x, y, done) { for (const dx of [-34, 20]) { ctx.fillStyle = '#525e60'; ctx.beginPath(); ctx.ellipse(x + dx + 8, y - 82, 9, 7, 0, 0, 7); ctx.fill(); steelPlateV188(ctx, x + dx - 1, y - 82, 18, 80); } steelPlateV188(ctx, x - 16, y - 62, 34, 62); ctx.fillStyle = '#0d1312'; ctx.beginPath(); ctx.arc(x + 1, y - 44, 11, 0, 7); ctx.fill(); ctx.strokeStyle = '#c9d2cc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 1, y - 44, 9, 2.4, 7); const a = done ? .4 : 2.6; ctx.moveTo(x + 1, y - 44); ctx.lineTo(x + 1 + Math.cos(a) * 8, y - 44 + Math.sin(a) * 8); ctx.stroke(); light(ctx, x + 1, y - 24, done); },
  ridge(ctx, x, y) { poly(ctx, '#2d2c27', [x - 60, y], [x - 48, y - 22], [x - 20, y - 34], [x + 12, y - 28], [x + 46, y - 14], [x + 62, y]); poly(ctx, '#3d3b34', [x - 48, y - 22], [x - 20, y - 34], [x - 8, y - 20], [x - 34, y - 8]); poly(ctx, '#38362f', [x - 20, y - 34], [x + 12, y - 28], [x + 20, y - 12], [x - 8, y - 20]); },
  scope(ctx, x, y, done) { ctx.strokeStyle = '#30383a'; ctx.lineWidth = 3; ctx.beginPath(); for (const dx of [-16, 0, 16]) { ctx.moveTo(x, y - 48); ctx.lineTo(x + dx, y); } ctx.stroke(); steelPlateV188(ctx, x - 14, y - 60, 30, 13); box(ctx, x + 16, y - 62, 6, 17, '#1a2022'); box(ctx, x + 21, y - 59, 2, 11, '#6fa7b0'); box(ctx, x - 19, y - 57, 5, 7, '#1a2022'); light(ctx, x - 6, y - 54, done); },
  storeroom(ctx, x, y, done) { legs(ctx, x - 40, y - 94, 80, 94, '#4a5557'); for (const h of [92, 62, 32]) box(ctx, x - 40, y - h, 80, 4, '#5a6668'); if (!done) [[-34, 32, 20, '#6a5b3c'], [-10, 32, 15, '#59664f'], [10, 32, 24, '#6a5b3c'], [-32, 62, 14, '#7b3e32'], [-14, 62, 22, '#4b5b66'], [14, 62, 16, '#6a5b3c'], [-28, 92, 18, '#59664f']].forEach(([dx, h, s, c]) => { box(ctx, x + dx, y - h - s, 20, s, c); box(ctx, x + dx + 5, y - h - s + 4, 10, 5, '#c2b88f'); }); },
  hall(ctx, x, y) { FORMS.tables(ctx, x, y, false); for (let i = 0; i < 4; i++) { const px = x - 36 + i * 21; sheet(ctx, px, y - 86, 16, 20, 0, ['#c9b98a', '#b9c7c1', '#cfa88e', '#c4c79a'][i]); box(ctx, px + 4, y - 80, 8, 6, ['#a34e3b', '#3f6b7b', '#4d6b3f', '#7b5a8a'][i]); } },
  tables(ctx, x, y, done) { if (done) { for (let i = 0; i < 3; i++) box(ctx, x - 38 + i * 3, y - 6 - i * 6, 72, 5, i % 2 ? '#6c5636' : '#7b6440'); return; } box(ctx, x - 44, y - 38, 88, 6, '#7b6440'); box(ctx, x - 44, y - 38, 88, 1, '#a48a5c'); legs(ctx, x - 38, y - 32, 76, 32, '#3f4647'); for (const dx of [-30, 14]) { box(ctx, x + dx, y - 20, 18, 3, '#5d6b70'); legs(ctx, x + dx, y - 17, 18, 17, '#39413f'); } },
  board(ctx, x, y, done) { if (done) { for (const dx of [-40, 38]) box(ctx, x + dx, y - 94, 3, 3, '#8a8f89'); box(ctx, x - 44, y - 98, 88, 52, 'rgba(150,160,150,.09)'); return; } box(ctx, x - 47, y - 101, 94, 58, '#6b5533'); box(ctx, x - 43, y - 97, 86, 50, '#24332c'); ctx.strokeStyle = 'rgba(214,222,210,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const [dx, dy, w] of [[-36, -88, 44], [-36, -80, 58], [-36, -72, 36]]) { ctx.moveTo(x + dx, y + dy); for (let i = 4; i <= w; i += 4) ctx.lineTo(x + dx + i, y + dy + (i % 8 ? -2 : 1)); } ctx.stroke(); ctx.beginPath(); ctx.arc(x + 24, y - 64, 9, 0, 7); ctx.moveTo(x + 6, y - 55); ctx.lineTo(x + 42, y - 55); ctx.stroke(); box(ctx, x - 40, y - 47, 80, 3, '#8a7048'); },
  stores(ctx, x, y, done) { if (done) return void box(ctx, x - 34, y - 5, 68, 5, '#6a5736'); for (const [dx, dy, w, h] of [[-36, 0, 34, 26], [2, 0, 36, 26], [-20, 26, 36, 24]]) { box(ctx, x + dx, y - dy - h, w, h, '#6a5736'); box(ctx, x + dx, y - dy - h, w, 2, '#917a50'); ctx.strokeStyle = '#3e321f'; ctx.lineWidth = 1; ctx.strokeRect(x + dx + .5, y - dy - h + .5, w - 1, h - 1); box(ctx, x + dx + w / 2 - 7, y - dy - h + 8, 14, 8, '#c2b88f'); } },
  gutter(ctx, x, y, done) { steelPlateV188(ctx, x - 50, y - 104, 100, 10, { bolts: false }); box(ctx, x - 50, y - 106, 100, 3, '#7e898a'); steelPlateV188(ctx, x + 22, y - 94, 12, 80, { bolts: false }); for (const h of [84, 50, 22]) box(ctx, x + 19, y - h, 18, 4, '#3a4345'); poly(ctx, '#465153', [x + 22, y - 14], [x + 34, y - 14], [x + 26, y - 2], [x + 10, y - 2]); if (!done) { poly(ctx, '#4f3f28', [x + 4, y - 105], [x + 20, y - 112], [x + 34, y - 105]); ctx.strokeStyle = 'rgba(150,190,200,.6)'; ctx.lineWidth = 1; ctx.beginPath(); for (const dx of [-30, -14, 2]) { ctx.moveTo(x + dx, y - 94); ctx.lineTo(x + dx, y - 80); } ctx.stroke(); } },
  hole(ctx, x, y, done) { box(ctx, x - 50, y - 8, 100, 8, '#4a5250'); ctx.fillStyle = '#04070a'; ctx.beginPath(); ctx.ellipse(x, y - 5, 34, 7, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a8786'; ctx.lineWidth = 2; ctx.stroke(); if (done) steelPlateV188(ctx, x - 38, y - 11, 76, 7); else { ctx.strokeStyle = 'rgba(110,160,175,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + 4, y - 3, 17, 2.5, 0, 0, 7); ctx.stroke(); } },
  seal(ctx, x, y, done) { ctx.fillStyle = '#4a5759'; ctx.beginPath(); ctx.ellipse(x, y - 62, 44, 14, 0, 0, 7); ctx.fill(); steelPlateV188(ctx, x - 44, y - 62, 88, 62); wear(ctx, x - 44, y - 62, 88, 62); box(ctx, x - 16, y - 78, 32, 12, '#5d6a6c'); if (done) { hazard(ctx, x - 18, y - 80, 36, 5); } box(ctx, x - 40, y - 44, 24, 12, '#36586a'); light(ctx, x + 32, y - 48, done); },
  door(ctx, x, y, done) { steelPlateV188(ctx, x - 36, y - 112, 72, 112); box(ctx, x - 27, y - 104, 54, 104, '#070a0b'); steelPlateV188(ctx, x - 27, y - 104, done ? 14 : 28, 104); if (!done) steelPlateV188(ctx, x + 1, y - 104, 26, 104); if (!done) { ctx.strokeStyle = '#8f9a98'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 2, y - 48); ctx.lineTo(x + 18, y - 40); ctx.stroke(); } light(ctx, x, y - 108, done); },
  register(ctx, x, y, done) { desk(ctx, x, y); if (!done) { poly(ctx, '#4b4a43', [x - 52, y], [x - 38, y - 28], [x - 12, y - 20], [x + 8, y - 34], [x + 40, y - 14], [x + 54, y]); poly(ctx, '#605e54', [x - 38, y - 28], [x - 12, y - 20], [x - 24, y - 6]); } box(ctx, x - 22, y - 51, 36, 8, '#5b2f26'); box(ctx, x - 20, y - 54, 32, 4, '#d2cbb3'); },
  seeds(ctx, x, y, done) { steelPlateV188(ctx, x - 42, y - 34, 84, 7); legs(ctx, x - 38, y - 27, 76, 27); for (let i = 0; i < 5; i++) { const px = x - 34 + i * 15; box(ctx, px, y - 46, 12, 12, '#6b4e34'); if (!done) { ctx.strokeStyle = '#6f9a55'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 6, y - 46); ctx.lineTo(px + 6, y - 58); ctx.moveTo(px + 6, y - 53); ctx.lineTo(px + 1, y - 60); ctx.moveTo(px + 6, y - 53); ctx.lineTo(px + 11, y - 59); ctx.stroke(); } } if (!done) { box(ctx, x - 40, y - 84, 80, 4, '#5a6668'); lamp(ctx, x, y - 74, 60, '205,150,220', .22); } },
  ramp(ctx, x, y, done) { steelPlateV188(ctx, x - 60, y - 128, 120, 128); box(ctx, x - 46, y - 118, 92, 118, '#090c0e'); if (done) { poly(ctx, '#4d595b', [x - 46, y - 10], [x + 46, y - 10], [x + 60, y], [x - 60, y]); lamp(ctx, x, y - 96, 60, '230,200,140', .35); } else { steelPlateV188(ctx, x - 44, y - 116, 88, 114); for (let i = 1; i < 5; i++) box(ctx, x - 40, y - i * 23, 80, 2, '#1a2022'); } hazard(ctx, x - 60, y - 128, 120, 7); light(ctx, x + 53, y - 60, done); },
  locker(ctx, x, y, done) { for (let i = 0; i < 3; i++) { const px = x - 36 + i * 24; steelPlateV188(ctx, px, y - 100, 23, 100, { bolts: false }); for (const h of [90, 86, 82]) box(ctx, px + 5, y - h, 13, 1.5, '#121718'); box(ctx, px + 17, y - 54, 2, 9, '#aeb7b2'); } if (done) { box(ctx, x - 11, y - 97, 21, 94, '#070a0b'); poly(ctx, '#66747a', [x + 11, y - 99], [x + 24, y - 92], [x + 24, y - 4], [x + 11, y - 1]); box(ctx, x - 8, y - 66, 15, 2, '#5a6668'); } light(ctx, x, y - 74, done); },
  photos(ctx, x, y, done) { desk(ctx, x, y); if (!done) [[-28, -.2], [-12, .1], [2, -.05]].forEach(([dx, t]) => { sheet(ctx, x + dx, y - 47, 13, 5, t, '#e2dcc8'); }); box(ctx, x + 20, y - 58, 15, 16, '#5b4a30'); box(ctx, x + 22, y - 56, 11, 12, done ? '#1b2022' : '#8b9ca0'); },
  letter(ctx, x, y, done) { desk(ctx, x, y); if (!done) { sheet(ctx, x - 20, y - 46, 26, 4, -.04, '#e2dcc8'); box(ctx, x + 8, y - 44, 14, 2, '#7b3e32'); } box(ctx, x - 40, y - 56, 8, 14, '#7a8786'); },
  orders(ctx, x, y, done) { desk(ctx, x, y); steelPlateV188(ctx, x - 26, y - 68, 38, 26); box(ctx, x - 23, y - 65, 32, 20, '#0b1a14'); for (let i = 0; i < 4; i++) box(ctx, x - 20, y - 62 + i * 4, [24, 16, 26, 12][i], 1.4, '#63cf97'); lamp(ctx, x - 7, y - 55, 34, '95,209,139', .2); if (!done) sheet(ctx, x + 16, y - 46, 20, 4, .03); },
  office(ctx, x, y, done) { FORMS.door(ctx, x, y, done); box(ctx, x - 20, y - 130, 40, 12, '#20282a'); ctx.fillStyle = '#c7d2cc'; ctx.font = '700 8px monospace'; ctx.fillText('W-Y', x - 8, y - 121); },
  airlock(ctx, x, y, done) { steelPlateV188(ctx, x - 44, y - 118, 88, 118); hazard(ctx, x - 44, y - 118, 88, 8); steelPlateV188(ctx, x - 30, y - 104, 60, 104, { top: STEEL.hi || '#78868a' }); ctx.fillStyle = '#0a1013'; ctx.beginPath(); ctx.arc(x, y - 74, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#8f9a98'; ctx.lineWidth = 3; ctx.stroke(); box(ctx, x - 1, y - 58, 2, 58, '#0f1415'); light(ctx, x + 37, y - 60, done); },
  cable(ctx, x, y, done) { steelPlateV188(ctx, x - 14, y - 66, 28, 36); ctx.strokeStyle = '#131819'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 60, y - 96); ctx.bezierCurveTo(x - 40, y - 60, x - 30, y - 88, x, y - 60); ctx.moveTo(x, y - 34); ctx.bezierCurveTo(x + 6, y - 4, x + 34, y - 4, x + 60, y - 4); ctx.stroke(); ctx.strokeStyle = '#9b4b37'; ctx.lineWidth = 1.5; ctx.stroke(); light(ctx, x, y - 52, done); },
  nest(ctx, x, y, done) { resinMassV188(ctx, x - 62, y - 96, 124, 96, { burnt: Boolean(done) }); ctx.fillStyle = '#050706'; ctx.beginPath(); ctx.ellipse(x, y - 44, 26, 30, 0, 0, 7); ctx.fill(); }
};
FORMS['gutter-a'] = FORMS['gutter-b'] = FORMS.gutter; FORMS.count = FORMS.gear = FORMS.order = FORMS.scope;
FORMS.signed = (ctx, x, y, done) => { desk(ctx, x, y); for (let i = 0; i < 5; i++) sheet(ctx, x - 34, y - 46 - i * 2, 28, 3, i % 2 ? .03 : -.02); if (!done) box(ctx, x - 2, y - 48, 10, 6, '#3f6b4a'); };
FORMS.refused = (ctx, x, y, done) => { desk(ctx, x, y); for (let i = 0; i < 9; i++) sheet(ctx, x - 34 + i % 3, y - 46 - i * 2, 28, 3, i % 2 ? .04 : -.03); if (!done) box(ctx, x - 2, y - 48, 10, 6, '#7b3e32'); };
export const ADDED_FORM_IDS_V188 = Object.freeze(Object.keys(FORMS));

/** One step object: x is its centre, y the floor. False when the step is a person or has its own drawing. */
export function drawAddedMissionFormV188(ctx, key, x, y, { done = false } = {}) {
  if (!Object.hasOwn(FORMS, key)) return false;
  ctx.save(); try { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x - 46, y - 1, 92, 3); FORMS[key](ctx, x, y, Boolean(done)); } finally { ctx.restore(); }
  return true;
}
/** Barricade of the ring stalls: a market stall, its awning torn once it falls. */
export function drawAddedStallV188(ctx, x, y, integrity) {
  if (integrity <= 0) { poly(ctx, '#3b3022', [x - 44, y], [x - 30, y - 14], [x + 4, y - 9], [x + 30, y - 18], [x + 46, y]); poly(ctx, '#5b3a30', [x - 20, y - 6], [x + 8, y - 20], [x + 26, y - 4]); return; }
  legs(ctx, x - 40, y - 84, 80, 84, '#4b4334'); box(ctx, x - 42, y - 38, 84, 38, '#665034'); for (let i = 1; i < 5; i++) box(ctx, x - 42 + i * 17, y - 38, 1.5, 38, '#3e321f'); box(ctx, x - 44, y - 42, 88, 5, '#8d7347');
  for (let i = 0; i < 6; i++) poly(ctx, i % 2 ? '#b9ad8a' : '#7b3e32', [x - 40 + i * 13.4, y - 90], [x - 26.6 + i * 13.4, y - 90], [x - 24 + i * 14, y - 74], [x - 38 + i * 14, y - 74]);
}
/** Company guard, feet on the floor, 92 px tall. */
export function drawAddedCommandoV188(ctx, x, y, facing = 1) {
  const image = commandoImage(), h = 92, w = h * COMMANDO_BOX[2] / COMMANDO_BOX[3];
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 27, 4, 0, 0, 7); ctx.fill();
  if (!image) { box(ctx, x - 10, y - 74, 20, 74, '#b9b39f'); ctx.fillStyle = '#2b2f30'; ctx.beginPath(); ctx.arc(x, y - 82, 9, 0, 7); ctx.fill(); return; }
  ctx.save(); ctx.translate(x, 0); if (facing < 0) ctx.scale(-1, 1); ctx.drawImage(image, ...COMMANDO_BOX, -w / 2, y - h, w, h); ctx.restore();
}
/** Company transport on its skids: hold open, floodlight, serial number. */
export function drawAddedTransportV188(ctx, x, y) {
  const top = y - 176; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + 200, y + 2, 230, 8, 0, 0, 7); ctx.fill();
  poly(ctx, '#3a4448', [x - 10, top + 34], [x + 60, top], [x + 330, top], [x + 420, top + 60], [x + 410, y - 34], [x, y - 34]);
  poly(ctx, '#505c60', [x - 4, top + 36], [x + 62, top + 5], [x + 328, top + 5], [x + 396, top + 48], [x + 2, top + 54]);
  poly(ctx, '#12242b', [x + 336, top + 14], [x + 402, top + 58], [x + 350, top + 58]); poly(ctx, '#2f5561', [x + 340, top + 20], [x + 378, top + 46], [x + 348, top + 46]);
  box(ctx, x + 40, top + 62, 120, y - 34 - top - 62, '#080b0c'); lamp(ctx, x + 100, top + 84, 80, '230,205,150', .3); poly(ctx, '#4a5659', [x + 40, y - 34], [x + 160, y - 34], [x + 150, y], [x + 20, y]);
  for (const px of [180, 236, 292]) { ctx.strokeStyle = '#242c2f'; ctx.lineWidth = 1.5; ctx.strokeRect(x + px, top + 64, 50, 62); } hazard(ctx, x + 36, top + 56, 128, 6);
  ctx.fillStyle = '#c8cfc8'; ctx.font = '700 15px monospace'; ctx.fillText('WEYLAND-YUTANI', x + 190, top + 40);
  steelPlateV188(ctx, x + 70, top - 14, 90, 24); steelPlateV188(ctx, x + 226, top - 14, 90, 24);
  for (const px of [30, 200, 350]) { box(ctx, x + px, y - 34, 8, 30, '#2b3335'); steelPlateV188(ctx, x + px - 16, y - 6, 40, 6, { bolts: false }); }
  light(ctx, x + 412, top + 92, false);
}
export function drawAddedDebrisV188(ctx, x, y, turn) { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); poly(ctx, '#6d7672', [-11, -5], [3, -7], [12, -1], [6, 6], [-8, 5]); poly(ctx, '#8b9590', [-11, -5], [3, -7], [5, -2], [-7, 0]); ctx.restore(); }
