import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_FIGHTERS_V96 as roster, getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsGeometryV105, getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_PAINTED_FRAMES_V260 as prior, getXenoTrialsPaintedAssetsV260 as priorAssets,
  getXenoTrialsPaintedEntriesV260 as priorEntries, getXenoTrialsPaintedPresentationV260 as before } from '../src/xeno-trials-painted-atlas-v260.js';
import { XENO_TRIALS_PAINTED_FRAMES_V261 as all, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V261 as frames,
  getXenoTrialsPaintedAssetsV261 as paths, getXenoTrialsPaintedEntriesV261 as entries,
  drawXenoTrialsPaintedFrameV261 as draw } from '../src/xeno-trials-painted-atlas-v261.js';
import { getXenoTrialsPresentationPlateLayoutV230 as layout } from '../src/xeno-trials-presentation-v230.js';
import { getXenoTrialsPresentationPlateV230 as plate } from '../src/xeno-trials-presentation-art-v230.js';
import { getXenoTrialsSelectionVisualV230 as visual, admitXenoTrialsSelectionPlateV230 as admit,
  getXenoTrialsSelectionSampleV230 as sample, drawXenoTrialsSelectionVisualV230 as select } from '../src/xeno-trials-selection-motion-v230.js';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';

const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
const digest = value => createHash('sha256').update(value).digest('hex');

const additions = {
  runner: ['intro', 'victory'],
  chrysalis: ['victory'],
  smasher: ['victory'],
  burster: ['victory'],
  'mire-v210-praetorian-avp': ['select', 'victory']
};
const assets = [...new Set(frames.map(f => f.path))];

test('the five sheets complete only the seven empty presentation slots', () => {
  assert.equal(assets.length, 5);
  assert.equal(frames.length, 7);
  assert.equal(new Set(frames.map(f => f.id)).size, frames.length);
  assert.ok(frames.every(f => !prior.some(old => old.id === f.id)));
  assert.deepEqual(all.slice(frames.length), prior);
  assert.deepEqual(paths(), [...assets, ...priorAssets()]);
  for (const [id, kinds] of Object.entries(additions)) {
    const art = getXenoTrialsArtV96(id), fighter = { id, variant: null };
    const rows = frames.filter(f => f.fighterId === id);
    assert.deepEqual(rows.map(f => f.kind), kinds);
    assert.deepEqual(entries(fighter, art), [...rows, ...priorEntries(fighter, art)]);
    assert.deepEqual(paths(fighter), [rows[0].path, ...priorAssets(fighter)]);
    const { referenceSource: source, referenceOriginal: original } = rows[0];
    const neutral = bytes(source.path);
    assert.equal(source.path, art.path);
    assert.equal(source.sha256, digest(neutral));
    assert.deepEqual([source.width, source.height], [neutral.readUInt32BE(16), neutral.readUInt32BE(20)]);
    assert.deepEqual(source.rect, art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight]);
    if (original) {
      assert.equal(original.path, art.originalPath);
      assert.equal(original.sha256, digest(bytes(original.path)));
    }
    for (const f of rows) {
      assert.ok(Object.isFrozen(f) && Object.isFrozen(f.supports[0]));
      assert.equal(f.visualRevision, 261);
      assert.equal(f.canonExact, false);
      assert.equal(f.profileId, art.profileId);
      assert.equal(f.sourceFacing, art.sourceFacing);
      assert.equal(before(f.kind, id), null);
      assert.equal(plate(f.kind, id), f);
      assert.equal(plate(f.kind, id, 'foreign'), null);
    }
    const wrong = [{ sourceFacing: -art.sourceFacing }, { profileId: 'foreign' }, { path: '/other' },
      { sha256: '0'.repeat(64) }, { sourceWidth: 1 }, { sourceHeight: 1 }, { sourceRectV209: [1, 2, art.sourceWidth, art.sourceHeight] }];
    if (original) wrong.push({ originalPath: '/other' }, { sourceSha256: '0'.repeat(64) });
    for (const patch of wrong) assert.ok(!entries(fighter, { ...art, ...patch }).some(f => f.visualRevision === 261));
  }
  assert.equal(plate('victory', 'import-wy-apesuit', null, .6).kind, 'victory-bonus');
});

