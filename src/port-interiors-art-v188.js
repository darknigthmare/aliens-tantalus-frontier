// V188 spec 026 (T2606) — drawing of the five interiors: a cut through the building, the colony outside on both sides and
// above. Walls, plant and fittings are baked once per visit; only light, people and what moves is drawn each frame.
// Procedural; the stretcher and the patient of the infirmary are the quay's own pictures.
import { PORT_INTERIORS_V188, PORT_INTERIOR_FLOOR_V188 as FLOOR, PORT_INTERIOR_DOOR_V188 as DOOR } from './port-interiors-v188.js';
import { canvas, hash, mix, rect, weather } from './port-plan-art-v188.js';
import { drawPortQuayTriageV188, portQuayTriageFitV188 } from './port-quay-art-v188.js';
import { depthToScreenOffsetV188 } from './hub-depth-rooms-v188.js';

const TAU = Math.PI * 2, H = 720, DECK = 80; // DECK: depth of the walked floor on screen
const TONE = { infirmary: '#7f8a86', hall: '#7d6a4c', processor: '#5d6668', warehouse: '#5b6469', shelter: '#676860' };
const BAND = { infirmary: '#a5473d', hall: '#8a5a3a', processor: '#5d97a0', warehouse: '#b9883a', shelter: '#8a6d4a' };
const WARM = '255,196,120', COLD = '196,226,232', RED = '255,96,60';
const line = (c, color, width, ...pts) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };
const disc = (c, color, x, y, r, ry = r) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill(); };
const shade = (c, x, y, w, h, a, b, across = false) => { const g = across ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); };
/** A solid seen from the front: lit top edge, darker foot, thin outline. */
const block = (c, color, x, y, w, h) => { shade(c, x, y, w, h, mix(color, 1.08), mix(color, .68)); rect(c, mix(color, 1.45), x, y, w, 1.5); rect(c, 'rgba(0,0,0,.45)', x, y + h - 1.5, w, 1.5); rect(c, 'rgba(0,0,0,.35)', x + w - 1.5, y, 1.5, h); };
const foot = (c, x, w, y = FLOOR) => { c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(x + w / 2, y + 1, w * .54, 5, 0, 0, TAU); c.fill(); };
const pipe = (c, color, width, ...pts) => { c.lineJoin = 'round'; line(c, 'rgba(0,0,0,.5)', width + 3, ...pts); line(c, mix(color, .72), width, ...pts); line(c, mix(color, 1.3), Math.max(1, width * .28), ...pts.map(([x, y]) => [x - width * .16, y - width * .16])); };
const text = (c, value, x, y, color, size = 11, align = 'center') => { c.font = `700 ${size}px ui-monospace, monospace`; c.textAlign = align; c.fillStyle = color; c.fillText(value, x, y); c.textAlign = 'left'; };
const paper = (c, x, y, w, h, seed, color = '#d9d2b8') => { rect(c, 'rgba(0,0,0,.35)', x + 1.5, y + 2, w, h); rect(c, color, x, y, w, h); for (let i = 0; i < (h - 6) / 4; i++) rect(c, 'rgba(40,40,44,.55)', x + 3, y + 4 + i * 4, (w - 6) * (.5 + hash(seed, i) * .5), 1); };
const crate = (c, x, y, w, h, seed) => { const tone = ['#6d6350', '#5b6353', '#6b5a48', '#59615f'][Math.floor(hash(seed, 4) * 4)]; block(c, tone, x, y, w, h); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.strokeRect(x + 4, y + 4, w - 8, h - 8); rect(c, 'rgba(214,170,72,.62)', x + 6, y + h * .44, w - 12, 3); if (w > 34) rect(c, 'rgba(226,220,196,.55)', x + 9, y + 9, 13, 8); };

