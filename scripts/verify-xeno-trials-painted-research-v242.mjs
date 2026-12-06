import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_RESEARCH_FRAMES_V242 as frames,
  XENO_TRIALS_PAINTED_RESEARCH_REFERENCES_V242 as references } from '../src/xeno-trials-painted-research-v242.js';
import { XENO_TRIALS_PAINTED_FRAMES_V241 as prior } from '../src/xeno-trials-painted-atlas-v241.js';
import { getXenoTrialsGroundedPaintedActionsV223 } from '../src/xeno-trials-poses-v209.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';

const read = path => readFileSync(new URL(`..${path}`, import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
function decode(path) {
  const bytes = read(path), width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([bytes[24], bytes[25], bytes[28]], [8, 6, 0]);
  const chunks = [];
  for (let at = 8; at < bytes.length;) {
    const length = bytes.readUInt32BE(at);
    assert.ok(at + length + 12 <= bytes.length);
    if (bytes.toString('ascii', at + 4, at + 8) === 'IDAT') chunks.push(bytes.subarray(at + 8, at + 8 + length));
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
      const a = x >= 4 ? data[y * stride + x - 4] : 0, b = y ? data[(y - 1) * stride + x] : 0;
      const c = y && x >= 4 ? data[(y - 1) * stride + x - 4] : 0;
      data[y * stride + x] = (packed[y * (stride + 1) + x + 1]
        + [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter]) & 255;
    }
  }
  return { width, height, data };
}
const paths = [...new Set(frames.map(frame => frame.path))];

test('sixteen keys use four pinned native RGBA PNGs with real empty alpha and retained antialiasing', () => {
  assert.equal(frames.length, 16);
  assert.equal(paths.length, 4);
  assert.equal(new Set(frames.map(frame => frame.id)).size, 16);
  for (const path of paths) {
    const rows = frames.filter(frame => frame.path === path), image = decode(path);
    assert.equal(rows.length, 4);
    assert.equal(hash(read(path)), rows[0].sha256);
    assert.deepEqual([image.width, image.height], [1254, 1254]);
    let clear = 0, solid = 0, lowMass = 0, totalMass = 0;
    for (let at = 3; at < image.data.length; at += 4) {
      const alpha = image.data[at];
      if (!alpha) clear++;
      if (alpha >= 128) solid++;
      if (alpha <= 16) lowMass += alpha;
      totalMass += alpha;
    }
    assert.ok(clear > image.width * image.height * .3, path);
    assert.ok(solid > image.width * image.height * .15, path);
    assert.ok(lowMass / totalMass < .01, 'Faint native residue stays below the one percent atlas mass budget');
  }
});

test('every crop has its own pixels, exact local alpha bounds and measured opaque ground supports', () => {
  const images = new Map(paths.map(path => [path, decode(path)])), signatures = new Set();
  for (const frame of frames) {
    const { width, data } = images.get(frame.path), [sx, sy, w, h] = frame.sourceRect;
    const cropped = Buffer.alloc(w * h * 4);
    let left = w, top = h, right = 0, bottom = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const at = ((sy + y) * width + sx + x) * 4;
      data.copy(cropped, (y * w + x) * 4, at, at + 4);
      if (data[at + 3] > frame.alphaThreshold) {
        left = Math.min(left, x); top = Math.min(top, y);
        right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
      }
    }
    assert.deepEqual([left, top, right, bottom], frame.alphaBounds, frame.id);
    assert.ok(left > 0 && top > 0 && right < w && bottom < h, 'No visible source silhouette touches a crop edge');
    assert.ok(frame.rootX >= left && frame.rootX < right && frame.rootY >= bottom - 3 && frame.rootY < bottom);
    assert.ok(frame.supports.length > 0);
    for (const [x, y] of frame.supports) {
      assert.ok(x >= left && x < right && y >= top && y < bottom);
      assert.ok(Math.abs(y - frame.rootY) <= 3);
      assert.ok(data[((sy + y) * width + sx + x) * 4 + 3] >= 128, 'Declared support is a real opaque source pixel');
    }
    assert.ok(!signatures.has(hash(cropped)), 'A new row must contain a different actual drawing');
    signatures.add(hash(cropped));
    const siblings = frames.filter(other => other.path === frame.path);
    assert.equal(new Set(siblings.map(other => other.statureHeight)).size, 1, 'Low and high pose stature does not normalize per pose');
    for (const other of siblings) if (other !== frame) {
      const [x, y, ww, hh] = other.sourceRect;
      assert.ok(!(sx < x + ww && sx + w > x && sy < y + hh && sy + h > y), 'Crops never share neighbours');
    }
  }
  assert.equal(signatures.size, 16);
});

