// Three enemy sheets were cut on the wrong line: the feet of the drone sit in the row below, the Queen's claw
// frames and two Working Joe frames float 28-41 px above the ground with a scrap of the next row under them.
// The PNG files stay as published; the frames are put back in place once, when the image is ready.
const CELL = 256;
// up: pixels the figure moves up; down: pixels it moves down; keep: rows kept (from the top) before moving;
// feet: [cell, x0, y0, x1, y1] strips of another cell that belong under this figure; clear: rows erased at the top;
// wipe: [[x0, y0, x1, y1]] scraps erased in this cell.
export const SHEET_REPAIRS_V188 = Object.freeze({
  xenoLocomotion: Object.freeze({
    0: { up: 13, feet: [[4, 98, 16, 128, 28], [4, 154, 16, 185, 28]] }, 1: { up: 14, feet: [[5, 100, 16, 129, 29], [5, 158, 16, 189, 29]] },
    2: { up: 14, feet: [[6, 85, 16, 114, 29], [6, 140, 16, 171, 29]] }, 3: { up: 15, feet: [[7, 93, 16, 122, 30], [7, 148, 16, 180, 30]] },
    4: { clear: 60, up: 4, feet: [[8, 166, 29, 195, 32]] }, 5: { clear: 60, up: 7, feet: [[9, 93, 34, 115, 40]] },
    6: { clear: 60, up: 7, feet: [[10, 56, 45, 73, 51]], wipe: [[221, 160, 240, 202]] }, 7: { clear: 60 },
    8: { clear: 80 }, 9: { clear: 80 }, 10: { clear: 80 }
  }),
  xenoQueen: Object.freeze({ 8: { keep: 200, down: 41 }, 9: { keep: 200, down: 41 } }),
  workingJoe: Object.freeze({ 8: { keep: 216, down: 28 }, 9: { keep: 216, down: 28 }, 14: { wipe: [[214, 200, 245, 242]] } }),
  neomorph: Object.freeze({ 2: { wipe: [[222, 90, 256, 150]] }, 5: { wipe: [[0, 130, 23, 150], [226, 150, 256, 166]] }, 6: { wipe: [[218, 165, 256, 190]] }, 13: { wipe: [[222, 180, 256, 240]] } })
});
// Patches of the generator's white checkerboard left inside the figures (sheet pixels: x0, y0, x1, y1); only
// near-white neutral pixels of these boxes become transparent.
const HOLES = {
  facehugger: [[392,187,397,196],[305,215,334,226],[176,441,199,466],[942,441,970,474],[685,451,693,470],[674,650,680,666],[590,957,626,995],[680,961,692,992],[695,964,701,982],[626,971,661,991],[663,974,671,991],[380,980,399,993],[365,983,377,992],[846,983,866,994],[947,983,953,995],[930,987,936,997]],
  neomorph: [[400,140,426,162],[394,168,416,197],[147,169,165,193],[635,169,655,195],[367,626,391,641],[826,677,868,727],[356,904,378,929],[105,936,131,979],[648,959,685,983]],
  workingJoe: [[657,942,677,997],[630,943,651,1001],[899,945,907,951]],
  xenoQueen: [[409,193,415,200],[627,446,634,453],[104,665,110,671],[342,665,351,673],[931,955,935,960]],
  xenoLocomotion: [[139,87,148,88],[189,100,194,104],[452,106,457,111],[706,106,712,112],[936,377,942,382],[215,385,219,390],[478,386,482,391],[712,397,715,402],[405,447,411,452],[476,624,480,629],[719,936,723,941],[204,940,207,945],[958,944,962,949]],
  neuroXenoDroneV56: [[391,128,401,132],[100,147,109,154],[139,394,149,398],[650,414,660,416],[637,415,645,418],[364,646,375,650],[622,888,633,893],[375,910,385,912],[390,912,397,917],[119,993,125,1002]]
};
const ready = image => Boolean(image?.complete && Number(image.naturalWidth || image.width) === CELL * 4);

/** Canvas copy of the sheet with its frames put back, or null when no canvas is available. */
export function repairSheetV188(image, key) {
  const repairs = SHEET_REPAIRS_V188[key] || {}, holes = HOLES[key] || [];
  if (!ready(image) || !globalThis.document?.createElement) return null;
  const canvas = globalThis.document.createElement('canvas'); canvas.width = canvas.height = CELL * 4;
  const ctx = canvas.getContext?.('2d'); if (!ctx) return null;
  const clean = globalThis.document.createElement('canvas'), pen = (clean.width = clean.height = CELL * 4, clean.getContext('2d'));
  pen.drawImage(image, 0, 0);
  for (const [x0, y0, x1, y1] of holes) {
    const data = pen.getImageData(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2), px = data.data;
    for (let i = 0; i < px.length; i += 4) { const low = Math.min(px[i], px[i + 1], px[i + 2]); if (low >= 222 && Math.max(px[i], px[i + 1], px[i + 2]) - low <= 12) px[i + 3] = 0; }
    pen.putImageData(data, x0 - 1, y0 - 1);
  }
  ctx.drawImage(clean, 0, 0);
  for (const [id, fix] of Object.entries(repairs)) {
    const cell = Number(id), x = cell % 4 * CELL, y = Math.floor(cell / 4) * CELL, top = fix.clear || 0, end = fix.keep || CELL, move = (fix.down || 0) - (fix.up || 0);
    ctx.clearRect(x, y, CELL, CELL);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, CELL, CELL); ctx.clip();
    ctx.drawImage(clean, x, y + top, CELL, end - top, x, y + top + move, CELL, end - top);
    for (const [a, b, c, d] of fix.wipe || []) ctx.clearRect(x + a, y + b + move, c - a, d - b);
    for (const [from, a, b, c, d] of fix.feet || []) ctx.drawImage(clean, from % 4 * CELL + a, Math.floor(from / 4) * CELL + b, c - a + 1, d - b + 1, x + a, y + 240 - fix.up, c - a + 1, d - b + 1);
    ctx.restore();
  }
  // The engine tests images with `complete` and `naturalWidth`.
  Object.assign(canvas, { complete: true, naturalWidth: CELL * 4, naturalHeight: CELL * 4, src: image.src || '', repairedV188: true });
  return canvas;
}

export function withSheetRepairV188(BaseEngine) {
  return class SheetRepairEngineV188 extends BaseEngine {
    drawWorld(ctx) {
      for (const key in HOLES) {
        const image = this.images?.get?.(key);
        if (image && !image.repairedV188 && ready(image)) { const fixed = repairSheetV188(image, key); if (fixed) this.images.set(key, fixed); else image.repairedV188 = true; }
      }
      return super.drawWorld(ctx);
    }
  };
}
