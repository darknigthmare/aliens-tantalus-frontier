import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createDefaultSave } from '../src/save.js';
import { VOYAGE_ART_V190 as art, voyageArtImageV190 as imageFor, resetVoyageArtFailuresV190 as reset,
  drawVoyageShipV190 as ship, drawVoyagePodBaseV190 as base } from '../src/voyage-art-v190.js';
import { VOYAGE_CINEMATICS_V188 as sequences, VOYAGE_CINEMATIC_SLOTS_V188 as slots,
  drawVoyageShotV188 as draw, voyageCinematicSourcesV188 as eager } from '../src/voyage-cinematics-v188.js';
import { CinematicPlayerV188, cinematicDurationV188 } from '../src/story-cinematics-v188.js';
import { VOYAGE_CANOPY_V191 } from '../src/voyage-canopy-art-v191.js';

const hash = data => createHash('sha256').update(data).digest('hex');
function surface({ failDraw = false } = {}) {
  const calls = [];
  const ctx = new Proxy({}, { set(target, key, value) { target[key] = value; return true; },
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'measureText') return text => ({ width: String(text).length * 7 });
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop() {} });
      return (...args) => { if (key === 'drawImage' && failDraw) throw Error('Declared Canvas failure');
        calls.push({ method: key, args, fillStyle: target.fillStyle }); };
    } });
  return { ctx, calls };
}
const loaded = asset => ({ complete: true, naturalWidth: asset.width, naturalHeight: asset.height });
function images() {
  const requests = [], objects = [];
  class ImageCtor {
    constructor() { this.complete = false; this.naturalWidth = this.naturalHeight = 0; objects.push(this); }
    set src(value) { this.source = value; requests.push(value); }
    finish(asset) { Object.assign(this, loaded(asset)); }
    fail() { this.complete = true; }
  }
  return { requests, objects, ImageCtor };
}
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);

test('one intact original and one exact reused project source retain the six native shot IDs', () => {
  for (const [asset, digest] of [[art.base, 'd2a78694fd1b1b847373a6b9ad041c1352e23db3796cda2ad76569a2ba0adeea'],
    [art.ship, '22fb27544fcbe3da7ea20755b8d9cc60a87187885b1b387027ce903e6a9586ef']]) {
    const bytes = readFileSync(new URL('..' + asset.path, import.meta.url));
    assert.equal(hash(bytes), digest); assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(bytes[25], 6); assert.ok(Object.isFrozen(asset) && Object.isFrozen(asset.crop));
  }
  assert.deepEqual(Object.values(slots), ['voyage-cin-pods-walk', 'voyage-cin-hypersleep', 'voyage-cin-departure',
    'voyage-cin-crossing', 'voyage-cin-wake', 'voyage-cin-alarm-wake']);
  assert.deepEqual(Object.keys(sequences).map(cinematicDurationV188), [34, 8, 10]);
});

test('only the current phase requests its source, once, without a decode callback', () => {
  const mock = images(), cache = {};
  for (const scene of ['pods-walk', 'unknown', null]) assert.equal(imageFor(cache, scene, mock.ImageCtor), null);
  assert.deepEqual(mock.requests, []);
  assert.equal(imageFor(cache, 'hypersleep', mock.ImageCtor), null); assert.deepEqual(mock.requests, [art.base.path]);
  imageFor(cache, 'wake', mock.ImageCtor); imageFor(cache, 'alarm-wake', mock.ImageCtor); assert.equal(mock.requests.length, 1);
  assert.equal(mock.objects[0].onload, undefined); assert.equal(mock.objects[0].onerror, undefined);
  mock.objects[0].finish(art.base); assert.equal(imageFor(cache, 'wake', mock.ImageCtor), mock.objects[0]);
  assert.equal(imageFor(cache, 'departure', mock.ImageCtor), null); assert.deepEqual(mock.requests, [art.base.path, art.ship.path]);
  imageFor(cache, 'crossing', mock.ImageCtor); assert.equal(mock.requests.length, 2);
  assert.deepEqual(eager('cin-voyage-full'), ['/assets/openai/hub/rooms/command-cryo.png']);
});

test('missing constructors, failed decode and wrong dimensions keep a bounded retry for a later play', () => {
  assert.equal(imageFor({}, 'departure', null), null); assert.equal(imageFor(Object.freeze({}), 'departure', images().ImageCtor), null);
  const mock = images(), cache = {};
  imageFor(cache, 'departure', mock.ImageCtor); mock.objects[0].fail();
  for (let n = 0; n < 20; n++) assert.equal(imageFor(cache, 'crossing', mock.ImageCtor), null);
  assert.equal(mock.requests.length, 1); reset(cache); imageFor(cache, 'crossing', mock.ImageCtor); assert.equal(mock.requests.length, 2);
  mock.objects[1].finish({ width: 1, height: 1 }); assert.equal(imageFor(cache, 'crossing', mock.ImageCtor), null);
  const untouched = { '/unrelated.png': loaded(art.base) }; reset(untouched); assert.ok(untouched['/unrelated.png']);
  let attempts = 0; const broken = {};
  class BrokenCtor { constructor() { attempts++; throw Error('Declared unavailable image constructor'); } }
  imageFor(broken, 'wake', BrokenCtor); imageFor(broken, 'wake', BrokenCtor); assert.equal(attempts, 1);
});