// —— Shell: the outside, the cut walls, the room ——
function outside(c, P, night) {
  const ground = P.ground || FLOOR;
  for (let i = 0; i < 5; i++) { const w = 190 + hash(i, 5) * 150, h = 96 + hash(i, 6) * 84, x = -120 + i * P.width / 4.3; // neighbours, four metres high at most
    shade(c, x, ground - h, w, h, night ? '#0f151b' : '#4c5453', night ? '#080b0e' : '#2b302f'); rect(c, night ? '#1a222a' : '#697170', x, ground - h, w, 3); for (let k = 1; k < w / 20; k++) rect(c, 'rgba(0,0,0,.22)', x + k * 20, ground - h + 3, 1.5, h); for (let k = 0; k < 5; k++) { const wx = x + 22 + k * (w - 30) / 5; rect(c, night && hash(i, k + 20) > .55 ? '#d9a55e' : 'rgba(10,14,16,.5)', wx, ground - h * .62, 18, 12); } }
  shade(c, 0, ground, P.width, H - ground, night ? '#1a1917' : '#393630', '#0d0c0b');
  for (let i = 0; i < P.width / 3; i++) { const x = hash(i, 41) * P.width, y = ground + 8 + hash(i, 42) * (H - ground - 8), r = 1 + hash(i, 43) * 5; disc(c, hash(i, 44) > .5 ? 'rgba(120,108,88,.16)' : 'rgba(0,0,0,.28)', x, y, r * 1.7, r); }
  if (P.ground) for (let i = 1; i < 6; i++) { c.strokeStyle = 'rgba(150,130,100,.13)'; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= P.width; x += 40) c.lineTo(x, ground + i * 48 + Math.sin(x * .008 + i * 2) * 9); c.stroke(); }
  rect(c, night ? '#35332d' : '#5b574c', 0, ground, P.width, 4);
}
/** Cut section of a wall or slab: pale face, hatching, hard edge. */
function section(c, tone, x, y, w, h) {
  rect(c, mix(tone, .92), x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = 'rgba(0,0,0,.34)'; c.lineWidth = 1.5; c.beginPath(); for (let i = -h; i < w + h; i += 9) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); } c.stroke(); c.restore();
  c.strokeStyle = mix(tone, 1.7); c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
}
function shell(c, P, tone, { level, works }) {
  const { x0, x1, ceil } = P, w = x1 - x0, top = Math.max(0, ceil), h = FLOOR - top, seed = x0 + ceil;
  shade(c, x0, top, w, h, mix(tone, .40), mix(tone, .66));
  for (let x = x0; x < x1; x += 82) { rect(c, `rgba(0,0,0,${.05 + hash(x, 2) * .10})`, x, top, 82, h); rect(c, 'rgba(0,0,0,.42)', x, top, 2, h); rect(c, 'rgba(255,248,230,.08)', x + 2, top, 1, h); for (let y = top + 26; y < FLOOR - 30; y += 58) { disc(c, 'rgba(0,0,0,.4)', x + 8, y, 1.6); disc(c, 'rgba(0,0,0,.4)', x + 75, y, 1.6); } }
  weather(c, x0, top, w, h, seed, level >= 3 ? .35 : level === 2 ? .6 : 1);
  rect(c, 'rgba(0,0,0,.26)', x0, FLOOR - 40, w, 40); rect(c, 'rgba(255,255,255,.07)', x0, FLOOR - 41, w, 1.5);
  if (level >= 2) { rect(c, BAND[P.id], x0, FLOOR - 52, w, 6); rect(c, 'rgba(255,255,255,.16)', x0, FLOOR - 52, w, 1); }
  // Overhead: joists, cable tray.
  if (ceil > 0) { for (let x = x0 + 40; x < x1 - 20; x += 104) { rect(c, mix(tone, .5), x, ceil, 12, 13); rect(c, mix(tone, .3), x + 9, ceil, 3, 13); } pipe(c, '#7b8080', 5, [x0, ceil + 22], [x1, ceil + 22]); for (let i = 0; i < 2 + level; i++) line(c, ['#23282a', '#5a3a28', '#2f4348', '#4c4a30', '#23282a'][i], 2, [x0, ceil + 29 + i * 2.6], [x1, ceil + 29 + i * 2.6]); for (let x = x0 + 70; x < x1; x += 156) rect(c, '#2a2f30', x, ceil + 14, 4, 24); }
  shade(c, x0, top, w, 70, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)'); shade(c, x0, FLOOR - 34, w, 34, 'rgba(0,0,0,0)', 'rgba(0,0,0,.3)');
  shade(c, x0, top, 60, h, 'rgba(0,0,0,.36)', 'rgba(0,0,0,0)', true); shade(c, x1 - 60, top, 60, h, 'rgba(0,0,0,0)', 'rgba(0,0,0,.36)', true);
  // Walked floor, then its cut edge.
  shade(c, x0, FLOOR, w, DECK, mix(tone, .46), mix(tone, .66)); for (const y of [13, 31, 54]) rect(c, 'rgba(0,0,0,.28)', x0, FLOOR + y, w, 1.5); for (let x = x0 + 41; x < x1; x += 82) rect(c, 'rgba(0,0,0,.24)', x, FLOOR, 1.5, DECK); weather(c, x0, FLOOR, w, DECK, seed + 7, .35); shade(c, x0, FLOOR, w, 18, 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)');
  section(c, tone, x0 - 16, FLOOR + DECK, w + 32, 16);
  section(c, tone, x1, top - (ceil > 0 ? 16 : 0), 16, FLOOR + DECK - top + 16); if (ceil > 0) section(c, tone, x0 - 16, ceil - 16, w + 32, 16);
  if (P.ground) section(c, tone, x0 - 16, ceil, 16, FLOOR + DECK - ceil);
  else { // the way out: an opening in the west wall, its leaf slid up into the wall, the ground outside level with the floor
    section(c, tone, x0 - 16, top - (ceil > 0 ? 16 : 0), 16, FLOOR - DOOR - top + 16); rect(c, '#1b2021', x0 - 19, FLOOR - DOOR - 8, 22, 8); for (let i = 0; i < 3; i++) rect(c, i % 2 ? '#1f2121' : '#c99c37', x0 - 19 + i * 7.3, FLOOR - DOOR - 8, 7.3, 4);
    rect(c, '#2b2f30', x0 - 16, FLOOR, 16, DECK); for (let y = 6; y < DECK; y += 9) rect(c, 'rgba(255,255,255,.12)', x0 - 14, FLOOR + y, 12, 2); shade(c, 0, FLOOR, x0 - 16, DECK, 'rgba(120,124,122,.16)', 'rgba(0,0,0,.1)'); shade(c, x0, FLOOR + 3, 74, DECK - 4, 'rgba(190,206,212,.17)', 'rgba(190,206,212,0)', true);
  }
  if (level === 0) damage(c, P, tone, seed);
  if (works) scaffold(c, P, top);
}
function damage(c, P, tone, seed) {
  const { x0, x1, ceil } = P, top = Math.max(90, ceil);
  for (let i = 0; i < 5; i++) { // panels gone: studs, insulation, daylight blocked by sheet metal
    const x = x0 + 82 * (2 + Math.floor(hash(seed, i + 11) * ((x1 - x0) / 82 - 3))), y = top + 44 + hash(i, seed) * 18, h = 48 + hash(i, 12) * 30; rect(c, '#14181a', x + 3, y, 77, h); for (let k = 0; k < 4; k++) rect(c, '#3b3f3e', x + 9 + k * 21, y, 5, h); for (let k = 0; k < 14; k++) disc(c, 'rgba(150,128,72,.34)', x + 10 + hash(k, i) * 64, y + 8 + hash(i, k + 3) * (h - 14), 7, 4);
    if (i % 2 === 0) { block(c, ['#6a5d42', '#52636a', '#5e4a3c'][i % 3], x - 4, y + h * .3, 92, h * .42); for (const [dx, dy] of [[4, .36], [80, .36], [4, .64], [80, .64]]) disc(c, '#1a1c1c', x + dx, y + h * dy, 2); } }
  for (let i = 0; i < 4; i++) { const x = x0 + 60 + hash(i, seed + 2) * (x1 - x0 - 120), y = top + 40 + hash(i, 31) * 100, r = 40 + hash(i, 32) * 46, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(Math.max(x0, x - r), y - r, Math.min(r * 2, x1 - x), r * 2); }
  for (let i = 0; i < 3; i++) { const x = x0 + 130 + i * (x1 - x0) / 3.2; line(c, 'rgba(0,0,0,.55)', 1.6, [x, top + 30], [x + 9, top + 58], [x + 2, top + 82], [x + 15, top + 108], [x + 11, top + 132]); }
}
function scaffold(c, P, top) {
  const x = P.x1 - 250, w = 176, y0 = Math.max(top + 34, FLOOR - 208); for (const k of [0, .5, 1]) rect(c, '#a58b58', x + k * w - 2, y0, 4, FLOOR - y0); for (const y of [FLOOR - 62, FLOOR - 130]) if (y > y0) { rect(c, '#8a7347', x - 8, y, w + 16, 6); rect(c, 'rgba(0,0,0,.4)', x - 8, y + 6, w + 16, 2); } line(c, '#8d7850', 2, [x, FLOOR], [x + w / 2, FLOOR - 62], [x + w, FLOOR]); c.fillStyle = 'rgba(176,196,200,.16)'; c.fillRect(x + 6, y0, w - 60, FLOOR - y0 - 24); for (let i = 0; i < 6; i++) rect(c, 'rgba(255,255,255,.07)', x + 12 + i * 19, y0, 3, FLOOR - y0 - 30); block(c, '#7b6a45', x + w - 44, FLOOR - 22, 34, 22);
}
/** What stands on the roof, seen against the sky. */
function roof(c, P, tone, level) {
  const { x0, x1, ceil } = P, y = ceil - 16, w = x1 - x0; const unit = (x, bw, h) => { block(c, '#5d6261', x, y - h, bw, h); for (let i = 1; i < h / 7; i++) rect(c, 'rgba(0,0,0,.36)', x + 5, y - h + i * 7, bw - 10, 2); };
  unit(x0 + w * .16, 78, 34); pipe(c, '#757b7a', 9, [x0 + w * .16 + 78, y - 14], [x0 + w * .34, y - 14], [x0 + w * .34, y]); if (level) unit(x0 + w * .55, 58, 26); if (level >= 2) { unit(x0 + w * .74, 96, 42); pipe(c, '#757b7a', 7, [x0 + w * .74, y - 20], [x0 + w * .63, y - 20], [x0 + w * .63, y]); }
  rect(c, '#4c5251', x0 + w * .44, y - 74, 3, 74); rect(c, '#4c5251', x0 + w * .44 - 14, y - 66, 31, 2); rect(c, '#4c5251', x0 + w * .44 - 9, y - 54, 21, 2); rect(c, mix(tone, .8), x0 - 22, y - 5, w + 44, 6); for (const x of [x0 + 6, x1 - 12]) rect(c, '#3f4544', x, y - 24, 3, 24); line(c, '#3f4544', 1.5, [x0 + 7, y - 22], [x1 - 11, y - 22]);
}
/** A clear opening on the outside: the baked wall is cut through, the sky of the hour shows behind the glass. */
function windowAt(c, x, y, w, h) { c.clearRect(x, y, w, h); rect(c, 'rgba(140,170,180,.12)', x, y, w, h); c.strokeStyle = '#1f2425'; c.lineWidth = 5; c.strokeRect(x, y, w, h); rect(c, '#1f2425', x + w / 2 - 2, y, 4, h); line(c, 'rgba(255,255,255,.18)', 2, [x + 8, y + h - 6], [x + 22, y + 6]); rect(c, 'rgba(255,255,255,.14)', x - 2, y + h + 2, w + 4, 2); }
function board(c, P) { const x = P.sheet - 22, y = FLOOR - 102; block(c, '#5b4c34', x, y, 46, 56); paper(c, x + 5, y + 5, 22, 30, 3); paper(c, x + 29, y + 8, 13, 17, 5, '#c9b98d'); paper(c, x + 28, y + 30, 14, 20, 7, '#a9bcb0'); rect(c, '#a5372e', x + 14, y + 4, 3, 3); }
function shelves(c, x, w, rows, top, bottom, seed, fill) { for (const px of [x, x + w - 5]) { rect(c, '#3a4244', px, top, 5, bottom - top); rect(c, '#59636a', px, top, 1.5, bottom - top); } const gap = (bottom - top - 6) / rows; for (let r = 0; r < rows; r++) { const y = top + 6 + gap * (r + 1) - 6; rect(c, 'rgba(0,0,0,.34)', x + 5, y - gap + 8, w - 10, gap - 8); fill(x + 8, y, w - 16, gap - 10, r, seed + r * 13); rect(c, '#525c5f', x, y, w, 5); rect(c, 'rgba(0,0,0,.4)', x, y + 5, w, 3); } }
const goods = (c, density) => (x, y, w, h, r, seed) => { let at = x, i = 0; while (at < x + w - 12) { const bw = 13 + hash(seed, i) * 26, bh = h * (.45 + hash(i, seed) * .5); if (hash(seed + 3, i) < density && at + bw < x + w) { const kind = hash(i, seed + 9); if (kind > .72) { rect(c, mix('#7b4a30', .9), at, y - bh, bw * .7, bh); rect(c, 'rgba(255,255,255,.2)', at + 2, y - bh, 2, bh); } else crate(c, at, y - bh, bw, bh, seed + i); } at += bw + 3 + hash(i, 8) * 7; i++; } };