test('every started trio resolves on the same roster identity, including legacy presentations', () => {
  let complete = 0;
  for (const { id, variants } of roster) for (const variant of variants.length ? variants : [null]) {
    const trio = ['select', 'intro', 'victory'].map(kind => plate(kind, id, variant));
    if (!trio.some(Boolean)) continue;
    assert.ok(trio.every(f => f?.fighterId === id && f.variant === variant), id);
    assert.equal(new Set(trio.map(f => [f.path, f.sourceRect].join())).size, 3, id);
    complete++;
  }
  assert.equal(complete, 39);
});

function decodePng(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  let width, height; const parts = [];
  for (let at = 8; at < bytes.length;) {
    const count = bytes.readUInt32BE(at), type = bytes.toString('ascii', at + 4, at + 8);
    const body = bytes.subarray(at + 8, at + 8 + count);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      assert.equal(body[8], 8); assert.equal(body[9], 6); assert.equal(body[12], 0);
    }
    if (type === 'IDAT') parts.push(body);
    at += count + 12;
  }
  const stride = width * 4, raw = inflateSync(Buffer.concat(parts));
  const rgba = Buffer.alloc(width * height * 4);
  assert.equal(raw.length, height * (stride + 1));
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x, a = x >= 4 ? rgba[at - 4] : 0;
      const b = y ? rgba[at - stride] : 0, c = x >= 4 && y ? rgba[at - stride - 4] : 0;
      const predictor = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b
        : filter === 3 ? Math.floor((a + b) / 2) : paeth(a, b, c);
      rgba[at] = (raw[y * (stride + 1) + 1 + x] + predictor) & 255;
    }
  }
  return { width, height, rgba, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
}
for (const path of assets) test(path.split('/').at(-1) + ' has complete silhouettes and planted feet', () => {
  const rows = frames.filter(f => f.path === path);
  const file = bytes(path);
  const sha = digest(file);
  const image = decodePng(file);
  const { width, height, rgba, alpha } = image;
  assert.equal(rows.length, additions[rows[0].fighterId].length);
  assert.deepEqual([width, height], [1536, 1024]);
  let mass = 0, faint = 0, zero = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    const a = rgba[i];
    mass += a;
    if (a < 16) faint += a;
    if (a === 0) zero++;
  }
  assert.ok(faint / mass < .008);
  const stature = Math.max(...rows.map(f => f.rootY - f.alphaBounds[1]));
  assert.equal(rows.reduce((sum, f) => sum + f.sourceRect[2] * f.sourceRect[3], 0), width * height);
  assert.ok(zero / (width * height) > .5);
  const crops = new Set();
  for (const [i, f] of rows.entries()) {
    assert.equal(sha, f.sha256);
    assert.equal(f.statureHeight, stature);
    assert.deepEqual([f.sourceWidth, f.sourceHeight], [width, height]);
    assert.equal(f.alphaThreshold, 16);
    assert.equal(f.supportAlphaMin, 128);
    assert.equal(f.transparentFraction, zero / (width * height));
    assert.equal(f.lowAlphaMassFraction, faint / mass);
    const [sx, sy, w, h] = f.sourceRect;
    for (const other of rows.slice(0, i)) {
      const [x, y, rw, rh] = other.sourceRect;
      assert.ok(sx + w <= x || x + rw <= sx || sy + h <= y || y + rh <= sy);
    }
    let l = w, t = h, r = 0, b = 0, edge = 0, full = 0, low = 0;
    const hash = createHash('sha256');
    for (let y = 0; y < h; y++) {
      const at = ((sy + y) * width + sx) * 4;
      hash.update(rgba.subarray(at, at + w * 4));
      for (let x = 0; x < w; x++) {
        const a = alpha(sx + x, sy + y);
        full += a;
        if (a < 16) low += a;
        else { l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + 1); b = Math.max(b, y + 1); }
        if (!x || !y || x === w - 1 || y === h - 1) edge = Math.max(edge, a);
      }
    }
    const pixels = hash.digest('hex');
    assert.equal(pixels, f.pixelSha256);
    crops.add(pixels);
    assert.ok(low / full < .008);
    assert.deepEqual(f.alphaBounds, [l, t, r, b]);
    assert.ok(l >= 4 && t >= 4 && r <= w - 4 && b <= h - 4 && edge <= 1);
    assert.equal(f.cutEdgeAlphaMax, edge);
    assert.equal(f.supports.length, f.fighterId === 'runner' ? (f.kind === 'intro' ? 4 : 3) : 2);
    // Require distinct grounded contacts, even on multi-legged bodies.
    const [left, leftY] = f.supports[0], [right, rightY] = f.supports.at(-1);
    let separate = false;
    for (let x = left + 1; x < right && !separate; x++) {
      separate = true;
      for (let y = Math.min(leftY, rightY) - 3; y <= f.rootY; y++) {
        if (alpha(sx + x, sy + y) >= 16) { separate = false; break; }
      }
    }
    assert.ok(separate);
    assert.equal(f.rootX, f.supports.reduce((sum, point) => sum + point[0], 0) / f.supports.length);
    assert.equal(f.rootY, Math.max(...f.supports.map(p => p[1])));
    assert.ok(f.rootY >= b - 3 && f.rootY < b);
    for (const [x, y] of f.supports) {
      assert.ok(alpha(sx + x, sy + y) >= 128 && f.rootY - y <= 7);
      assert.ok(alpha(sx + x, sy + y + 1) < 128);
    }
  }
  assert.equal(crops.size, rows.length);
});

