import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsGeometryV105 } from '../src/xeno-trials-geometry-v105.js';
import { drawXenoTrialsPaintedFrameV240 as draw, sampleXenoTrialsPaintedNativePoseV240 as sample }
  from '../src/xeno-trials-painted-atlas-v240.js';
import { normalizeXenoTrialsPaintedFrameContractV241 as normalize } from '../src/xeno-trials-painted-atlas-v241.js';
import { getXenoTrialsPaintedEntriesV253 as priorEntries } from '../src/xeno-trials-painted-atlas-v253.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254 as frames,
  XENO_TRIALS_PAINTED_HUMANOID_ASSETS_V254 as assets,
  XENO_TRIALS_PAINTED_HUMANOID_REFUSALS_V254 as refusals,
  XENO_TRIALS_PAINTED_HUMANOID_PRODUCTION_V254 as production } from '../src/xeno-trials-painted-humanoid-v254.js';

const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
const digest = value => createHash('sha256').update(value).digest('hex');
const spec = { startup: .1, active: .1, recovery: .2 };
const ages = { windup: 0, contact: .1, recovery: .2 };
const policy = { revision: 254, prefix: '/assets/openai/xeno-trials-v254/humanoid/',
  actions: ['light', 'heavy'], passiveKinds: ['guard', 'walk'] };
const targets = [
  ['import-blue-drone', 'light', -1, 103],
  ['import-blue-queen', 'heavy', -1, 103],
  ['import-synth-jerri-1', 'light', -1, 106],
  ['import-synth-jerri-2', 'heavy', -1, 106],
  ['import-alien-king-from-alien-extemrination', 'heavy', -1, 106],
  ['import-green-alien-king', 'heavy', -1, 106],
  ['import-xeno-kingrogue', 'heavy', 1, 106],
  ['import-xeno-spacejokeygiant', 'heavy', 1, 106],
  ['import-xeno-gorillaxeno', 'heavy', -1, 106]
];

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

test('V254 adds nine strike triplets with guard, plus one four-pose walk', () => {
  assert.equal(new Set(assets).size, targets.length + 1);
  assert.equal(new Set(frames.map(f => f.sha256)).size, targets.length + 1);
  assert.equal(new Set(frames.map(f => f.id)).size, 4 * (targets.length + 1));
  assert.equal(frames.length, 4 * (targets.length + 1));
  assert.equal(new Set(frames.map(f => f.referenceOriginal.sha256)).size, targets.length);
  assert.equal(new Set(frames.map(f => f.referenceSource.sha256)).size, targets.length);
  assert.equal(production.producedPngs, assets.length);
  assert.equal(production.producedDrawings, frames.length);
  assert.equal(refusals.length, 1);
  assert.equal(refusals[0].fighterId, 'import-green-alien-king');
  assert.equal(refusals[0].alternative, 'upright-stance');
  assert.equal(refusals[0].producedDrawings, 0);
  assert.equal(refusals[0].retryAttempted, false);
  assert.equal(production.normalInvocations, assets.length + refusals.length + production.excludedInitialQualityOutputs);
  assert.ok(frames.every(f => !Object.hasOwn(f, 'alternative')));
});

