import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_RESEARCH_V240 as plates,
  getXenoTrialsPaintedResearchPlateV240 as get,
  getXenoTrialsPaintedResearchAssetsV240 as assets,
  getXenoTrialsPaintedResearchEnvelopeV240 as envelope,
  drawXenoTrialsPaintedResearchV240 as draw } from '../src/xeno-trials-painted-research-v240.js';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';

const bytes = path => readFileSync(new URL(`..${path}`, import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
function decode(path) {
  const source = bytes(path), width = source.readUInt32BE(16), height = source.readUInt32BE(20);
  assert.deepEqual([...source.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([source[24], source[25], source[28]], [8, 6, 0]);
  const chunks = [];
  for (let at = 8; at < source.length;) {
    const length = source.readUInt32BE(at);
    assert.ok(at + length + 12 <= source.length);
    if (source.toString('ascii', at + 4, at + 8) === 'IDAT') chunks.push(source.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  const packed = inflateSync(Buffer.concat(chunks)), stride = width * 4, data = Buffer.alloc(stride * height);
  assert.equal(packed.length, (stride + 1) * height);
  const paeth = (a, b, c) => {
    const p = a + b - c, da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
    return da <= db && da <= dc ? a : db <= dc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = packed[y * (stride + 1)];
    assert.ok(filter <= 4);
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? data[y * stride + x - 4] : 0;
      const b = y ? data[(y - 1) * stride + x] : 0;
      const c = y && x >= 4 ? data[(y - 1) * stride + x - 4] : 0;
      data[y * stride + x] = (packed[y * (stride + 1) + x + 1]
        + [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter]) & 255;
    }
  }
  return { width, height, data };
}

test('three native RGBA atlases retain pinned tool bytes and meaningful empty alpha', () => {
  assert.equal(plates.length, 12);
  assert.equal(assets().length, 3);
  for (const path of assets()) {
    const rows = plates.filter(plate => plate.path === path), image = decode(path);
    assert.equal(rows.length, 4);
    assert.equal(hash(bytes(path)), rows[0].sha256);
    assert.deepEqual([image.width, image.height], [1254, 1254]);
    let clear = 0, solid = 0, lowMass = 0, alphaMass = 0;
    for (let at = 3; at < image.data.length; at += 4) {
      const alpha = image.data[at];
      if (!alpha) clear++;
      if (alpha >= 128) solid++;
      if (alpha <= 16) lowMass += alpha;
      alphaMass += alpha;
    }
    assert.ok(clear > image.width * image.height * .3, path);
    assert.ok(solid > image.width * image.height * .15, path);
    assert.ok(lowMass / alphaMass < .008, 'Native faint alpha residue stays below the existing atlas mass budget');
  }
});

test('all twelve crops have distinct painted pixels, measured silhouettes and opaque foot contact', () => {
  const images = new Map(assets().map(path => [path, decode(path)])), signatures = new Set();
  for (const plate of plates) {
    const { width, data } = images.get(plate.path), [sx, sy, w, h] = plate.sourceRect;
    let left = w, top = h, right = 0, bottom = 0, contacts = 0;
    const cropped = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const at = ((sy + y) * width + sx + x) * 4;
      data.copy(cropped, (y * w + x) * 4, at, at + 4);
      const a = data[at + 3];
      if (a > plate.alphaThreshold) {
        left = Math.min(left, x); top = Math.min(top, y);
        right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
      }
      if (a >= 128 && Math.abs(y - plate.rootY) <= 3) contacts++;
    }
    assert.deepEqual([left, top, right, bottom], plate.alphaBounds, `${plate.fighterId}/${plate.kind}`);
    assert.ok(left > 0 && top > 0 && right < w && bottom < h, 'No visible silhouette touches a crop edge');
    assert.ok(contacts > 0, 'Native opaque foot pixels reach the declared floor');
    assert.ok(plate.rootY >= bottom - 3 && plate.rootY < bottom);
    assert.ok(!signatures.has(hash(cropped)), 'Different frame pixels must exist, not a new metadata alias');
    signatures.add(hash(cropped));
    const siblings = plates.filter(other => other.path === plate.path);
    assert.equal(new Set(siblings.map(other => other.statureHeight)).size, 1);
    for (const other of siblings) if (other !== plate) {
      const [x, y, ww, hh] = other.sourceRect;
      assert.ok(!(sx < x + ww && sx + w > x && sy < y + hh && sy + h > y), 'Frame crops do not overlap');
    }
  }
  assert.equal(signatures.size, 12);
});

test('strict actor and source admission preserves editions and every refusal remains absent', () => {
  const expected = new Map([
    ['mire-v209-neomorph', ['select', 'intro', 'victory', 'guard']],
    ['prowler', ['select', 'intro', 'victory', 'low']],
    ['spitter', ['select', 'intro', 'victory', 'low']]
  ]);
  for (const [id, kinds] of expected) {
    const art = getXenoTrialsArtV96(id);
    assert.deepEqual(plates.filter(plate => plate.fighterId === id).map(plate => plate.kind), kinds);
    assert.equal(assets(id).length, 1);
    for (const kind of kinds) {
      const plate = get(kind, id);
      assert.ok(Object.isFrozen(plate) && Object.isFrozen(plate.sourceRect) && Object.isFrozen(plate.alphaBounds));
      assert.equal(plate.profileId, art.profileId);
      assert.equal(plate.sourceStylePath, art.path);
      assert.equal(hash(bytes(plate.sourceStylePath)), plate.sourceStyleSha256);
      assert.equal(plate.canonExact, false);
      assert.equal(get(kind, id, 'other'), null);
    }
  }
  for (const id of ['mire-v209-bigchap', 'mire-v209-deacon', 'mire-v209-six', 'queen', 'grid', 'mire-v210-scorched',
    'mire-v210-predalien-avpr', 'drive-v123-afe-prowler', 'drive-v123-afe-spitter']) {
    assert.deepEqual(assets(id), []);
    assert.equal(get('select', id), null);
  }
  assert.equal(get('guard', 'prowler'), null, 'Do not count another V188 guard as a missing new drawing');
});

test('native crop drawing preserves floor origin, facing and height without drawing adjacent frames', () => {
  for (const plate of plates) {
    const calls = [];
    const context = { globalAlpha: 1, save() {}, restore() {}, translate(...args) { calls.push(['translate', ...args]); },
      scale(...args) { calls.push(['scale', ...args]); }, drawImage(...args) { calls.push(['draw', ...args]); } };
    const image = { complete: true, naturalWidth: 1254, naturalHeight: 1254 };
    for (const facing of [-1, 1]) {
      assert.equal(draw(context, image, plate, { x: 450, y: 500, height: 160, facing }), true);
      const projected = envelope(plate, 160, facing), call = calls.at(-1);
      assert.deepEqual(call.slice(2, 6), plate.sourceRect);
      assert.deepEqual(calls.at(-2), ['scale', facing, 1]);
      assert.deepEqual(calls.at(-3), ['translate', 450, 500]);
      assert.equal(call[7], -plate.rootY * projected.scale);
      assert.ok(projected.bottom <= 160 / plate.statureHeight * 3);
    }
    assert.equal(draw(context, { ...image, complete: false }, plate, { x: 1, y: 1, height: 160 }), false);
    assert.equal(draw(context, { ...image, naturalWidth: 1 }, plate, { x: 1, y: 1, height: 160 }), false);
    assert.equal(envelope({ ...plate }, 160), null);
    assert.equal(envelope(plate, 0), null);
    assert.equal(envelope(plate, 160, 0), null);
  }
});
