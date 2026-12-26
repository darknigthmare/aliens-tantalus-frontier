// V188 spec 016 — set pieces, props and adversaries of the annex campaigns, drawn in Canvas 2D (no image generated).
// Each piece is painted once into an offscreen canvas and then blitted; without a canvas (Node tests) it is painted in
// place. Scale of the project: 1 m ≈ 51 px (marine 44 × 92 px); every piece stands on the ground line.
// Fidelity (no « 1:1 »): ribbed walls, urns, reclining giant pilot and pale builder in a ribbed suit are project
// adaptations of looks documented in Alien (1979), Prometheus (2012) and Alien: Covenant (2017); hypersleep pods,
// stencilled company panels and caged industry adapt Alien (1979) and Aliens (1986). The rest is original.
import { drawPlacePieceFxV188 } from './place-vfx-v188.js';
import { storyShelfFallV188 } from './story-vfx-v188.js';
import { annexWaterV188 } from './annex-missions-v188.js';
import { drawColonyCivilianV188, drawWeldSparksV188 } from './colony-level-art-v188.js';
import { drawLedStoryPersonV188 } from './story-people-v188.js';
import { carriedGroupV188, drawCarriedV188, drawEscortedV188 } from './escort-behaviour-v188.js';
import { civilianHeadV188, drawPathogenSkinV188 } from './pathogen-art-v188.js';

const TAU = Math.PI * 2;
const box = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const grad = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((color, i) => g?.addColorStop(i / Math.max(1, stops.length - 1), color)); return g; };
const oval = (c, color, x, y, rx, ry, a = 0, from = 0, to = TAU) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), a, from, to); c.fill(); };
const line = (c, color, width, ...points) => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const shape = (c, color, ...points) => { c.fillStyle = color; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
/** A lit metal volume: gradient, edge light on top, contact shadow, panel lines and rivets. */
function plate(c, x, y, w, h, base = ['#59636a', '#333b41', '#1b2125'], { panels = 0, rivets = true } = {}) {
  box(c, grad(c, x, y, x + w * .25, y + h, ...base), x, y, w, h);
  box(c, 'rgba(255,255,255,.17)', x, y, w, 1.5); box(c, 'rgba(0,0,0,.38)', x, y + h - 3, w, 3); box(c, 'rgba(255,255,255,.06)', x, y, 1.5, h);
  for (let i = 1; i < panels; i++) { box(c, 'rgba(0,0,0,.4)', x + w * i / panels, y + 2, 1.5, h - 4); box(c, 'rgba(255,255,255,.08)', x + w * i / panels + 1.5, y + 2, 1, h - 4); }
  if (rivets) for (let i = 0; i < Math.min(14, w / 18); i++) box(c, 'rgba(255,255,255,.14)', x + 5 + i * (w - 10) / Math.max(1, Math.min(14, w / 18) - 1), y + 4, 1.6, 1.6);
}
const stain = (c, x, y, w, h, color, seed = 1) => { for (let i = 0; i < 9; i++) { const r = Math.abs(Math.sin(seed * 12.9 + i * 78.2)); box(c, color, x + r * w, y + (r * 7 % 1) * h * .5, 1 + r * 2, h * (.2 + r * .4)); } };
const glow = (c, color, x, y, r) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g?.addColorStop(0, color); g?.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const label = (c, text, x, y, color = 'rgba(224,214,170,.8)', size = 10) => { c.fillStyle = color; c.font = `700 ${size}px ui-monospace, monospace`; c.textAlign = 'left'; c.fillText(text, x, y); };
const screen = (c, x, y, w, h, color = '#7fe0a0') => { box(c, '#0b1210', x, y, w, h); for (let i = 0; i < h / 7 - 1; i++) box(c, color, x + 4, y + 4 + i * 7, (w - 8) * (.35 + .6 * Math.abs(Math.sin(i * 2.3 + w))), 2); glow(c, 'rgba(110,220,150,.13)', x + w / 2, y + h / 2, w); };
const wheels = (c, y, r, ...xs) => { for (const x of xs) { oval(c, '#111416', x, y, r, r); oval(c, '#3a4146', x, y, r * .55, r * .55); oval(c, '#171b1d', x, y, r * .2, r * .2); } };
const lying = (c, x, y, skin = '#b9a48f', suit = '#59646a') => { oval(c, skin, x + 8, y - 7, 7, 6); shape(c, suit, [x + 14, y - 12], [x + 50, y - 10], [x + 84, y - 5], [x + 84, y], [x + 14, y]); line(c, suit, 5, [x + 24, y - 6], [x + 38, y - 1]); };
const ribs = (c, w, h, count, color, light) => { for (let i = 0; i < count; i++) { const x = w * (i + .5) / count; c.strokeStyle = color; c.lineWidth = w / count * .52; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + (i - count / 2) * 4, h * .3, w / 2 + (x - w / 2) * .5, 4); c.stroke(); c.strokeStyle = light; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - w / count * .2, h); c.quadraticCurveTo(x + (i - count / 2) * 4 - w / count * .2, h * .3, w / 2 + (x - w / 2) * .5 - 2, 4); c.stroke(); } };