test('strict existing identities retain their exact neutral source bytes, frame and facing', () => {
  for (const frame of frames) {
    const fighter = getXenoTrialsFighterV96(frame.fighterId), art = getXenoTrialsArtV96(frame.fighterId), source = frame.referenceSource;
    assert.ok(fighter);
    assert.equal(frame.profileId, fighter.profileId);
    assert.equal(frame.profileId, art.profileId);
    assert.equal(frame.variant, null);
    assert.equal(source.path, art.path);
    assert.equal(hash(read(source.path)), source.sha256);
    assert.deepEqual([source.width, source.height], [art.sourceWidth, art.sourceHeight]);
    assert.deepEqual(source.rect, [0, 0, art.sourceWidth, art.sourceHeight]);
    assert.equal(frame.sourceFacing, source.facing);
    assert.equal(source.facing, art.sourceFacing);
    assert.equal(frame.canonExact, false);
    assert.equal(frame.visualRevision, 242);
    assert.ok(frame.references.length >= 2 && frame.references === references[frame.fighterId]);
    for (const value of [frame, frame.sourceRect, frame.alphaBounds, frame.supports, source, source.rect]) assert.ok(Object.isFrozen(value));
  }
  assert.deepEqual([...new Set(frames.map(frame => frame.fighterId))], ['stalker-arcade', 'mire-v209-blight', 'gorilla', 'rhino']);
});

test('all sixteen drawings fill distinct missing controls without replacing earlier presentations or actions', () => {
  const expected = new Map([
    ['stalker-arcade', [['pose', 'light', 'windup'], ['pose', 'light', 'contact'], ['pose', 'light', 'recovery'], ['select', null, null]]],
    ['mire-v209-blight', [['pose', 'light', 'windup'], ['pose', 'light', 'contact'], ['pose', 'light', 'recovery'], ['pose', 'anti-air', 'contact']]],
    ['gorilla', [['pose', 'low', 'windup'], ['pose', 'low', 'contact'], ['pose', 'low', 'recovery'], ['select', null, null]]],
    ['rhino', [['pose', 'low', 'windup'], ['pose', 'low', 'contact'], ['pose', 'low', 'recovery'], ['select', null, null]]]
  ]);
  for (const [id, keys] of expected) {
    const rows = frames.filter(frame => frame.fighterId === id);
    assert.deepEqual(rows.map(frame => [frame.kind, frame.action ?? null, frame.phase ?? null]), keys);
    const priorActions = getXenoTrialsGroundedPaintedActionsV223({ id }, getXenoTrialsArtV96(id));
    assert.ok(rows.every(frame => !prior.some(old => old.fighterId === id && old.kind === frame.kind
      && old.action === frame.action && old.phase === frame.phase)), 'V240/V241 keys are preserved');
    assert.ok(rows.filter(frame => frame.kind === 'pose').every(frame => !priorActions.some(old => old.action === frame.action)),
      'Dedicated V223 grounded action triplets are not re-counted');
  }
  assert.equal(frames.filter(frame => frame.kind === 'pose').length, 13);
  assert.equal(frames.filter(frame => frame.kind === 'select').length, 3);
  assert.equal(frames.filter(frame => frame.fighterId === 'rhino').every(frame => frame.sourceFacing === -1), true);
  assert.ok(frames.every(frame => frame.kind !== 'pose' || ['light', 'low', 'anti-air'].includes(frame.action)));
});
