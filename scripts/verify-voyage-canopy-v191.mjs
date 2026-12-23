import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { VOYAGE_CANOPY_V191 as art, voyageCanopyImageV191 as imageFor,
  drawVoyageCanopyRimV191 as paint } from '../src/voyage-canopy-art-v191.js';
import { resetVoyageArtFailuresV190 as reset, VOYAGE_ART_V190 } from '../src/voyage-art-v190.js';
import { drawVoyageShotV188 as draw, VOYAGE_CINEMATIC_SLOTS_V188 as slots } from '../src/voyage-cinematics-v188.js';
import { CinematicPlayerV188 } from '../src/story-cinematics-v188.js';

const loaded = asset => ({ complete: true, naturalWidth: asset.width, naturalHeight: asset.height });
function images() {
  const requests = [], objects = [];
  class ImageCtor {
    constructor() { this.complete = false; objects.push(this); }
    set src(value) { this.source = value; requests.push(value); }
    finish(asset) { Object.assign(this, loaded(asset)); }
  }
  return { requests, objects, ImageCtor };
}
function surface(failDraw = false) {
  const calls = [];
  const ctx = new Proxy({}, { set(target, key, value) { target[key] = value; return true; }, get(target, key) {
    if (key in target) return target[key];
    if (key === 'measureText') return text => ({ width: String(text).length * 7 });
    if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop() {} });
    return (...args) => { if (failDraw && key === 'drawImage') throw Error('Declared Canvas failure');
      calls.push({ method: key, args, fillStyle: target.fillStyle, strokeStyle: target.strokeStyle }); };
  } });
  return { ctx, calls };
}

test('one intact original canopy source has a fixed crop and no new shot IDs', () => {
  const bytes = readFileSync(new URL('..' + art.path, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '5cb4078f4880f1387879904e5912d3ca06f06d88b98b6f71268104d9ccb1d720');
  assert.equal(bytes.length, 418699); assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[25]], [2172, 724, 6]);
  assert.ok(Object.isFrozen(art) && Object.isFrozen(art.crop));
  assert.equal(Object.keys(slots).length, 6);
});

test('only pod phases request the rim once, without handlers, and failures retry at a later play', () => {
  const mock = images(), cache = {};
  for (const scene of ['pods-walk', 'departure', 'crossing', 'unknown', null]) assert.equal(imageFor(cache, scene, mock.ImageCtor), null);
  assert.deepEqual(mock.requests, []);
  for (const scene of ['hypersleep', 'wake', 'alarm-wake']) assert.equal(imageFor(cache, scene, mock.ImageCtor), null);
  assert.deepEqual(mock.requests, [art.path]);
  assert.equal(mock.objects[0].onload, undefined); assert.equal(mock.objects[0].onerror, undefined);
  reset(cache); assert.equal(cache[art.path], mock.objects[0], 'Pending decode remains cached');
  mock.objects[0].finish({ width: 0, height: 0 });
  for (let i = 0; i < 10; i++) assert.equal(imageFor(cache, 'wake', mock.ImageCtor), null);
  assert.equal(mock.requests.length, 1); reset(cache); imageFor(cache, 'wake', mock.ImageCtor); assert.equal(mock.requests.length, 2);
  mock.objects[1].finish(art); assert.equal(imageFor(cache, 'hypersleep', mock.ImageCtor), mock.objects[1]);
  reset(cache); assert.equal(cache[art.path], mock.objects[1], 'Valid decode remains cached');
});

test('unavailable constructor, frozen cache, bad dimensions and throwing source keep native fallback', () => {
  assert.equal(imageFor({}, 'wake', null), null); assert.equal(imageFor(Object.freeze({}), 'wake', images().ImageCtor), null);
  const cache = { [art.path]: loaded({ width: 1, height: 1 }), '/unrelated.png': 'retained' };
  assert.equal(imageFor(cache, 'wake', null), null); reset(cache); assert.equal(cache['/unrelated.png'], 'retained');
  let attempts = 0;
  class Broken { set src(_) { attempts++; throw Error('Declared source failure'); } }
  imageFor(cache, 'hypersleep', Broken); imageFor(cache, 'wake', Broken); assert.equal(attempts, 1);
  reset(cache); imageFor(cache, 'wake', Broken); assert.equal(attempts, 2);
  assert.doesNotThrow(() => reset(Object.freeze({ [art.path]: null })));
  for (const scene of Object.keys(slots)) {
    const expected = surface(); draw(expected.ctx, { kind: 'voyage-shot', scene }, { ImageCtor: null });
    for (const failed of [{ complete: false }, loaded({ width: 0, height: 0 }), loaded({ width: 1, height: 1 })]) {
      const actual = surface(); draw(actual.ctx, { kind: 'voyage-shot', scene }, { ImageCtor: null, images: { [art.path]: failed } });
      assert.deepEqual(actual.calls, expected.calls, scene);
    }
  }
});