/** id → [width, height, painter(c, w, h)]. Origin at the top left; the bottom edge is the ground. */
export const ANNEX_PIECES_V188 = Object.freeze({
  crawler: [310, 150, (c, w, h) => { shape(c, grad(c, 0, 20, 0, h, '#a8854f', '#6c5230', '#3b2d1c'), [8, 58], [58, 20], [196, 20], [210, 46], [w - 8, 52], [w - 4, 112], [8, 114]); box(c, 'rgba(255,235,190,.22)', 58, 20, 138, 2); box(c, grad(c, 0, 30, 0, 62, '#20303a', '#0c1216'), 24, 36, 40, 26); plate(c, 86, 34, 100, 40, ['#8b6d3f', '#5c4527', '#33271a'], { panels: 4 }); box(c, '#d9b64c', 214, 62, 82, 5); label(c, 'C-12', 224, 88); box(c, '#17191a', 4, 112, w - 8, 26); wheels(c, 125, 13, 26, 76, 126, 176, 226, 278); stain(c, 10, 60, 280, 60, 'rgba(210,180,120,.16)', 3); shape(c, '#b99763', [0, h], [40, 132], [130, 144], [230, 134], [w, h]); }],
  cradle: [84, 128, (c, w, h) => { plate(c, 6, 0, w - 12, h, undefined, { panels: 2 }); box(c, '#0d1214', 20, 14, 44, 100); line(c, '#6d787e', 3, [20, 40], [34, 46]); line(c, '#6d787e', 3, [64, 40], [50, 46]); box(c, '#e0a33a', 34, 6, 16, 4); glow(c, 'rgba(224,163,58,.3)', 42, 8, 22); }],
  mast: [180, 270, (c, w, h) => { line(c, '#41494d', 7, [w / 2, h], [w / 2, 40]); for (let y = 60; y < h; y += 34) line(c, '#5e686d', 2, [w / 2 - 22, y + 30], [w / 2 + 22, y], [w / 2 - 22, y]); line(c, '#30373b', 5, [w / 2 - 34, h], [w / 2 - 8, 70]); line(c, '#30373b', 5, [w / 2 + 34, h], [w / 2 + 8, 70]); c.save(); c.translate(w / 2, 48); c.rotate(-.5); oval(c, grad(c, -60, 0, 60, 20, '#aab4b8', '#4b5559'), 0, 0, 62, 22); oval(c, '#2b3236', 0, 4, 48, 14); line(c, '#cfd7da', 2, [0, 4], [0, -34]); c.restore(); oval(c, '#e15b4f', w / 2, 12, 3, 3); glow(c, 'rgba(225,91,79,.5)', w / 2, 12, 20); }],
  farm: [330, 176, (c, w, h) => { shape(c, grad(c, 0, 0, 0, h, '#8f7a5a', '#5a4a34', '#33291d'), [0, h], [6, 66], [60, 14], [270, 14], [324, 66], [w, h]); line(c, 'rgba(255,240,205,.25)', 2, [6, 66], [60, 14], [270, 14]); box(c, '#17130e', 140, 92, 48, 84); box(c, '#0c0a08', 146, 98, 36, 78); for (const x of [40, 84, 216, 262]) { box(c, '#2b2318', x, 74, 32, 28); box(c, 'rgba(238,184,92,.55)', x + 3, 77, 26, 22); glow(c, 'rgba(238,170,80,.2)', x + 16, 88, 40); } box(c, '#8d989c', 146, 118, 36, 5); stain(c, 10, 60, 310, 110, 'rgba(0,0,0,.16)', 7); }],
  well: [120, 130, (c, w, h) => { plate(c, 10, 84, 100, 46, ['#7d868a', '#4a5256', '#262c2f'], { panels: 3 }); line(c, '#6b7478', 6, [24, 84], [60, 10], [96, 84]); line(c, '#aeb6b8', 2, [60, 12], [60, 92]); oval(c, '#3e464a', 60, 16, 12, 12); oval(c, '#1a1f21', 60, 16, 5, 5); box(c, '#2f6f86', 18, 92, 84, 5); }],
  desk: [190, 92, (c, w, h) => { plate(c, 0, 30, w, 62, ['#cfd3cd', '#8f958f', '#565c58'], { panels: 5, rivets: false }); box(c, '#e7ebe4', 0, 26, w, 6); screen(c, 24, 0, 46, 28, '#9fd0d8'); screen(c, 118, 4, 36, 24, '#9fd0d8'); }],
  line: [400, 164, (c, w, h) => { plate(c, 0, 104, w, 30, ['#7c868b', '#454d52', '#22282b'], { panels: 9 }); for (let x = 8; x < w; x += 26) oval(c, '#14181a', x, 134, 8, 8); box(c, '#1a1f22', 10, 142, 14, 22); box(c, '#1a1f22', w - 24, 142, 14, 22); box(c, '#394247', 0, 0, w, 12); for (const x of [40, 130, 220, 310]) { line(c, '#5c666b', 4, [x + 22, 12], [x + 22, 26]); oval(c, '#e6ddcd', x + 22, 36, 9, 11); shape(c, grad(c, x, 46, x + 44, 100, '#eee7da', '#a89f90'), [x + 8, 50], [x + 36, 50], [x + 32, 104], [x + 12, 104]); line(c, '#d5ccbc', 6, [x + 9, 54], [x + 3, 86]); line(c, '#d5ccbc', 6, [x + 35, 54], [x + 41, 86]); oval(c, '#141414', x + 18, 35, 1.6, 1.6); oval(c, '#141414', x + 26, 35, 1.6, 1.6); } box(c, '#d9b64c', 0, 102, w, 3); }],
  vat: [104, 168, (c, w, h) => { plate(c, 6, 140, 92, 28); plate(c, 6, 0, 92, 18); box(c, grad(c, 14, 0, 90, 0, 'rgba(214,232,226,.5)', 'rgba(236,240,232,.85)', 'rgba(150,176,172,.55)'), 14, 18, 76, 122); oval(c, 'rgba(120,112,100,.55)', 52, 46, 11, 14); shape(c, 'rgba(120,112,100,.5)', [38, 60], [66, 60], [62, 128], [42, 128]); box(c, 'rgba(255,255,255,.35)', 20, 22, 5, 112); glow(c, 'rgba(180,230,220,.25)', 52, 80, 80); }],
  rack: [110, 176, (c, w, h) => { plate(c, 0, 0, w, h, undefined, { panels: 2 }); for (let y = 12; y < h - 14; y += 15) { box(c, '#0c1113', 8, y, w - 16, 11); for (let i = 0; i < 9; i++) box(c, ['#7fe0a0', '#e0a33a', '#31424a'][(i * 7 + y) % 3], 13 + i * 9, y + 4, 4, 3); } glow(c, 'rgba(120,220,170,.16)', w / 2, h / 2, 90); }],
  duct: [210, 124, (c, w, h) => { plate(c, 0, 20, w, 78, ['#747e82', '#474f53', '#23292b'], { panels: 5 }); box(c, '#0a0d0e', 76, 34, 58, 50); for (let i = 0; i < 6; i++) box(c, '#59646a', 78, 38 + i * 8, 54, 2); line(c, 'rgba(235,235,225,.8)', 2, [20, 60], [44, 60], [36, 52]); line(c, 'rgba(235,235,225,.8)', 2, [44, 60], [36, 68]); }],
  trunk: [130, 320, (c, w, h) => { shape(c, grad(c, 20, 0, 110, 0, '#4a5148', '#a3ab9a', '#5c6459', '#2c312b'), [40, 0], [88, 0], [84, 210], [124, h], [6, h], [46, 210]); for (let i = 0; i < 9; i++) line(c, 'rgba(28,34,28,.5)', 1.5, [48 + i * 4, 0], [46 + i * 4.4, 160], [18 + i * 12, h]); for (const [x, y] of [[62, 90], [70, 170], [56, 236]]) { oval(c, '#1b201b', x, y, 9, 15); oval(c, 'rgba(150,230,200,.35)', x, y, 4, 8); glow(c, 'rgba(120,230,200,.22)', x, y, 34); } }],
  cable: [180, 60, (c, w, h) => { for (let i = 0; i < 6; i++) { c.strokeStyle = ['#2c3230', '#1d2422', '#3a4340'][i % 3]; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h - 4 - i * 3); c.bezierCurveTo(w * .3, h - 50 + i * 8, w * .6, h + 6 - i * 4, w, h - 6 - i * 4); c.stroke(); } }],
  shelf: [230, 176, (c, w, h) => { plate(c, 0, 0, w, h, ['#4c4a42', '#2e2c27', '#181714'], { panels: 3 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 19; i++) { const t = Math.abs(Math.sin(i * 3.7 + r * 9.1)); box(c, ['#8a6d47', '#5f6b62', '#7d5247', '#4e5a68', '#93865f'][(i * 3 + r) % 5], 8 + i * 11.3, 12 + r * 41 + t * 8, 9, 32 - t * 8); } }],
  arch: [300, 300, (c, w, h) => { box(c, grad(c, 0, 0, 0, h, 'rgba(20,24,22,.0)', 'rgba(16,20,18,.75)'), 0, 0, w, h); ribs(c, w, h, 7, '#39413b', 'rgba(150,166,150,.3)'); c.strokeStyle = '#4d564e'; c.lineWidth = 14; c.beginPath(); c.ellipse(w / 2, h * .62, w * .3, h * .56, 0, Math.PI, 0); c.stroke(); for (let i = 0; i < 10; i++) oval(c, '#5a645b', w / 2 - Math.cos(Math.PI * i / 9) * w * .3, h * .62 - Math.sin(Math.PI * i / 9) * h * .56, 9, 7); }],
  pilot: [360, 300, (c, w, h) => { shape(c, grad(c, 0, 0, 0, h, '#6f7467', '#454a41', '#22251f'), [20, h], [60, 236], [300, 236], [344, h]); line(c, '#5b6156', 26, [92, 240], [150, 120], [262, 40]); line(c, '#7d8475', 5, [84, 236], [142, 116], [254, 34]); for (let i = 0; i < 12; i++) line(c, 'rgba(20,24,18,.6)', 2, [98 + i * 13, 232 - i * 17], [112 + i * 13, 240 - i * 17]); oval(c, '#8d9383', 128, 118, 24, 30, -.4); oval(c, '#2c3029', 122, 114, 7, 9); line(c, '#8d9383', 16, [140, 128], [118, 178], [128, 232]); shape(c, '#767c6d', [120, 142], [178, 156], [176, 214], [122, 214]); oval(c, '#14100c', 148, 184, 15, 18); for (let i = 0; i < 5; i++) line(c, '#a3aa98', 3, [126 + i * 3, 152 + i * 11], [142 + i * 2, 160 + i * 9]); line(c, '#8d9383', 12, [170, 214], [220, 226], [262, 236]); glow(c, 'rgba(150,200,190,.18)', 262, 44, 90); }],
  // Painted on a standing stone, not on a board: figures looking up at a hand and its stars (Prometheus, 2012).
  mural: [330, 210, (c, w, h) => { const ink = 'rgba(150,146,122,.62)', dark = 'rgba(14,16,15,.6)'; const edge = [[8, h], [14, 96], [30, 34], [84, 12], [150, 18], [212, 0], [286, 14], [312, 58], [306, 130], [322, h]]; shape(c, grad(c, 0, 0, w, h, '#4d5254', '#343839', '#191c1d'), ...edge); line(c, 'rgba(170,184,186,.3)', 2.5, ...edge.slice(1, 7)); for (let i = 0; i < 26; i++) { const x = 24 + i * 71 % 270, y = 34 + i * 47 % 160; line(c, i % 2 ? 'rgba(12,14,15,.4)' : 'rgba(150,160,160,.13)', 1.6, [x, y], [x + 8 + i % 5 * 4, y + 3 - i % 7]); }
    for (const [dx, dy, tone] of [[2, 2, dark], [0, 0, ink]]) { c.save(); c.translate(dx, dy); for (const [x, s] of [[44, .78], [82, .86], [122, .8]]) { oval(c, tone, x, 128 - 44 * s, 8 * s, 10 * s); shape(c, tone, [x - 11 * s, 128 - 30 * s], [x + 11 * s, 128 - 30 * s], [x + 6 * s, 178], [x - 6 * s, 178]); line(c, tone, 4 * s, [x + 6, 108], [x + 24, 84]); } shape(c, tone, [196, 178], [232, 178], [228, 96], [238, 70], [226, 52], [208, 56], [202, 76], [206, 98]); line(c, tone, 10, [208, 104], [184, 78], [180, 46]); for (const [x, y, r] of [[172, 22, 7], [196, 14, 5], [216, 28, 4], [186, 36, 4], [206, 40, 6]]) oval(c, tone, x, y, r, r); c.restore(); }
    for (const [x, y] of [[104, 40], [270, 60], [60, 130]]) line(c, dark, 1.4, [x, y], [x + 9, y + 30], [x - 4, y + 52]); }],
  module: [250, 146, (c, w, h) => { plate(c, 0, 24, w, 104, ['#8b7a52', '#5a4e34', '#2f291c'], { panels: 4 }); plate(c, 20, 0, 120, 26, ['#6a7377', '#3d4549', '#22282b']); box(c, '#12171a', 24, 50, 44, 78); box(c, 'rgba(236,190,110,.65)', 110, 48, 46, 24); glow(c, 'rgba(236,190,110,.25)', 133, 60, 50); label(c, 'CRUCIBLE', 164, 62, 'rgba(30,24,14,.8)', 12); for (const x of [20, 110, 210]) box(c, '#23282a', x, 128, 16, 18); }],
  rock: [260, 130, (c, w, h) => { shape(c, grad(c, 0, 0, 40, h, '#7c7468', '#4b453d', '#25211d'), [0, h], [24, 62], [70, 26], [128, 6], [190, 34], [236, 74], [w, h]); shape(c, 'rgba(255,240,215,.12)', [24, 62], [70, 26], [128, 6], [112, 48], [60, 78]); for (const [x, y, r] of [[92, 74, 13], [168, 62, 9], [196, 98, 12]]) { oval(c, 'rgba(12,10,8,.5)', x, y, r, r * .7); oval(c, 'rgba(255,240,220,.08)', x + 3, y + 4, r, r * .5); } }],
  monolith: [130, 290, (c, w, h) => { shape(c, grad(c, 10, 0, 120, 0, '#7a7f74', '#4b5049', '#23261f'), [22, h], [30, 20], [66, 0], [100, 22], [112, h]); for (let r = 0; r < 7; r++) for (let i = 0; i < 3; i++) { const x = 48 + i * 17, y = 50 + r * 29; c.strokeStyle = 'rgba(14,16,12,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 5, r + i, r + i + 4); c.stroke(); line(c, 'rgba(14,16,12,.7)', 2, [x - 4, y + 9], [x + 5, y + 8]); } oval(c, 'rgba(8,8,10,.9)', 66, h - 3, 60, 6); }],
  fern: [230, 250, (c, w, h) => { for (let i = 0; i < 11; i++) { const a = -Math.PI * (.12 + .76 * i / 10), l = 110 + 90 * Math.abs(Math.sin(i * 2.1)), x = w / 2 + Math.cos(a) * l, y = h - 14 + Math.sin(a) * l; c.strokeStyle = i % 2 ? '#2f5a37' : '#3f7444'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, h); c.quadraticCurveTo(w / 2 + Math.cos(a) * l * .4, h - l * .95, x, y); c.stroke(); for (let k = 2; k < 11; k++) { const t = k / 11, q = 1 - t, px = q * q * w / 2 + 2 * q * t * (w / 2 + Math.cos(a) * l * .4) + t * t * x, py = q * q * h + 2 * q * t * (h - l * .95) + t * t * y; line(c, i % 2 ? '#376b3f' : '#4d8a50', 2, [px - 11 * q - 3, py + 9], [px, py], [px + 11 * q + 3, py + 9]); } } }],
  stake: [44, 116, (c, w, h) => { line(c, '#8f999d', 5, [22, h], [22, 8]); box(c, '#e0873a', 24, 12, 20, 13); shape(c, '#e7eef2', [0, h], [12, 98], [30, 96], [w, h]); }],
  dome: [460, 310, (c, w, h) => { oval(c, grad(c, 40, 0, w - 40, h, '#8d948c', '#545b54', '#262a26'), w / 2, h, w / 2, h - 8, 0, Math.PI, TAU); for (let i = 1; i < 9; i++) { c.strokeStyle = 'rgba(14,18,14,.4)'; c.lineWidth = 3; c.beginPath(); c.ellipse(w / 2, h, Math.abs(w / 2 - i * w / 9) + .1, h - 8, 0, Math.PI, TAU); c.stroke(); } shape(c, '#0b0d0b', [w / 2 - 44, h], [w / 2 - 34, h - 124], [w / 2, h - 150], [w / 2 + 34, h - 124], [w / 2 + 44, h]); line(c, '#a4ab9f', 4, [w / 2 - 50, h], [w / 2 - 38, h - 128], [w / 2, h - 158], [w / 2 + 38, h - 128], [w / 2 + 50, h]); glow(c, 'rgba(236,200,140,.2)', w / 2, h - 50, 110); }],
  drift: [280, 44, (c, w, h) => { shape(c, grad(c, 0, 0, 0, h, '#f2f7fa', '#b7c6cf', '#8fa2ae'), [0, h], [50, 20], [120, 4], [190, 16], [w, h]); }],
  heater: [54, 88, (c, w, h) => { plate(c, 8, 20, 38, 60, ['#8c5a34', '#5b3a22', '#2d1d12']); for (let i = 0; i < 4; i++) box(c, '#ffb25e', 13, 30 + i * 11, 28, 4); glow(c, 'rgba(255,150,70,.45)', 27, 48, 54); box(c, '#22282a', 4, 80, 46, 8); }],
  stasis: [260, 158, (c, w, h) => { shape(c, grad(c, 0, 20, 0, h, '#757c70', '#464c43', '#22261f'), [6, h], [22, 86], [238, 86], [254, h]); oval(c, grad(c, 0, 20, 0, 90, 'rgba(180,214,206,.6)', 'rgba(70,96,92,.75)'), w / 2, 84, 104, 58, 0, Math.PI, TAU); line(c, '#a2aa9b', 5, [26, 84], [w - 26, 84]); for (let i = 0; i < 9; i++) line(c, 'rgba(18,22,18,.55)', 3, [34 + i * 24, 92], [28 + i * 25, h - 4]); oval(c, 'rgba(226,232,222,.55)', 92, 66, 15, 12); shape(c, 'rgba(200,208,198,.4)', [106, 58], [190, 64], [206, 80], [106, 80]); glow(c, 'rgba(150,220,205,.24)', w / 2, 62, 120); }],
  bed: [168, 104, (c, w, h) => { line(c, '#aab4b6', 4, [8, h], [8, 44], [160, 60], [160, h]); shape(c, '#dfe4df', [10, 60], [158, 72], [158, 86], [10, 78]); shape(c, grad(c, 40, 50, 150, 100, '#c3cec8', '#8b9891'), [52, 60], [96, 54], [158, 70], [150, 98], [90, 90], [60, 100]); oval(c, '#eef1ec', 26, 58, 18, 8); line(c, '#8a9496', 2, [18, 44], [18, 0], [30, 0]); shape(c, 'rgba(190,220,214,.7)', [26, 2], [38, 2], [36, 22], [28, 22]); oval(c, 'rgba(40,14,10,.55)', 104, 74, 14, 6); }],
  tank: [210, 210, (c, w, h) => { plate(c, 10, 0, 190, 194, ['#5d7178', '#33444a', '#172024'], { panels: 5 }); oval(c, '#0a0f11', 105, 96, 46, 46); oval(c, grad(c, 60, 50, 150, 140, '#1b2a2c', '#050708'), 105, 96, 38, 38); box(c, 'rgba(10,12,12,.75)', 67, 104, 76, 24); line(c, '#8b979b', 8, [0, 170], [60, 170], [60, h]); stain(c, 14, 100, 180, 96, 'rgba(8,8,10,.55)', 5); label(c, 'H₂O', 154, 34); }],
  drill: [270, 170, (c, w, h) => { plate(c, 0, 48, 150, 84, ['#c39a3a', '#80631f', '#3d3010'], { panels: 3 }); box(c, '#11161a', 14, 58, 46, 32); shape(c, grad(c, 150, 40, 150, 140, '#9aa4a8', '#4b5458', '#23292c'), [150, 52], [212, 66], [264, 92], [212, 118], [150, 130]); for (let i = 0; i < 5; i++) line(c, '#1b2023', 4, [160 + i * 20, 54 + i * 7], [172 + i * 19, 128 - i * 7]); wheels(c, 148, 20, 30, 78, 126); stain(c, 160, 70, 90, 60, 'rgba(6,6,8,.8)', 9); }],
  school: [240, 124, (c, w, h) => { plate(c, 30, 0, 180, 62, ['#38544a', '#28403a', '#1a2b27'], { rivets: false }); line(c, 'rgba(240,240,230,.8)', 2, [48, 20], [70, 16], [92, 22]); line(c, 'rgba(240,240,230,.7)', 2, [48, 38], [126, 36]); for (let i = 0; i < 3; i++) oval(c, 'rgba(240,226,160,.7)', 160 + i * 16, 26, 5, 5); for (const [x, a] of [[14, -.15], [92, .1], [168, -.05]]) { c.save(); c.translate(x, 84); c.rotate(a); box(c, '#a98455', 0, 0, 58, 8); line(c, '#6b7579', 3, [6, 8], [2, 38]); line(c, '#6b7579', 3, [52, 8], [56, 38]); c.restore(); } }],
  engine: [290, 206, (c, w, h) => { plate(c, 0, 40, w, 150, undefined, { panels: 6 }); for (const x of [60, 146, 232]) { oval(c, '#151b1e', x, 112, 38, 38); oval(c, grad(c, x - 30, 80, x + 30, 140, '#6a757b', '#262d31'), x, 112, 30, 30); oval(c, '#7fd0e6', x, 112, 9, 9); glow(c, 'rgba(110,200,235,.35)', x, 112, 46); } line(c, '#566065', 12, [20, 40], [20, 6], [w - 20, 6], [w - 20, 40]); }],
  fire: [240, 124, (c, w, h) => { plate(c, 0, 58, w, 66, undefined, { panels: 5 }); for (let i = 0; i < 4; i++) screen(c, 10 + i * 56, 0, 50, 48, i === 2 ? '#e15b4f' : '#8fc7dc'); for (let i = 0; i < 18; i++) box(c, ['#e0a33a', '#7fe0a0', '#e15b4f'][i % 3], 14 + i * 12, 68, 6, 4); }],
  wall: [250, 250, (c, w, h) => { plate(c, 6, 0, w - 12, h - 14, ['#a59f90', '#726d61', '#3e3b34'], { panels: 3, rivets: false }); box(c, '#c9c2b0', 6, 0, w - 12, 8); for (let x = 6; x < w - 12; x += 26) shape(c, x % 52 < 26 ? '#d9b64c' : '#1c1d1c', [x, h - 26], [x + 13, h - 26], [x + 7, h - 14], [x - 6, h - 14]); box(c, '#1b1e1f', 0, h - 12, w, 6); wheels(c, h - 6, 6, 30, 90, 160, 220); label(c, 'RUE 4', 96, 66, 'rgba(34,32,28,.75)', 20); }],
  camera: [50, 210, (c, w, h) => { line(c, '#5b656a', 5, [18, h], [18, 20], [34, 14]); plate(c, 24, 6, 26, 15); oval(c, '#e15b4f', 48, 13, 3, 3); glow(c, 'rgba(225,91,79,.5)', 48, 13, 16); }],
  screens: [330, 190, (c, w, h) => { plate(c, 0, 0, w, 150); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 8 + i * 53, y = 8 + r * 46; box(c, '#0a1012', x, y, 48, 40); box(c, grad(c, x, y, x, y + 40, 'rgba(120,170,190,.45)', 'rgba(40,60,70,.5)'), x + 2, y + 2, 44, 36); box(c, 'rgba(20,28,32,.8)', x + 9, y + 24, 30, 7); oval(c, 'rgba(20,28,32,.8)', x + 13, y + 22, 4, 3); label(c, String(100 + r * 6 + i), x + 3, y + 10, 'rgba(220,235,240,.75)', 7); } glow(c, 'rgba(130,190,220,.18)', w / 2, 70, 190); plate(c, 30, 156, 270, 34, undefined, { panels: 6 }); }],
  podBlue: [132, 146, (c, w, h) => pod(c, w, h, '#7fc4e6', 'rgba(110,190,235,.3)')],
  podGreen: [132, 146, (c, w, h) => pod(c, w, h, '#8be07a', 'rgba(120,230,110,.36)')],
  theatre: [220, 170, (c, w, h) => { plate(c, 40, 104, 140, 14, ['#dfe6e6', '#a0abad', '#5b6568']); box(c, '#59646a', 100, 118, 20, 52); lying(c, 62, 104, '#c4ad98', '#8fb0a8'); line(c, '#7d898d', 5, [110, 0], [110, 26]); oval(c, '#c8d2d3', 110, 34, 46, 12); for (let i = 0; i < 5; i++) oval(c, '#fff8dc', 78 + i * 16, 38, 5, 4); glow(c, 'rgba(255,246,214,.35)', 110, 70, 90); plate(c, 0, 120, 30, 50); screen(c, 188, 88, 32, 30, '#8be07a'); }],
  helm: [260, 150, (c, w, h) => { shape(c, grad(c, 0, 60, 0, h, '#626d72', '#30383c', '#171c1e'), [0, h], [24, 78], [236, 78], [w, h]); for (let i = 0; i < 4; i++) screen(c, 34 + i * 50, 84, 42, 28, i % 2 ? '#e0a33a' : '#8fc7dc'); box(c, grad(c, 0, 0, 0, 66, '#0a1420', '#1c3346'), 10, 0, 240, 62); for (let i = 0; i < 26; i++) box(c, 'rgba(230,240,250,.8)', 14 + (i * 67) % 232, 4 + (i * 29) % 54, 1.5, 1.5); line(c, '#59646a', 4, [10, 62], [250, 62]); }],
  cage: [200, 186, (c, w, h) => { box(c, 'rgba(6,7,7,.72)', 6, 10, w - 12, h - 20); plate(c, 0, 0, w, 14); plate(c, 0, h - 14, w, 14); oval(c, 'rgba(66,64,46,.8)', 104, 92, 40, 13, -.2); line(c, 'rgba(66,64,46,.8)', 10, [92, 100], [84, 150], [110, 170]); line(c, 'rgba(66,64,46,.8)', 5, [126, 122], [150, 150]); for (let x = 12; x < w - 6; x += 19) box(c, grad(c, x, 0, x + 7, 0, '#8a9599', '#3a4347'), x, 14, 7, h - 28); box(c, '#c9a54a', 70, 60, 56, 24); label(c, 'LOT 41', 76, 77, '#1d1a12', 11); }],
  furnace: [310, 280, (c, w, h) => { plate(c, 20, 60, 270, 220, ['#5b4a3e', '#362b24', '#1a1512'], { panels: 5 }); plate(c, 96, 0, 118, 62, ['#4e443c', '#2d2621', '#171310']); shape(c, grad(c, 0, 150, 0, 262, '#fff0b0', '#ffae42', '#c9441a'), [104, 262], [112, 172], [155, 150], [198, 172], [206, 262]); glow(c, 'rgba(255,150,50,.6)', 155, 215, 150); line(c, '#231b16', 7, [96, 264], [105, 168], [155, 142], [205, 168], [214, 264]); for (let i = 0; i < 5; i++) box(c, '#241d18', 32, 84 + i * 36, 48, 6); }],
  pour: [170, 300, (c, w, h) => { line(c, '#3b332d', 9, [20, 0], [20, 60]); line(c, '#3b332d', 9, [150, 0], [150, 60]); shape(c, grad(c, 10, 50, 160, 130, '#6b5c50', '#2e2722'), [8, 54], [162, 54], [136, 132], [34, 132]); oval(c, '#ffc45e', 85, 58, 66, 8); box(c, grad(c, 0, 128, 0, h, '#fff2bc', '#ffb347', '#e0601f'), 77, 130, 15, 150); plate(c, 20, 262, 130, 38, ['#5b4a3e', '#362b24', '#1a1512']); oval(c, '#ffd27a', 85, 266, 54, 6); glow(c, 'rgba(255,160,60,.5)', 85, 220, 120); }],
  loader: [150, 200, (c, w, h) => { const y = ['#d5a93a', '#95711f', '#45340e']; plate(c, 40, 34, 70, 74, y, { panels: 2 }); box(c, 'rgba(10,12,12,.6)', 54, 46, 42, 44); line(c, '#2b2f30', 14, [50, 108], [44, 156], [40, 190]); line(c, '#2b2f30', 14, [100, 108], [106, 156], [110, 190]); plate(c, 22, 184, 42, 16, y); plate(c, 92, 184, 42, 16, y); line(c, '#8b6c22', 14, [40, 50], [14, 84], [18, 130]); line(c, '#8b6c22', 14, [110, 50], [136, 84], [132, 130]); for (const x of [18, 132]) { line(c, '#4c5356', 6, [x, 130], [x - 9, 152]); line(c, '#4c5356', 6, [x, 130], [x + 9, 152]); } oval(c, '#ffdf8a', 75, 28, 8, 5); glow(c, 'rgba(255,220,130,.4)', 75, 28, 30); }],
  glass: [330, 190, (c, w, h) => { box(c, grad(c, 0, 0, w, h, 'rgba(120,150,150,.34)', 'rgba(20,28,30,.85)'), 0, 0, w, h - 26); for (const x of [90, 220]) { oval(c, 'rgba(12,14,14,.82)', x, 66, 40, 12, x < 150 ? -.3 : .3); line(c, 'rgba(12,14,14,.82)', 12, [x, 74], [x + 6, 130], [x - 8, 160]); line(c, 'rgba(12,14,14,.82)', 5, [x, 90], [x - 28, 116], [x - 22, 136]); } shape(c, 'rgba(255,255,255,.1)', [30, 0], [90, 0], [20, 164], [0, 164], [0, 90]); plate(c, 0, h - 28, w, 28, ['#d3d0c6', '#9b988e', '#5f5c54'], { panels: 5, rivets: false }); for (const x of [0, 108, 219, w - 5]) box(c, '#6f7a7e', x, 0, 5, h - 28); line(c, '#3f6b45', 4, [292, h - 28], [286, h - 60]); line(c, '#4f8356', 4, [292, h - 28], [304, h - 66]); }],
  // Spec 017: places outside the campaigns.
  resin: [250, 190, (c, w, h) => { shape(c, grad(c, 0, 0, 0, h, '#3c4440', '#1f2523', '#0c0f0e'), [0, h], [16, 120], [46, 70], [70, 96], [104, 18], [132, 74], [166, 40], [196, 104], [226, 92], [w, h]); for (let i = 0; i < 9; i++) { c.strokeStyle = i % 2 ? 'rgba(150,170,158,.26)' : 'rgba(4,6,6,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(14 + i * 27, h); c.quadraticCurveTo(30 + i * 24, h - 70, 52 + i * 18, h - 60 - (i * 37) % 60); c.stroke(); } for (const x of [66, 176]) { shape(c, grad(c, x - 22, h - 60, x + 22, h, '#6d6550', '#3b3528', '#1a1711'), [x - 20, h], [x - 23, h - 34], [x - 12, h - 56], [x + 12, h - 56], [x + 23, h - 34], [x + 20, h]); line(c, 'rgba(20,14,10,.8)', 2, [x - 10, h - 54], [x, h - 46], [x + 10, h - 54]); box(c, 'rgba(220,232,214,.3)', x - 12, h - 44, 3, 18); } }],
  hull: [380, 220, (c, w, h) => { shape(c, grad(c, 0, 0, 40, h, '#7e888c', '#474f53', '#1d2224'), [0, h], [16, 92], [84, 34], [230, 20], [250, 62], [286, 40], [300, 96], [350, 84], [w, h]); for (let i = 0; i < 6; i++) line(c, 'rgba(8,10,11,.55)', 3, [40 + i * 46, 60 + (i % 2) * 12], [32 + i * 50, h]); shape(c, 'rgba(6,8,9,.88)', [128, h], [136, 116], [168, 86], [214, 92], [236, 128], [232, h]); for (let i = 0; i < 4; i++) line(c, '#5b656a', 5, [140 + i * 26, 96 + (i % 2) * 14], [148 + i * 25, h]); line(c, '#9aa4a8', 2, [230, 20], [250, 62], [286, 40], [300, 96]); stain(c, 20, 90, 100, 90, 'rgba(116,64,32,.35)', 3); label(c, 'SEC 7', 46, 84, 'rgba(230,224,196,.55)', 15); }],
  crates: [230, 132, (c, w, h) => { plate(c, 0, 62, 112, 70, ['#8c7a4e', '#5b4d2f', '#2d2617'], { panels: 2 }); plate(c, 118, 70, 100, 62, ['#5d6f72', '#38474a', '#1b2426'], { panels: 2 }); plate(c, 44, 4, 104, 58, ['#7d868a', '#474f53', '#20262a'], { panels: 2 }); label(c, 'FRET', 60, 38, 'rgba(236,222,178,.75)', 15); label(c, '937', 148, 104, 'rgba(236,222,178,.5)', 13); for (const [x, y] of [[8, 92], [126, 96]]) box(c, 'rgba(0,0,0,.45)', x, y, 88, 3); }],
  coral: [250, 210, (c, w, h) => { for (let i = 0; i < 9; i++) { const x = 24 + i * 25, top = h - 70 - Math.abs(Math.sin(i * 2.3)) * 118, tone = ['#9c8f9a', '#7a8d92', '#a59a86'][i % 3]; line(c, tone, 11 - i % 3 * 2, [x, h], [x + 6, h - 46], [x + (i % 2 ? 14 : -10), top]); line(c, tone, 6, [x + 4, h - 60], [x + (i % 2 ? -14 : 20), top + 34]); oval(c, 'rgba(236,240,238,.35)', x + (i % 2 ? 14 : -10), top, 5, 4); } shape(c, '#4b5152', [0, h], [30, h - 24], [120, h - 38], [220, h - 22], [w, h]); }],
  train: [470, 200, (c, w, h) => { plate(c, 0, 16, w, 140, ['#a9b2b4', '#646e72', '#2c3336'], { panels: 7 }); box(c, '#8d2f28', 0, 96, w, 12); for (let i = 0; i < 6; i++) { box(c, '#0c1113', 22 + i * 74, 40, 52, 42); box(c, i === 3 ? 'rgba(236,206,130,.75)' : 'rgba(120,150,160,.2)', 25 + i * 74, 43, 46, 36); } for (const x of [130, 300]) { box(c, 'rgba(0,0,0,.55)', x, 34, 3, 120); } plate(c, 12, 156, w - 24, 14); wheels(c, 182, 17, 70, 116, 350, 396); label(c, 'LIGNE 9', 22, 122, 'rgba(240,236,220,.8)', 17); }],
  // Farm machine: cutting reel and hopper ahead of a colonial tractor (`over` finishes the picture of the tractor).
  harvester: [430, 190, (c, w, h) => { plate(c, 150, 46, 270, 96, ['#8d8466', '#5b533b', '#2a261b'], { panels: 5 }); for (const x of [200, 290, 378]) { oval(c, '#15181a', x, h - 26, 26, 26); oval(c, '#59605f', x, h - 26, 12, 12); } harvesterReel(c, h); }],
  barrier: [190, 84, (c, w, h) => { plate(c, 8, 26, w - 16, 30, ['#c7a03c', '#8c6c22', '#40310f'], { rivets: false }); for (let i = 0; i < 6; i++) shape(c, '#1c1c1a', [14 + i * 29, 56], [28 + i * 29, 26], [40 + i * 29, 26], [26 + i * 29, 56]); line(c, '#5b656a', 6, [30, 24], [20, h]); line(c, '#5b656a', 6, [160, 24], [170, h]); oval(c, '#e15b4f', 95, 18, 6, 6); glow(c, 'rgba(225,91,79,.45)', 95, 18, 26); }],
  trophy: [120, 260, (c, w, h) => { line(c, '#5c5648', 8, [60, h], [58, 40]); line(c, '#746c5a', 3, [58, 40], [66, 6]); for (const [x, y, s] of [[60, 64, 1], [42, 122, .8], [80, 168, .9]]) { shape(c, grad(c, x - 30, y - 16, x + 30, y + 16, '#cfc6ac', '#8b826b', '#4c463a'), [x - 34 * s, y + 4 * s], [x - 24 * s, y - 15 * s], [x + 12 * s, y - 17 * s], [x + 34 * s, y - 2 * s], [x + 30 * s, y + 12 * s], [x - 6 * s, y + 15 * s]); for (let i = 0; i < 6; i++) box(c, '#efe8d2', x + (4 + i * 4.5) * s, y + 9 * s, 2, 6 * s); line(c, 'rgba(30,26,20,.7)', 2, [x - 30 * s, y], [x + 26 * s, y - 4 * s]); } for (let i = 0; i < 4; i++) line(c, 'rgba(120,104,78,.8)', 2, [56 + i * 3, 190], [48 + i * 8, 232]); }],
  tree: [240, 330, (c, w, h) => { shape(c, grad(c, 90, 0, 150, 0, '#4b4234', '#2f291f', '#171410'), [96, h], [106, 160], [96, 40], [140, 40], [136, 160], [156, h]); for (const [x, y] of [[40, 90], [200, 70], [70, 40], [170, 130]]) line(c, '#332c21', 8, [118, y + 70], [x, y]); for (let i = 0; i < 16; i++) oval(c, ['rgba(52,70,44,.9)', 'rgba(38,54,36,.92)', 'rgba(70,86,54,.8)'][i % 3], 26 + (i * 61) % 190, 18 + (i * 43) % 110, 34, 20, (i % 5 - 2) * .2); for (let i = 0; i < 5; i++) line(c, 'rgba(60,76,48,.7)', 2, [40 + i * 40, 100], [36 + i * 41, 190 + (i % 2) * 40]); }],
  // Spec 021: Hadley’s Hope and the Sulaco, project adaptations of looks documented in Aliens (1986).
  tube: [70, 166, (c, w, h) => { plate(c, 4, 132, 62, 34); plate(c, 4, 0, 62, 16); box(c, grad(c, 8, 0, 62, 0, 'rgba(150,206,204,.42)', 'rgba(210,236,226,.72)', 'rgba(84,130,132,.5)'), 10, 16, 50, 116); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) line(c, '#b8a583', 3, [35, 58 + i * 5], [35 + s * 13, 50 + i * 9], [35 + s * 17, 64 + i * 8]); oval(c, '#c9b693', 35, 66, 8, 14); line(c, '#c9b693', 4, [35, 78], [28, 96], [40, 108], [34, 122]); box(c, 'rgba(255,255,255,.4)', 14, 20, 4, 108); glow(c, 'rgba(150,226,214,.25)', 35, 72, 62); }],
  welded: [180, 210, (c, w, h) => { plate(c, 0, 0, w, h, ['#6c7678', '#3b4446', '#1a1f21'], { panels: 2 }); plate(c, 18, 22, 144, 180, ['#8a9291', '#525a5a', '#24292a'], { panels: 2 }); for (const [y, a] of [[60, 8], [112, -10], [160, 6]]) { shape(c, '#4b4f4c', [6, y], [174, y + a], [174, y + a + 17], [6, y + 17]); line(c, 'rgba(255,170,90,.55)', 2, [6, y + 17], [174, y + a + 17]); } label(c, 'HADLEY’S HOPE', 40, 18, 'rgba(230,220,180,.75)', 11); }],
  acidhole: [170, 60, (c, w, h) => { shape(c, '#3f4749', [0, h], [6, 44], [164, 44], [w, h]); oval(c, '#070909', 85, 51, 56, 8); for (let i = 0; i < 9; i++) line(c, '#59624f', 3, [34 + i * 13, 50], [32 + i * 13 + (i % 3), 56 + i % 2 * 3]); glow(c, 'rgba(190,220,110,.2)', 85, 48, 60); }],
  turret: [90, 104, (c, w, h) => { line(c, '#3a4144', 6, [45, 52], [14, h]); line(c, '#3a4144', 6, [45, 52], [76, h]); line(c, '#2b3134', 6, [45, 52], [45, h]); plate(c, 18, 26, 52, 28, ['#6a7377', '#3d4549', '#1c2124']); box(c, '#22282b', 66, 34, 24, 7); box(c, '#2f3639', 2, 32, 18, 18); oval(c, '#e15b4f', 40, 22, 4, 4); glow(c, 'rgba(225,91,79,.5)', 40, 22, 18); }],
  // Two colonists held in the resin of the hive wall: no panel behind them, the edges melt into whatever wall is there.
  cocoon: [220, 236, (c, w, h) => { for (const [x, y, s] of [[64, 74, 1], [154, 96, -1]]) { c.save(); c.translate(x, y); const halo = c.createRadialGradient(0, 56, 14, 0, 56, 84); halo.addColorStop(0, 'rgba(20,14,9,.96)'); halo.addColorStop(.62, 'rgba(24,17,11,.8)'); halo.addColorStop(1, 'rgba(24,17,11,0)'); c.fillStyle = halo; c.fillRect(-84, -40, 168, 190);
    oval(c, '#7d6350', 4 * s, 0, 8, 10, .3 * s); oval(c, 'rgba(24,15,10,.85)', 1 * s, -5, 9, 7, .3 * s); oval(c, 'rgba(30,18,12,.7)', 7 * s, 2, 2, 2); shape(c, grad(c, -16, 12, 16, 70, '#6e5f4e', '#40372d', '#1d1813'), [-15, 13], [14, 11], [13, 54], [9, 96], [-10, 96], [-13, 54]); line(c, '#6b5442', 6, [-15 * s, 18], [-32 * s, -4], [-28 * s, -26]);
    for (let i = 0; i < 6; i++) { const v = 20 + i * 15 + Math.sin(i * 5.1 + x) * 7, k = Math.sin(i * 2.3 + x), q = Math.cos(i * 3.7 + y); c.strokeStyle = i % 3 ? '#23170f' : '#3b2a1c'; c.lineWidth = 3 + (i * 7 % 5) * 1.6; c.beginPath(); c.moveTo(-62 + k * 14, v - 30 * q); c.bezierCurveTo(-20, v + 12 * k, 14, v - 9 * q, 60 - q * 12, v + 26 * k); c.stroke(); c.strokeStyle = 'rgba(214,176,128,.26)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-26, v + 2 * k - 6 * q); c.quadraticCurveTo(0, v + 3 * k, 22, v + 4 * k - 3); c.stroke(); }
    for (let i = 0; i < 6; i++) line(c, 'rgba(38,26,17,.9)', 4 - i % 3, [-34 + i * 14, -34 - (i % 2) * 10], [-20 + i * 9, 30], [-26 + i * 11, 138]); c.restore(); } }],
  eggs: [230, 92, (c, w, h) => { for (const [x, s] of [[34, .8], [84, 1], [138, .9], [192, 1.05]]) { shape(c, grad(c, x - 22 * s, 0, x + 22 * s, 0, '#4c4a3a', '#8f8764', '#35321f'), [x - 14 * s, h], [x - 24 * s, h - 34 * s], [x - 11 * s, h - 72 * s], [x + 11 * s, h - 72 * s], [x + 24 * s, h - 34 * s], [x + 14 * s, h]); line(c, '#2a2718', 2, [x - 9 * s, h - 71 * s], [x, h - 64 * s], [x + 9 * s, h - 71 * s]); line(c, 'rgba(210,204,160,.3)', 2, [x - 14 * s, h - 24 * s], [x - 9 * s, h - 60 * s]); } box(c, 'rgba(196,206,190,.1)', 0, h - 22, w, 22); }],
  bay: [420, 250, (c, w, h) => { plate(c, 0, 0, w, 236, ['#5c666a', '#353d41', '#171c1e'], { panels: 6 }); for (let i = 0; i < 5; i++) { box(c, 'rgba(8,11,12,.8)', 18 + i * 82, 26, 56, 128); line(c, '#6b767b', 3, [18 + i * 82, 26], [74 + i * 82, 154]); } box(c, '#c7a03c', 0, 176, w, 16); for (let i = 0; i < 16; i++) shape(c, '#17181a', [i * 27, 192], [i * 27 + 12, 176], [i * 27 + 24, 176], [i * 27 + 12, 192]); label(c, 'SULACO', 178, 220, 'rgba(230,226,204,.75)', 16); }],
  hangar: [420, 250, (c, w, h) => { plate(c, 0, 0, w, 236, ['#5c666a', '#353d41', '#171c1e'], { panels: 6 }); for (let i = 0; i < 5; i++) { box(c, 'rgba(8,11,12,.8)', 18 + i * 82, 26, 56, 128); line(c, '#6b767b', 3, [18 + i * 82, 26], [74 + i * 82, 154]); } box(c, '#c7a03c', 0, 176, w, 16); for (let i = 0; i < 16; i++) shape(c, '#17181a', [i * 27, 192], [i * 27 + 12, 176], [i * 27 + 24, 176], [i * 27 + 12, 192]); }],
  orbit: [260, 160, (c, w, h) => { box(c, '#05080d', 0, 0, w, h - 20); for (let i = 0; i < 40; i++) box(c, 'rgba(230,240,250,.8)', (i * 53) % w, (i * 31) % (h - 26), 1.4, 1.4); c.save(); c.beginPath(); c.rect(0, 0, w, h - 20); c.clip(); oval(c, grad(c, 60, 60, 220, 180, '#8a7a62', '#3d3428', '#0e0b08'), 150, 170, 120, 104); line(c, '#0a0808', 7, [120, 78], [150, 110], [140, 150]); c.restore(); plate(c, 0, h - 22, w, 22, undefined, { panels: 5 }); line(c, '#6d787d', 5, [0, 0], [w, 0], [w, h - 22]); line(c, '#6d787d', 5, [0, 0], [0, h - 22]); }]
});
/** Spec 021: the P-5000 around its operator (Aliens, 1986): caged seat, two hydraulic arms, striped legs. Feet on `y`. */
export function drawAnnexLoaderV188(c, { x, y, facing = 1, stride = 0, swing = 0 } = {}) {
  c.save();
  try {
    c.translate(x, y); c.scale(facing < 0 ? -1 : 1, 1);
    const yellow = grad(c, -50, -190, 50, 0, '#e0b440', '#a37a22', '#4e3a10'), step = Math.sin(stride) * 14, reachOut = 34 * swing;
    const leg = (side, dx, dark) => { line(c, dark ? '#24282a' : '#3a4144', 15, [side, -86], [side + dx * .4 + 6, -46], [side + dx, -14]); line(c, '#9aa4a8', 3, [side + 5, -80], [side + dx * .4 + 10, -48]); shape(c, yellow, [side + dx - 20, 0], [side + dx - 16, -16], [side + dx + 20, -16], [side + dx + 30, 0]); for (let i = 0; i < 3; i++) shape(c, '#17181a', [side + dx - 12 + i * 13, -15], [side + dx - 6 + i * 13, -15], [side + dx - 10 + i * 13, -2], [side + dx - 16 + i * 13, -2]); };
    leg(-14, -step, true);
    plate(c, -46, -176, 34, 94, ['#d2a637', '#8c6a1e', '#3f2f0d'], { panels: 2 }); // power pack, behind the operator
    leg(12, step, false);
    line(c, yellow, 9, [-28, -176], [-8, -194], [26, -190], [34, -166]); line(c, '#6d5a22', 5, [34, -166], [34, -96]); line(c, yellow, 10, [-40, -88], [36, -88]); // roll cage and seat frame
    const arm = (lift, dark) => { const tone = dark ? '#6f5418' : yellow; line(c, tone, 15, [-18, -160 + lift], [22, -142 + lift - swing * 16]); line(c, dark ? '#30363a' : '#59646a', 12, [22, -142 + lift - swing * 16], [66 + reachOut, -112 + lift - swing * 22]); line(c, '#b9c2c5', 3, [8, -138 + lift], [54 + reachOut, -108 + lift - swing * 20]);
      for (const side of [-1, 1]) line(c, dark ? '#3a4144' : '#8d989c', 7, [66 + reachOut, -112 + lift - swing * 22], [82 + reachOut, -112 + lift - swing * 22 + side * 13], [98 + reachOut, -112 + lift - swing * 22 + side * 5]); };
    arm(-8, true); arm(8, false);
    box(c, '#2a2e30', -4, -202, 20, 10); oval(c, '#ffd36a', 6, -205, 6, 5); glow(c, 'rgba(255,190,80,.4)', 6, -205, 34);
  } finally { c.restore(); }
}
function pod(c, w, h, lamp, halo) {
  plate(c, 6, 118, w - 12, 28, ['#c9d0cf', '#879192', '#474f51'], { panels: 3 });
  shape(c, grad(c, 0, 10, w, 120, '#dde3e1', '#97a1a2', '#50595b'), [14, 118], [22, 26], [46, 4], [86, 4], [110, 26], [118, 118]);
  shape(c, grad(c, 30, 20, 100, 112, 'rgba(196,226,232,.75)', 'rgba(66,92,100,.85)'), [30, 108], [36, 34], [52, 18], [80, 18], [96, 34], [102, 108]);
  oval(c, 'rgba(206,178,152,.75)', 66, 46, 10, 12); shape(c, 'rgba(226,232,228,.55)', [46, 62], [86, 62], [84, 106], [48, 106]);
  shape(c, 'rgba(255,255,255,.28)', [36, 40], [46, 24], [42, 104], [34, 104]); box(c, lamp, 54, 124, 24, 5); glow(c, halo, 66, 122, 58);
}

/** Set pieces of each `art`: [piece, deck fraction, scale]. They dress the way without blocking it. */
export const ANNEX_SETS_V188 = Object.freeze({
  caravan: [['crawler', .24, 1], ['crawler', .36, .92], ['crawler', .5, 1], ['crawler', .62, 1.04], ['mast', .78, 1], ['rock', .9, .9]],
  workshop: [['cradle', .14, 1], ['cradle', .18, 1], ['cradle', .26, 1], ['rack', .34, 1], ['cradle', .46, 1], ['line', .6, .9], ['rack', .74, 1], ['cradle', .86, 1]],
  relay: [['module', .16, 1], ['well', .3, 1], ['rack', .42, 1], ['mast', .52, 1], ['rack', .6, 1], ['mast', .82, 1.1], ['cable', .72, 1.2]],
  farm: [['well', .2, 1], ['fern', .28, .5], ['farm', .5, 1.05], ['well', .62, 1], ['crawler', .8, .9]],
  keos: [['desk', .2, 1], ['screens', .32, .8], ['desk', .44, .9], ['rack', .56, 1], ['duct', .66, 1], ['desk', .8, 1], ['rack', .9, 1]],
  assembly: [['line', .2, 1], ['rack', .28, 1], ['line', .42, 1], ['duct', .55, 1], ['line', .66, 1], ['cradle', .76, 1], ['line', .88, 1]],
  ducts: [['duct', .16, 1], ['duct', .3, 1.1], ['rack', .38, 1], ['duct', .5, 1], ['duct', .64, 1.15], ['duct', .8, 1]],
  server: [['rack', .2, 1], ['rack', .26, 1], ['cable', .34, 1.2], ['rack', .5, 1], ['rack', .55, 1.1], ['cable', .62, 1.4], ['screens', .74, 1], ['rack', .84, 1.1], ['rack', .89, 1.1]],
  vats: [['vat', .2, 1], ['vat', .26, 1], ['vat', .34, 1], ['vat', .42, 1], ['vat', .5, 1], ['vat', .58, 1], ['rack', .7, 1], ['vat', .82, 1]],
  choir: [['trunk', .12, .9], ['trunk', .24, 1], ['trunk', .36, .84], ['cable', .42, 1.3], ['trunk', .52, 1], ['cable', .6, 1.3], ['trunk', .68, .92], ['mast', .84, 1], ['trunk', .93, 1]],
  lab: [['glass', .2, .9], ['rack', .3, 1], ['vat', .4, 1], ['vat', .46, 1], ['glass', .6, .9], ['theatre', .72, 1], ['rack', .82, 1], ['vat', .9, 1]],
  camp: [['module', .16, 1], ['module', .32, 1], ['orbit', .42, 1.1], ['rack', .56, .9], ['module', .7, 1], ['duct', .84, 1]],
  crescent: [['arch', .16, 1.1], ['arch', .32, 1.2], ['arch', .5, 1.2], ['arch', .68, 1.2], ['arch', .86, 1.1]],
  urns: [['arch', .14, 1], ['arch', .34, 1.1], ['mural', .5, .9], ['arch', .66, 1.1], ['arch', .86, 1]],
  pilot: [['arch', .16, 1.1], ['mural', .28, .85], ['arch', .5, 1.1], ['pilot', .76, 1.15], ['arch', .92, 1.1]],
  asteroid: [['rock', .14, 1], ['rock', .3, 1.1], ['module', .44, .9], ['rock', .58, 1], ['mast', .72, .9], ['rock', .86, 1.1]],
  mural: [['arch', .12, 1], ['mural', .24, 1], ['mural', .46, 1], ['mural', .68, 1], ['arch', .8, 1.1], ['arch', .92, 1.1]],
  altar: [['fern', .12, .9], ['fern', .22, 1], ['rock', .34, .8], ['fern', .44, 1], ['monolith', .56, 1], ['module', .72, .8], ['fern', .84, 1]],
  jungle: [['fern', .1, .9], ['fern', .2, 1.1], ['module', .3, .8], ['fern', .4, 1], ['rock', .52, .9], ['fern', .62, 1.1], ['fern', .74, .9], ['rock', .84, 1], ['fern', .92, 1]],
  snow: [['drift', .1, 1], ['stake', .16, 1], ['drift', .24, 1.1], ['stake', .3, 1], ['rock', .38, .8], ['stake', .44, 1], ['drift', .52, 1.2], ['stake', .6, 1], ['drift', .7, 1], ['dome', .86, 1.1]],
  seed: [['arch', .12, 1], ['vat', .24, 1.2], ['arch', .36, 1.1], ['vat', .5, 1.2], ['stasis', .62, 1], ['arch', .74, 1.1], ['vat', .84, 1.2], ['arch', .94, 1]],
  stasis: [['arch', .14, 1.1], ['mural', .3, .85], ['arch', .46, 1.1], ['stasis', .62, 1.15], ['arch', .78, 1.1], ['mural', .92, .8]],
  rift: [['rock', .12, 1], ['module', .22, 1], ['tank', .36, .9], ['drill', .5, 1], ['module', .66, 1], ['rock', .8, 1.1], ['module', .92, .9]],
  clinic: [['bed', .2, 1], ['module', .3, .9], ['bed', .4, 1], ['bed', .52, 1], ['theatre', .66, 1], ['rack', .78, .9], ['bed', .9, 1]],
  tanks: [['tank', .2, 1], ['tank', .3, 1.05], ['duct', .42, 1], ['tank', .54, 1.05], ['tank', .68, 1], ['duct', .76, 1], ['tank', .86, 1.05]],
  cavity: [['drill', .24, 1], ['rock', .36, 1], ['arch', .5, 1.05], ['mural', .62, .85], ['arch', .76, 1.05], ['rock', .9, 1]],
  school: [['module', .2, .9], ['school', .38, 1], ['school', .56, 1.05], ['school', .7, 1], ['bed', .86, .9]],
  ward: [['bed', .14, 1], ['bed', .22, 1], ['bed', .3, 1], ['bed', .38, 1], ['bed', .46, 1], ['theatre', .58, .95], ['bed', .66, 1], ['bed', .74, 1], ['desk', .82, 1], ['bed', .92, 1]],
  engine: [['duct', .16, 1], ['engine', .3, 1], ['rack', .42, 1], ['engine', .6, 1], ['duct', .72, 1], ['engine', .86, 1.05]],
  orphee: [['orbit', .16, 1.1], ['rack', .28, 1], ['orbit', .42, 1.2], ['fire', .6, 1], ['orbit', .72, 1.1], ['fire', .84, 1.1], ['rack', .93, 1]],
  maze: [['wall', .12, .9], ['camera', .2, 1], ['wall', .28, .9], ['wall', .42, .9], ['camera', .5, 1], ['wall', .58, .9], ['wall', .7, .9], ['camera', .78, 1], ['wall', .88, .9]],
  screens: [['duct', .16, 1], ['screens', .32, 1], ['desk', .44, .9], ['screens', .56, 1], ['screens', .74, 1], ['rack', .87, 1]],
  archive: [['shelf', .14, 1], ['shelf', .26, 1], ['shelf', .4, 1], ['screens', .5, .8], ['shelf', .64, 1], ['shelf', .76, 1], ['shelf', .9, 1]],
  sleep: [['podBlue', .12, 1], ['podBlue', .165, 1], ['podGreen', .21, 1], ['podBlue', .255, 1], ['podBlue', .34, 1], ['podGreen', .385, 1], ['podBlue', .43, 1], ['podBlue', .52, 1], ['podBlue', .565, 1], ['podGreen', .61, 1], ['rack', .7, 1], ['podBlue', .76, 1], ['podGreen', .805, 1], ['podBlue', .9, 1]],
  theatre: [['podGreen', .2, 1], ['podGreen', .26, 1], ['rack', .36, 1], ['theatre', .52, 1.1], ['desk', .66, .8], ['podBlue', .78, 1], ['podBlue', .84, 1]],
  bridge: [['rack', .18, 1], ['duct', .3, 1], ['podBlue', .42, 1], ['helm', .6, 1.05], ['fire', .74, 1], ['helm', .88, 1]],
  foundry: [['cage', .14, 1], ['furnace', .26, .9], ['cage', .38, 1], ['pour', .47, .9], ['loader', .56, 1], ['furnace', .66, .9], ['cage', .77, 1], ['pour', .86, .9], ['loader', .94, 1]],
  cages: [['cage', .14, 1], ['cage', .22, 1], ['glass', .34, .9], ['cage', .48, 1], ['cage', .56, 1], ['rack', .66, 1], ['cage', .78, 1], ['cage', .87, 1]],
  // Spec 017.
  nest: [['resin', .14, 1], ['crates', .26, 1], ['resin', .38, 1.1], ['rack', .47, 1], ['resin', .58, 1], ['crates', .7, .9], ['resin', .8, 1.15], ['resin', .92, 1]],
  c12: [['rack', .16, 1], ['desk', .3, 1], ['duct', .4, 1], ['crates', .52, 1], ['loader', .62, 1], ['barrier', .76, 1], ['tank', .88, .9]],
  road: [['barrier', .12, 1], ['crates', .22, .9], ['rock', .34, .9], ['hull', .48, .8], ['mast', .6, .9], ['rock', .72, 1], ['module', .84, 1], ['barrier', .94, 1]],
  ring: [['orbit', .16, 1.1], ['duct', .28, 1], ['desk', .4, .9], ['orbit', .5, 1.1], ['crates', .62, 1], ['rack', .74, 1], ['orbit', .86, 1.1]],
  reef: [['coral', .1, 1], ['tank', .2, .9], ['coral', .32, 1.15], ['well', .42, 1], ['coral', .54, 1], ['tank', .64, .9], ['coral', .76, 1.2], ['coral', .9, 1]],
  burrow: [['rock', .12, 1.1], ['resin', .24, .8], ['well', .32, 1], ['rock', .44, 1.2], ['drill', .56, 1], ['resin', .68, .9], ['rock', .8, 1.1], ['well', .9, .9]],
  deadhive: [['resin', .1, 1.1], ['rock', .22, 1], ['resin', .34, 1.2], ['rack', .46, 1], ['resin', .56, .9], ['rack', .66, 1], ['resin', .78, 1.2], ['rock', .92, 1]],
  crater: [['hull', .12, .9], ['rock', .26, 1.1], ['module', .38, .8], ['hull', .52, 1], ['rock', .66, 1], ['mast', .76, .9], ['hull', .9, .9]],
  debris: [['hull', .14, .9], ['orbit', .28, 1.1], ['rack', .4, 1], ['hull', .54, 1], ['orbit', .68, 1.1], ['rack', .78, 1], ['hull', .92, .8]],
  overgrown: [['tree', .1, 1], ['fern', .2, 1], ['module', .3, .9], ['tree', .42, 1.1], ['rack', .52, .9], ['fern', .62, 1.1], ['tree', .74, 1], ['hull', .86, .8], ['tree', .95, .9]],
  temple: [['tree', .1, .9], ['monolith', .22, 1], ['arch', .36, 1.1], ['mural', .5, .9], ['monolith', .62, 1.1], ['arch', .76, 1.1], ['tree', .92, 1]],
  hunt: [['trophy', .12, 1], ['fern', .22, 1], ['barrier', .32, .7], ['trophy', .44, 1.1], ['monolith', .56, .9], ['fern', .68, 1], ['trophy', .8, 1], ['trophy', .9, 1.1]],
  docks: [['barrier', .12, 1], ['crates', .22, 1], ['orbit', .34, 1.2], ['desk', .46, 1], ['crates', .58, 1.1], ['orbit', .7, 1.2], ['barrier', .82, 1], ['desk', .92, .9]],
  hearing: [['desk', .16, 1.1], ['screens', .3, .9], ['desk', .44, 1.1], ['shelf', .56, .9], ['desk', .68, 1.1], ['screens', .8, .9], ['desk', .92, 1]],
  metro: [['barrier', .1, 1], ['train', .26, 1], ['duct', .42, 1], ['barrier', .52, 1], ['train', .66, 1], ['rack', .8, 1], ['train', .92, 1]],
  swamp: [['fern', .1, 1], ['tree', .2, 1], ['harvester', .34, 1], ['fern', .46, 1.2], ['tree', .56, 1.1], ['well', .66, 1], ['fern', .76, 1.1], ['tree', .9, 1]],
  shaft: [['drill', .14, 1], ['drift', .24, 1], ['module', .34, 1], ['stake', .42, 1], ['drill', .54, 1], ['drift', .64, 1.2], ['heater', .72, 1], ['module', .84, 1]],
  pier: [['well', .12, 1], ['crates', .22, 1], ['mast', .34, .9], ['tank', .46, 1], ['crates', .58, 1], ['mast', .7, 1], ['coral', .82, .8], ['tank', .92, 1]],
  works: [['engine', .16, 1], ['duct', .3, 1], ['tank', .42, 1], ['loader', .52, 1], ['engine', .64, 1], ['crates', .76, 1], ['duct', .86, 1]],
  // Spec 021.
  hadley: [['welded', .1, 1], ['acidhole', .24, 1], ['desk', .34, .9], ['crates', .45, 1.1], ['tube', .55, 1], ['tube', .575, 1], ['tube', .6, 1], ['bed', .66, 1], ['duct', .8, 1], ['screens', .92, .8]],
  hive2179: [['duct', .1, 1], ['resin', .2, 1.1], ['engine', .3, .9], ['cocoon', .4, 1], ['cocoon', .47, 1.05], ['resin', .55, 1.2], ['cocoon', .64, 1], ['eggs', .74, .9], ['resin', .84, 1.2], ['engine', .93, .9]],
  opcentre: [['crates', .12, 1], ['screens', .22, .8], ['welded', .35, 1], ['duct', .45, 1], ['turret', .54, 1], ['desk', .62, 1], ['duct', .7, 1.1], ['bed', .79, 1], ['tube', .84, 1], ['tube', .865, 1], ['welded', .94, .9]],
  queenroom: [['duct', .1, 1], ['resin', .22, 1.1], ['engine', .34, .9], ['cocoon', .46, 1], ['cocoon', .57, 1.05], ['resin', .67, 1.2], ['eggs', .76, 1], ['eggs', .82, 1.1], ['eggs', .88, 1], ['eggs', .94, 1.1]],
  galley: [['duct', .08, 1], ['tank', .18, .9], ['desk', .27, 1], ['rack', .35, .9], ['desk', .43, 1], ['crates', .5, .8], ['duct', .57, 1], ['eggs', .67, .9], ['resin', .76, 1.1], ['duct', .88, 1]],
  betty: [['hangar', .12, 1], ['crates', .28, 1.1], ['hangar', .4, 1], ['loader', .52, 1.05], ['crates', .62, 1], ['hangar', .74, 1], ['podBlue', .86, 1], ['podBlue', .9, 1], ['podBlue', .94, 1]],
  sulaco: [['bay', .12, 1], ['crates', .28, 1.1], ['bay', .4, 1], ['loader', .52, 1.05], ['crates', .62, 1], ['bay', .74, 1], ['podBlue', .86, 1], ['podBlue', .9, 1], ['podBlue', .94, 1]],
  atarax: [['desk', .16, 1], ['glass', .3, 1], ['rack', .42, 1], ['glass', .54, 1], ['desk', .66, 1], ['screens', .78, .9], ['glass', .9, .9]]
});

const cache = new Map();
/** Draws a set piece standing on `bottom`, centred on x. Returns 'image' (blit) or 'primitive'. */
// Pieces that the game already owns as pictures (props of the painted stages, vehicles, sentry): the picture, its crop
// and its width on the ground. Same slot, same place; the drawn piece stays while the picture loads.
const PROP = (path, rect, width, extra) => Object.freeze({ src: path.startsWith('../') ? `/assets/${path.slice(3)}.png` : `/assets/openai/${path}.png`, rect, width, ...extra }), ST = 'stages/xeno-trials-v', EQ = 'equipment/v12', CV = 'sprites/alien-covenant-v';
export const ANNEX_PIECE_ART_V188 = Object.freeze({
  crawler: PROP(EQ + '1-vehicles/crucible-caravan-crawler-native-v121', null, 316), drill: PROP(EQ + '1-vehicles/mining-bore-crawler-native-v121', null, 330), loader: PROP(EQ + '0-vehicles/p5000-work-loader-native-v120', null, 128), turret: PROP(EQ + '0-weapons/ua-571c-sentry-native-v120', null, 112),
  desk: PROP(ST + '196/hadleys-hope-operations-props', [972, 551, 563, 300], 186), crates: PROP(ST + '198/hadleys-hope-service-corridor-props', [116, 330, 551, 371], 150), tank: PROP(ST + '198/hadleys-hope-service-corridor-props', [1359, 397, 540, 304], 230),
  line: PROP(ST + '198/sevastopol-synthetic-line-props', [594, 467, 671, 478], 250), rack: PROP(ST + '198/nostromo-maintenance-props', [1629, 65, 501, 654], 108), vat: PROP(ST + '196/renaissance-laboratory-props', [8, 445, 703, 522], 200), screens: PROP(ST + '196/renaissance-laboratory-props', [825, 513, 704, 453], 216),
  bed: PROP(ST + '194/hadleys-hope-medlab-props', [910, 600, 619, 411], 150), theatre: PROP(ST + '194/prometheus-medpod-props', [45, 403, 1061, 467], 268), glass: PROP(ST + '196/nostromo-infirmary-props', [1561, 208, 575, 507], 190), helm: PROP(ST + '196/nostromo-bridge-props', [16, 225, 1064, 492], 300), fire: PROP(ST + '196/hadleys-hope-operations-props', [3, 571, 448, 281], 170),
  // 2026-12-23: what was still drawn with flat shapes.
  rock: PROP(CV + '016/world-planet4-shore-rock', null, 260), tree: PROP(CV + '016/world-juggernaut-broken-stump', null, 200), fern: PROP(CV + '016/world-planet4-scorched-grass', null, 230, { tint: 'rgba(38,74,34,.42)' }), stasis: PROP(CV + '016/prop-engineer-cryopod-reference', [99, 223, 1500, 372], 290),
  module: PROP('../act5/v188/colonist-trailer', null, 280), farm: PROP('../asphodele/v188/asph-hydro-bays', null, 270), cage: PROP('hub/props/quarantine-unit', null, 168), shelf: PROP('../asphodele/v188/asph-relay-bays', null, 196), tube: PROP('../dlc/aliens-1986/v115/props/specimen-jar', null, 74),
  well: PROP(ST + '196/bouvet-pyramid-entrance-props', [10, 379, 786, 592], 190), hull: PROP(ST + '196/fiorina-evac-shore-props', [6, 489, 952, 374], 380), cradle: PROP(ST + '198/covenant-maintenance-workshop-props', [1325, 12, 837, 687], 160), coral: PROP(ST + '194/auriga-nursery-props', [905, 472, 616, 531], 230),
  cocoon: PROP('../dlc/aliens-1986/v115/architecture/colonist-cocoon', [223, 4, 547, 1523], 82, { repeat: [[0, .96], [74, 1.04], [152, .9]] }), drift: PROP(CV + '016/world-planet4-shore-rock', null, 250, { tint: 'rgba(222,232,240,.74)' }),
  harvester: PROP('../dlc/aliens-1986/v122/exteriors/jorden-survey-tractor', null, 330, { tint: 'rgba(120,92,30,.3)', ahead: 100, over: harvesterReel }),
  resin: PROP(ST + '194/lv426-egg-hold-props', [1303, 231, 867, 477], 260, { tint: 'rgba(24,20,14,.55)' }), barrier: PROP('../asphodele/v188/asph-echo8-barricade', null, 240), duct: PROP('metroidvania/props/foreground-pipes', null, 150), engine: PROP('hub/props/life-support-scrubber', null, 250),
  orbit: PROP('../insertion/v188/moon-limb', [11, 11, 1226, 1229], 260, { inset: [4, 4, 252, 130] }), // a real moon in the bay window
  // The seat, seen in the depth of its hall: cut from the picture of the derelict, edges faded into the wall.
  pilot: PROP(ST + '192/screen/lv426-derelict-pilot', [1090, 0, 510, 226], 640, { fade: true }),
  eggs: PROP('../user/drive-v123/enemies/creature-lifecycle-egg-closed', null, 66, { repeat: [[0, .92], [58, 1.1], [124, .96], [180, 1.06]] }),
  podBlue: PROP(ST + '194/nostromo-hypersleep-props', [1171, 300, 797, 380], 196, { glow: 'rgba(110,200,255,.34)' }), podGreen: PROP(ST + '194/nostromo-hypersleep-props', [1171, 300, 797, 380], 196, { glow: 'rgba(90,255,130,.42)' })
});
/** The cutting head of the farm machine: arm, reel with its bars and tines, trough on the ground. Facing left, foot at h. */
function harvesterReel(c, h) {
  const x = 62, y = h - 44, R = 38;
  line(c, '#14181a', 13, [150, h - 66], [x + 4, y]); line(c, '#8f7a3a', 9, [150, h - 66], [x + 4, y]); line(c, '#d1b45c', 2, [150, h - 69], [x + 6, y - 3]);
  shape(c, grad(c, 0, h - 26, 0, h, '#8a7440', '#2b2414'), [6, h - 12], [30, h - 22], [120, h - 26], [128, h - 6], [10, h - 3]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R; line(c, '#1a1e20', 5, [x, y], [px, py]); line(c, '#7f888a', 2.6, [x, y], [px, py]); const b = a + TAU / 6; line(c, '#1a1e20', 5, [px, py], [x + Math.cos(b) * R, y + Math.sin(b) * R]); line(c, '#a8894a', 2.8, [px, py], [x + Math.cos(b) * R, y + Math.sin(b) * R]); for (let t = 0; t < 3; t++) { const q = (t + .5) / 3, tx = px + (x + Math.cos(b) * R - px) * q, ty = py + (y + Math.sin(b) * R - py) * q; line(c, '#565e60', 1.6, [tx, ty], [tx + Math.cos(a + .5) * 9, ty + Math.sin(a + .5) * 9 + 2]); } }
  oval(c, '#14181a', x, y, 9, 9); oval(c, '#8b9496', x - 1, y - 1, 5.4, 5.4); for (let i = 0; i < 9; i++) line(c, '#3f474a', 3, [10 + i * 12, h - 8], [2 + i * 12, h - 2]); // knives
}
/** Pieces no picture replaces keep their drawing, but take a real surface: rock, bark or worn metal, cut from a picture. */
const SKIN = (src, rect, strength, blend = 'overlay') => Object.freeze({ src: `/assets/${src}.png`, rect, strength, blend });
const ROCK = SKIN('openai/sprites/alien-covenant-v016/world-planet4-shore-rock', [560, 340, 520, 360], .6), BARK = SKIN('openai/sprites/alien-covenant-v016/world-juggernaut-broken-stump', [420, 520, 270, 420], .65), WORN = SKIN('insertion/v188/moon-limb', [340, 340, 560, 560], .2);
export const ANNEX_PIECE_SKINS_V188 = Object.freeze({ mural: ROCK, monolith: ROCK, arch: ROCK, dome: ROCK, trunk: BARK, wall: WORN, welded: WORN, train: WORN, hangar: WORN, bay: WORN, furnace: WORN, pour: WORN, mast: WORN, school: WORN });
function skinImage(id) {
  const skin = ANNEX_PIECE_SKINS_V188[id]; if (!skin || typeof globalThis.Image !== 'function') return null;
  const image = pieceImage(skin.src); return image.complete && image.naturalWidth ? image : null;
}
function applySkin(canvas, c, id, image) {
  const { rect: [sx, sy, sw, sh], strength, blend } = ANNEX_PIECE_SKINS_V188[id], layer = document.createElement('canvas'), W = layer.width = canvas.width, H = layer.height = canvas.height, l = layer.getContext('2d'), side = Math.min(300, Math.max(W, H));
  for (let y = 0, row = 0; y < H; y += side, row++) for (let x = 0, col = 0; x < W; x += side, col++) { l.save(); l.translate(x + (col & 1 ? side : 0), y + (row & 1 ? side : 0)); l.scale(col & 1 ? -1 : 1, row & 1 ? -1 : 1); l.drawImage(image, sx, sy, sw, sh, 0, 0, side + 1, side + 1); l.restore(); } // mirrored tiles: no seam
  l.globalCompositeOperation = 'destination-in'; l.drawImage(canvas, 0, 0);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = blend; c.globalAlpha = strength; c.drawImage(layer, 0, 0); c.restore();
}
/** Pieces that only stood for the wall behind them: a room lined with its painted wall (place-walls-v188.js) drops them. */
export const ANNEX_WALL_PIECES_V188 = Object.freeze(['pilot', 'arch', 'duct', 'resin', 'bay', 'hangar', 'furnace', 'engine']);
const pieceImages = new Map();
function pieceImage(src) { let image = pieceImages.get(src); if (!image) { image = new globalThis.Image(); image.decoding = 'async'; image.src = src; pieceImages.set(src, image); } return image; }
function pieceArt(id) {
  const art = ANNEX_PIECE_ART_V188[id]; if (!art || typeof globalThis.Image !== 'function') return null;
  const image = pieceImage(art.src);
  if (!image.complete || !image.naturalWidth) return null;
  const [sx, sy, sw, sh] = art.rect || opaqueBox(image);
  if (art.inset) { const [w, h, paint] = ANNEX_PIECES_V188[id], [x, y, iw, ih] = art.inset, size = iw * 1.15; return [w, h, c => { paint(c, w, h); c.save(); c.beginPath(); c.rect(x, y, iw, ih); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(image, sx, sy, sw, sh, x + iw * .1, y + ih * .3, size, size); const g = c.createLinearGradient(x, 0, x + iw, 0); g.addColorStop(.1, 'rgba(2,5,9,.96)'); g.addColorStop(.75, 'rgba(2,5,9,.1)'); c.globalCompositeOperation = 'source-atop'; c.beginPath(); c.arc(x + iw * .1 + size / 2, y + ih * .3 + size / 2, size / 2 + 1, 0, TAU); c.fillStyle = g; c.fill(); c.restore(); }]; }
  if (art.over) { const tall = Math.round(art.width * sh / sw); return [art.width + art.ahead, tall, (c, w, h) => { c.imageSmoothingQuality = 'high'; c.drawImage(image, sx, sy, sw, sh, art.ahead, 0, art.width, tall); c.globalCompositeOperation = 'source-atop'; c.fillStyle = art.tint; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; art.over(c, h); }]; }
  if (art.repeat) { const tall = art.width * sh / sw; return [art.repeat.at(-1)[0] + Math.ceil(art.width * 1.1), Math.ceil(tall * 1.1), (c, w, h) => { c.imageSmoothingQuality = 'high'; for (const [x, s] of art.repeat) c.drawImage(image, sx, sy, sw, sh, x, h - tall * s, art.width * s, tall * s); }]; }
  return [art.width, Math.round(art.width * sh / sw), (c, w, h) => { c.imageSmoothingQuality = 'high'; c.drawImage(image, sx, sy, sw, sh, 0, 0, w, h); if (art.tint) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = art.tint; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; } if (art.glow) { c.globalCompositeOperation = 'lighter'; glow(c, art.glow, w * .5, h * .42, w * .4); c.globalCompositeOperation = 'source-over'; }
    if (art.fade) { c.globalCompositeOperation = 'screen'; c.globalAlpha = .9; c.drawImage(image, sx, sy, sw, sh, 0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.save(); c.translate(w / 2, h * .62); c.scale(w / 2, h * .7); const g = c.createRadialGradient(0, 0, .62, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); c.globalCompositeOperation = 'source-over'; } }];
}
/** Opaque part of a picture without a declared crop, read once at a small size. */
const boxes = new WeakMap();
function opaqueBox(image) {
  if (boxes.has(image)) return boxes.get(image);
  const w = image.naturalWidth, h = image.naturalHeight; let box = [0, 0, w, h];
  try { const k = 256 / w, canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = Math.round(h * k); const c = canvas.getContext('2d', { willReadFrequently: true }); c.drawImage(image, 0, 0, 256, canvas.height); const data = c.getImageData(0, 0, 256, canvas.height).data; let x0 = 256, x1 = 0, y0 = canvas.height, y1 = 0;
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < 256; x++) if (data[(y * 256 + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    if (x1 > x0) box = [x0 / k, y0 / k, (x1 - x0) / k, (y1 - y0) / k]; } catch { /* the whole picture then */ }
  boxes.set(image, box); return box;
}

export function drawAnnexPieceV188(ctx, id, x, bottom, scale = 1, { shade = 0, tone = 0 } = {}) {
  const entry = ANNEX_PIECES_V188[id];
  if (!entry) throw new Error(`Unknown annex piece: ${id}`);
  const art = pieceArt(id), skin = art ? null : skinImage(id), [w, h, paint] = art || entry, dw = w * scale, dh = h * scale;
  const key = `${art ? 'art:' : skin ? 'skin:' : ''}${tone ? `${id}|${tone}` : id}`;
  let baked = cache.get(key);
  if (baked === undefined) {
    baked = null;
    try {
      const canvas = globalThis.document?.createElement?.('canvas'), c = canvas?.getContext?.('2d');
      if (c) { canvas.width = w * 2; canvas.height = h * 2; c.scale(2, 2); paint(c, w, h); if (skin) applySkin(canvas, c, id, skin); baked = canvas;
        // `tone`: the scene's own light. The piece is dimmed as a solid object, a little more towards the ground.
        if (tone && c.createLinearGradient) { const g = c.createLinearGradient(0, 0, 0, h); g?.addColorStop(0, `rgba(14,18,20,${tone * .8})`); g?.addColorStop(1, `rgba(8,10,12,${Math.min(.85, tone * 1.25)})`); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); } }
    } catch { baked = null; }
    cache.set(key, baked);
  }
  ctx.save();
  try {
    if (id !== 'pilot') { ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.beginPath(); ctx.ellipse(x, bottom - 1, dw * .5, 6, 0, 0, TAU); ctx.fill(); }
    if (shade) ctx.globalAlpha *= 1 - shade;
    if (baked) { ctx.drawImage(baked, x - dw / 2, bottom - dh, dw, dh); return 'image'; }
    ctx.translate(x - dw / 2, bottom - dh); ctx.scale(scale, scale); paint(ctx, w, h); return 'primitive';
  } finally { ctx.restore(); }
}

function urn(c, x, y, broken, time) {
  if (broken) { shape(c, '#2a2e27', [x - 18, y], [x - 14, y - 16], [x - 4, y - 8], [x + 6, y - 20], [x + 15, y]); oval(c, 'rgba(6,6,8,.85)', x, y - 1, 34, 5); return; }
  shape(c, grad(c, x - 18, 0, x + 18, 0, '#4e554b', '#8a917f', '#33382f'), [x - 13, y], [x - 19, y - 32], [x - 10, y - 54], [x + 10, y - 54], [x + 19, y - 32], [x + 13, y]);
  oval(c, '#6b7263', x, y - 55, 11, 5); for (let i = 1; i < 4; i++) line(c, 'rgba(16,20,14,.5)', 1.5, [x - 17, y - 12 * i], [x + 17, y - 12 * i]);
  c.globalAlpha *= .4 + .2 * Math.sin(time * 1.3 + x); oval(c, 'rgba(190,210,190,.35)', x, y - 62, 15, 5); c.globalAlpha = 1;
}
/** Spores drifting over a stretch of ground. */
function spores(c, x0, x1, ground, time, strength = 1) {
  const count = Math.min(70, Math.round((x1 - x0) / 9));
  c.save();
  box(c, grad(c, 0, ground - 140, 0, ground, 'rgba(120,134,70,0)', `rgba(96,108,52,${.26 * strength})`), x0, ground - 140, x1 - x0, 140);
  for (let i = 0; i < count; i++) { const r = Math.abs(Math.sin(i * 91.7)), x = x0 + ((i / count + Math.sin(time * .11 + i) * .02 + 1) % 1) * (x1 - x0), y = ground - 6 - ((r * 150 + time * (6 + r * 12)) % 150); c.fillStyle = `rgba(206,214,140,${(.28 + .4 * r) * strength})`; c.beginPath(); c.arc(x, y, .8 + r * 1.7, 0, TAU); c.fill(); }
  c.restore();
}
/** A limb with a real volume: wide at `a`, narrow at `b`, lit from the front. */
function limb(c, [ax, ay], [bx, by], wide, thin, tones) {
  const length = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / length, ny = (bx - ax) / length, mx = ax + (bx - ax) * .36, my = ay + (by - ay) * .36, belly = wide * 1.12;
  c.fillStyle = grad(c, Math.min(ax, bx) - wide, 0, Math.max(ax, bx) + wide, 0, ...tones); c.beginPath(); c.moveTo(ax + nx * wide, ay + ny * wide);
  c.quadraticCurveTo(mx + nx * belly, my + ny * belly, bx + nx * thin, by + ny * thin); c.lineTo(bx - nx * thin, by - ny * thin);
  c.quadraticCurveTo(mx - nx * belly, my - ny * belly, ax - nx * wide, ay - ny * wide); c.closePath(); c.fill();
  for (const [x, y, radius] of [[ax, ay, wide], [bx, by, thin]]) { c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.fill(); }
}
/**
 * The Engineer of Prometheus (2012): a hairless giant, skin like marble, eyes entirely black, in a dark pressure suit that
 * looks grown on the body (ribs, tubes, neck ring). Also the project's « bâtisseur » and « Dormeur », of the
 * same people. Drawn by the project, not a copy of a still. Feet on `y`.
 */
export function drawAnnexBuilderV188(c, { x, y, height = 146, facing = 1, stride = 0, strike = 0, hurt = 0 } = {}) {
  const s = height / 150; c.save();
  try {
    c.translate(x, y); c.scale(facing < 0 ? -s : s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    const swing = Math.sin(stride) * 17, bob = -Math.abs(Math.sin(stride)) * 2, near = ['#1b2021', '#4b5454', '#7d8783'], far = ['#0c0f10', '#23292a', '#343c3c'], skin = ['#8f9a9b', '#dfe5e2', '#f6f8f4'];
    const rings = (from, to, count, w, tone) => { for (let i = 1; i <= count; i++) { const t = i / (count + 1), px = from[0] + (to[0] - from[0]) * t, py = from[1] + (to[1] - from[1]) * t; c.strokeStyle = tone; c.lineWidth = 1.1; c.beginPath(); c.moveTo(px - w * (1 - t * .3), py + 1.5); c.quadraticCurveTo(px, py + 4.5, px + w * (1 - t * .3), py); c.stroke(); } };
    const leg = (dx, tones, front) => {
      const hip = [front ? 2 : -2, -70 + bob], lift = Math.max(0, (front ? 1 : -1) * Math.cos(stride)) * (Math.abs(swing) > 1 ? 5 : 0), knee = [dx * .5 + 4, -38 - lift * .5], ankle = [dx, -8 - lift];
      limb(c, hip, knee, 9.6, 6.6, tones); limb(c, knee, ankle, 7, 4.2, tones);
      shape(c, tones[0], [ankle[0] - 5, ankle[1] - 2], [ankle[0] + 4, ankle[1] - 3], [ankle[0] + 15, ankle[1] + 5], [ankle[0] + 15, ankle[1] + 8], [ankle[0] - 6, ankle[1] + 8]);
      if (front) { rings(hip, knee, 5, 7, 'rgba(8,11,11,.6)'); rings(knee, ankle, 5, 5, 'rgba(8,11,11,.6)'); oval(c, 'rgba(142,156,150,.3)', knee[0] + 3, knee[1] - 1, 2.6, 4.4); line(c, 'rgba(198,210,202,.4)', 1.2, [hip[0] + 7, hip[1] + 6], [knee[0] + 6, knee[1] - 5]); }
    };
    const arm = (dx, dy, tones, front) => {
      const shoulder = [front ? 1 : -1, -110 + bob], elbow = [dx * .5 - 4, -88 + dy * .45 + bob], hand = [dx, -66 + dy + bob];
      limb(c, shoulder, elbow, 7.6, 5.2, tones); limb(c, elbow, hand, 5.8, 3.2, tones);
      if (front) { rings(shoulder, elbow, 3, 6, 'rgba(8,11,11,.6)'); rings(elbow, hand, 3, 4.4, 'rgba(8,11,11,.6)'); oval(c, 'rgba(142,156,150,.28)', shoulder[0] + 2, shoulder[1] - 3, 5, 3.4); }
      const pale = front ? '#e6ebe7' : '#8c9694', way = Math.sign(hand[0] - elbow[0]) || 1; oval(c, pale, hand[0] + way * 1.5, hand[1] + 3, 3.8, 4.8);
      for (let i = 0; i < 3; i++) line(c, pale, 1.9, [hand[0] + way * (i * 1.5 - .5), hand[1] + 6], [hand[0] + way * (i * 1.7 + 1), hand[1] + 12]);
    };
    leg(-swing, far, false); arm(swing * .75 - 3, 0, far, false);
    leg(swing, near, true);
    // Torso: broad shoulders, narrow waist, ribs of the suit and the tubes that run down its side.
    c.fillStyle = grad(c, -20, 0, 20, 0, '#14191a', '#434c4c', '#7a8480'); c.beginPath(); c.moveTo(-15, -117 + bob); c.quadraticCurveTo(-22, -106 + bob, -14, -86); c.quadraticCurveTo(-11, -74, -12, -64); c.lineTo(11, -64);
    c.quadraticCurveTo(10, -76, 15, -88); c.quadraticCurveTo(22, -106 + bob, 14, -118 + bob); c.closePath(); c.fill();
    for (let i = 0; i < 6; i++) { const at = -108 + i * 6.4 + bob, w = 17 - i * 1.3; c.strokeStyle = 'rgba(7,10,10,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-w, at - 2); c.quadraticCurveTo(2, at + 6, w, at - 3); c.stroke(); c.strokeStyle = 'rgba(190,203,196,.22)'; c.lineWidth = .9; c.beginPath(); c.moveTo(0, at + 4); c.quadraticCurveTo(w * .6, at + 3, w, at - 1.4); c.stroke(); }
    for (const dx of [-7, -3.5]) { c.strokeStyle = '#0d1112'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(dx - 4, -114 + bob); c.bezierCurveTo(dx - 11, -98, dx - 3, -84, dx - 4, -66); c.stroke(); c.strokeStyle = 'rgba(150,164,158,.35)'; c.lineWidth = .8; c.stroke(); }
    line(c, '#1a1f20', 3.4, [-12, -66], [11, -66]);
    // Neck, ring of the suit, then the head: high skull, heavy brow, straight nose, small ear.
    limb(c, [0, -114 + bob], [4, -126 + bob], 7, 5.6, skin); c.strokeStyle = '#0f1415'; c.lineWidth = 4.2; c.beginPath(); c.ellipse(1, -117 + bob, 10, 3.6, -.12, 0, Math.PI * 2); c.stroke(); c.strokeStyle = 'rgba(172,186,180,.45)'; c.lineWidth = 1; c.stroke();
    c.save(); c.translate(4.6, -135.5 + bob); c.scale(.88, .9); c.fillStyle = grad(c, -11, 0, 12, 0, ...skin); c.beginPath(); c.moveTo(-9, 8); c.bezierCurveTo(-14, -2, -11, -15, 0, -15.5); c.bezierCurveTo(8, -15.5, 10.5, -9, 9.6, -4.4); c.lineTo(10.4, -2.6); c.lineTo(9.4, -1.4); c.lineTo(12.6, 3.8); c.lineTo(10, 5); c.lineTo(10.6, 7.4); c.lineTo(9.6, 8.4); c.lineTo(10, 11.6); c.quadraticCurveTo(7, 14.4, 2, 12.4); c.quadraticCurveTo(-4, 11, -9, 8); c.closePath(); c.fill();
    c.fillStyle = 'rgba(70,82,86,.32)'; c.beginPath(); c.moveTo(-9, 8); c.bezierCurveTo(-13, -1, -10, -13, -3, -15); c.bezierCurveTo(-7, -7, -6, 2, -1, 11.6); c.closePath(); c.fill();
    shape(c, 'rgba(52,62,66,.5)', [3.4, -4], [9.6, -4.4], [9, -.4], [5, .4]); oval(c, '#050606', 7, -1.6, 2.3, 1.7); oval(c, 'rgba(238,244,242,.85)', 7.7, -2.2, .5, .4); line(c, 'rgba(84,60,60,.65)', 1, [6.4, 8], [10, 7.6]);
    oval(c, '#b9c2c0', -2.6, .6, 1.7, 3); line(c, 'rgba(66,76,80,.6)', .8, [-2.8, -1], [-2.4, 2]); line(c, 'rgba(255,255,255,.45)', 1, [2, -14], [7.4, -9.4]); c.restore();
    if (strike > 0) arm(35, -40, near, true); else arm(-swing * .75 + 7, 0, near, true);
    if (hurt > 0) { c.globalAlpha = Math.min(.5, hurt); oval(c, '#dfe8e0', 0, -88, 22, 36); }
  } finally { c.restore(); }
}
export function drawAnnexAdversaryV188(ctx, enemy, time = 0) {
  if (enemy.annexV188?.tint !== 'engineer') return false;
  drawAnnexBuilderV188(ctx, { x: enemy.x + enemy.w / 2, y: enemy.y + enemy.h, height: Math.max(130, enemy.h * 1.03), facing: enemy.facing >= 0 ? 1 : -1,
    stride: Math.abs(enemy.vx || 0) > 4 ? time * 6 : 0, strike: enemy.attacking ? 1 : 0, hurt: enemy.hurtClock || enemy.flashClock || 0 });
  return true;
}
/** Spec 017: a tall hunter under camouflage: only the way the air bends (the look of Predator, 1987; no body is shown). */
function shimmer(c, x, y, facing, time) {
  c.save(); c.translate(x, y); c.scale(facing < 0 ? -1 : 1, 1);
  try {
    const beat = .5 + .5 * Math.sin(time * 1.7);
    for (const [dx, tone] of [[-3 - beat * 3, 'rgba(180,226,232,.10)'], [3 + beat * 3, 'rgba(24,34,36,.13)'], [0, 'rgba(214,240,240,.07)']]) {
      shape(c, tone, [dx - 15, 0], [dx - 17, -70], [dx - 31, -108], [dx - 26, -146], [dx - 10, -156], [dx - 9, -178], [dx + 10, -180], [dx + 13, -156], [dx + 28, -144], [dx + 32, -104], [dx + 18, -70], [dx + 20, 0], [dx + 6, 0], [dx + 2, -62], [dx - 4, 0]);
    }
    for (let i = 0; i < 9; i++) { const at = -8 - i * 19 - (time * 26) % 19, w = 22 + 9 * Math.sin(i * 2.1 + time * 3); line(c, `rgba(220,246,246,${.07 + .09 * beat})`, 1.4, [-w, at], [-w * .2, at + 3], [w, at - 2]); }
    glow(c, `rgba(150,220,226,${.10 + .08 * beat})`, 0, -96, 62);
  } finally { c.restore(); }
}
/** Spec 017, §26.1 rule 3: a badly documented place of an archive, rebuilt as bare lines. */
function modelGap(c, x0, x1, groundAt, time) {
  if (x1 <= x0) return;
  const from = Math.ceil(x0 / 96) * 96;
  for (let x = from; x < x1; x += 96) { const g = groundAt(x); line(c, 'rgba(132,206,214,.16)', 1, [x, g], [x, g - 300]); for (let i = 1; i < 4; i++) line(c, 'rgba(132,206,214,.12)', 1, [x, g - i * 96], [Math.min(x1, x + 96), groundAt(Math.min(x1, x + 95)) - i * 96]); }
  for (let x = from + 48; x < x1; x += 480) { const g = groundAt(x), top = g - 118; for (const [a, b] of [[[x, g], [x, top]], [[x, top], [x + 130, top]], [[x + 130, top], [x + 130, g]], [[x, top], [x + 26, top - 22]], [[x + 26, top - 22], [x + 156, top - 22]], [[x + 156, top - 22], [x + 130, top]], [[x + 156, top - 22], [x + 156, g - 20]]]) line(c, 'rgba(150,226,232,.34)', 1.5, a, b); }
  const sweep = x0 + (time * 190) % Math.max(1, x1 - x0); box(c, 'rgba(170,240,244,.10)', sweep, groundAt(sweep) - 300, 5, 300);
}
function herdAnimal(c, x, y, row, facing, stride) {
  const s = .8 + row * .16; c.save(); c.translate(x, y); c.scale(facing < 0 ? -s : s, s);
  const hide = grad(c, 0, -74, 0, -10, '#8a8a5e', '#5b6244', '#383d2c');
  for (const [lx, p] of [[-26, 0], [-14, 2], [18, 1], [30, 3]]) line(c, p % 2 ? '#3f4531' : '#555c40', 10, [lx, -34], [lx + Math.sin(stride + p * 1.6) * 6, -3]);
  c.fillStyle = hide; c.beginPath(); c.moveTo(-96, -40); c.quadraticCurveTo(-50, -66, -22, -68); c.quadraticCurveTo(18, -76, 40, -58); c.quadraticCurveTo(58, -88, 74, -104); c.quadraticCurveTo(90, -108, 98, -98); c.lineTo(92, -92); c.quadraticCurveTo(76, -90, 58, -48); c.quadraticCurveTo(34, -20, -22, -26); c.quadraticCurveTo(-54, -34, -96, -40); c.fill();
  for (let i = 0; i < 6; i++) line(c, 'rgba(40,44,28,.5)', 4, [-34 + i * 13, -66 + Math.abs(i - 2) * 2], [-38 + i * 13, -48]); oval(c, '#16140e', 86, -101, 1.8, 1.8); c.restore();
}

/** Everything the mission puts in the world, behind the actors. */
/** Spec 021: water from its surface down to the floor it follows: tint, moving light, bubbles. */
function flood(ctx, x0, x1, top, groundAt, time) {
  const deep = Math.max(groundAt(x0), groundAt((x0 + x1) / 2), groundAt(x1));
  ctx.fillStyle = grad(ctx, 0, top, 0, deep, 'rgba(58,142,150,.34)', 'rgba(12,52,66,.56)'); ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top);
  for (let x = x1; x > x0; x -= 40) ctx.lineTo(x, groundAt(x)); ctx.lineTo(x0, groundAt(x0)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(176,232,226,.2)'; ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) { ctx.beginPath(); for (let x = x0; x <= x1; x += 24) { const y = top + 6 + row * 30 + Math.sin(x * .02 + time * (1.1 + row * .3) + row) * 5; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.strokeStyle = 'rgba(206,242,238,.4)'; ctx.lineWidth = 1;
  for (let i = Math.ceil(x0 / 46); i * 46 < x1; i++) { const x = i * 46, ground = groundAt(x), y = ground - (i * 71 + time * (24 + i % 5 * 9)) % (ground - top - 8); ctx.beginPath(); ctx.arc(x + Math.sin(time * 2 + i) * 5, y, 1.5 + i % 4, 0, Math.PI * 2); ctx.stroke(); }
}
/** In a lined room the seat of the pilot is part of the hall: painted on its wall, behind doors and people. */
export function drawAnnexWallArtV188(ctx, m) {
  if (typeof globalThis.Image !== 'function') return;
  for (const [piece, at, scale] of ANNEX_SETS_V188[m.spec.art] || []) if (piece === 'pilot') { const p = m.places, x = p.x0 + (p.x1 - p.x0) * at; drawAnnexPieceV188(ctx, piece, x, p.groundAt(x), scale * .84, { tone: .3 }); }
}
/** No P-5000 on Fiorina 161 (Alien 3: a closed site, no machine left) nor on the refinery the Nostromo tows in 2122 (Alien). */
const absent = (piece, spec) => piece === 'loader' && /fiorina|nostromo/.test(`${spec.worldId || ''} ${spec.id || ''}`);
export function drawAnnexWorldV188(ctx, { mission: m, phase, open, time, camera, rules, english, reduced = false, weld = .5, lined = false, drawStatue, drawHunter }) {
  const p = m.places, pr = m.progress, env = m.spec.env, left = (camera?.x ?? 0) - 260, right = left + 1800, seen = (x, pad = 0) => x > left - pad && x < right + pad;
  ctx.save();
  try {
    for (const [piece, at, scale] of ANNEX_SETS_V188[m.spec.art] || []) { if (lined && ANNEX_WALL_PIECES_V188.includes(piece) || absent(piece, m.spec)) continue; const x = p.x0 + (p.x1 - p.x0) * at; if (!seen(x, 260)) continue; const ground = p.groundAt(x), [w, h] = ANNEX_PIECES_V188[piece], fall = storyShelfFallV188(m, piece, at, time);
      // A row of shelves that gives way leans, folds onto its own foot and stays down.
      if (fall) { ctx.save(); ctx.translate(x, ground); ctx.transform(1, 0, fall * .7, 1 - fall * .66, 0, 0); drawAnnexPieceV188(ctx, piece, 0, 0, scale, { tone: .44 }); ctx.restore(); continue; }
      drawAnnexPieceV188(ctx, piece, x, ground, scale, { tone: .44 });
      drawPlacePieceFxV188(ctx, piece, x, ground, scale, w, h, { time, mission: m, reduced }); }
    for (const [a, b] of env.model || []) modelGap(ctx, Math.max(left, p.at(a)), Math.min(right, p.at(b)), p.groundAt, time);
    for (const water of annexWaterV188(m)) { const x0 = Math.max(left, water.x0), x1 = Math.min(right, water.x1); if (x1 > x0) flood(ctx, x0, x1, water.top, p.groundAt, time);
      // The water stops at a lock, not in mid-air.
      for (const x of [water.x0, water.x1]) if (seen(x)) { const y = p.groundAt(x), top = water.top - 26; plate(ctx, x - 23, top, 46, y - top); plate(ctx, x - 30, top - 8, 60, 14); plate(ctx, x - 30, y - 12, 60, 12); box(ctx, '#0a100f', x - 13, y - 132, 26, 34); box(ctx, 'rgba(120,200,205,.45)', x - 10, y - 129, 20, 28); box(ctx, '#d8a53a', x - 17, y - 76, 34, 5); box(ctx, '#7fd6e8', x - 8, top + 12, 16, 4); } }
    for (const at of env.decon || []) { const x = p.at(at); if (!seen(x)) continue; const y = p.groundAt(x);
      if (env.cold) { drawAnnexPieceV188(ctx, 'heater', x, y, 1); continue; }
      plate(ctx, x - 34, y - 126, 10, 126); plate(ctx, x + 24, y - 126, 10, 126); plate(ctx, x - 34, y - 136, 68, 12); box(ctx, 'rgba(130,214,232,.14)', x - 24, y - 124, 48, 124); box(ctx, '#7fd6e8', x - 8, y - 132, 16, 4); glow(ctx, 'rgba(110,210,235,.3)', x, y - 120, 50); }
    for (const [index, at] of (env.ampoules || []).entries()) { const x = p.at(at); if (seen(x)) urn(ctx, x, p.groundAt(x), pr.broken.includes(index), time); }
    for (const statue of m.statues) if (seen(statue.x)) drawStatue?.(statue);
    // Steps of the phase: a control for a held gesture, a tag for something to examine, a post per option.
    for (const entry of phase.steps) {
      if (!['look', 'hold', 'choice'].includes(entry.kind)) continue;
      const done = pr.done.includes(entry.key), lamp = done ? '#5fd18b' : entry === open ? '#ffd166' : '#6b6f6a';
      for (const at of entry.kind === 'choice' ? entry.options.map(option => option.at) : [entry.at]) {
        const x = p.at(at), y = p.groundAt(x); if (!seen(x)) continue;
        if (entry.kind === 'look') { box(ctx, '#23292b', x - 2, y - 44, 4, 44); plate(ctx, x - 13, y - 62, 26, 19); box(ctx, lamp, x - 8, y - 56, 16, 3); }
        else { plate(ctx, x - 20, y - 62, 40, 62); box(ctx, '#0a100f', x - 14, y - 56, 28, 18); box(ctx, lamp, x - 12, y - 32, 24 * Math.max(.12, done ? 1 : pr.holdProgress[entry.key] || 0), 4); box(ctx, lamp, x - 4, y - 50, 8, 6); }
      }
    }
    if (open && Number.isFinite(open.at)) for (const at of open.kind === 'choice' ? open.options.map(option => option.at) : [open.kind === 'escort' ? open.to : open.at]) {
      const x = open.kind === 'escort' && open.to <= 0 ? p.dropship : p.at(at), y = p.groundAt(x) - 146 + Math.sin(time * 3) * 5; if (!seen(x)) continue;
      ctx.globalAlpha = .9; shape(ctx, '#ffd166', [x - 9, y], [x + 9, y], [x, y + 13]); ctx.globalAlpha = 1;
      if (open.kind === 'defend') { const g = p.groundAt(x); ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 2; ctx.setLineDash?.([14, 10]); ctx.beginPath(); ctx.moveTo(x - rules.defendRadius, g - 3); ctx.lineTo(x + rules.defendRadius, g - 3); ctx.stroke(); ctx.setLineDash?.([]); }
    }
    const holding = m.runtime.holding;
    if (holding && !holding.paused && !holding.person && !holding.decon && m.art !== 'theatre' && m.spec.art !== 'theatre') drawWeldSparksV188(ctx, holding.x, p.groundAt(holding.x) - 44, time, weld);
    for (const person of pr.queue) { if (person.state === 'boarded' && m.spec.phases.some(item => item.steps.some(entry => entry.kind === 'escort')) || !seen(person.x)) continue; const y = p.groundAt(person.x);
      drawColonyCivilianV188(ctx, { x: person.x, feetY: y, row: person.row, pose: person.state === 'isolated' ? 'cower' : 'idle', facing: -1 });
      // The one who « shows it »: dark veins, faint while waiting, plain once the test has spoken.
      if (person.result === 'positive') drawPathogenSkinV188(ctx, civilianHeadV188(person.x, y, person.state === 'isolated' ? 'cower' : 'idle', -1, person.row), person.state === 'waiting' ? .5 : .9, time);
      if (person.state !== 'waiting') { ctx.font = '700 11px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = { clear: '#7fe0a0', uncertain: '#ffd166', positive: '#ff7d6b' }[person.result]; ctx.fillText({ clear: english ? 'NEGATIVE' : 'NÉGATIF', uncertain: english ? 'INCONCLUSIVE' : 'INDÉTERMINÉ', positive: english ? 'POSITIVE' : 'POSITIF' }[person.result], person.x, y - 104); }
      if (person.state === 'tested') for (const [dx, color] of [[-rules.triage.decisionOffset, '#7fe0a0'], [rules.triage.decisionOffset, '#ff9f6b']]) { box(ctx, '#23292b', person.x + dx - 2, y - 40, 4, 40); box(ctx, color, person.x + dx - 10, y - 50, 20, 10); } }
    for (const f of pr.followers) if (f.state === 'follow' && seen(f.x)) {
      const step = m.spec.phases.flatMap(entry => entry.steps).find(entry => entry.key === f.step), actor = step?.actor;
      const group = step?.carried ? carriedGroupV188(pr.followers.filter(item => item.step === f.step), step.carried) : null;
      if (group?.members.includes(f)) { if (f === group.members.find(person => seen(person.x))) drawCarriedV188(ctx, group, { feetY: p.groundAt(f.x), time }); continue; }
      if (actor === 'herd') herdAnimal(ctx, f.x, p.groundAt(f.x), f.row, f.facing || 1, f.moving ? time * 5 : 0);
      // The child is the slight, fair-haired drawing of the sheet, to a child's height.
      else if (drawLedStoryPersonV188(ctx, m.spec.id, f, { feetY: p.groundAt(f.x), time })) continue;
      else drawEscortedV188(ctx, f, { feetY: p.groundAt(f.x), time, ...(actor === 'child' ? { row: 2, scale: .68 } : {}) });
    }
    const hunter = m.runtime.hunter;
    if (hunter?.cloak) { if (seen(hunter.x)) shimmer(ctx, hunter.x, p.groundAt(hunter.x), hunter.facing, time); }
    else if (hunter?.look === 'queen' || hunter?.look === 'beast') { if (seen(hunter.x, 200)) drawHunter?.(hunter); }
    else if (hunter) drawAnnexBuilderV188(ctx, { x: hunter.x, y: p.groundAt(hunter.x), height: 152, facing: hunter.facing, stride: time * 5.4, strike: hunter.strike > 0 ? 1 : 0 });
    for (const [a, b] of env.spores || []) { const x0 = p.at(a), x1 = p.at(b); if (x1 > left && x0 < right) for (let x = x0; x < x1; x += 240) spores(ctx, x, Math.min(x1, x + 240), p.groundAt(x + 60), time); }
    for (const cloud of m.clouds) if (seen(cloud.x)) spores(ctx, cloud.x - rules.ampoule.cloudRadius, cloud.x + rules.ampoule.cloudRadius, cloud.y, time * 1.6, Math.min(1, cloud.left / 4) * 1.6);
  } finally { ctx.restore(); }
}

/** Gauges and message of the mission (the first line is already the objective of the shared HUD). */
export function drawAnnexHudV188(ctx, { mission: m, lines, urgent = 0, width = 1280 }) {
  const cx = width / 2; ctx.save();
  try {
    ctx.textAlign = 'center'; ctx.font = '700 12px ui-monospace, monospace';
    lines.slice(0, 5).forEach((text, index) => { const y = 190 + index * 17, w = text.length * 7.4 + 18; box(ctx, 'rgba(5,9,9,.55)', cx - w / 2, y - 12, w, 16); ctx.fillStyle = index < Math.max(urgent, Number(m.progress.critical !== null)) ? '#ff8d7a' : '#e2d6a8'; ctx.fillText(text, cx, y); });
    const danger = Math.max(m.progress.exposure, m.progress.cold) / 100;
    if (danger > .5) { const g = ctx.createRadialGradient(cx, 360, 260, cx, 360, 760); g?.addColorStop(0, 'rgba(0,0,0,0)'); g?.addColorStop(1, m.spec.env.cold ? `rgba(190,220,240,${(danger - .5) * .8})` : `rgba(26,28,8,${(danger - .5) * 1.4})`); ctx.fillStyle = g; ctx.fillRect(0, 0, width, 720); }
    if (m.message) { // wrapped on two lines at most
      ctx.font = '14px system-ui, sans-serif'; const words = m.message.text.split(' '), rows = ['']; for (const word of words) { if (rows.at(-1).length + word.length > 118) rows.push(''); rows[rows.length - 1] += `${rows.at(-1) ? ' ' : ''}${word}`; }
      const shown = rows.slice(0, 3), top = 628 - shown.length * 20; box(ctx, 'rgba(4,10,10,.8)', cx - 470, top - 17, 940, shown.length * 20 + 8); ctx.fillStyle = '#dbe7de'; shown.forEach((row, index) => ctx.fillText(row, cx, top + index * 20));
    }
  } finally { ctx.restore(); }
}

/** A sliding wall of MIRE-9: a housefront on a greased rail, lowered from its housing; amber beacon before it moves. */
export function drawAnnexWallV188(ctx, { x, ground, body, shut, warn, jammed }, time = 0) {
  const { w, h } = body, left = body.x, top = ground - h;
  ctx.save();
  ctx.fillStyle = '#23211e'; ctx.fillRect(left - 9, top - 22, w + 18, 24); ctx.fillStyle = '#4b463d'; ctx.fillRect(left - 9, top - 22, w + 18, 4); // housing
  ctx.fillStyle = '#2c2925'; ctx.fillRect(left - 5, top, 4, h); ctx.fillRect(left + w + 1, top, 4, h);                                       // rails
  ctx.fillStyle = '#17150f'; ctx.fillRect(left - 6, ground - 3, w + 12, 3);
  const drop = Math.max(6, h * shut);
  ctx.beginPath(); ctx.rect(left, top, w, h); ctx.clip();
  const y = top + drop - h;
  ctx.fillStyle = '#8d8069'; ctx.fillRect(left, y, w, h); ctx.fillStyle = '#a59779'; ctx.fillRect(left, y, 5, h); ctx.fillStyle = '#675c4a'; ctx.fillRect(left + w - 5, y, 5, h);
  ctx.fillStyle = '#6f6451'; for (let i = 1; i < 6; i++) ctx.fillRect(left, y + i * h / 6, w, 2);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#1d1a14' : '#c79a33'; ctx.fillRect(left + i * w / 5, y + h - 9, w / 5, 9); }
  ctx.restore();
  ctx.fillStyle = jammed ? '#69c48a' : warn && Math.sin(time * 14) > 0 ? '#ffb43a' : '#5a4522'; ctx.fillRect(x - 5, top - 15, 10, 6);
}
/** The transport cage closed on a captured animal: floor, bars, a lock lamp. Drawn over it, feet on `y`. */
export function drawAnnexCageV188(ctx, x, y, w = 80, h = 60) {
  const wide = Math.max(70, w * .62), tall = Math.max(64, h * 1.08), left = x - wide, top = y - tall;
  ctx.save();
  try {
    plate(ctx, left - 6, y - 9, wide * 2 + 12, 11); plate(ctx, left - 6, top - 8, wide * 2 + 12, 11);
    for (let i = 0; i <= 8; i++) { const bx = left + wide * 2 * i / 8 - 2; box(ctx, '#12181a', bx, top, 5, tall - 6); box(ctx, 'rgba(178,192,186,.55)', bx, top, 1.4, tall - 6); }
    plate(ctx, x - 12, top + tall * .42, 24, 18); box(ctx, '#5fd18b', x - 5, top + tall * .42 + 6, 10, 4); glow(ctx, 'rgba(95,209,139,.35)', x, top + tall * .42 + 8, 26);
  } finally { ctx.restore(); }
}