test('all seven measured crops retain both native facing directions and ground coordinates', () => {
  for (const f of frames) for (const facing of [-1, 1]) {
    const calls = [];
    const ctx = { save() {}, restore() {}, translate(...v) { calls.push(v); }, scale(...v) { calls.push(v); },
      drawImage(image, ...v) { calls.push(v); } };
    const image = { complete: true, naturalWidth: f.sourceWidth, naturalHeight: f.sourceHeight };
    const visibleHeight = getXenoTrialsGeometryV105(f.fighterId, null).visibleHeight;
    const receipt = draw(ctx, image, f, { x: 320, ground: 420, visibleHeight, facing });
    assert.deepEqual(receipt.poseV240.support, [320, 420]);
    const projection = layout(f, { id: f.fighterId, variant: null, facing }, { visibleHeight }, f.kind);
    assert.equal(projection.flip, facing * f.sourceFacing);
    assert.deepEqual(projection.sourceRect, f.sourceRect);
    assert.equal(projection.scale, visibleHeight / f.statureHeight);
    assert.deepEqual(calls[1], [facing * f.sourceFacing, 1]);
    assert.deepEqual(calls[2].slice(0, 4), f.sourceRect);
    const scale = visibleHeight / f.statureHeight;
    assert.deepEqual(calls[2].slice(4), [-f.rootX * scale, -f.rootY * scale,
      f.sourceRect[2] * scale, f.sourceRect[3] * scale]);
    assert.ok(receipt.poseV240.bounds.top >= 420 - visibleHeight - 1e-6);
    assert.ok(receipt.poseV240.bounds.bottom >= 420 && receipt.poseV240.bounds.bottom < 422);
  }
});

function traceContext(calls) {
  const gradients = { addColorStop() {} };
  return new Proxy({ globalAlpha: 1 }, { get(target, key) {
    if (key in target) return target[key];
    if (key === 'measureText') return text => ({ width: String(text).length * 8 });
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradients;
    return (...args) => { calls.push([key, ...args]); };
  } });
}