test('the rim keeps uniform scale, original hinge origin, rail width and balanced Canvas state', () => {
  const s = surface(); assert.equal(paint(s.ctx, loaded(art), 768), true);
  const args = s.calls.find(x => x.method === 'drawImage').args;
  assert.deepEqual(args.slice(1, 5), art.crop); assert.equal(args[5], 0); assert.equal(args[7], 768 * .96);
  assert.ok(Math.abs(args[7] / args[8] - 1935 / 451) < 1e-10);
  assert.equal(args[6] + args[8], 0); assert.ok(args[8] - 331.2 * .5 > 6 && args[8] - 331.2 * .5 < 7);
  assert.deepEqual(s.calls.map(x => x.method), ['save', 'drawImage', 'restore']);
  const broken = surface(true); assert.equal(paint(broken.ctx, loaded(art), 768), false);
  assert.deepEqual(broken.calls.map(x => x.method), ['save', 'restore']);
});

test('loaded rim changes only the new image draw: native glass, sleeper, hinge, frost, alarm and captions stay intact', () => {
  const context = { voyage: { origin: 'Cocyte', destination: 'Nacre-7', days: 11, spent: 4 } }, before = JSON.stringify(context);
  const baseImages = Object.fromEntries(Object.values(VOYAGE_ART_V190).map(a => [a.path, loaded(a)]));
  for (const scene of Object.keys(slots)) for (const progress of [0, .5, 1]) for (const lang of ['fr', 'en']) for (const reducedMotion of [false, true]) {
    const plain = surface(), painted = surface(), a = [], b = [];
    const options = { context, ImageCtor: null, progress, local: 1.2, lang, reducedMotion };
    const shot = { kind: 'voyage-shot', scene, caption: { fr: 'Plan', en: 'Shot' }, detail: { fr: '{days} jours', en: '{days} days' } };
    draw(plain.ctx, shot, { ...options, images: baseImages, caption: (...x) => a.push(x) });
    draw(painted.ctx, shot, { ...options, images: { ...baseImages, [art.path]: loaded(art) }, caption: (...x) => b.push(x) });
    const nativeCalls = s => s.calls.filter(x => !['drawImage', 'save', 'restore'].includes(x.method));
    assert.deepEqual(nativeCalls(painted), nativeCalls(plain), scene); assert.deepEqual(a, b);
    const count = s => s.calls.filter(x => x.method === 'drawImage').length;
    assert.equal(count(painted) - count(plain), ['hypersleep', 'wake', 'alarm-wake'].includes(scene) ? 1 : 0);
    assert.equal(painted.calls.filter(x => x.method === 'save').length, painted.calls.filter(x => x.method === 'restore').length);
  }
  assert.equal(JSON.stringify(context), before);
});

test('late old canopy decode and stale frame cannot redraw, advance or stop a replacement player', async () => {
  const mock = images(), frames = [], s = surface(), listeners = new Map(); let now = 0;
  const document = { body: { append() {} }, addEventListener(type, cb) { listeners.set(type, cb); },
    removeEventListener(type, cb) { if (listeners.get(type) === cb) listeners.delete(type); },
    createElement() { return { setAttribute() {}, append() {}, remove() {}, getContext() { return s.ctx; } }; } };
  const player = new CinematicPlayerV188({ document, now: () => now, requestFrame: cb => frames.push(cb), ImageCtor: mock.ImageCtor });
  const first = player.play('cin-voyage-full'); assert.deepEqual(mock.requests.filter(path => path.includes('command-cryo') || path === art.path), [ // the other painted plates of the film aside
    '/assets/openai/hub/rooms/command-cryo.png']);
  now = 7100; frames.shift()(); const oldFrame = frames.shift(), image = mock.objects.find(x => x.source === art.path); assert.ok(image);
  player.stop('skipped'); assert.equal(await first, 'skipped');
  const replacement = player.play('cin-voyage-short'), calls = s.calls.length, scheduled = frames.length;
  image.finish(art); image.onload?.(); oldFrame();
  assert.equal(s.calls.length, calls); assert.equal(frames.length, scheduled); assert.equal(player.active.id, 'cin-voyage-short');
  player.stop('skipped'); assert.equal(await replacement, 'skipped'); assert.equal(listeners.size, 0);
});
