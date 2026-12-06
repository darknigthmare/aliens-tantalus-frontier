import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V243 as entries } from '../src/xeno-trials-painted-synth-v243.js';
const assets = [...new Set(entries.map(entry => entry.path))];
// Independent PNG decode establishes the stored-byte/crop contract. These
// measurements do not claim a native match or a franchise 1:1 certification.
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

test('three unmodified RGBA atlases contain twelve distinct measured additional drawings', () => {
  assert.equal(assets.length, 3); assert.equal(entries.length, 12);
  assert.equal(new Set(entries.map(e => e.id)).size, 12);
  const unique = new Set();
  for (const entry of entries) {
    const image = decoded.get(entry.path);
    assert.equal(hash(image.bytes), entry.sha256);
    assert.deepEqual([image.width, image.height], [entry.sourceWidth, entry.sourceHeight]);
    const [sx, sy, w, h] = entry.sourceRect;
    assert.ok([sx, sy, w, h].every(Number.isInteger));
    assert.ok(sx >= 0 && sy >= 0 && w > 0 && h > 0 && sx + w <= image.width && sy + h <= image.height);
    const crop = Buffer.alloc(w * h * 4);
    let minX = w, minY = h, maxX = -1, maxY = -1, edge = 0, zero = 0, mass = 0, low = 0, peak = 0;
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
      peak = Math.max(peak, alpha); mass += alpha; if (alpha < 16) low += alpha;
    }
    assert.equal(hash(crop), entry.pixelSha256); unique.add(hash(crop));
    assert.deepEqual([minX, minY, maxX + 1, maxY + 1], entry.alphaBounds);
    assert.ok(zero / (w * h) > .65, entry.id);
    assert.ok(peak >= 240 && peak <= 255, entry.id);
    assert.ok(mass > 0 && low / mass < .002, entry.id);
    assert.equal(edge, entry.cutEdgeAlphaMax); assert.ok(edge <= 2, entry.id);
    assert.ok(Math.abs(low / mass - entry.lowAlphaMassFraction) < 1e-12);
    assert.ok(entry.rootX >= minX && entry.rootX <= maxX);
    assert.equal(entry.rootY, maxY);
    assert.equal(entry.supports.length, 2);
    for (const [x, y] of entry.supports) {
      assert.ok(x >= 0 && x < w && y >= 0 && y < h);
      assert.ok(image.alpha(sx + x, sy + y) >= 128, entry.id);
    }
  }
  assert.equal(unique.size, 12);
});

test('light phases and lower contacts keep separate cells, right-facing bodies and a common standing scale', () => {
  for (const id of ['synth-containment', 'synth-incinerator', 'drive-v123-game-working-joe-standard']) {
    const group = entries.filter(e => e.fighterId === id);
    assert.equal(group.length, 4);
    assert.deepEqual(group.map(e => [e.kind, e.action, e.phase]), [
      ['pose', 'light', 'windup'], ['pose', 'light', 'contact'],
      ['pose', 'light', 'recovery'], ['pose', 'low', 'contact']
    ]);
    assert.equal(new Set(group.map(e => e.statureHeight)).size, 1);
    assert.ok(group[0].statureHeight > 400);
    assert.equal(new Set(group.map(e => e.sourceFacing)).size, 1);
    assert.equal(group[0].sourceFacing, 1);
    assert.equal(new Set(group.map(e => e.path)).size, 1);
    assert.deepEqual(group.map(e => e.sourceRect), [[0, 0, 768, 512], [768, 0, 768, 512], [0, 512, 768, 512], [768, 512, 768, 512]]);
    for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const [x, y, w, h] = group[i].sourceRect, [a, b, c, d] = group[j].sourceRect;
      assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y);
    }
    const lowered = group[3], selected = group[0];
    assert.ok(lowered.alphaBounds[3] - lowered.alphaBounds[1] < .90 * (selected.alphaBounds[3] - selected.alphaBounds[1]));
    for (const frame of group) assert.ok(frame.rootY - Math.max(...frame.supports.map(point => point[1])) <= 2);
  }
});

test('all frame identities bind their exact current neutral PNG and edition without replacing another body', async () => {
  for (const entry of entries) {
    const art = getXenoTrialsArtV96(entry.fighterId, entry.variant), ref = entry.referenceSource;
    assert.equal(entry.profileId, art.profileId); assert.equal(entry.variant, null);
    assert.equal(ref.path, art.path); assert.equal(ref.sha256, art.sha256);
    assert.deepEqual([ref.width, ref.height], [art.sourceWidth, art.sourceHeight]);
    assert.deepEqual(ref.rect, [0, 0, art.sourceWidth, art.sourceHeight]);
    assert.equal(ref.facing, art.sourceFacing);
    assert.equal(hash(await readFile(new URL(`..${ref.path}`, import.meta.url))), ref.sha256);
    assert.equal(entry.kind, 'pose');
    assert.ok(['light', 'low'].includes(entry.action));
    assert.ok(['windup', 'contact', 'recovery'].includes(entry.phase));
    assert.ok(entry.path.startsWith('/assets/openai/xeno-trials-v243/synth/'));
    assert.notEqual(entry.fighterId, 'synth-sniper');
    assert.equal(entry.referenceWork, entry.fighterId.startsWith('drive-')
      ? 'Alien: Isolation (2014)' : 'Aliens: Fireteam Elite (2021)');
  }
  assert.equal(new Set(entries.map(e => e.referenceSource.path)).size, 3);
  assert.equal(entries.filter(e => e.action === 'low').length, 3);
  assert.equal(entries.filter(e => e.action === 'light').length, 9);
  const joe = entries.find(e => e.fighterId === 'drive-v123-game-working-joe-standard');
  assert.equal(joe.profileId, 'pose-v123-drive-game-working-joe-standard');
  assert.equal(joe.referenceSource.path, '/assets/user/drive-v123/enemies/game-working-joe-standard.png');
});

test('immutable metadata distinguishes the user-sourced Joe and two existing AFE adaptations', () => {
  assert.ok(Object.isFrozen(entries));
  for (const entry of entries) {
    assert.equal(entry.canonExact, false); assert.equal(entry.visualRevision, 243);
    assert.equal(entry.alphaThreshold, 16);
    assert.ok(Object.isFrozen(entry)); assert.ok(Object.isFrozen(entry.referenceSource));
    assert.ok(Object.isFrozen(entry.referenceSource.rect)); assert.ok(Object.isFrozen(entry.sourceRect));
    assert.ok(Object.isFrozen(entry.alphaBounds)); assert.ok(Object.isFrozen(entry.supports));
    assert.ok(Object.isFrozen(entry.supports[0]));
    assert.equal(entry.sourceKind, entry.fighterId.startsWith('drive-')
      ? 'user-source-project-pose-adaptation' : 'franchise-project-pose-adaptation');
  }
});

// A separate key census prevents recounting a previous painted frame as new.
const { XENO_TRIALS_PAINTED_FRAMES_V242: priorFrames } = await import('../src/xeno-trials-painted-atlas-v242.js');
test('twelve new pose keys were absent from cumulative V242 and retain their V242 standing stature', async () => {
  const { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V242: priorSynth } = await import('../src/xeno-trials-painted-synth-v242.js');
  const key = e => [e.fighterId, e.profileId, e.variant ?? '', e.kind, e.action ?? '', e.phase ?? ''].join('|');
  const old = new Set(priorFrames.map(key));
  for (const entry of entries) {
    assert.ok(!old.has(key(entry)), entry.id);
    assert.equal(entry.statureHeight, priorSynth.find(e => e.fighterId === entry.fighterId).statureHeight);
  }
});