test('ship and chassis preserve source aspect, native envelopes and balanced Canvas state', () => {
  for (const scale of [2.2, 3.2]) {
    const s = surface(); assert.equal(ship(s.ctx, loaded(art.ship), 640, 360, scale), true);
    const call = s.calls.find(x => x.method === 'drawImage'); close(call.args[7] / call.args[8], 1411 / 411);
    assert.ok(call.args[7] <= 68 * scale && call.args[8] <= 18 * scale);
    assert.deepEqual(s.calls.find(x => x.method === 'scale').args, [-1, 1]);
    assert.equal(s.calls.filter(x => x.method === 'save').length, s.calls.filter(x => x.method === 'restore').length);
  }
  const s = surface(); assert.equal(base(s.ctx, loaded(art.base), 30, 40, 768, 331.2), true);
  const args = s.calls.find(x => x.method === 'drawImage').args;
  close(args[6], 40 + 331.2 * .55); close(args[7] / args[8], 2008 / 390); close(args[6] + args[8], 40 + 331.2);
  assert.ok(args[5] >= 30 && args[5] - 30 < 1, 'Both deck ends fit within the original base with subpixel inset');
  const broken = surface({ failDraw: true }); assert.equal(base(broken.ctx, loaded(art.base), 0, 0, 768, 331.2), false);
  assert.equal(broken.calls.filter(x => x.method === 'save').length, broken.calls.filter(x => x.method === 'restore').length);
});

test('pending, failed and malformed art retain the complete native fallback for every shot', () => {
  for (const scene of Object.keys(slots)) {
    const expected = surface(); draw(expected.ctx, { kind: 'voyage-shot', scene }, { ImageCtor: null, progress: .6, local: 1 });
    for (const mode of ['pending', 'failed', 'wrong-size']) {
      const cache = Object.fromEntries(Object.values(art).map(a => [a.path, mode === 'pending'
        ? { complete: false } : { complete: true, naturalWidth: mode === 'failed' ? 0 : 1, naturalHeight: 1 }]));
      const actual = surface(); draw(actual.ctx, { kind: 'voyage-shot', scene }, { images: cache, ImageCtor: null, progress: .6, local: 1 });
      assert.deepEqual(actual.calls, expected.calls, scene + '/' + mode);
    }
  }
});

test('loaded art preserves native captions, plume, day count, sleeper, hood rotation and frozen input state', () => {
  const save = createDefaultSave(), context = { voyage: { days: 11, origin: 'Cocyte', destination: 'Nacre-7' }, save };
  const before = JSON.stringify(context), cache = Object.fromEntries(Object.values(art).map(a => [a.path, loaded(a)]));
  for (const lang of ['fr', 'en']) for (const reducedMotion of [false, true]) for (const scene of Object.keys(slots)) {
    const plain = surface(), painted = surface(), a = [], b = [];
    const options = { context, ImageCtor: null, progress: .6, local: 1.2, lang, reducedMotion };
    draw(plain.ctx, { kind: 'voyage-shot', scene }, { ...options, caption: (...x) => a.push(x) });
    draw(painted.ctx, { kind: 'voyage-shot', scene }, { ...options, images: cache, caption: (...x) => b.push(x) });
    for (const method of ['fillText', 'ellipse', 'rotate']) assert.deepEqual(painted.calls.filter(c => c.method === method), plain.calls.filter(c => c.method === method), scene + '/' + method);
    assert.deepEqual(a, b);
    if (scene === 'departure') assert.deepEqual(painted.calls.filter(c => c.method === 'fillRect' && c.args[3] === 10), plain.calls.filter(c => c.method === 'fillRect' && c.args[3] === 10));
  }
  assert.equal(JSON.stringify(context), before);
});

// The speakers of the film are painted since 2026-12-23 (cinema-plates-v188.js): and the other painted plates of the film
// are asked for at its start. The voyage art itself still waits for its phase: only it and the first room are compared.
const places = requests => requests.filter(path => path.includes('command-cryo') || [art.base.path, art.ship.path, VOYAGE_CANOPY_V191.path].includes(path));
test('the real cinematic player relays its constructor and a late old decode cannot redraw or advance a replacement', async () => {
  const mock = images(), frames = [], s = surface(), listeners = new Map(); let now = 0;
  const elements = [];
  const document = { body: { append(node) { elements.push(node); } },
    addEventListener(type, cb) { listeners.set(type, cb); }, removeEventListener(type, cb) { if (listeners.get(type) === cb) listeners.delete(type); },
    createElement(tag) { return { tag, children: [], setAttribute() {}, append(...nodes) { this.children.push(...nodes); }, remove() { this.removed = true; }, getContext() { return s.ctx; } }; } };
  const player = new CinematicPlayerV188({ document, now: () => now, requestFrame: cb => frames.push(cb), ImageCtor: mock.ImageCtor });
  const first = player.play('cin-voyage-full'); assert.deepEqual(places(mock.requests), ['/assets/openai/hub/rooms/command-cryo.png']);
  now = 7100; frames.shift()(); assert.deepEqual(places(mock.requests), ['/assets/openai/hub/rooms/command-cryo.png', art.base.path, VOYAGE_CANOPY_V191.path]);
  const oldFrame = frames.shift(), oldImage = mock.objects.find(x => x.source === art.base.path);
  player.stop('skipped'); assert.equal(await first, 'skipped');
  const replacement = player.play('cin-voyage-short'); assert.ok(mock.requests.includes(art.ship.path));
  const calls = s.calls.length, pending = frames.length;
  oldImage.finish(art.base); oldImage.onload?.(); oldFrame();
  assert.equal(s.calls.length, calls); assert.equal(frames.length, pending); assert.equal(player.active.id, 'cin-voyage-short');
  player.stop('skipped'); assert.equal(await replacement, 'skipped'); assert.equal(listeners.size, 0);
});