// —— The five places: `back` is baked, `live` moves ——
const PLACES = {
  infirmary: {
    lamps: [250, 400, 560, 690, 860, 1010, 1130],
    back(c, P, { level, say }) {
      const tint = (x, w, color) => { rect(c, color, x, FLOOR + 1, w, DECK - 2); }; if (level) { tint(P.x0, 470, 'rgba(196,146,58,.13)'); tint(560, 270, 'rgba(72,134,140,.16)'); tint(830, P.x1 - 830, 'rgba(165,71,61,.14)'); for (const [x, w, color] of [[P.x0 + 6, 452, '#c4923a'], [572, 246, '#48868c'], [842, P.x1 - 850, '#a5473d']]) rect(c, color, x, FLOOR + DECK - 9, w, 4); }
      // Zone frames: posts and lintels with a clear 2.2 m passage.
      const frame = (x, label, color) => { rect(c, '#2a3032', x - 6, P.ceil, 12, FLOOR - DOOR - P.ceil); rect(c, '#59636a', x - 6, P.ceil, 2, FLOOR - DOOR - P.ceil); rect(c, '#20262a', x - 9, FLOOR - DOOR, 18, 7); rect(c, color, x - 6, FLOOR - DOOR - 5, 12, 4); const w = label.length * 7.4 + 16; rect(c, '#10171a', x + 14, FLOOR - DOOR - 22, w, 17); text(c, label, x + 14 + w / 2, FLOOR - DOOR - 9, color); };
      if (level) { frame(560, say('BLOC', 'THEATRE'), '#7fc3ca'); frame(830, say('ISOLEMENT', 'ISOLATION'), '#e08a7c'); }
      windowAt(c, 262, P.ceil + 50, 76, 40);
      // Triage: cross, desk with the register, cupboards.
      rect(c, '#e2e6df', 150, FLOOR - 176, 30, 30); rect(c, '#a5372e', 161, FLOOR - 172, 8, 22); rect(c, '#a5372e', 154, FLOOR - 165, 22, 8);
      foot(c, 408, 80); block(c, '#8d958f', 408, FLOOR - 40, 80, 6); rect(c, '#4e5655', 412, FLOOR - 34, 5, 34); rect(c, '#4e5655', 479, FLOOR - 34, 5, 34); block(c, '#6d7672', 446, FLOOR - 34, 32, 28); rect(c, '#2a3a40', 432, FLOOR - 47, 30, 7); rect(c, '#e4dfcc', 433, FLOOR - 49, 13, 3); rect(c, '#e4dfcc', 447, FLOOR - 49, 14, 3); rect(c, '#1c2022', 470, FLOOR - 58, 3, 18); disc(c, '#c9a55a', 470, FLOOR - 60, 7, 4);
      block(c, level ? '#a9b2ac' : '#7d837c', 404, FLOOR - 118, 88, 42); rect(c, 'rgba(0,0,0,.45)', 447, FLOOR - 116, 2, 38); for (let i = 0; i < 9; i++) if (hash(i, 3) < .4 + level * .25) rect(c, ['#d8d4c4', '#7fa7a4', '#b9604f'][i % 3], 409 + i * 9, FLOOR - 92 + (i % 2) * 2, 6, 12);
      // Theatre.
      if (level < 1) { line(c, '#8b9190', 3, [560, FLOOR - 150], [820, FLOOR - 150]); for (let i = 0; i < 17; i++) shade(c, 566 + i * 7.4, FLOOR - 148, 7.4, 128, i % 2 ? '#7f8d84' : '#5f6c65', i % 2 ? '#58645c' : '#454f4a'); foot(c, 712, 104); block(c, '#6b7370', 712, FLOOR - 42, 104, 9); rect(c, '#454c4b', 720, FLOOR - 33, 5, 33); rect(c, '#454c4b', 803, FLOOR - 33, 5, 33); rect(c, '#cbc7b4', 716, FLOOR - 47, 96, 5); line(c, '#7f8886', 3, [790, FLOOR - 42], [800, FLOOR - 92], [770, FLOOR - 118]); disc(c, '#c99c37', 768, FLOOR - 116, 8, 6); }
      else { foot(c, 640, 112); rect(c, '#394144', 684, FLOOR - 40, 22, 34); rect(c, '#50595b', 664, FLOOR - 8, 62, 8); block(c, '#9aa5a4', 640, FLOOR - 48, 112, 9); rect(c, level >= 2 ? '#3f7d86' : '#6b7e74', 644, FLOOR - 53, 104, 6); rect(c, '#d8dcd4', 646, FLOOR - 58, 22, 6); line(c, '#59636a', 5, [696, P.ceil], [696, P.ceil + 34], [716, P.ceil + 52]); if (level >= 2) { c.fillStyle = '#aab4b4'; c.beginPath(); c.ellipse(716, P.ceil + 58, 38, 11, 0, 0, TAU); c.fill(); for (let i = -2; i <= 2; i++) disc(c, '#f4f8f0', 716 + i * 13, P.ceil + 63, 5, 3.4); } else disc(c, '#c99c37', 716, P.ceil + 57, 11, 8);
        block(c, '#77817f', 584, FLOOR - 88, 40, 88); for (let i = 1; i < 4; i++) { rect(c, 'rgba(0,0,0,.4)', 586, FLOOR - 88 + i * 22, 36, 2); rect(c, '#c2cac6', 598, FLOOR - 80 + (i - 1) * 22, 12, 3); }
        if (level >= 2) { for (const x of [776, 812]) { block(c, '#8e9896', x, FLOOR - 116, 9, 116); rect(c, '#5fc3c9', x + 3, FLOOR - 108, 3, 92); } block(c, '#8e9896', 772, FLOOR - 126, 53, 12); } }
      // Isolation.
      if (level < 1) { c.strokeStyle = '#c9a23c'; c.lineWidth = 4; c.setLineDash([14, 5]); c.strokeRect(920, FLOOR + 6, 180, 52); c.setLineDash([]); foot(c, 960, 100); block(c, '#5e655f', 960, FLOOR - 22, 100, 8); rect(c, '#a59c82', 962, FLOOR - 27, 96, 6); for (const x of [964, 1050]) rect(c, '#3c4241', x, FLOOR - 14, 4, 14); }
      else { foot(c, 1050, 104); block(c, '#7f8886', 1050, FLOOR - 36, 104, 8); rect(c, '#d6d9d0', 1052, FLOOR - 43, 100, 8); rect(c, '#bcc3bd', 1056, FLOOR - 49, 20, 7); rect(c, '#454d4e', 1058, FLOOR - 28, 4, 28); rect(c, '#454d4e', 1142, FLOOR - 28, 4, 28); line(c, '#8a9392', 2.5, [1166, FLOOR], [1166, FLOOR - 104], [1156, FLOOR - 104]); rect(c, 'rgba(210,226,226,.7)', 1151, FLOOR - 102, 9, 17);
        for (const [x, f] of [[934, 1], [1026, -1]]) { rect(c, '#6b5a40', x - 11, FLOOR - 25, 22, 4); rect(c, '#54462f', x - 10, FLOOR - 21, 3, 21); rect(c, '#54462f', x + 7, FLOOR - 21, 3, 21); rect(c, '#6b5a40', x - f * 11 - 1.5, FLOOR - 52, 3, 29); rect(c, '#6b5a40', x - f * 11 - 1.5, FLOOR - 52, 3, 8); }
        if (level >= 3) { shade(c, 968, P.ceil + 38, 24, FLOOR - P.ceil - 38, 'rgba(170,216,222,.34)', 'rgba(120,170,180,.20)'); for (const x of [966, 990]) { rect(c, '#aab6b6', x, P.ceil + 38, 3, FLOOR - P.ceil - 38); } rect(c, '#59636a', 960, P.ceil + 34, 40, 7); rect(c, '#59636a', 960, FLOOR - 6, 40, 6); block(c, '#59636a', 1090, P.ceil + 40, 66, 24); for (let i = 0; i < 7; i++) rect(c, '#20262a', 1096 + i * 8, P.ceil + 45, 4, 14); }
        else for (let i = 0; i < 6; i++) shade(c, 962 + i * 6, P.ceil + 34, 5, FLOOR - P.ceil - 34, i % 2 ? 'rgba(206,222,220,.34)' : 'rgba(160,184,184,.24)', 'rgba(150,176,176,.16)'); }
    },
    live(ctx, { level, time, still, images }) {
      const bed = { x: 270, y: FLOOR - 87, w: 112, h: 87 }; let done = level < 2 && drawPortQuayTriageV188(ctx, images, bed, { time, reducedMotion: still });
      if (!done && level >= 2) { const deck = portQuayTriageFitV188(bed)?.stretcher, image = deck && images?.get(deck.id); if (image?.complete && image.naturalWidth) { ctx.drawImage(image, deck.sx, deck.sy, deck.sw, deck.sh, deck.x, deck.y, deck.w, deck.h); done = true; } }
      if (!done) { block(ctx, '#7f8886', bed.x, FLOOR - 40, bed.w, 9); rect(ctx, '#cfcab6', bed.x + 2, FLOOR - 47, bed.w - 4, 7); }
      if (level >= 1) { const x = 1108, y = FLOOR - 92; block(ctx, '#39434a', x, y, 34, 25); rect(ctx, '#0c1a1a', x + 3, y + 3, 28, 17); ctx.strokeStyle = '#6fe0a8'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i <= 26; i++) { const k = (i / 26 + (still ? 0 : time * .5)) % 1; ctx.lineTo(x + 4 + i, y + 12 - (k > .46 && k < .5 ? 7 : k >= .5 && k < .54 ? -4 : 0)); } ctx.stroke(); rect(ctx, '#39434a', x + 15, y + 25, 4, 12); }
    }
  },

  hall: {
    lamps: [236, 392, 512, 696, 816, 960, 1100],
    back(c, P, { level, meal, say }) {
      for (const x of [370, 480, 780]) windowAt(c, x, P.ceil + 48, 74, 44);
      // Ballot box on its stand, tally of the vote.
      foot(c, 262, 52); block(c, '#5e5138', 262, FLOOR - 50, 52, 50); block(c, '#5d6647', 266, FLOOR - 80, 44, 30); rect(c, '#0f1210', 279, FLOOR - 77, 18, 3); rect(c, '#c9b98d', 272, FLOOR - 68, 30, 9); paper(c, 272, FLOOR - 140, 34, 44, 11); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) rect(c, '#7a2f26', 277 + k * 4 + (i % 2) * 2, FLOOR - 132 + i * 9, 1.4, 6);
      // The drawings: a string, pegs, the port as waves and a lit door.
      line(c, '#c7bd9c', 1.5, [548, FLOOR - 124], [604, FLOOR - 117], [662, FLOOR - 124]); for (let i = 0; i < 4; i++) { const x = 552 + i * 27, y = FLOOR - 120 + (i % 3) * 2; rect(c, 'rgba(0,0,0,.35)', x + 2, y + 2, 23, 30); rect(c, ['#e2dcc4', '#d9d4c0', '#e6dfc9', '#d2cbb2'][i], x, y, 23, 30); rect(c, '#a5372e', x + 10, y - 2, 3, 4); rect(c, ['#51606a', '#7d5a3c', '#5d6e52', '#6a5470'][i], x + 4, y + 9, 12, 12); rect(c, '#efb03a', x + 8, y + 14, 4, 7); c.strokeStyle = '#3e7a94'; c.lineWidth = 1.4; for (const dy of [24, 27]) { c.beginPath(); for (let k = 0; k <= 9; k++) c.lineTo(x + 2 + k * 2.1, y + dy + Math.sin(k * 1.6) * 1.4); c.stroke(); } }
      // Awning and kitchen: hood, two burners, counter, plates.
      for (let i = 0; i < 12; i++) rect(c, i % 2 ? '#8b4a35' : '#c3b596', 932 + i * 20.4, P.ceil + 44, 20.4, 13); rect(c, 'rgba(0,0,0,.4)', 932, P.ceil + 57, 245, 4);
      const hood = P.ceil + 61; c.fillStyle = '#6b7170'; c.beginPath(); c.moveTo(950, hood + 34); c.lineTo(964, hood); c.lineTo(1040, hood); c.lineTo(1054, hood + 34); c.fill(); rect(c, '#3b4040', 950, hood + 32, 104, 4);
      foot(c, 944, 118); block(c, '#5d6362', 946, FLOOR - 48, 112, 48); for (const x of [956, 1008]) { block(c, '#2b3031', x, FLOOR - 34, 42, 26); rect(c, meal ? '#e07a35' : '#4a2f22', x + 5, FLOOR - 14, 32, 3); } for (const [x, h] of [[958, 24], [1016, 18]]) { block(c, '#9aa09d', x, FLOOR - 48 - h, 34, h); rect(c, '#5c6261', x - 3, FLOOR - 50 - h, 40, 3); }
      shelves(c, 1066, 106, 3, FLOOR - 124, FLOOR - 2, 5, (x, y, w, h, r) => { const full = level >= 2 ? 6 : 3; for (let s = 0; s < 4; s++) { if (r === 2) { block(c, '#6b7c70', x + 2 + s * 23, y - h * .72, 18, h * .72); continue; } for (let k = 0; k < full - (s + r) % 3; k++) { rect(c, ['#d8d3c2', '#8fa7a8', '#b9775a', '#c4b27c'][(s * 2 + k * 3 + r) % 4], x + 1 + s * 23 + (k % 2), y - 3.4 - k * 3.6, 20, 2.8); } } }); if (level >= 2) { rect(c, '#efe9d6', 1112, FLOOR - 128, 22, 3); }
      // Level by level: patched lamp string, then painted names of the shifts, then plants.
      if (level >= 1) { rect(c, '#1d2b27', 690, FLOOR - 128, 74, 42); c.strokeStyle = '#4b4438'; c.lineWidth = 3; c.strokeRect(690, FLOOR - 128, 74, 42); text(c, say('SOUPE', 'SOUP'), 727, FLOOR - 113, '#dfe5d6', 10); text(c, '12 h · 19 h'.replaceAll(' h', say(' h', ':00')), 727, FLOOR - 98, '#b7c4b4', 9); }
      if (level >= 2) for (const x of [592, 884]) { block(c, '#6b5a40', x, FLOOR - 24, 26, 24); for (let i = 0; i < 12; i++) disc(c, ['#4d6b38', '#38522e', '#5f7f45'][i % 3], x + 13 + (hash(i, x) - .5) * 34, FLOOR - 32 - hash(x, i) * 26, 6, 5); }
    },
    live(ctx, { level, time, still, meal }) {
      if (meal) for (const x of [975, 1033]) { ctx.strokeStyle = 'rgba(224,226,216,.18)'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 7; i++) ctx.lineTo(x + Math.sin((still ? 0 : time * 1.5) + i * .9 + x) * (2 + i * .6), FLOOR - 74 - i * 7); ctx.stroke(); }
      if (level === 0) { const drop = still ? .4 : (time * .7) % 1; rect(ctx, 'rgba(180,206,214,.7)', 905, 425 + drop * 184, 2, 6); block(ctx, '#6a7276', 895, FLOOR - 15, 22, 15); }
    }
  },

  processor: {
    lamps: [170, 330, 480, 960, 1130, 1300],
    back(c, P, { level }) {
      // The tower goes on above the picture: the vessel, its ribs, its feed and return.
      const cx = 740, r = 168; for (const [x, w] of [[cx - 250, 34], [cx + 216, 34]]) { shade(c, x, 0, w, FLOOR, '#2b3133', '#454d4e', true); for (let y = 20; y < FLOOR; y += 46) line(c, '#20262a', 3, [x, y], [x + w, y + 46]); }
      foot(c, cx - r, r * 2); shade(c, cx - r, 0, r * 2, 560, '#2c3233', '#2c3233'); const g = c.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, '#262c2e'); g.addColorStop(.3, '#79807d'); g.addColorStop(.42, '#8b918c'); g.addColorStop(.75, '#4a5153'); g.addColorStop(1, '#1f2527'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - r, 0); c.lineTo(cx - r, 530); c.lineTo(cx - r * .72, 606); c.lineTo(cx + r * .72, 606); c.lineTo(cx + r, 530); c.lineTo(cx + r, 0); c.fill(); block(c, '#3a4143', cx - r * .8, 604, r * 1.6, 20);
      weather(c, cx - r + 8, 90, r * 2 - 16, 440, 31, level >= 2 ? .5 : 1.1); for (const y of [118, 236, 354, 528]) { rect(c, 'rgba(0,0,0,.45)', cx - r - 5, y + 11, r * 2 + 10, 5); shade(c, cx - r - 5, y, r * 2 + 10, 12, '#6d7472', '#343b3d'); for (let i = 0; i < 17; i++) disc(c, '#23292b', cx - r + 4 + i * 20.4, y + 6, 2.4); }
      if (level >= 2) rect(c, BAND.processor, cx - r + 2, 262, r * 2 - 4, 9);
      disc(c, '#23292b', 690, 452, 45); disc(c, '#7b827f', 690, 452, 41); disc(c, '#1a1512', 690, 452, 32); for (let i = 0; i < 10; i++) disc(c, '#2b3133', 690 + Math.cos(i * TAU / 10) * 37, 452 + Math.sin(i * TAU / 10) * 37, 2.6);
      block(c, '#5b6361', 792, 418, 62, 82); rect(c, '#0d1516', 799, 425, 48, 26); for (let i = 0; i < 4; i++) disc(c, '#23292b', 805 + i * 12, 466, 4); for (let i = 0; i < 3; i++) rect(c, '#8a9391', 803 + i * 15, 478, 9, 12);
      pipe(c, '#6f7876', 26, [P.x0, 196], [300, 196], [300, 300], [cx - r, 300]); pipe(c, level ? '#5d8b92' : '#6b5f52', 22, [cx + r, 180], [1060, 180], [1060, 92], [P.x1, 92]); pipe(c, '#7a5b40', 11, [cx + r, 480], [936, 480], [936, 560], [960, 560]); pipe(c, '#6f7876', 9, [P.x0, 330], [250, 330], [250, 420], [420, 420], [420, 520], [cx - r, 520]); if (level === 0) { for (const [x, y] of [[352, 300], [1060, 140], [420, 470]]) { block(c, '#8b8a74', x - 17, y - 17, 34, 34); for (const k of [-11, -3, 5]) line(c, '#4c4b3c', 2, [x - 17, y + k], [x + 17, y + k + 6]); } }
      // Intakes: the wheels turn in `live`.
      for (const x of [140, 236]) { disc(c, '#23292b', x, 252, 43); disc(c, '#101416', x, 252, 37); } block(c, '#49514f', 104, 392, 116, 60); for (let i = 0; i < 12; i++) rect(c, '#1c2224', 112 + i * 8.6, 400, 4.6, 44);
      // The railing of the masks.
      line(c, '#a58b3e', 4, [272, FLOOR - 52], [402, FLOOR - 52]); for (const x of [272, 337, 402]) rect(c, '#a58b3e', x - 2, FLOOR - 52, 4, 52); line(c, '#7d6a30', 3, [272, FLOOR - 26], [402, FLOOR - 26]); for (let i = 0; i < 7; i++) { const x = 283 + i * 18; line(c, '#2a2c2a', 1.6, [x - 4, FLOOR - 52], [x, FLOOR - 44], [x + 4, FLOOR - 52]); c.fillStyle = i === 6 ? '#8f8a70' : '#50594f'; c.beginPath(); c.ellipse(x, FLOOR - 38, 6.5, 8, 0, 0, TAU); c.fill(); disc(c, '#1b2326', x - 2.6, FLOOR - 40, 2.2); disc(c, '#1b2326', x + 2.6, FLOOR - 40, 2.2); disc(c, '#9aa09a', x, FLOOR - 32, 3); if (i < 6) rect(c, '#e2dcc4', x - 5, FLOOR - 28, 10, 4); }
      // Console.
      foot(c, 1096, 108); c.fillStyle = '#454e50'; c.beginPath(); c.moveTo(1098, FLOOR); c.lineTo(1098, FLOOR - 52); c.lineTo(1112, FLOOR - 66); c.lineTo(1202, FLOOR - 66); c.lineTo(1202, FLOOR); c.fill(); rect(c, '#6d7775', 1112, FLOOR - 67, 90, 2.5); block(c, '#39424a', 1120, FLOOR - 108, 76, 40); rect(c, '#0c1718', 1125, FLOOR - 103, 66, 30); for (let i = 0; i < 9; i++) rect(c, i % 4 === 1 ? '#a5723a' : '#8b938e', 1108 + i * 10, FLOOR - 48, 6, 4); rect(c, '#c9b06a', 1189, FLOOR - 61, 15, 6); for (let i = 0; i < 4; i++) rect(c, 'rgba(0,0,0,.3)', 1108, FLOOR - 34 + i * 8, 88, 2);
      if (level >= 2) { for (let i = 0; i < 4; i++) { block(c, '#4d5759', 1228 + i * 40, FLOOR - 112, 36, 112); rect(c, 'rgba(0,0,0,.4)', 1233 + i * 40, FLOOR - 60, 26, 48); for (let k = 0; k < 5; k++) rect(c, '#1d2426', 1234 + i * 40, FLOOR - 56 + k * 9, 24, 4); } }
      else { block(c, '#4d5759', 1230, FLOOR - 112, 44, 112); block(c, '#5d5140', 1292, FLOOR - 44, 60, 44); crate(c, 1300, FLOOR - 80, 40, 36, 9); }
      // Catwalk and ladder, on the quay's own measures.
      const w = P.catwalks[0], l = P.ladders[0]; for (const x of [1064, 1220, 1366]) { rect(c, '#2b3234', x, w.y + 18, 7, FLOOR - w.y - 18); rect(c, '#4b5557', x, w.y + 18, 2, FLOOR - w.y - 18); } block(c, '#58625f', w.x, w.y, w.w, 9); for (let i = 0; i < w.w / 11; i++) rect(c, '#1c2224', w.x + 3 + i * 11, w.y + 3, 7, 3); rect(c, '#343c3e', w.x, w.y + 9, w.w, 13); for (let i = 0; i < w.w / 40; i++) rect(c, '#20272a', w.x + 12 + i * 40, w.y + 11, 22, 8); rect(c, 'rgba(0,0,0,.3)', w.x, w.y + 22, w.w, 14);
      for (const y of [w.y - 52, w.y - 27]) { line(c, '#a58b3e', 3, [l.x + l.w + 8, y], [w.x + w.w, y]); } for (let x = l.x + l.w + 8; x <= w.x + w.w; x += 76) rect(c, '#a58b3e', x - 1.5, w.y - 52, 3, 52); for (let i = 0; i < 4; i++) paper(c, 1256 + i * 9, w.y - 49 + i % 2 * 2, 12, 17, i + 3);
      for (const x of [l.x, l.x + l.w - 6]) { rect(c, '#7d8683', x, l.y - 46, 6, l.h + 46); rect(c, '#3c4445', x + 4, l.y - 46, 2, l.h + 46); } for (let y = l.y + 7; y < FLOOR; y += 24) { rect(c, '#99a19c', l.x + 6, y, l.w - 12, 4); rect(c, 'rgba(0,0,0,.5)', l.x + 6, y + 4, l.w - 12, 2); }
    },
    live(ctx, { level, time, still }) {
      const at = still ? 0 : time, cough = level === 0 ? .45 + .35 * Math.sin(at * 7) * Math.sin(at * 1.7) : level < 3 ? .86 + .05 * Math.sin(at * 3) : 1;
      for (const [x, on] of [[140, true], [236, level >= 1]]) { ctx.save(); ctx.translate(x, 252); ctx.rotate(on ? at * (level ? 5 : 1.6) : .4); for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); ctx.fillStyle = i % 2 ? '#59625f' : '#6a736f'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(12, -22, 4, -35); ctx.lineTo(-9, -33); ctx.fill(); } ctx.restore(); disc(ctx, '#33393a', x, 252, 7); for (const k of [-24, 0, 24]) rect(ctx, 'rgba(20,24,26,.8)', x - 37, 251 + k, 74, 2); }
      const g = ctx.createRadialGradient(690, 456, 2, 690, 452, 31); g.addColorStop(0, `rgba(255,${level ? 226 : 170},${level ? 170 : 90},${cough})`); g.addColorStop(.6, `rgba(${level ? '238,140,58' : '196,72,30'},${cough * .9})`); g.addColorStop(1, 'rgba(70,22,8,.7)'); disc(ctx, g, 690, 452, 31); line(ctx, 'rgba(255,255,255,.3)', 3, [672, 438], [680, 430]);
      const lights = level === 0 ? 'rrgrrg' : level === 1 ? 'gggrgg' : 'gggggg'; for (let i = 0; i < 6; i++) { const red = lights[i] === 'r', on = !red || still || Math.sin(at * 4 + i) > -.3; disc(ctx, red ? (on ? '#ff5a42' : '#4b1c16') : '#7fe0a4', 1132 + i * 11, FLOOR - 58, 3); }
      ctx.strokeStyle = level ? '#74d6c4' : '#e0a050'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 31; i++) ctx.lineTo(1127 + i * 2, FLOOR - 88 + Math.sin(i * .5 + at * 2.4) * (level ? 5 : 9 * Math.abs(Math.sin(i * 1.7 + at)))); ctx.stroke();
      rect(ctx, '#7fd0c6', 803, 429, 40 * (level ? .72 : .28), 4); rect(ctx, level ? '#7fd0c6' : '#d86a48', 803, 437, 40 * (level ? .6 : .85), 4);
      if (level < 2) for (const [x, y, k0] of [[420, 520, 0], ...(level ? [] : [[1060, 180, .5]])]) for (let i = 0; i < 5; i++) { const k = still ? i / 5 : (at * .5 + i / 5 + k0) % 1; disc(ctx, `rgba(206,214,212,${.15 * (1 - k)})`, x + k * 46, y - k * 58, 6 + k * 22); }
    }
  },

  warehouse: {
    lamps: [190, 360, 545, 720, 900, 1085],
    back(c, P, { level, say }) {
      for (const x of [150, 470, 790, 1070]) windowAt(c, x, P.ceil + 50, 112, 30); // high strip lights under the roof
      // Travelling crane.
      rect(c, '#3f4749', P.x0, P.ceil + 92, P.x1 - P.x0, 11); rect(c, '#69736f', P.x0, P.ceil + 92, P.x1 - P.x0, 2); block(c, '#b98f2e', 498, P.ceil + 86, 56, 24); line(c, '#7d8683', 2, [526, P.ceil + 110], [526, P.ceil + 148]); c.strokeStyle = '#8b8f86'; c.lineWidth = 3; c.beginPath(); c.arc(526, P.ceil + 155, 6, -1.4, 2.6); c.stroke();
      // Desk of the entries, scales.
      foot(c, 250, 88); block(c, '#6c6554', 250, FLOOR - 42, 88, 7); for (const x of [254, 329]) rect(c, '#494538', x, FLOOR - 35, 5, 35); block(c, '#5d5644', 296, FLOOR - 35, 32, 26); rect(c, '#54382a', 274, FLOOR - 47, 38, 5); rect(c, '#e6dfc9', 276, FLOOR - 50, 17, 3); rect(c, '#e6dfc9', 294, FLOOR - 50, 16, 3); rect(c, '#24282a', 325, FLOOR - 66, 3, 24); disc(c, '#c99c37', 322, FLOOR - 67, 9, 4); paper(c, 262, FLOOR - 124, 30, 40, 4); paper(c, 298, FLOOR - 118, 24, 32, 8, '#c9b98d');
      foot(c, 396, 62); block(c, '#59625f', 396, FLOOR - 9, 62, 9); rect(c, '#69736f', 448, FLOOR - 78, 6, 70); disc(c, '#c4c8be', 451, FLOOR - 84, 13); disc(c, '#e6e4d6', 451, FLOOR - 84, 10); line(c, '#7a2f26', 1.6, [451, FLOOR - 84], [457, FLOOR - 90]);
      // Racks: emptier before the site, three aisles named after people from level 1.
      const names = level ? ['MOREAU', 'SANTINI', 'HOLT'] : ['1', '2', '3']; for (let i = 0; i < 3; i++) { const x = 594 + i * 132; foot(c, x, 124); shelves(c, x, 124, 3, FLOOR - 150, FLOOR, 21 + i * 7, goods(c, [.42, .68, .86, 1][level])); if (level) { rect(c, '#12191b', x + 22, FLOOR - 168, 80, 17); text(c, names[i], x + 62, FLOOR - 155, '#edcf92', 12); } else { c.globalAlpha = .55; text(c, names[i], x + 62, FLOOR - 153, '#d9d6c6', 20); c.globalAlpha = 1; } }
      // The empty yellow bay, against the wall.
      c.strokeStyle = '#d6aa48'; c.lineWidth = 5; c.strokeRect(1012, FLOOR + 5, 150, 42); c.fillStyle = 'rgba(214,170,72,.07)'; c.fillRect(1012, FLOOR + 5, 150, 42); for (let i = 0; i < 6; i++) rect(c, 'rgba(0,0,0,.3)', 1016 + i * 25, FLOOR + 3, 9, 5); rect(c, 'rgba(0,0,0,.17)', 1010, FLOOR - 134, 154, 132); for (const [x, y] of [[1010, -134], [1152, -134], [1010, -14], [1152, -14]]) { rect(c, 'rgba(214,190,140,.24)', x, FLOOR + y, 12, 3); rect(c, 'rgba(214,190,140,.24)', x + (x > 1100 ? 9 : 0), FLOOR + y, 3, 12); } // paler wall where something stood
      if (level >= 3) { text(c, say('CONVOIS CIVILS', 'CIVILIAN CONVOYS'), 1087, FLOOR - 148, '#a9c6c0', 12); }
      if (level === 0) { for (let i = 0; i < 3; i++) crate(c, 1180 - i * 4, FLOOR - 36 - i * 34, 40, 34, 60 + i); }
    },
    live() {}
  },

  shelter: {
    lamps: [330, 452, 610, 740, 880, 1010],
    back(c, P, { level, say }) {
      const top = P.ceil; // the mound above, its thick door, the way down
      c.fillStyle = '#4c4d43'; c.beginPath(); c.moveTo(60, P.ground + 3); c.lineTo(132, P.ground - 90); c.lineTo(420, P.ground - 97); c.lineTo(500, P.ground + 3); c.fill(); weather(c, 134, P.ground - 90, 286, 92, 5); for (let i = 0; i < 70; i++) disc(c, i % 2 ? 'rgba(118,110,82,.4)' : 'rgba(30,32,26,.4)', 120 + hash(i, 1) * 320, P.ground - 90 + hash(i, 2) * 30, 7, 3); block(c, '#5d625c', 176, P.ground - 80, 60, 82); rect(c, '#2c3132', 182, P.ground - 74, 48, 76); rect(c, '#6a716c', 188, P.ground - 68, 36, 70); rect(c, '#ffcf87', 184, P.ground - 86, 44, 4); disc(c, '#23292b', 206, P.ground - 34, 7); line(c, '#8a9391', 2, [200, P.ground - 34], [212, P.ground - 34]);
      if (level >= 1) { for (const x of [1040, 1094]) section(c, TONE.shelter, x, P.ground - 20, 10, top - P.ground + 20); rect(c, '#23292b', 1050, P.ground - 20, 44, top - P.ground + 22); block(c, '#6a716c', 1036, P.ground - 26, 72, 8); for (let y = P.ground; y < top; y += 17) rect(c, '#8f9791', 1056, y, 32, 3); }
      // Concrete ribs.
      for (let x = P.x0 + 160; x < P.x1; x += 146) { shade(c, x, top, 20, FLOOR - top, '#74756b', '#54554d'); rect(c, 'rgba(255,255,255,.10)', x, top, 2, FLOOR - top); rect(c, 'rgba(0,0,0,.35)', x + 20, top, 5, FLOOR - top); }
      // Stairs, from the door above down to the floor.
      { const g = P.ground + 3, well = 122; rect(c, '#262a28', P.x0, g, well, top - g + 4); for (let i = 0; i < 6; i++) { const h = 14 * (i + 1); rect(c, mix('#5b5c53', .62 + i * .06), P.x0 + 18 + i * 13, FLOOR - 120 - h, well - 18 - i * 13, h + 2); rect(c, 'rgba(255,255,255,.12)', P.x0 + 18 + i * 13, FLOOR - 120 - h, 13, 2); } // upper flight, turned back towards the door
        section(c, TONE.shelter, P.x0 - 16, g, 16, top - g + 2); section(c, TONE.shelter, P.x0 + well, g, 16, top - g); }
      shade(c, P.x0, 504, 158, FLOOR - 504, '#262a28', '#33362f'); rect(c, 'rgba(0,0,0,.45)', P.x0, 504, 122, 4); c.fillStyle = '#6b6c62'; for (let i = 0; i < 8; i++) { const h = (i + 1) * 15; rect(c, mix('#77786d', 1 - i * .075), P.x0 + 132 - i * 17, FLOOR - h, 18, h); rect(c, 'rgba(255,255,255,.16)', P.x0 + 132 - i * 17, FLOOR - h, 18, 2); } line(c, '#a58b3e', 3.5, [P.x0 + 150, FLOOR - 52], [P.x0 + 18, FLOOR - 122]); rect(c, '#a58b3e', P.x0 + 148, FLOOR - 52, 3.5, 52);
      // The roll, at a child's height; the coat pegs above.
      paper(c, 430, FLOOR - 74, 44, 56, 17); rect(c, '#1c2224', 450, FLOOR - 77, 4, 4); rect(c, '#7a2f26', 433, FLOOR - 70, 24, 2); line(c, '#6b5a40', 5, [404, FLOOR - 96], [496, FLOOR - 96]); for (let i = 0; i < 5; i++) { disc(c, '#23292b', 412 + i * 19, FLOOR - 93, 2); if (i % 2) shade(c, 406 + i * 19, FLOOR - 92, 12, 34 - i * 3, ['#5d6e52', '#7d5a3c'][i > 2 ? 1 : 0], '#33362f'); }
      // Hand-cranked fan and its duct.
      pipe(c, '#6f7876', 15, [610, FLOOR - 78], [610, top + 24], [P.x1, top + 24]); disc(c, '#3a4143', 610, FLOOR - 62, 29); disc(c, '#5b6462', 610, FLOOR - 62, 25); for (let i = 0; i < 8; i++) line(c, '#2b3133', 3, [610, FLOOR - 62], [610 + Math.cos(i * TAU / 8) * 22, FLOOR - 62 + Math.sin(i * TAU / 8) * 22]); rect(c, '#4b5452', 592, FLOOR - 34, 36, 34);
      // Bunks: three tiers; the first months, the overflow of the dormitory sleeps here.
      for (const x of [660]) { for (const px of [x, x + 98]) rect(c, '#4a5354', px, FLOOR - 116, 4, 116); for (let i = 0; i < 3; i++) { const y = FLOOR - 18 - i * 38; rect(c, '#525c5f', x, y, 102, 4); rect(c, '#9a927a', x + 3, y - 6, 96, 6); rect(c, ['#5d6e52', '#6b4d3f', '#4f5f6b'][i], x + 26, y - 9, 73, 9); rect(c, '#cfcab6', x + 6, y - 10, 17, 5); } }
      // Stores.
      shelves(c, 782, 142, 3, FLOOR - 112, FLOOR, 41, goods(c, level ? .95 : .3)); for (let i = 0; i < 2 + level; i++) { const x = 934 + i * 21; block(c, '#4f7480', x, FLOOR - 36, 18, 36); rect(c, '#9fc3cc', x + 3, FLOOR - 30, 3, 24); } rect(c, '#1d2b27', 938, FLOOR - 98, 54, 38); for (let i = 0; i < (level ? 9 : 4); i++) rect(c, '#d5dccf', 944 + i % 5 * 9, FLOOR - 91 + Math.floor(i / 5) * 15, 1.6, 11);
      // The second way out.
      if (level < 1) { c.fillStyle = '#12100e'; c.beginPath(); c.moveTo(1026, FLOOR); c.lineTo(1030, FLOOR - 88); c.quadraticCurveTo(1062, FLOOR - 118, 1100, FLOOR - 86); c.lineTo(1106, FLOOR); c.fill(); for (let i = 0; i < 26; i++) disc(c, i % 2 ? '#4a4032' : '#352d23', 1016 + hash(i, 7) * 104, FLOOR - 3 - hash(i, 9) * 16 * hash(i, 11), 8, 6); for (const x of [1034, 1096]) rect(c, '#6e5a3b', x - 4, FLOOR - 98, 8, 98); rect(c, '#6e5a3b', 1026, FLOOR - 104, 80, 9); for (const [x, k] of [[1112, 4], [1124, -3]]) { line(c, '#7d6846', 4, [x, FLOOR - 10], [x + k, FLOOR - 74]); c.fillStyle = '#7b8280'; c.beginPath(); c.moveTo(x - 7, FLOOR - 16); c.lineTo(x + 7, FLOOR - 16); c.lineTo(x, FLOOR + 2); c.fill(); } }
      else { rect(c, '#14191a', 1044, top, 56, FLOOR - top); for (let y = top + 6; y < FLOOR; y += 17) rect(c, '#99a19c', 1056, y, 32, 3.5); for (const x of [1052, 1088]) rect(c, '#7d8683', x, top, 4, FLOOR - top); c.strokeStyle = '#c99c37'; c.lineWidth = 4; c.strokeRect(1040, top + 3, 64, FLOOR - top - 3); rect(c, '#12191b', 1108, FLOOR - 104, 36, 15); text(c, say('NORD', 'NORTH'), 1126, FLOOR - 93, '#8fe0b0', 10); }
    },
    live() {}
  }
};
// —— What stands on the walked floor, in front of the wall ——
const PROPS = {
  bench(c, x, y, w, h) { block(c, '#6f6046', x, y, w, 7); for (const k of [6, w - 11]) rect(c, '#4b4233', x + k, y + 7, 5, h - 7); },
  trolley(c, x, y, w, h) { for (const k of [2, h * .55]) { block(c, '#97a19f', x, y + k, w, 5); } rect(c, '#69736f', x, y, 3, h - 5); rect(c, '#69736f', x + w - 3, y, 3, h - 5); rect(c, '#d8d4c4', x + 7, y - 5, 12, 6); rect(c, '#7fa7a4', x + 23, y - 9, 6, 10); rect(c, '#b9604f', x + 32, y - 6, 6, 7); for (const k of [6, w - 6]) disc(c, '#15191a', x + k, y + h - 3, 4); },
  table(c, x, y, w, h, { meal, level }) { // refectory table with a closed front, then the bench on the camera's side
    rect(c, mix('#7d6a48', 1.25), x - 4, y - 7, w + 8, 8); block(c, '#6e5c3e', x, y, w, h - 4); rect(c, 'rgba(0,0,0,.4)', x, y, w, 4); for (let i = 1; i < 5; i++) rect(c, 'rgba(0,0,0,.26)', x + i * w / 5, y + 2, 2, h - 6); if (level >= 2) rect(c, 'rgba(190,176,136,.5)', x, y + 9, w, 3);
    if (meal) for (let i = 0; i < 4; i++) { const px = x + 18 + i * 60; disc(c, ['#d8d3c2', '#8fa7a8', '#b9775a', '#c4b27c'][(i + Math.round(x)) % 4], px + 12, y - 4, 12, 3.2); disc(c, '#8a5c2e', px + 12, y - 5, 7, 1.8); rect(c, '#8f9791', px + 28, y - 12, 7, 8); } else for (let i = 0; i < 2; i++) rect(c, '#8f9791', x + 70 + i * 90, y - 12, 7, 8);
    block(c, '#665539', x + 10, y + h + 2, w - 20, 7); for (const k of [22, w - 28]) rect(c, '#443a2a', x + k, y + h + 9, 6, 13); },
  filters(c, x, y, w, h) { for (let i = 0; i < 3; i++) { block(c, ['#8b8a74', '#6f7876', '#8b8a74'][i], x + i * 28, y + (i === 1 ? 0 : 7), 26, h - (i === 1 ? 0 : 7)); for (let k = 0; k < 4; k++) rect(c, 'rgba(0,0,0,.34)', x + 4 + i * 28, y + 13 + k * 8, 18, 3); } },
  drums(c, x, y, w, h) { for (let i = 0; i < 3; i++) { const dx = x + i * 32; shade(c, dx, y + 4, 28, h - 4, '#3b4e52', '#24343a', true); disc(c, '#5d7478', dx + 14, y + 5, 14, 4); rect(c, 'rgba(0,0,0,.4)', dx, y + h * .42, 28, 2); rect(c, 'rgba(0,0,0,.4)', dx, y + h * .72, 28, 2); rect(c, '#d9b44a', dx + 7, y + h * .5, 14, 6); } },
  opencrate(c, x, y, w, h) { line(c, '#6d6350', 5, [x + 2, y + 2], [x - 16, y - 20]); rect(c, '#15130f', x, y - 5, w, 9); block(c, '#6d6350', x, y + 2, w, h - 2); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.strokeRect(x + 4, y + 7, w - 8, h - 13); line(c, 'rgba(0,0,0,.4)', 2, [x + 5, y + h - 8], [x + w - 5, y + 8]); rect(c, '#d06b2a', x + 40, y + 2, 5, h - 2); line(c, '#9aa19c', 3, [x + w + 3, y + h], [x + w - 6, y - 12]); },
  jack(c, x, y, w, h) { rect(c, '#b98f2e', x + 8, y + h - 12, w - 18, 6); block(c, '#b98f2e', x, y + h - 26, 15, 20); line(c, '#8a6c26', 4, [x + 6, y + h - 26], [x - 4, y]); line(c, '#23292b', 4, [x - 9, y], [x + 3, y]); for (const k of [7, w - 14]) disc(c, '#15191a', x + k, y + h - 3, 5); crate(c, x + 24, y + 2, 48, h - 14, 15); }
};