function host(id, { reducedMotion = false, missingEntry = false } = {}) {
  const queue = new Map(), results = [], calls = [];
  const context = traceContext(calls);
  const document = { hidden: false, hasFocus: () => true };
  const canvas = { tagName: 'CANVAS', width: 1000, height: 560, getContext: () => context, setAttribute() {},
    closest: () => null, focus() { document.activeElement = this; } };
  document.activeElement = canvas;
  const window = { addEventListener() {}, removeEventListener() {} };
  let time = 0, serial = 0;
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, reducedMotion,
    config: { playerId: id, opponentId: 'warrior', difficulty: 'easy', seed: 261, roundsToWin: 1,
      exhibitionV232: { mode: 'duel', controls: 'local', assists: false },
      rulesV119: { initialHp: 1, noSpecial: true } },
    loadImage: async path => {
      if (missingEntry && assets.includes(path)) throw new Error('Optional painted entry unavailable');
      const reference = all.find(row => row.path === path)
        ?? [id, 'warrior'].map(key => getXenoTrialsArtV96(key)).find(art => art.path === path);
      const sheet = frames.find(row => row.referenceSource.path === path)?.referenceSource;
      if (sheet) return { path, complete: true, naturalWidth: sheet.width, naturalHeight: sheet.height };
      return { path, complete: true, naturalWidth: reference?.sourceWidth ?? 1536, naturalHeight: reference?.sourceHeight ?? 1024 };
    }, onResult: result => results.push(result),
    requestAnimationFrame(callback) { queue.set(++serial, callback); return serial; }, cancelAnimationFrame(id) { queue.delete(id); } });
  function frame(count = 1) {
    for (let frame = 0; frame < count; frame++) {
      time += 1000 / 30;
      calls.length = 0;
      for (const [id, callback] of [...queue]) if (queue.delete(id)) callback(time);
      assert.ok(queue.size <= 2); // Gameplay plus the local two-player input poll.
    }
  }
  return { runtime, frame, calls, results };
}
const drawn = (snapshot, side = 'player') => snapshot.rigViewsV154.find(record => record.side === side);

for (const id of Object.keys(additions)) test(id + ' uses its own select, intro and final poses on the existing clocks', async () => {
  const selected = plate('select', id);
  for (const facing of [-1, 1]) {
    const trace = [];
    const image = { naturalWidth: selected.sourceWidth, naturalHeight: selected.sourceHeight };
    const portrait = admit(visual(id, null, facing), selected);
    const result = select(traceContext(trace), portrait, image, { width: 280, height: 400 }, sample('enter', 420));
    assert.equal(result.mode, 'drawn-plate');
    assert.equal(result.path, selected.path);
    assert.deepEqual(trace.find(([key]) => key === 'drawImage').slice(2, 6), selected.sourceRect);
    assert.deepEqual(trace.find(([key]) => key === 'scale').slice(1), [facing * selected.sourceFacing, 1]);
  }
  const { runtime, frame, calls, results } = host(id);
  function check(kind) {
    const row = plate(kind, id);
    const receipt = drawn(runtime.getState())?.poseV240;
    assert.equal(receipt?.kind, kind);
    assert.equal(receipt.path, row.path);
    assert.deepEqual(receipt.sourceRect, row.sourceRect);
    assert.ok(calls.some(([method, image, ...crop]) => method === 'drawImage'
      && image.path === row.path && row.sourceRect.every((v, i) => v === crop[i])));
  }
  try {
    assert.ok(await runtime.start());
    frame(28);
    check('intro');
    runtime.skipSequence(); runtime.skipSequence();
    frame(95);
    for (let i = 0; i < 500 && !results.length; i++) {
      const [player, opponent] = runtime.getState().fighters;
      const near = getXenoTrialsBodyGapV105(player, opponent) <= 14;
      runtime.setInput('right', !near);
      runtime.setInput('light', near && i % 3 === 0);
      frame();
    }
    assert.equal(runtime.getState().result?.winner, 'player');
    frame(13);
    check('victory');
    const at = runtime.getState().outroV155.elapsedMs;
    runtime.pause(); frame(12);
    assert.equal(runtime.getState().outroV155.elapsedMs, at);
    runtime.resume();
    const duration = runtime.getState().outroV155.durationMs;
    frame(Math.ceil((duration * .8 - at) * .03));
    check('victory');
    assert.ok(runtime.skipSequence());
    frame(60);
    assert.notEqual(drawn(runtime.getState())?.poseV240?.path, selected.path);
    assert.equal(results.length, 1);
  } finally { runtime.stop(); }
});

test('missing optional sheets and reduced motion leave the neutral entrance available', async () => {
  for (const options of [{ missingEntry: true }, { reducedMotion: true }]) {
    const { runtime, frame, calls } = host('runner', options);
    try {
      assert.ok(await runtime.start());
      frame(28);
      assert.equal(runtime.getState().paused, false);
      assert.ok(calls.some(([key, image]) => key === 'drawImage' && image?.path === getXenoTrialsArtV96('runner').path));
      assert.notEqual(drawn(runtime.getState())?.presentationV230?.mode, 'painted-intro');
    } finally { runtime.stop(); }
  }
});
