import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_V240 as atlases, XENO_TRIALS_PAINTED_XENO_FRAMES_V240 as frames,
  XENO_TRIALS_PAINTED_XENO_ASSETS_V240 as assets, getXenoTrialsPaintedXenoV240 as get,
  getXenoTrialsPaintedXenoAtlasV240 as getAtlas, getXenoTrialsPaintedXenoForArtV240 as forArt
} from '../src/xeno-trials-painted-xeno-v240.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
// Decode the actual shipped bytes; no generated pixel is rewritten. These
// tests verify source crops/alpha/contacts, not native browser rendering.
function decode(path) {
  const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes[24], 8); assert.equal(bytes[25], 6); assert.equal(bytes[28], 0);
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20), chunks = [];
  for (let at = 8; at < bytes.length;) {
    const size = bytes.readUInt32BE(at); assert.ok(at + size + 12 <= bytes.length);
    if (bytes.toString('ascii', at + 4, at + 8) === 'IDAT') chunks.push(bytes.subarray(at + 8, at + 8 + size));
    at += size + 12;
  }
  const stride = width * 4, raw = inflateSync(Buffer.concat(chunks)), rgba = Buffer.alloc(stride * height);
  assert.equal(raw.length, (stride + 1) * height);
  const paeth = (a, b, c) => {
    const p = a + b - c, aa = Math.abs(p - a), bb = Math.abs(p - b), cc = Math.abs(p - c);
    return aa <= bb && aa <= cc ? a : bb <= cc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1), row = y * stride, filter = raw[start]; assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? rgba[row + x - 4] : 0, b = y ? rgba[row + x - stride] : 0;
      const c = y && x >= 4 ? rgba[row + x - stride - 4] : 0;
      rgba[row + x] = (raw[start + 1 + x] + (filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b
        : filter === 3 ? Math.floor((a + b) / 2) : paeth(a, b, c))) & 255;
    }
  }
  return { bytes, width, height, rgba, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
}

test('twelve genuinely new key drawings preserve three existing identities and explicit fidelity limits', () => {
  assert.deepEqual(atlases.map(atlas => atlas.fighterId), ['warrior', 'runner', 'mire-v210-praetorian-avp']);
  assert.equal(frames.length, 12); assert.equal(new Set(frames.map(frame => frame.id)).size, 12);
  assert.deepEqual(assets, atlases.map(atlas => atlas.path)); assert.equal(new Set(assets).size, 3);
  for (const atlas of atlases) {
    assert.equal(getXenoTrialsFighterV96(atlas.fighterId).profileId, atlas.profileId);
    assert.ok(Object.isFrozen(atlas)); assert.ok(Object.isFrozen(atlas.frames[0].sourceRect));
    assert.equal(atlas.canonExact, false); assert.equal(atlas.frames.length, 4);
    assert.deepEqual(atlas.frames.slice(0, 3).map(frame => frame.phase), ['windup', 'contact', 'recovery']);
    assert.ok(atlas.frames.slice(0, 3).every(frame => frame.action === 'light'));
    assert.ok(atlas.frames.every(frame => frame.referenceStature === atlas.referenceStature));
    assert.ok(atlas.frames.every(frame => frame.statureHeight === atlas.referenceStature));
    assert.equal(digest(readFileSync(new URL(`..${atlas.source.path}`, import.meta.url))), atlas.source.sha256);
    assert.ok(atlas.franchiseReferences.every(url => url.startsWith('https://')));
  }
  assert.equal(get('victory', 'warrior').kind, 'victory');
  assert.equal(get('select', 'runner').kind, 'select');
  assert.equal(get('intro', 'mire-v210-praetorian-avp').kind, 'intro');
  const praetorian = getAtlas('mire-v210-praetorian-avp');
  assert.equal(praetorian.source.status, 'original-mire-model-not-classic-game-reconstruction');
  assert.ok(praetorian.limitations.includes('olive-mire-model-differs-from-classic-2000'));
});