/** One interior, ready to be drawn: everything that depends on the works and on the hour is baked here once. */
export function createPortInteriorArtV188(id, state, { light = 'day', phase = 'morning', language = 'fr' } = {}) {
  const P = PORT_INTERIORS_V188[id], look = PLACES[id], tone = TONE[id], night = light !== 'day', meal = phase === 'noon' || phase === 'evening', { level } = state, say = (fr, en) => language === 'en' ? en : fr, options = { ...state, night, meal, say };
  const sheet = canvas(P.width, H), c = sheet?.getContext('2d');
  if (c) { outside(c, P, night); if (P.ceil > 0 && !P.ground) roof(c, P, tone, level); shell(c, P, tone, state); look.back(c, P, options); board(c, P); }
  // Working lamps: one in three on battery, two in three, then all of them.
  const lamps = look.lamps.filter((_, i) => level >= 2 || (level === 1 ? i % 3 !== 2 : i % 3 === 1)), lampY = P.ground ? P.ceil + 14 : P.ceil > 0 ? P.ceil + 42 : 370, warm = id === 'infirmary' && level >= 1 || id === 'processor' ? COLD : WARM;
  if (c) for (const x of look.lamps) { const on = lamps.includes(x); if (P.ceil <= 0) rect(c, '#23292b', x - 1, 0, 2, lampY - 4); else rect(c, '#23292b', x - 20, lampY - 14, 2, 12), rect(c, '#23292b', x + 18, lampY - 14, 2, 12); if (level === 0 && on) { rect(c, '#15191a', x - 1, Math.max(0, P.ceil), 2, lampY - 4 - Math.max(0, P.ceil)); rect(c, '#2b3032', x - 5, lampY - 6, 10, 6); disc(c, '#ffe2ae', x, lampY + 4, 5, 6); } else { rect(c, '#394144', x - 32, lampY - 4, 64, 6); rect(c, on ? (warm === COLD ? '#eefaf8' : '#ffeac2') : '#2f3638', x - 29, lampY + 2, 58, 3.5); } }
  // Two fixed sheets of light: what the dark covers, and the glow of the lamps.
  const dark = canvas(P.width / 2, H / 2), glow = canvas(P.width / 2, H / 2), pools = [...lamps.map(x => [x, lampY + 60, 215]), ...(id === 'processor' ? [[690, 460, level ? 200 : 130]] : []), ...(P.ground ? [[206, P.ground - 60, 90], [206, FLOOR - 50, 120]] : [[P.x0 - 4, FLOOR - 50, 95]]), ...(id === 'hall' && meal ? [[1002, FLOOR - 40, 130]] : []), ...(id === 'warehouse' || id === 'infirmary' ? [[id === 'warehouse' ? 322 : 470, FLOOR - 50, 90]] : [])];
  if (dark?.getContext('2d') && glow?.getContext('2d')) { const d = dark.getContext('2d'), g = glow.getContext('2d'); d.setTransform(.5, 0, 0, .5, 0, 0); g.setTransform(.5, 0, 0, .5, 0, 0);
    if (night) rect(d, light === 'dusk' ? 'rgba(34,20,24,.42)' : 'rgba(3,8,18,.64)', 0, 0, P.width, H); const roomBox = [P.x0, Math.max(0, P.ceil), P.x1 - P.x0, FLOOR + DECK - Math.max(0, P.ceil)]; d.clearRect(...roomBox); rect(d, `rgba(4,8,14,${{ day: [.42, .26, .14, .06], dusk: [.5, .38, .27, .18], night: [.58, .46, .36, .28] }[light][level] + (P.ground && !night ? .1 : 0)})`, ...roomBox); d.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of pools) { const inside = x > P.x0 && y > P.ceil; for (const q of [d, g]) { q.save(); if (inside) { q.beginPath(); q.rect(...roomBox); q.clip(); } } for (const [ctx2, stops] of [[d, [[0, .92], [.5, .5], [1, 0]]], [g, [[0, (y > FLOOR - 60 && x < P.x0 ? .5 : 1) * (night ? .28 : .17) * (level >= 2 ? .62 : 1)], [1, 0]]]]) { const q = ctx2.createRadialGradient(x, y, 0, x, y, r); for (const [k, a] of stops) q.addColorStop(k, ctx2 === d ? `rgba(0,0,0,${a})` : `rgba(${x === 690 && id === 'processor' ? '255,140,70' : y > FLOOR - 60 && x < P.x0 ? COLD : warm},${a})`); ctx2.fillStyle = q; ctx2.fillRect(x - r, y - r, r * 2, r * 2); } d.restore(); g.restore(); }
    if (state.works) { const q = g.createRadialGradient(P.x1 - 190, FLOOR - 90, 0, P.x1 - 190, FLOOR - 90, 130); q.addColorStop(0, `rgba(${WARM},.34)`); q.addColorStop(1, `rgba(${WARM},0)`); g.fillStyle = q; g.fillRect(P.x1 - 320, FLOOR - 220, 260, 260); } }
  return {
    lamps: lamps.length, level,
    draw(ctx, { camera = 0, time = 0, still = false, items = [], images = null, sky = null, rain = false }) {
      if (night) rect(ctx, light === 'dusk' ? '#2c2527' : '#070c12', 0, 0, 1280, H); else shade(ctx, 0, 0, 1280, FLOOR, '#76838a', '#9a9c94'); const far = sky || images?.get('far');
      if (far?.complete && far.naturalWidth) { const w = Math.max(1536, H * far.naturalWidth / far.naturalHeight); if (!night) ctx.globalAlpha = .8; ctx.drawImage(far, -camera * .15, 0, w, H * w / (H * far.naturalWidth / far.naturalHeight)); ctx.globalAlpha = 1; }
      if (rain) { ctx.strokeStyle = 'rgba(184,208,218,.3)'; ctx.lineWidth = 1; ctx.beginPath(); const fall = still ? 0 : time * 620; for (let i = 0; i < 90; i++) { const x = (i * 97) % 1300, y = (i * 53 + fall + i * 17) % 760 - 40; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 22); } ctx.stroke(); }
      ctx.save(); ctx.translate(-camera, 0); if (sheet) ctx.drawImage(sheet, 0, 0); look.live(ctx, { ...options, time, still, images });
      const all = [...items, ...P.props.map(entry => ({ z: entry.z, draw: () => { const y = FLOOR + depthToScreenOffsetV188(entry.z) - entry.h; foot(ctx, entry.x, entry.w, y + entry.h); PROPS[entry.kind](ctx, entry.x, y, entry.w, entry.h, options); } }))]; for (const item of all.sort((a, b) => b.z - a.z)) item.draw();
      if (dark) ctx.drawImage(dark, 0, 0, P.width, H);
      const flicker = level === 0 && !still ? .82 + .18 * Math.sign(Math.sin(time * 1.3) * Math.sin(time * 11.7) + .72) : 1; if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = flicker; ctx.drawImage(glow, 0, 0, P.width, H); ctx.restore(); }
      if (state.works && !still && time % 4 < 1.4) for (let i = 0; i < 8; i++) { const k = (time * 2 + hash(i)) % 1; rect(ctx, `rgba(255,${220 - 90 * k | 0},130,${1 - k})`, P.x1 - 190 + (hash(i, 3) - .5) * 60 * k, FLOOR - 100 + 80 * k * k, 2, 2); }
      ctx.restore();
    }
  };
}
