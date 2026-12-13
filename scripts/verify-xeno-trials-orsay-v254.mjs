import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_STAGES_V96 } from '../src/xeno-trials-data-v96.js';
import { readXenoTrialsOrsayV254 as observe, drawXenoTrialsOrsayRearV254 as rear,
  drawXenoTrialsOrsayFrontV254 as front } from '../src/xeno-trials-orsay-v254.js';
import { getXenoTrialsMenuTileV222, XENO_TRIALS_MENU_ASSETS_V222 } from '../src/xeno-trials-menu-media-v222.js';
import { getXenoTrialsArenaAssetsV223 } from '../src/xeno-trials-offline-v223.js';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';

const camera = { center: 500, floor: 453.6, zoom: 1 };
test('the selectable Orsay lock uses one original full-resolution texture in the picker and both offline shells', () => {
  const stage = XENO_TRIALS_STAGES_V96.at(-1);
  assert.equal(stage.id, 'xt254-orsay');
  assert.equal(stage.stageRevision, 254);
  assert.equal(new Set(XENO_TRIALS_STAGES_V96.map(row => row.id)).size, 132);
  const art = readFileSync(new URL('..' + stage.backdrop, import.meta.url));
  assert.equal(createHash('sha256').update(art).digest('hex'), 'e97c9937806606e5e0d3e18bed8f535b85ece70bca4cb5788eadb2ad9511f24e');
  const tile = getXenoTrialsMenuTileV222('stage', stage.id);
  assert.deepEqual(tile, { path: stage.backdrop, x: 0, y: 0, columns: 1, rows: 1, width: art.readUInt32BE(16), height: art.readUInt32BE(20) });
  assert.ok(XENO_TRIALS_MENU_ASSETS_V222.includes(stage.backdrop));
  assert.ok(getXenoTrialsArenaAssetsV223(stage).includes(stage.backdrop));
  assert.ok(readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes(stage.backdrop));
  assert.ok(isPublicDistributionPathV86(stage.backdrop.slice(1), { built: true }));
  assert.ok(!isPublicDistributionPathV86(stage.backdrop.replace('orsay-quai', 'other').slice(1), { built: true }));
});

test('two seconds of warning, a crossing, a vent and an alternating return are reproducible after seeking', () => {
  for (const [tick, phase] of [[239, 'idle'], [240, 'beacon'], [479, 'beacon'], [480, 'train'],
    [1439, 'train'], [1440, 'vent'], [1799, 'vent'], [1800, 'idle']]) {
    assert.equal(observe(camera, tick).phase, phase);
    assert.equal(observe(camera, tick + 2160).phase, phase);
    assert.deepEqual(observe(camera, tick, true), observe(camera, 0));
  }
  const first = observe(camera, 960);
  assert.equal(first.trainX, 500);
  assert.ok(observe(camera, 900).trainX < observe(camera, 1020).trainX);
  assert.ok(observe(camera, 3060).trainX > observe(camera, 3180).trainX);
  assert.equal(observe(camera, 1620).mist, 1);
  assert.deepEqual(observe(camera, 960), first);
});

test('six depth planes move independently, and the deck follows the native zoom transform', () => {
  const a = observe(camera, 850), b = observe({ ...camera, center: 490 }, 850);
  const deltas = ['lockX', 'riserX', 'railX', 'fenceX', 'deckX', 'sillX'].map(key => b[key] - a[key]);
  assert.ok(deltas.every((d,i) => d > (deltas[i-1] ?? 0)));
  for (const zoom of [.08, .34, 1, 1.65]) for (const center of [-800,500,1800]) {
    let dy = 0;
    const rects = [], images = [], stack = [];
    const ctx = {
      save() { stack.push(dy); }, restore() { dy = stack.pop(); }, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
      translate(x,y) { dy += y; }, transform() {}, scale() {},
      createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
      drawImage(img,...rect) { images.push(rect); }, fillRect(x,y,w,h) { rects.push([x, y+dy, w, h]); }
    };
    for (const tick of [0, 300, 970, 1610]) {
      const projected = observe({ ...camera, center, zoom, translateX: 500-center*zoom }, tick);
      assert.equal(projected.deckX + center*zoom, 500);
      rear(ctx, {}, projected);
      const [x,y,w,h] = images.at(-1);
      assert.ok(x <= 0 && x+w >= 1000 && y <= 0 && y+h >= camera.floor);
      const last = rects.length;
      front(ctx, projected);
      assert.ok(rects.slice(last).every(([,y]) => y > camera.floor));
      assert.ok(rects.flat().every(Number.isFinite));
      assert.equal(stack.length, 0);
      assert.equal(dy, 0);
    }
  }
});