for (const atlas of atlases) test(`${atlas.fighterId}: real PNG has four complete independent silhouettes, true alpha and opaque floor contacts`, () => {
  const bitmap = decode(atlas.path);
  assert.equal(digest(bitmap.bytes), atlas.sha256);
  assert.deepEqual([bitmap.width, bitmap.height], [atlas.textureWidth, atlas.textureHeight]);
  let transparent = 0, mass = 0, lowMass = 0;
  for (let offset = 3; offset < bitmap.rgba.length; offset += 4) {
    const alpha = bitmap.rgba[offset]; mass += alpha; if (!alpha) transparent++; if (alpha <= 16) lowMass += alpha;
  }
  assert.equal(transparent / (bitmap.width * bitmap.height), atlas.transparentFraction);
  assert.ok(atlas.transparentFraction > .65); assert.equal(lowMass / mass, atlas.lowAlphaMassFraction);
  assert.ok(atlas.lowAlphaMassFraction < .0031);
  const unique = new Set();
  for (const [index, frame] of atlas.frames.entries()) {
    const [sx, sy, width, height] = frame.sourceRect;
    assert.ok([sx, sy, width, height].every(Number.isInteger));
    assert.ok(sx >= 0 && sy >= 0 && sx + width <= bitmap.width && sy + height <= bitmap.height);
    assert.deepEqual([frame.sourceWidth, frame.sourceHeight], [width, height]);
    let left = width, top = height, right = 0, bottom = 0, solidBottom = 0, edge = 0;
    const pixels = Buffer.alloc(width * height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const alpha = bitmap.alpha(sx + x, sy + y); pixels[y * width + x] = alpha;
      if (!x || !y || x === width - 1 || y === height - 1) edge = Math.max(edge, alpha);
      if (alpha > atlas.alphaBoundsThreshold) {
        left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
      }
      if (alpha >= atlas.supportAlphaMin) solidBottom = Math.max(solidBottom, y + 1);
    }
    assert.deepEqual([left, top, right, bottom], frame.alphaBounds);
    assert.ok(left > 1 && top > 1 && right < width - 1 && bottom < height - 1, frame.id);
    assert.ok(edge <= atlas.cutEdgeAlphaMax, `${frame.id}: source cell clips a silhouette`);
    assert.equal(frame.rootY, solidBottom);
    assert.ok(frame.rootX > left && frame.rootX < right && frame.rootY >= bottom - 2);
    for (const [x, y] of frame.supports) {
      assert.ok(bitmap.alpha(sx + x, sy + y) >= atlas.supportAlphaMin);
      assert.equal(y, frame.rootY - 1);
    }
    for (const previous of atlas.frames.slice(0, index)) {
      const [px, py, pw, ph] = previous.sourceRect;
      assert.ok(sx >= px + pw || sx + width <= px || sy >= py + ph || sy + height <= py);
    }
    unique.add(digest(pixels));
  }
  assert.equal(unique.size, 4, 'A repeated bitmap cannot masquerade as another key drawing');
});

test('exact variant, source plate, dimensions, facing and Praetorian source cell are required', () => {
  for (const atlas of atlases) {
    const fighter = { id: atlas.fighterId, variant: null }, art = getXenoTrialsArtV96(atlas.fighterId);
    assert.equal(forArt(fighter, art), atlas);
    assert.equal(getAtlas(atlas.fighterId, 'purple'), null);
    assert.equal(get(atlas.frames[3].kind, atlas.fighterId, 'purple'), null);
    assert.equal(get('light', atlas.fighterId, null, 'contact'), atlas.frames[1]);
    for (const mutation of [{ profileId: 'borrowed' }, { path: '/assets/borrowed.png' }, { sourceFacing: -1 },
      { sourceWidth: art.sourceWidth + 1 }, { sourceHeight: art.sourceHeight + 1 },
      { sha256: '0'.repeat(64) }, { sourceRectV209: [1, 0, art.sourceWidth, art.sourceHeight] }])
      assert.equal(forArt(fighter, { ...art, ...mutation }), null);
    assert.equal(forArt({ ...fighter, variant: 'purple' }, art), null);
  }
  assert.equal(get('defeat', 'warrior'), null); assert.equal(get('select', 'warrior'), null);
  assert.equal(getAtlas('praetorian'), null); assert.equal(getAtlas('mire-v210-praetorian-afe'), null);
  assert.equal(forArt({ id: 'runner' }, getXenoTrialsArtV96('warrior')), null);
});
