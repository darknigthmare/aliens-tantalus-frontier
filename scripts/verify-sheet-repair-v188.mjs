import test from 'node:test';
import assert from 'node:assert/strict';
import { SHEET_REPAIRS_V188, repairSheetV188, withSheetRepairV188 } from '../src/sheet-repair-v188.js';
import { SPRITE_SHEETS } from '../src/sprite-animation-runtime.js';
import { act5QueenFrameV188 } from '../src/act5-race-art-v188.js';

const sheet = { complete: true, naturalWidth: 1024, naturalHeight: 1024, src: '/x.png' };
function withCanvas(run) {
  const before = globalThis.document, draws = [];
  const ctx = new Proxy({ drawImage: (...args) => draws.push(args), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }), putImageData: data => draws.push(['put', data.data[3]]) }, { get: (o, k) => o[k] || (() => {}), set: () => true });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try { return run(draws); } finally { globalThis.document = before; }
}

test('every repaired sheet is a sheet of the game, cells and strips stay inside the grid', () => {
  const keys = new Set(Object.values(SPRITE_SHEETS).map(entry => entry.imageKey));
  for (const [key, cells] of Object.entries(SHEET_REPAIRS_V188)) {
    assert.ok(keys.has(key), key);
    for (const [cell, fix] of Object.entries(cells)) {
      assert.ok(Number(cell) < 16);
      for (const [from, x0, y0, x1, y1] of fix.feet || []) { assert.ok(from < 16 && x0 < x1 && x1 < 256 && y1 - y0 < 20); assert.ok(240 - fix.up + (y1 - y0) <= 241, 'feet end on the ground line'); }
    }
  }
});

test('the claw frames of the Queen come back to the ground, the published image is untouched', () => {
  withCanvas(draws => {
    const fixed = repairSheetV188(sheet, 'xenoQueen');
    assert.equal(fixed.repairedV188, true); assert.equal(fixed.naturalWidth, 1024);
    const claw = draws.find(args => args.length === 9 && args[1] === 0 && args[2] === 512);
    assert.equal(claw[6] - claw[2], 41); assert.equal(claw[4], 200);
    assert.ok(draws.some(args => args[0] === 'put' && args[1] === 0), 'white patches become transparent');
  });
  assert.equal(sheet.repairedV188, undefined);
  assert.equal(repairSheetV188(sheet, 'xenoQueen'), null, 'no canvas: the published sheet is kept');
});

test('the engine repairs a loaded sheet once', () => withCanvas(() => {
  class Base { constructor() { this.images = new Map([['xenoLocomotion', sheet], ['xenoQueen', { complete: false }]]); } drawWorld() { return 'drawn'; } }
  const engine = new (withSheetRepairV188(Base))();
  assert.equal(engine.drawWorld({}), 'drawn'); const first = engine.images.get('xenoLocomotion');
  assert.equal(first.repairedV188, true); assert.equal(engine.images.get('xenoQueen').repairedV188, undefined);
  engine.drawWorld({}); assert.equal(engine.images.get('xenoLocomotion'), first);
}));

test('the depot Queen runs, claws, feeds and recoils with the frames of the mission sheet', () => {
  assert.deepEqual([0, 1, 2, 3].map(i => act5QueenFrameV188({ gait: i * Math.PI / 2 + .1 })), [4, 5, 6, 7]);
  assert.equal(act5QueenFrameV188({ state: 'windup' }), 8); assert.equal(act5QueenFrameV188({ state: 'lunge' }), 9);
  assert.ok([10, 11].includes(act5QueenFrameV188({ state: 'feeding', clock: 5 }))); assert.equal(act5QueenFrameV188({ state: 'recoil', clock: 9 }), 14);
});
