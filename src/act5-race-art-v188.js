// « Dernier départ » and « La Reine du dépôt »: creatures and scenery of the convoy race, display only.
// The Queen uses the combat sheet of the missions (enemy.xenomorph-queen.combat); the runners use the four
// gallop poses already in the game (alien3-fiorina-v115, Alien 3, 1992). Until an image is ready, or without
// images (tests), the Canvas silhouettes of act5-convoy-race-v188.js are drawn instead.
import { steelPlateV188, lamp, hazard } from './colony-level-forms-v188.js';
import { repairSheetV188 } from './sheet-repair-v188.js';
import { drawAct5QueenPlaceholderV188, drawAct5RunnerPlaceholderV188 } from './act5-convoy-race-v188.js';

const QUEEN = '/assets/openai/sprites/normalized/enemies/xenomorph-queen-combat-sheet.png';
const RUNNER = ['a', 'b', 'c', 'd'].map(id => `/assets/openai/sprites/alien3-fiorina-v115/runner-run-${id}.png`);
// Visible pixels of the first advance frame (feet at 240, crest at 58): 182 px stand for the Queen's height.
const QUEEN_CELL = 256, QUEEN_FOOT = 240, QUEEN_BODY = 182;
const RUNNER_WIDTH = 2172, RUNNER_FOOT = [589, 664, 663, 710], RUNNER_LIFT = [12, 0, 0, 3];
const cache = new Map(); let queenSheet = null;
function image(path) {
  if (typeof globalThis.Image !== 'function') return null;
  if (!cache.has(path)) { try { const img = new globalThis.Image(); img.decoding = 'async'; img.src = path; cache.set(path, img); } catch { cache.set(path, null); } }
  const img = cache.get(path); return img && img.complete && img.naturalWidth > 0 ? img : null;
}

