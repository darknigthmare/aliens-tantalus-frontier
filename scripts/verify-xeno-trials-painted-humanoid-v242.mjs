import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V241 as previous,
  normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V242 as entries } from '../src/xeno-trials-painted-humanoid-v242.js';

const assets = [...new Set(entries.map(entry => entry.path))];
const identities = [
  'drive-v123-creature-prometheus-engineer-biosuit',
  'import-game-dd-wy-commando', 'import-game-dd-guardian', 'dd-darwin-era-cultist'
];
const key = entry => JSON.stringify([entry.fighterId, entry.profileId,
  entry.variant ?? null, entry.kind, entry.action ?? null, entry.phase ?? null]);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// Independent decoder checks stored bytes and actual alpha, without image
// libraries, rendered substitutes or assumptions about an equal atlas grid.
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
const decoded = new Map(await Promise.all(assets.map(async path => {
  const bytes = await readFile(new URL(`..${path}`, import.meta.url));
  return [path, { bytes, ...decodePng(bytes) }];
})));

test('four original full PNGs contain sixteen distinct complete transparent drawings', () => {
  assert.equal(assets.length, 4); assert.equal(entries.length, 16);
  assert.equal(new Set(entries.map(entry => entry.id)).size, 16);
  const unique = new Set();
  for (const entry of entries) {
    const image = decoded.get(entry.path), [sx, sy, w, h] = entry.sourceRect;
    assert.equal(hash(image.bytes), entry.sha256);
    assert.deepEqual([image.width, image.height], [entry.sourceWidth, entry.sourceHeight]);
    assert.ok(image.width > 1000 && image.height > 1000 && image.bytes.length > 300000);
    assert.ok([sx, sy, w, h].every(Number.isInteger));
    assert.ok(sx >= 0 && sy >= 0 && w > 0 && h > 0 && sx + w <= image.width && sy + h <= image.height);
    const crop = Buffer.alloc(w * h * 4);
    let minX = w, minY = h, maxX = -1, maxY = -1, edge = 0, zero = 0, mass = 0, low = 0, peak = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const alpha = image.alpha(sx + x, sy + y), at = ((sy + y) * image.width + sx + x) * 4;
      image.rgba.copy(crop, (y * w + x) * 4, at, at + 4);
      if (alpha >= 16) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = Math.max(edge, alpha);
      if (alpha === 0) zero++;
      peak = Math.max(peak, alpha); mass += alpha; if (alpha < 16) low += alpha;
    }
    assert.equal(hash(crop), entry.pixelSha256); unique.add(hash(crop));
    assert.deepEqual([minX, minY, maxX + 1, maxY + 1], entry.alphaBounds);
    assert.ok(zero / (w * h) > .65 && peak >= 240 && mass > 1e6, entry.id);
    assert.ok(low / mass < .002, entry.id);
    assert.equal(edge, entry.cutEdgeAlphaMax); assert.ok(edge <= 8, entry.id);
    assert.ok(Math.abs(low / mass - entry.lowAlphaMassFraction) < 1e-12);
    assert.ok(minX >= 4 && minY >= 4 && maxX < w - 4 && maxY < h - 4, entry.id);
    assert.ok(entry.rootX >= minX && entry.rootX <= maxX);
    assert.equal(entry.rootY, maxY); assert.equal(entry.supports.length, 2);
    assert.notDeepEqual(entry.supports[0], entry.supports[1]);
    for (const [x, y] of entry.supports) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y));
      assert.ok(x >= minX && x <= maxX && y >= maxY - 35 && y <= maxY, entry.id);
      assert.ok(image.alpha(sx + x, sy + y) >= 128, entry.id);
    }
  }
  assert.equal(unique.size, 16);
});