for (const [id, action, facing, sourceRevision] of targets) {
  test(id + ' retains the supplied specimen and fills only V253 gaps', () => {
    const art = getXenoTrialsArtV96(id);
    const fighter = { id, variant: null, hp: 100, y: 0, facing, stun: 0, guard: false };
    const old = priorEntries(fighter, art);
    const own = frames.filter(f => f.fighterId === id && f.kind !== 'walk');
    assert.equal(old.length, 0);
    assert.equal(art.visualRevision, sourceRevision);
    assert.equal(own.length, 4);
    assert.deepEqual(own.map(f => f.phase ?? f.kind), ['windup', 'contact', 'recovery', 'guard']);
    assert.deepEqual(own.map(f => f.action), [action, action, action, null]);
    assert.equal(new Set(own.map(f => f.path)).size, 1);
    assert.equal(art.sourceFacing, facing);
    assert.equal(digest(bytes(art.path)), art.sha256);
    assert.ok(art.originalPath.startsWith('/assets/user/pack-v100/'));
    assert.equal(digest(bytes(art.originalPath)), art.sourceSha256);
    assert.equal(sample(fighter, own, { spec }), null);
    for (const f of own) {
      assert.ok(Object.isFrozen(f) && Object.isFrozen(f.supports) && Object.isFrozen(f.sourceRect));
      assert.equal(f.profileId, art.profileId);
      assert.equal(f.sourceCredit ?? null, art.sourceCredit ?? null);
      assert.equal(f.edition, art.work);
      assert.equal(f.referenceOriginal.sourceBatch, '270926');
      assert.equal(f.sourceStatus, art.referenceStatus);
      assert.equal(f.referenceSource.path, art.path);
      assert.equal(f.referenceSource.sha256, art.sha256);
      assert.deepEqual(f.referenceSource.rect, [0, 0, art.sourceWidth, art.sourceHeight]);
      assert.equal(f.referenceSource.facing, facing);
      assert.equal(f.referenceOriginal?.path, art.originalPath);
      assert.equal(f.referenceOriginal?.sha256, art.sourceSha256);
      assert.equal(f.sourceFacing, facing);
      assert.equal(f.canonExact, false);
      assert.deepEqual(normalize(f, policy), f);
      const current = f.kind === 'guard' ? { ...fighter, guard: true }
        : { ...fighter, attack: { kind: action, age: ages[f.phase] } };
      assert.equal(sample(current, old, { spec }), null);
      assert.equal(sample(current, own, { spec }), f);
      assert.equal(sample(current, own, { spec, reducedMotion: true }), null);
      for (const patch of [{ hp: 0 }, { stun: 1 }, { y: 1 }]) {
        assert.equal(sample({ ...current, ...patch }, own, { spec }), null);
      }
    }
    for (const other of ['light', 'heavy', 'low'].filter(kind => kind !== action)) {
      assert.equal(sample({ ...fighter, attack: { kind: other, age: .1 } }, own, { spec }), null);
    }
    assert.equal(sample({ ...fighter, movesetV207: { low: true } }, own), null);
    assert.equal(sample({ ...fighter, movesetV207: { evade: { age: .05 } } }, own), null);
  });
}

test('Blue Drone alternates planted legs through two measured steps of one stride', () => {
  const walk = frames.filter(f => f.kind === 'walk');
  const strike = frames.find(f => f.fighterId === 'import-blue-drone' && f.kind === 'pose');
  assert.deepEqual(walk.map(f => f.walkIndex), [0, 1, 2, 3]);
  assert.deepEqual(walk.map(f => f.walkStep), ['near-contact', 'near-support', 'far-contact', 'far-support']);
  assert.deepEqual(walk.map(f => f.supports.length), [2, 1, 2, 1]);
  assert.equal(new Set(walk.map(f => f.path)).size, 1);
  for (const f of walk) {
    assert.ok(Object.isFrozen(f) && Object.isFrozen(f.supports) && Object.isFrozen(f.sourceRect));
    assert.equal(f.fighterId, strike.fighterId);
    assert.equal(f.profileId, strike.profileId);
    assert.notEqual(f.path, strike.path);
    assert.deepEqual(f.referenceOriginal, strike.referenceOriginal);
    assert.deepEqual(f.referenceSource, strike.referenceSource);
    assert.equal(f.sourceFacing, -1);
    assert.equal(f.action, null);
    assert.equal(f.phase, null);
    assert.deepEqual(normalize(f, policy), f);
    assert.ok(f.rootY - f.alphaBounds[1] >= .97 * f.statureHeight);
  }
  const spans = walk.filter(f => f.supports.length === 2).map(f => f.supports[1][0] - f.supports[0][0]);
  assert.deepEqual(spans, [236, 247]);
  assert.equal(walk[0].statureHeight, 451);
});

