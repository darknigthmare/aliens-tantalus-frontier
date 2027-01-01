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

test('off-canvas atlas preparation preserves inherited drawing and the native sample', () => {
  const calls = [], image = { get src() { throw new Error('an invisible ordinary sheet must not be prepared'); } };
  const npc = Object.freeze({ crewId: 'fixture', x: 3500, y: 532, lifeV136: Object.freeze({ time: 12, mode: 'travel' }) });
  const sample = Object.freeze({ frame: 5, clip: Object.freeze({ id: 'walk' }) });
  const geometry = Object.freeze({ sprite: Object.freeze({ x: 3500, y: 520, width: 110, height: 110 }) });
  const ctx = { canvas: { width: 1280, height: 720 }, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: -1700, f: 0 }) };
  class NativeStep {
    update() {}
    sampleNpcAnimation() {}
    drawNpcLifeV136(...args) { calls.push(args); return false; }
  }
  const Hub = withCrewSheetHolesV188(NativeStep), hub = new Hub();
  hub.currentAnnexV71 = () => null;
  assert.equal(hub.update, NativeStep.prototype.update);
  assert.equal(hub.sampleNpcAnimation, NativeStep.prototype.sampleNpcAnimation);
  assert.equal(hub.drawNpcLifeV136(ctx, image, npc, sample, geometry), true);
  assert.equal(calls.length, 1, 'specialized inherited drawing still executes exactly once');
  for (const [index, value] of [ctx, image, npc, sample, geometry].entries()) assert.equal(calls[0][index], value);
  assert.equal(sample.frame, 5); assert.equal(npc.lifeV136.time, 12); assert.equal(npc.x, 3500);
});
test('only a far ordinary atlas fallback is consumed; camera margins and unknown transforms stay open', () => {
  const identity = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const cases = [
    ['far left', { x: -367 }, {}, true], ['far right', { x: 1537 }, {}, true],
    ['far above', { y: -367 }, {}, true], ['far below', { y: 977 }, {}, true],
    ['left margin boundary', { x: -366 }, {}, false], ['right margin boundary', { x: 1536 }, {}, false],
    ['top margin boundary', { y: -366 }, {}, false], ['bottom margin boundary', { y: 976 }, {}, false],
    ['partial left sprite', { x: -55 }, {}, false], ['partial right sprite', { x: 1250 }, {}, false],
    ['visible translated sprite', { x: 1800 }, { matrix: { ...identity, e: -1700 } }, false],
    ['scaled context', { x: -1000 }, { matrix: { ...identity, a: 2, d: 2 } }, false],
    ['rotated context', { x: -1000 }, { matrix: { ...identity, b: 1 } }, false],
    ['skewed context', { x: -1000 }, { matrix: { ...identity, c: 1 } }, false],
    ['mirrored context', { x: -1000 }, { matrix: { ...identity, a: -1 } }, false],
    ['annex', { x: -1000 }, { annex: true }, false], ['editor', { x: -1000 }, { editor: true }, false],
    ['no transform API', { x: -1000 }, { noTransform: true }, false]
  ];
  for (const [label, position, options, expected] of cases) {
    const calls = [], image = { src: '/assets/fixture-unadmitted.png', complete: false };
    const Hub = withCrewSheetHolesV188(class { drawNpcLifeV136(...args) { calls.push(args); return false; } }), hub = new Hub();
    hub.editorPlaytest = Boolean(options.editor); hub.currentAnnexV71 = () => options.annex ? { id: 'fixture' } : null;
    const ctx = { canvas: { width: 1280, height: 720 }, ...(options.noTransform ? {} : { getTransform: () => options.matrix || identity }) };
    const npc = Object.freeze({ x: 200, y: 532 }), sample = Object.freeze({ frame: 5 });
    const geometry = { sprite: { x: 100, y: 100, width: 110, height: 110, ...position } };
    assert.equal(hub.drawNpcLifeV136(ctx, image, npc, sample, geometry), expected, label);
    assert.equal(calls.length, 1, label); assert.equal(calls[0][1], image, label); assert.equal(calls[0][3], sample, label);
  }
});