test('measured cells stay separate and share a constant standing-equivalent scale', () => {
  for (const id of identities) {
    const group = entries.filter(entry => entry.fighterId === id);
    assert.equal(group.length, 4); assert.equal(new Set(group.map(entry => entry.path)).size, 1);
    assert.equal(new Set(group.map(entry => entry.statureHeight)).size, 1);
    const selected = group.find(entry => entry.kind === 'select');
    assert.equal(selected.statureHeight, selected.alphaBounds[3] - selected.alphaBounds[1]);
    assert.ok(selected.statureHeight > 500);
    if (id === identities[0]) {
      assert.deepEqual(group.map(entry => [entry.kind, entry.action, entry.phase]), [
        ['pose', 'light', 'windup'], ['pose', 'light', 'contact'], ['pose', 'light', 'recovery'], ['select', null, null]
      ]);
    } else {
      assert.deepEqual(group.map(entry => entry.kind), ['select', 'intro', 'victory', 'guard']);
      assert.ok(group[3].alphaBounds[3] - group[3].alphaBounds[1] < selected.statureHeight);
    }
    for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const [x, y, w, h] = group[i].sourceRect, [a, b, c, d] = group[j].sourceRect;
      assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y);
    }
  }
  assert.equal(entries[1].sourceRect[3], 595);
  assert.equal(entries[3].sourceRect[1], 595);
  assert.equal(entries[4].sourceRect[3], 600);
  assert.equal(entries[6].sourceRect[1], 600);
});

test('each identity pins its own current full neutral source PNG, profile, hash and facing', async () => {
  for (const entry of entries) {
    assert.ok(identities.includes(entry.fighterId));
    const art = getXenoTrialsArtV96(entry.fighterId, null), ref = entry.referenceSource;
    assert.equal(entry.profileId, art.profileId); assert.equal(entry.variant, null);
    assert.equal(ref.path, art.path); assert.equal(ref.sha256, art.sha256);
    assert.deepEqual([ref.width, ref.height], [art.sourceWidth, art.sourceHeight]);
    assert.deepEqual(ref.rect, [0, 0, art.sourceWidth, art.sourceHeight]);
    assert.equal(ref.facing, art.sourceFacing); assert.equal(entry.sourceFacing, art.sourceFacing);
    assert.equal(hash(await readFile(new URL(`..${ref.path}`, import.meta.url))), ref.sha256);
    assert.ok(entry.path.startsWith('/assets/openai/xeno-trials-v242/humanoid/'));
    assert.equal(entry.sourceKind, 'franchise-project-pose-adaptation');
    assert.ok(entry.referenceUrls.length > 0 && entry.referenceUrls.every(url => url.startsWith('https://')));
  }
  assert.equal(new Set(entries.map(entry => entry.referenceSource.path)).size, 4);
  assert.deepEqual(entries.filter(entry => entry.kind === 'select').map(entry => entry.sourceFacing), [1, -1, -1, 1]);
});

test('all sixteen keys are additional to the actual post-V241 registry', () => {
  const oldKeys = new Set(previous.map(key));
  assert.equal(new Set(entries.map(key)).size, 16);
  for (const entry of entries) assert.ok(!oldKeys.has(key(entry)), entry.id);
  assert.equal(entries.filter(entry => entry.kind === 'guard').length, 3);
  assert.equal(entries.filter(entry => entry.action === 'light').length, 3);
});

test('frozen V242 metadata admits through the strict measured-cell contract', () => {
  const policy = { revision: 242, prefix: '/assets/openai/xeno-trials-v242/', actions: ['light'], passiveKinds: ['guard'] };
  assert.ok(Object.isFrozen(entries));
  for (const entry of entries) {
    assert.equal(entry.canonExact, false); assert.equal(entry.visualRevision, 242); assert.equal(entry.alphaThreshold, 16);
    for (const value of [entry, entry.sourceRect, entry.alphaBounds, entry.supports, ...entry.supports,
      entry.referenceSource, entry.referenceSource.rect, entry.referenceUrls]) assert.ok(Object.isFrozen(value));
    assert.ok(normalizeXenoTrialsPaintedFrameContractV241(entry, policy), entry.id);
  }
  const valid = entries[0];
  for (const patch of [{ visualRevision: 241 }, { variant: 'other' }, { sourceWidth: 1 },
    { profileId: 'different' }, { canonExact: true }, { action: 'unsupported' },
    { sourceRect: [0, 0, 1, 1] }, { rootY: -1 }]) {
    assert.equal(normalizeXenoTrialsPaintedFrameContractV241({ ...valid, ...patch }, policy), null);
  }
});