for (const path of assets) test(path.split('/').at(-1) + ' has four separate, complete silhouettes and planted feet', () => {
  const rows = frames.filter(f => f.path === path);
  const file = bytes(path);
  const sha = digest(file);
  const image = decodePng(file);
  const { width, height, rgba, alpha } = image;
  assert.equal(rows.length, 4);
  assert.deepEqual([width, height], [1536, 1024]);
  let mass = 0, faint = 0, zero = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    const a = rgba[i];
    mass += a;
    if (a < 16) faint += a;
    if (a === 0) zero++;
  }
  assert.ok(faint / mass < .002);
  const stature = Math.max(...rows.map(f => f.rootY - f.alphaBounds[1]));
  assert.equal(rows.reduce((sum, f) => sum + f.sourceRect[2] * f.sourceRect[3], 0), width * height);
  assert.ok(zero / (width * height) > .65);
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
    crops.add(hash.digest('hex'));
    assert.ok(low / full < .008);
    assert.deepEqual(f.alphaBounds, [l, t, r, b]);
    assert.ok(l >= 4 && t >= 4 && r <= w - 4 && b <= h - 4 && edge <= 2);
    assert.equal(f.cutEdgeAlphaMax, edge);
    const passing = f.kind === 'walk' && f.walkIndex % 2 === 1;
    assert.equal(f.supports.length, passing ? 1 : 2);
    if (passing) {
      // A single planted sole is visible in the lowest 30 px of each passage.
      const xs = [];
      for (let x = l; x < r; x++) {
        for (let y = f.rootY - 29; y <= f.rootY; y++) {
          if (alpha(sx + x, sy + y) >= 128) { xs.push(x); break; }
        }
      }
      assert.ok(xs.length >= 70 && xs.at(-1) - xs[0] < 115);
      assert.ok(xs.includes(f.rootX));
    } else {
      // A column of clear space between soles rules out two anchors on one boot.
      const [[left, leftY], [right, rightY]] = f.supports;
      let separate = false;
      for (let x = left + 1; x < right && !separate; x++) {
        separate = true;
        for (let y = Math.min(leftY, rightY) - 3; y <= f.rootY; y++) {
          if (alpha(sx + x, sy + y) >= 16) { separate = false; break; }
        }
      }
      assert.ok(separate);
    }
    assert.equal(f.rootX, f.supports.reduce((sum, point) => sum + point[0], 0) / f.supports.length);
    assert.equal(f.rootY, Math.max(...f.supports.map(p => p[1])));
    assert.ok(f.rootY >= b - 3 && f.rootY < b);
    for (const [x, y] of f.supports) {
      assert.ok(alpha(sx + x, sy + y) >= 128 && f.rootY - y <= 35);
      assert.ok(alpha(sx + x, sy + y + 1) < 128);
    }
  }
  assert.equal(crops.size, 4);
});

test('all 40 measured crops retain both native facing directions and ground coordinates', () => {
  for (const f of frames) for (const facing of [-1, 1]) {
    const calls = [];
    const ctx = { save() {}, restore() {}, translate(...v) { calls.push(v); }, scale(...v) { calls.push(v); },
      drawImage(image, ...v) { calls.push(v); } };
    const image = { complete: true, naturalWidth: f.sourceWidth, naturalHeight: f.sourceHeight };
    const visibleHeight = getXenoTrialsGeometryV105(f.fighterId, null).visibleHeight;
    const receipt = draw(ctx, image, f, { x: 320, ground: 420, visibleHeight, facing });
    assert.deepEqual(receipt.poseV240.support, [320, 420]);
    assert.deepEqual(calls[1], [facing * f.sourceFacing, 1]);
    assert.deepEqual(calls[2].slice(0, 4), f.sourceRect);
    const scale = visibleHeight / f.statureHeight;
    assert.deepEqual(calls[2].slice(4), [-f.rootX * scale, -f.rootY * scale,
      f.sourceRect[2] * scale, f.sourceRect[3] * scale]);
    assert.ok(receipt.poseV240.bounds.top >= 420 - visibleHeight - 1e-6);
    assert.ok(receipt.poseV240.bounds.bottom >= 420 && receipt.poseV240.bounds.bottom < 422);
  }
});
