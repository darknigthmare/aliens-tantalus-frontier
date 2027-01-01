// V188 — the holes of the crew pictures (between the boots, under an arm, behind a strap) were filled with the opaque
// white of the page they were cut from: white wedges between the legs of nine people, in the hub and in the films.
// npc-matte-apertures-v164.js already opens sixteen frames of four sheets; this opens the others the same way: at
// drawing time, once per sheet, from a list of points checked by eye on every frame. No PNG is changed. Real whites
// (muzzle flash, rifle glint, lamp, instrument) are not in the list.
import { resolveHumanSpriteDrawableV164 } from './npc-matte-apertures-v164.js';
import { drawHumanAtlasV133 } from './human-visual-contract-v133.js';
const F = Object.freeze, KEEP = 6, CELL = 256;
/** One point inside each hole: x, y, x, y… in the pixels of the 1024 × 1024 sheet. */
export const CREW_SHEET_HOLES_V188 = F({
  'asha-mbaye-locomotion': F([105,117,128,197,128,207,361,117,383,226,617,117,641,226,873,118,896,207,108,371,95,620,113,708,112,733,365,616,384,698,597,627,618,707,874,617,891,708,891,719,344,881,676,870,614,905]),
  'asha-mbaye-mission': F([385,467,636,397,364,640,620,639,337,897,651,978]),
  'bishop-9-locomotion': F([112,112,880,116,654,927,611,925,880,883]),
  'cal-mercer-locomotion': F([359,389,610,405,113,709,624,989]),
  'cal-mercer-mission': F([408,428]),
  'david-8r-locomotion': F([124,204,380,207,636,204,892,197,106,376,111,710,350,707,625,714,897,708,92,865,892,970]),
  'david-8r-mission': F([916,601]),
  'echo-a-locomotion': F([647,128]),
  'echo-a-mission': F([402,111,657,417,664,664]),
  'idris-kwan-locomotion': F([125,227,384,196,639,206,896,196,109,371,623,368]),
  'inez-harlow-locomotion': F([124,199,368,199,631,114,645,222,872,108,879,200,129,691,399,717,652,721,103,871,111,968,370,973,642,938,873,870,881,966]),
  'inez-harlow-mission': F([142,116]),
  'jun-park-locomotion': F([125,221,382,214,637,219,894,216,114,732,406,629,677,603,682,638,882,732,424,854,602,921]),
  'jun-park-mission': F([145,436,636,438,394,916]),
  'leila-s-rensen-mission': F([646,425]),
  'maksim-orlov-locomotion': F([126,213,381,226,639,232,892,226,108,725,623,718,874,717,116,973]),
  'mara-vega-locomotion': F([111,101,367,102,880,101,106,877]),
  'noor-okafor-locomotion': F([420,654,397,678,404,939,664,931]),
  'pablo-reyes-locomotion': F([168,126,681,126,928,126,148,706,442,677,686,678,649,709,655,978]),
  'sanaa-doyle-locomotion': F([358,616,614,615,679,866,610,881]),
  'tamsin-velez-locomotion': F([646,929])
});
/** Empties, from each point, the connected near-white area of its own frame, then the pale fringe touching it. */
export function openSheetHolesV188(data, width, height, points) {
  const pale = (at, floor, spread) => { const r = data[at], g = data[at + 1], b = data[at + 2], low = Math.min(r, g, b); return data[at + 3] > 150 && low > floor && Math.max(r, g, b) - low < spread; };
  let opened = 0;
  for (let i = 0; i < points.length; i += 2) {
    const left = Math.floor(points[i] / CELL) * CELL, top = Math.floor(points[i + 1] / CELL) * CELL, inCell = (x, y) => x >= left && y >= top && x < Math.min(width, left + CELL) && y < Math.min(height, top + CELL);
    const stack = [points[i], points[i + 1]], edge = [];
    while (stack.length) {
      const y = stack.pop(), x = stack.pop(); if (!inCell(x, y)) continue;
      const at = (y * width + x) * 4; if (!pale(at, 205, 22)) { edge.push(at); continue; }
      data[at + 3] = 0; opened++; stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    for (const at of edge) if (pale(at, 120, 40)) data[at + 3] = Math.round(255 * (205 - Math.min(data[at], data[at + 1], data[at + 2])) / 85);
  }
  return opened;
}
const opened = new Map();
/** The picture to draw for this sheet: corrected copy, or what the older correction gives. */
export function resolveCrewSheetV188(image) {
  const base = resolveHumanSpriteDrawableV164(image), name = /\/normalized\/npcs\/([a-z0-9-]+)-sheet\.png$/.exec(String(image?.currentSrc || image?.src || '').split(/[?#]/)[0])?.[1], points = name && CREW_SHEET_HOLES_V188[name];
  if (!points || !image.complete || image.naturalWidth !== 1024 || image.naturalHeight !== 1024 || typeof globalThis.document?.createElement !== 'function') return base;
  const known = opened.get(name); if (known?.base === base) { opened.delete(name); opened.set(name, known); return known.canvas || base; }
  const entry = { base, canvas: null };
  try {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1024; const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(base, 0, 0);
    const pixels = ctx.getImageData(0, 0, 1024, 1024); if (openSheetHolesV188(pixels.data, 1024, 1024, points)) { ctx.putImageData(pixels, 0, 0); entry.canvas = Object.assign(canvas, { complete: true, naturalWidth: 1024, naturalHeight: 1024 }); }
  } catch { /* the uncorrected sheet stays */ }
  opened.set(name, entry); while (opened.size > KEEP) opened.delete(opened.keys().next().value);
  return entry.canvas || base;
}
/** The hub crew: every deck and annex pass goes through this step, so the corrected sheet reaches all of them. */
export const withCrewSheetHolesV188 = Base => class CrewSheetHolesHubV188 extends Base {
  drawNpcLifeV136(ctx, image, npc, sample, geometry) {
    const sprite = geometry?.sprite, matrix = ctx?.getTransform?.(), canvas = ctx?.canvas;
    // Keep a full 256 px sheet cell beyond the canvas edge; inherited rigs,
    // shadows, markings, prompts and native animation samples keep their pass.
    if (!this.editorPlaytest && !this.currentAnnexV71?.() && sprite && canvas
      && matrix?.a === 1 && matrix.b === 0 && matrix.c === 0 && matrix.d === 1
      && (sprite.x + sprite.width + matrix.e < -256 || sprite.x + matrix.e > canvas.width + 256
        || sprite.y + sprite.height + matrix.f < -256 || sprite.y + matrix.f > canvas.height + 256)) {
      super.drawNpcLifeV136(ctx, image, npc, sample, geometry);
      return true;
    }
    const sheet = resolveCrewSheetV188(image); if (sheet === image || !sheet.complete) return super.drawNpcLifeV136(ctx, image, npc, sample, geometry);
    return super.drawNpcLifeV136(ctx, sheet, npc, sample, geometry) || drawHumanAtlasV133(ctx, sheet, geometry);
  }
};
