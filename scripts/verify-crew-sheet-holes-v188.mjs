import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CREW_SHEET_HOLES_V188, openSheetHolesV188, resolveCrewSheetV188, withCrewSheetHolesV188 } from '../src/crew-sheet-holes-v188.js';

test('every hole point lies inside a published 1024 × 1024 crew sheet', () => {
  for (const [name, points] of Object.entries(CREW_SHEET_HOLES_V188)) {
    const png = readFileSync(new URL(`../assets/openai/sprites/normalized/npcs/${name}-sheet.png`, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1024, 1024], name);
    assert.equal(points.length % 2, 0, name); assert.ok(points.every(value => Number.isInteger(value) && value >= 0 && value < 1024), name);
  }
});
test('a hole is emptied up to the dark outline; other whites and the next frame stay', () => {
  const width = 600, height = 260, data = new Uint8ClampedArray(width * height * 4), put = (x, y, v) => data.set([v, v, v, 255], (y * width + x) * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) put(x, y, 30);
  for (let y = 100; y < 110; y++) for (let x = 250; x < 262; x++) put(x, y, 250); // crosses the frame border at 256
  for (let y = 100; y < 110; y++) put(249, y, 160); // pale fringe
  put(20, 20, 250); // a real white elsewhere
  const alpha = (x, y) => data[(y * width + x) * 4 + 3];
  assert.equal(openSheetHolesV188(data, width, height, [252, 104]), 60);
  assert.equal(alpha(251, 101), 0); assert.equal(alpha(257, 104), 255, 'the next frame is untouched'); assert.equal(alpha(20, 20), 255);
  assert.ok(alpha(249, 104) > 0 && alpha(249, 104) < 255, 'the fringe is softened'); assert.equal(alpha(248, 104), 255);
});
test('no canvas or another picture: the picture is given back, and the hub keeps its own step', () => {
  const image = { src: '/assets/x.png', complete: true, naturalWidth: 10, naturalHeight: 10 }; assert.equal(resolveCrewSheetV188(image), image);
  const seen = [], Hub = withCrewSheetHolesV188(class { drawNpcLifeV136(ctx, picture) { seen.push(picture); return 'own'; } });
  assert.equal(new Hub().drawNpcLifeV136({}, image, {}, {}, {}), 'own'); assert.deepEqual(seen, [image]);
});
