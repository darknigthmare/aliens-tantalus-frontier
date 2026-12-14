import test from 'node:test';
import assert from 'node:assert/strict';
import { XENO_TRIALS_STAGES_V96 as stages } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsStageDepthV180 as depth } from '../src/xeno-trials-stage-depth-v180.js';
import { getXenoTrialsStageSceneV190 as corporate } from '../src/xeno-trials-stage-scenes-v190.js';
import { getXenoTrialsFranchiseStageSceneV192 as franchise } from '../src/xeno-trials-franchise-stage-scenes-v192.js';
import { XENO_TRIALS_STAGE_ECHO_IDS_V257 as ids, getXenoTrialsStageEchoV257 as profile,
  readXenoTrialsStageEchoV257 as read, drawXenoTrialsStageEchoV257 as paint } from '../src/xeno-trials-stage-echo-v257.js';

test('Echo decorates only the six historical backgrounds outside the atlas, depth and Orsay renderers', () => {
  const remaining = stages.filter(({ id }) => !depth(id) && !corporate(id) && !franchise(id) && id !== 'xt254-orsay');
  assert.deepEqual(ids, remaining.map(s => s.id));
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids.map(id => profile(id).event)).size, 6);
  assert.equal(new Set(ids.flatMap(id => profile(id).layers.map(l => l.id))).size, 18);
  // A centred camera must survive a JSON round trip, including the sign of zero.
  for (const id of ids) for (const reduced of [false, true]) {
    const view = read(id, { center: 500, zoom: 1 }, 0, reduced);
    assert.deepEqual(view, JSON.parse(JSON.stringify(view)));
    assert.ok(view.layers.every(layer => Object.is(layer.offsetX, 0)));
  }
  assert.ok(Object.isFrozen(ids));
  for (const id of [...stages.map(s => s.id), 'constructor', '__proto__', null]) {
    if (ids.includes(id)) continue;
    assert.equal(profile(id), null);
    assert.equal(read(id), null);
    assert.equal(paint({}, read(id)), false);
  }
});

// This is a Canvas command recorder. It checks actual paths, clip and drawing
// order without external image assets, a simulated compositor or screenshot hashes.
function record(view) {
  const calls = [], saves = [], layerCalls = [];
  const context = new Proxy({
    globalAlpha: 1,
    save() {
      saves.push(this.globalAlpha);
      if (saves.length === 2) layerCalls.push([]);
    },
    restore() {
      assert.ok(saves.length);
      this.globalAlpha = saves.pop();
    },
    createRadialGradient(...args) {
      calls.push(['gradient', ...args]);
      return { addColorStop(...stop) { calls.push(['stop', ...stop]); } };
    }
  }, {
    get(obj, name) {
      if (name in obj) return obj[name];
      return (...args) => {
        assert.ok(args.every(Number.isFinite), name);
        const command = [name, ...args];
        calls.push(command);
        if (saves.length === 2) layerCalls.at(-1).push(command);
      };
    }
  });
  const initial = structuredClone(view);
  assert.equal(paint(context, view), true);
  assert.deepEqual(view, initial);
  assert.equal(context.globalAlpha, 1);
  assert.equal(saves.length, 0);
  assert.deepEqual(calls.filter(row => row[0] === 'rect'), [['rect', 0, 94, 1000, view.floor - 114]]);
  assert.ok(calls.findIndex(row => row[0] === 'clip') < calls.findIndex(row => row[0] === 'translate'));
  assert.ok(!calls.some(([name]) => ['drawImage', 'fillText', 'clearRect'].includes(name)));
  assert.equal(layerCalls.length, 3);
  for (const [index, plane] of layerCalls.entries()) {
    assert.deepEqual(plane[0], ['translate', view.layers[index].offsetX, 0]);
    assert.ok(plane.some(([name]) => ['stroke', 'fill', 'fillRect'].includes(name)));
  }
  return calls;
}

