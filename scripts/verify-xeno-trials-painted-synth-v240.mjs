import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_V240 as entries, XENO_TRIALS_PAINTED_SYNTH_ASSETS_V240 as assets,
  getXenoTrialsPaintedSynthEntriesV240 as admitted, getXenoTrialsPaintedSynthPoseV240 as pose } from '../src/xeno-trials-painted-synth-v240.js';

// Read the original RGBA PNG without ever rewriting source bytes. These tests
// establish measured texture/admission contracts, not a native gameplay run.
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
  const stride = width * 4, raw = inflateSync(Buffer.concat(parts)), rgba = Buffer.alloc(width * height * 4);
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
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const decoded = new Map(await Promise.all(assets.map(async path => {
  const bytes = await readFile(new URL(`..${path}`, import.meta.url));
  return [path, { bytes, ...decodePng(bytes) }];
})));

test('three unchanged alpha atlases supply twelve distinct measured original drawings', () => {
  assert.equal(assets.length, 3); assert.equal(entries.length, 12);
  assert.equal(new Set(entries.map(e => e.id)).size, 12);
  const unique = new Set();
  for (const entry of entries) {
    const image = decoded.get(entry.path);
    assert.equal(hash(image.bytes), entry.sha256);
    assert.deepEqual([image.width, image.height], [entry.sourceWidth, entry.sourceHeight]);
    const [sx, sy, w, h] = entry.sourceRect;
    assert.ok(sx >= 0 && sy >= 0 && sx + w <= image.width && sy + h <= image.height);
    const crop = Buffer.alloc(w * h * 4);
    let minX = w, minY = h, maxX = -1, maxY = -1, edge = 0, zero = 0, mass = 0, low = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const alpha = image.alpha(sx + x, sy + y);
      image.rgba.copy(crop, (y * w + x) * 4, ((sy + y) * image.width + sx + x) * 4,
        ((sy + y) * image.width + sx + x) * 4 + 4);
      if (alpha >= entry.alphaThreshold) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = Math.max(edge, alpha);
      if (alpha === 0) zero++;
      mass += alpha; if (alpha < 16) low += alpha;
    }
    assert.equal(hash(crop), entry.pixelSha256);
    unique.add(hash(crop));
    assert.deepEqual([minX, minY, maxX + 1, maxY + 1], entry.alphaBounds);
    assert.ok(zero / (w * h) > .60, entry.id);
    assert.ok(mass > 0 && low / mass < .002, entry.id);
    assert.equal(edge, entry.cutEdgeAlphaMax); assert.ok(edge <= 2, entry.id);
    assert.ok(Math.abs(low / mass - entry.lowAlphaMassFraction) < 1e-12);
    assert.ok(entry.rootX >= minX && entry.rootX <= maxX);
    assert.equal(entry.rootY, maxY);
    for (const [x, y] of entry.supports) assert.ok(image.alpha(sx + x, sy + y) >= 128, entry.id);
  }
  assert.equal(unique.size, 12);
});

test('four metadata cells per identity do not overlap and keep crouch scale constant', () => {
  for (const id of ['combat-synth', 'synth-guard', 'synth-trooper']) {
    const group = entries.filter(e => e.fighterId === id);
    assert.deepEqual(group.map(e => e.kind), ['low-hit', 'anti-air', 'evade', 'break']);
    assert.equal(new Set(group.map(e => e.referenceStature)).size, 1);
    assert.equal(new Set(group.map(e => e.sourceFacing)).size, 1);
    assert.equal(new Set(group.map(e => e.density)).size, 1);
    for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const [x, y, w, h] = group[i].sourceRect, [a, b, c, d] = group[j].sourceRect;
      assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y);
    }
  }
  // A naive 512-pixel split would cut Guard's upper anti-air boot. It is
  // deliberately represented by measured metadata rather than image edits.
  const guard = entries.find(e => e.fighterId === 'synth-guard' && e.kind === 'anti-air');
  assert.equal(guard.sourceRect[3], 540); assert.equal(guard.alphaBounds[3], 513);
});

test('native exact source identities admit and foreign variants, plates and stale digests refuse', async () => {
  for (const id of ['combat-synth', 'synth-guard', 'synth-trooper']) {
    const fighter = { id }, art = getXenoTrialsArtV96(id), group = admitted(fighter, art);
    assert.equal(group.length, 4);
    const sourceBytes = await readFile(new URL(`..${art.path}`, import.meta.url));
    assert.equal(hash(sourceBytes), group[0].source.sha256);
    for (const entry of group) assert.equal(pose(fighter, art, entry.kind), entry);
    assert.equal(pose(fighter, art, 'guard'), null);
    assert.equal(admitted({ id, variant: 'unreviewed' }, art).length, 0);
    assert.equal(admitted({ id, profileId: 'wrong' }, art).length, 0);
    for (const patch of [{ profileId: 'wrong' }, { id: 'wrong' }, { path: '/wrong.png' },
      { sha256: 'wrong' }, { sourceWidth: 1 }, { sourceHeight: 1 }, { sourceFacing: -art.sourceFacing },
      { sourceRectV209: [0, 0, art.sourceWidth, art.sourceHeight] }])
      assert.equal(admitted(fighter, { ...art, ...patch }).length, 0);
  }
  assert.equal(admitted({ id: 'armored-joe' }, getXenoTrialsArtV96('combat-synth')).length, 0);
  assert.equal(admitted(null, null).length, 0);
});

test('metadata is deeply immutable and separates project original from referenced adaptations', () => {
  assert.ok(Object.isFrozen(entries)); assert.ok(Object.isFrozen(assets));
  for (const entry of entries) {
    assert.equal(entry.canonExact, false); assert.equal(entry.variant, null);
    assert.ok(Object.isFrozen(entry)); assert.ok(Object.isFrozen(entry.source));
    assert.ok(Object.isFrozen(entry.sourceRect)); assert.ok(Object.isFrozen(entry.supports));
    assert.ok(Object.isFrozen(entry.supports[0])); assert.ok(Object.isFrozen(entry.source.alphaBounds));
    assert.equal(entry.phase, ['low-hit', 'anti-air'].includes(entry.kind) ? 'contact' : null);
    assert.equal(entry.action, entry.kind === 'low-hit' ? 'low' : entry.kind);
    assert.equal(entry.source.sourceKind, entry.fighterId === 'combat-synth'
      ? 'original-project-systemic-variant' : 'franchise-project-pose-adaptation');
  }
});

