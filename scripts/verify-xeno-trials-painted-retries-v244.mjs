import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { XENO_TRIALS_PAINTED_FRAMES_V243 as previous } from '../src/xeno-trials-painted-atlas-v243.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V244 as entries } from '../src/xeno-trials-painted-retries-v244.js';

const fighterId = 'grid';
const profileId = 'castes-film_grid_avp_2004';
const sourceSha256 = '49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74';
const assets = [...new Set(entries.map(entry => entry.path))];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const key = entry => JSON.stringify([entry.fighterId, entry.profileId, entry.variant ?? null,
  entry.kind, entry.action ?? null, entry.phase ?? null]);

// Decode PNG bytes independently: dimensions, alpha and crop hashes are
// checked against the original raster, not a grid assumption or placeholder.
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

test('one unchanged full RGBA PNG contains four distinct complete transparent drawings', () => {
  assert.equal(assets.length, 1); assert.equal(entries.length, 4);
  assert.equal(new Set(entries.map(entry => entry.id)).size, 4);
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
    // Root-authorized Grid-only cap after final nativeV105 light/dark Canvas
    // review. No historical verifier or shared alpha policy is changed.
    assert.equal(entry.fighterId, 'grid'); assert.ok(low / mass < .0033, entry.id);
    assert.equal(edge, entry.cutEdgeAlphaMax); assert.ok(edge <= 2, entry.id);
    assert.ok(Math.abs(low / mass - entry.lowAlphaMassFraction) < 1e-12);
    assert.ok(minX >= 4 && minY >= 4 && maxX < w - 4 && maxY < h - 4, entry.id);
    assert.ok(entry.rootX >= minX && entry.rootX <= maxX);
    // Anatomical roots use the lower opaque foot, within the unchanged
    // contract's three-pixel allowance for antialiased silhouette extremities.
    assert.equal(entry.rootY, Math.max(...entry.supports.map(point => point[1])));
    assert.ok(entry.rootY <= maxY && maxY - entry.rootY <= 2, entry.id);
    assert.equal(entry.supports.length, 2);
    assert.notDeepEqual(entry.supports[0], entry.supports[1]);
    for (const [x, y] of entry.supports) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y));
      assert.ok(x >= minX && x <= maxX && y >= maxY - 35 && y <= maxY, entry.id);
      assert.ok(image.alpha(sx + x, sy + y) >= 128, entry.id);
    }
  }
  assert.equal(unique.size, 4);
});

test('four passive Grid states use asymmetric measured cells and a common neutral-equivalent scale', () => {
  assert.deepEqual(entries.map(entry => [entry.kind, entry.action, entry.phase]), [
    ['select', null, null], ['intro', null, null], ['victory', null, null], ['guard', null, null]
  ]);
  assert.equal(new Set(entries.map(entry => entry.statureHeight)).size, 1);
  const neutralHeight = entries[0].alphaBounds[3] - entries[0].alphaBounds[1];
  assert.equal(entries[0].statureHeight, neutralHeight); assert.equal(neutralHeight, 439);
  const uprightHeight = entries[2].alphaBounds[3] - entries[2].alphaBounds[1];
  assert.ok(uprightHeight > neutralHeight);
  assert.ok(entries[3].alphaBounds[3] - entries[3].alphaBounds[1] < uprightHeight);
  // y512 crosses the victory's head. The real left and right clear gutters
  // differ; full texture dimensions remain independent of these four cells.
  assert.deepEqual(entries.map(entry => entry.sourceRect), [
    [0, 0, 768, 463], [768, 0, 768, 512], [0, 463, 768, 561], [768, 512, 768, 512]
  ]);
  for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
    const [x, y, w, h] = entries[i].sourceRect, [a, b, c, d] = entries[j].sourceRect;
    assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y);
  }
});

test('each Grid state binds the exact existing full1536x1024 project neutral and AVP edition', async () => {
  const art = getXenoTrialsArtV96(fighterId, null), sourceBytes = await readFile(new URL(`..${art.path}`, import.meta.url));
  const sourceImage = decodePng(sourceBytes);
  assert.deepEqual([sourceImage.width, sourceImage.height], [1536, 1024]);
  for (const entry of entries) {
    assert.equal(entry.fighterId, fighterId); assert.equal(entry.profileId, profileId); assert.equal(entry.variant, null);
    assert.equal(entry.profileId, art.profileId);
    const ref = entry.referenceSource;
    assert.equal(ref.path, art.path); assert.equal(ref.sha256, sourceSha256);
    if (art.sha256 !== undefined) assert.equal(ref.sha256, art.sha256);
    assert.equal(hash(sourceBytes), ref.sha256);
    assert.deepEqual([ref.width, ref.height], [art.sourceWidth, art.sourceHeight]);
    assert.deepEqual(ref.rect, [0, 0, art.sourceWidth, art.sourceHeight]);
    assert.equal(ref.facing, art.sourceFacing); assert.equal(entry.sourceFacing, art.sourceFacing); assert.equal(entry.sourceFacing, 1);
    assert.ok(entry.path.startsWith('/assets/openai/xeno-trials-v244/retries/'));
    assert.equal(entry.sourceKind, 'franchise-project-pose-adaptation');
    assert.match(entry.referenceWork, /^Alien vs\. Predator \(2004\)/);
    assert.match(entry.referenceWork, /yellow-grid project adaptation/);
    assert.ok(entry.referenceUrls.length > 0 && entry.referenceUrls.every(url => url.startsWith('https://')));
  }
});

test('the closed retry set contains only four missing Grid keys and no refused identity', () => {
  const oldKeys = new Set(previous.map(key));
  assert.equal(new Set(entries.map(key)).size, 4);
  for (const entry of entries) assert.ok(!oldKeys.has(key(entry)), entry.id);
  const existing = previous.filter(entry => entry.fighterId === fighterId && entry.profileId === profileId && entry.variant === null);
  assert.equal(existing.length, 0);
  assert.deepEqual([...new Set(entries.map(entry => entry.fighterId))], ['grid']);
  assert.ok(entries.every(entry => entry.action === null && entry.phase === null));
});

test('immutable V244 metadata satisfies the unchanged strict measured-cell contract', () => {
  const policy = { revision: 244, prefix: '/assets/openai/xeno-trials-v244/', actions: [], passiveKinds: ['guard'] };
  assert.ok(Object.isFrozen(entries));
  for (const entry of entries) {
    assert.equal(entry.canonExact, false); assert.equal(entry.visualRevision, 244); assert.equal(entry.alphaThreshold, 16);
    for (const value of [entry, entry.sourceRect, entry.alphaBounds, entry.supports, ...entry.supports,
      entry.referenceSource, entry.referenceSource.rect, entry.referenceUrls]) assert.ok(Object.isFrozen(value));
    assert.ok(normalizeXenoTrialsPaintedFrameContractV241(entry, policy), entry.id);
  }
  const pose = entries[3];
  for (const patch of [{ visualRevision: 243 }, { variant: 'other' }, { sourceWidth: 1 },
    { profileId: 'different' }, { canonExact: true }, { kind: 'pose', action: 'light', phase: 'contact' },
    { sourceRect: [0, 0, 1, 1] }, { rootY: -1 }]) {
    assert.equal(normalizeXenoTrialsPaintedFrameContractV241({ ...pose, ...patch }, policy), null);
  }
});