/** Frame of the 4 × 4 combat sheet for the chase state. */
export function act5QueenFrameV188({ state = 'stalk', gait = 0, clock = 0 } = {}) {
  if (state === 'windup') return 8;
  if (state === 'lunge') return 9;
  if (state === 'feeding') return 10 + Math.floor(clock * 3) % 2;
  if (state === 'recoil' || state === 'staggered') return 12 + Math.min(2, Math.floor(clock * 4));
  const step = Math.floor(gait / (Math.PI / 2)) % 4;
  return 4 + (step + 4) % 4;
}
export function drawAct5QueenV188(ctx, x, footY, queen) {
  const source = image(QUEEN); if (source && !queenSheet) queenSheet = repairSheetV188(source, 'xenoQueen') || source;
  const sheet = queenSheet;
  if (!sheet) return drawAct5QueenPlaceholderV188(ctx, x, footY, queen);
  const k = queen.height / QUEEN_BODY, frame = act5QueenFrameV188(queen), size = QUEEN_CELL * k;
  ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.beginPath(); ctx.ellipse(x + 10, footY + 2, 105 * k, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(sheet, (frame % 4) * QUEEN_CELL, Math.floor(frame / 4) * QUEEN_CELL, QUEEN_CELL, QUEEN_CELL, x - size / 2, footY - QUEEN_FOOT * k, size, size);
  return undefined;
}
export function drawAct5RunnerV188(ctx, x, footY, runner) {
  const index = ((Math.floor(runner.gait / (Math.PI / 2)) % 4) + 4) % 4, frames = RUNNER.map(image);
  if (frames.some(frame => !frame)) return drawAct5RunnerPlaceholderV188(ctx, x, footY, runner);
  // [PROPOSÉ] 250 px from the tail tip to the jaws on the pack scale (about 60 px at the head on all fours).
  const w = 250, k = w / RUNNER_WIDTH, h = 724 * k;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 20, footY + 2, 80, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(frames[index], x - w * .56, footY - RUNNER_FOOT[index] * k - RUNNER_LIFT[index], w, h);
  return undefined;
}

const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** Far ridges, near ridge and the power line along the road (parallax on the distance travelled). */
export function drawAct5RoadsideV188(ctx, offset) {
  for (const [speed, base, step, height, color, seed] of [[.03, 440, 46, 120, '#0e1619', 3], [.09, 462, 34, 64, '#0b1214', 11]]) {
    const shift = offset * speed, first = Math.floor(shift / step) - 1;
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-step, 580);
    for (let i = 0; i <= 1280 / step + 3; i++) {
      const n = first + i, y = base - height * (.35 + .4 * Math.abs(Math.sin(n * .19 + seed)) + .25 * noise(n + seed));
      ctx.lineTo(n * step - shift, y);
    }
    ctx.lineTo(1340, 580); ctx.closePath(); ctx.fill();
  }
  const span = 330, shift = offset * .32, first = Math.floor(shift / span) - 1, top = 318;
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(12,18,20,.95)';
  for (let n = first; n < first + 6; n++) {
    const x = n * span - shift, next = x + span;
    ctx.beginPath(); for (const dx of [-30, 0, 30]) { ctx.moveTo(x + dx, top + 14); ctx.quadraticCurveTo((x + next) / 2 + dx, top + 62, next + dx, top + 14); } ctx.stroke();
  }
  ctx.strokeStyle = '#1b2629'; ctx.lineWidth = 3;
  for (let n = first; n < first + 6; n++) {
    const x = n * span - shift;
    ctx.beginPath(); ctx.moveTo(x - 17, 572); ctx.lineTo(x - 5, top); ctx.moveTo(x + 17, 572); ctx.lineTo(x + 5, top); ctx.moveTo(x - 36, top + 12); ctx.lineTo(x + 36, top + 12);
    for (let y = 560, side = 1; y > top + 24; y -= 34, side = -side) { const a = 6 + 11 * (y - top) / 254, b = 6 + 11 * (y - 34 - top) / 254; ctx.moveTo(x - side * a, y); ctx.lineTo(x + side * b, y - 34); }
    ctx.stroke(); if (n % 2 === 0) { ctx.fillStyle = '#d2503f'; ctx.fillRect(x - 2, top - 5, 4, 4); lamp(ctx, x, top - 3, 16, '225,80,60', .5); ctx.lineWidth = 3; };
  }
}
/** Road section: asphalt, worn edge, kerb and the ballast under it. Coordinates in the framed world. */
export function drawAct5RoadV188(ctx, x0, x1, ground, scroll) {
  if (x1 <= x0) return;
  const g = ctx.createLinearGradient?.(0, ground, 0, ground + 150);
  if (g) { g.addColorStop(0, '#333c40'); g.addColorStop(.3, '#252d30'); g.addColorStop(.31, '#171c1d'); g.addColorStop(1, '#0a0d0e'); ctx.fillStyle = g; } else ctx.fillStyle = '#273238';
  ctx.fillRect(x0, ground, x1 - x0, 170); ctx.fillStyle = '#5a666a'; ctx.fillRect(x0, ground, x1 - x0, 2); ctx.fillStyle = '#0d1112'; ctx.fillRect(x0, ground + 45, x1 - x0, 3);
  const step = 37, first = Math.floor((x0 + scroll) / step);
  for (let n = first; n * step - scroll < x1; n++) {
    const x = n * step - scroll; if (x < x0) continue; const r = noise(n);
    ctx.fillStyle = r > .5 ? 'rgba(10,14,15,.55)' : 'rgba(120,136,140,.16)'; ctx.fillRect(x, ground + 6 + r * 32, 6 + r * 22, 1.5);
    ctx.fillStyle = r > .4 ? '#20272a' : '#2b3336'; ctx.beginPath(); ctx.ellipse(x, ground + 56 + r * 70, 5 + r * 9, 3 + r * 5, 0, 0, Math.PI * 2); ctx.fill();
  }
}
/** Gate of Port-Méridien at the end of the road. */
export function drawAct5GateV188(ctx, x, ground, label) {
  for (const px of [x, x + 210]) { steelPlateV188(ctx, px, ground - 270, 50, 270); hazard(ctx, px, ground - 18, 50, 18); ctx.fillStyle = '#ffdf9c'; ctx.fillRect(px + 18, ground - 250, 14, 6); lamp(ctx, px + 25, ground - 247, 70, '255,205,120', .4); }
  steelPlateV188(ctx, x - 14, ground - 312, 288, 46);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#2c3639' : '#354145'; ctx.fillRect(x + 50, ground - 266 + i * 14, 160, 14); }
  ctx.fillStyle = '#c4d3cd'; ctx.font = '700 17px monospace'; ctx.fillText(label, x + 60, ground - 283);
}