for (const id of ids) test(id + ' • three independent planes, deterministic event, motion preference and bounded pan', () => {
  const spec = profile(id), { periodTicks } = spec;
  assert.ok(Object.isFrozen(spec) && Object.isFrozen(spec.layers));
  assert.equal(spec.affectsCombat, false);
  assert.ok(spec.layers.every(layer => layer.plane === 'behind-fighters' && Object.isFrozen(layer)));
  const camera = Object.freeze({ center: 850, zoom: 1.2, floor: 448 });
  const first = read(id, camera, 0), active = read(id, camera, periodTicks / 2);
  assert.equal(first.strength, 0);
  assert.equal(active.strength, 1);
  assert.deepEqual(read(id, camera, periodTicks * 1.5), active);
  assert.ok(active.layers[2].offsetX < active.layers[1].offsetX && active.layers[1].offsetX < active.layers[0].offsetX);
  const opposite = read(id, { ...camera, center: 150 }, 0);
  active.layers.forEach((layer, index) => assert.equal(layer.offsetX, -opposite.layers[index].offsetX));
  assert.notDeepEqual(record(first), record(active));
  const quiet = read(id, camera, 0, true);
  assert.deepEqual(quiet, read(id, camera, periodTicks / 2, true));
  assert.ok(Math.abs(quiet.layers[2].offsetX) < Math.abs(active.layers[2].offsetX));
  assert.equal(quiet.strength, 0);
  assert.deepEqual(record(quiet), record(read(id, camera, periodTicks * 4.7, true)));
  for (const center of [1e10, -1e10, Infinity, NaN]) {
    const edge = read(id, { center, floor: NaN, zoom: Number.MAX_VALUE }, Infinity);
    assert.ok(edge.layers.every(layer => Math.abs(layer.offsetX) < 93));
    record(edge);
  }
});

test('a failed Canvas draw cannot leak the scenery clip or opacity into the combat plane', () => {
  let depth = 0;
  const failure = new Error('Interrupted paint');
  const ctx = new Proxy({ save() { depth++; }, restore() { depth--; }, fillRect() { throw failure; } },
    { get: (target, key) => target[key] ?? (() => {}) });
  assert.throws(() => paint(ctx, read('tantalus-cargo')), failure);
  assert.equal(depth, 0);
});

// Actual runtime and combat clock. Only browser scheduling, drawing calls,
// image dimensions and focus are stand-ins. Existing reactive scenery remains.
test('all six native runtime selections paint a rear layer without enabling hazards, and pause freezes the clock', async () => {
  for (const stageId of ids) {
    let queued, time = 0, clipped = 0;
    const gradient = () => ({ addColorStop() {} });
    const ctx = new Proxy({
      globalAlpha: 1, measureText: text => ({ width: String(text).length * 7 }),
      createLinearGradient: gradient, createRadialGradient: gradient,
      rect(x, y, w, h) { if (x === 0 && y === 94 && w === 1000 && h < 360) clipped++; }
    }, { get: (object, key) => object[key] ?? (() => {}) });
    const document = { hidden: false, hasFocus: () => true };
    const canvas = { width: 1000, height: 560, getContext: () => ctx, focus() { document.activeElement = this; } };
    const runtime = createXenoTrialsRuntimeV96({ canvas, document, window: {}, config: { stageId, introSeconds: 0 },
      audioEnabled: false, recordReplayV232: false,
      loadImage: async () => ({ complete: true, naturalWidth: 1024, naturalHeight: 1024 }),
      requestAnimationFrame(callback) { queued = callback; return 1; }, cancelAnimationFrame() { queued = null; } });
    const step = () => queued?.(time += 1000 / 60);
    try {
      assert.ok(await runtime.start());
      runtime.skipSequence();
      for (let i = 0; i < 460 && runtime.getState().tick < 3; i++) step();
      const active = runtime.getState();
      assert.ok(active.tick > 0 && clipped > 0, stageId);
      assert.equal(active.stageEchoV257.stageId, stageId);
      assert.equal(active.stageEchoV257.phase, active.tick % profile(stageId).periodTicks / profile(stageId).periodTicks);
      assert.equal(active.stageEventsV211.tick, active.tick);
      assert.equal(active.stageAnimationV147.stageId, stageId);
      assert.equal(active.stageHazardViewV188, null);
      assert.ok(runtime.pause());
      const paused = runtime.getState().stageEchoV257;
      for (let i = 0; i < 8; i++) step();
      assert.deepEqual(runtime.getState().stageEchoV257, paused);
    } finally { runtime.stop(); }
  }
});
