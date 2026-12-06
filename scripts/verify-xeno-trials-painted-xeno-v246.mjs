import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V246 as frames,
  XENO_TRIALS_PAINTED_XENO_ASSETS_V246 as assets,
  XENO_TRIALS_PAINTED_XENO_PRODUCTION_V246 as production
} from '../src/xeno-trials-painted-xeno-v246.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsPaintedEntriesV245 as oldEntries } from '../src/xeno-trials-painted-atlas-v245.js';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const files = new Map();
// Read and unfilter the actual shipped bytes. No generated pixel is edited;
// these checks establish crops/alpha/contacts, not browser or canon acceptance.
function decode(path) {
  if (files.has(path)) return files.get(path);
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
  const result = { bytes, width, height, rgba, alpha: (x, y) => rgba[(y * width + x) * 4 + 3] };
  files.set(path, result); return result;
}

const expected = new Map([
  ['mire-v209-six', { profileId: 'v209-six-line', facing: 1,
    keys: ['light:windup', 'light:contact', 'light:recovery', 'low:recovery'], logical: [256, 256], physical: [1024, 1024] }],
  ['royal-guard', { profileId: 'castes-game_avp_capcom_royal_guard', basename: 'game_avp_capcom_royal_guard', facing: 1,
    keys: ['low:windup', 'low:recovery', 'low', 'evade'], logical: [1536, 1024], physical: [1536, 1024] }],
  ['razor-claws', { profileId: 'castes-game_avp_capcom_razor_claws', basename: 'game_avp_capcom_razor_claws', facing: 1,
    keys: ['low:windup', 'low:recovery', 'low', 'evade'], logical: [1536, 1024], physical: [1536, 1024] }],
  ['stalker-arcade', { profileId: 'castes-game_avp_capcom_stalker', basename: 'game_avp_capcom_stalker', facing: 1,
    keys: ['low:windup', 'low:contact', 'low:recovery', 'guard'], logical: [1536, 1024], physical: [1536, 1024] }],
  ['mire-v209-neomorph', { profileId: 'castes-film_neomorph_2017', basename: 'film_neomorph_2017', facing: 1,
    keys: ['anti-air:windup', 'anti-air:recovery', 'low', 'evade'], logical: [1536, 1024], physical: [1536, 1024] }]
]);
const key = frame => frame.kind === 'pose' ? `${frame.action}:${frame.phase}` : frame.kind;

test('twenty additional keys belong to five exact existing identities and constant atlas scales', () => {
  assert.equal(production.producedDrawings, 20); assert.equal(production.producedPngs, 5);
  assert.equal(frames.length, 20); assert.equal(new Set(frames.map(frame => frame.id)).size, 20);
  assert.deepEqual([...new Set(frames.map(frame => frame.fighterId))], [...expected.keys()]);
  assert.equal(assets.length, 5); assert.deepEqual(assets, [...new Set(frames.map(frame => frame.path))]);
  assert.ok(Object.isFrozen(frames)); assert.ok(Object.isFrozen(assets));
  for (const [id, identity] of expected) {
    const entries = frames.filter(frame => frame.fighterId === id), fighter = getXenoTrialsFighterV96(id);
    assert.equal(fighter.profileId, identity.profileId); assert.deepEqual(entries.map(key), identity.keys);
    assert.equal(new Set(entries.map(frame => frame.path)).size, 1);
    assert.equal(new Set(entries.map(frame => frame.statureHeight)).size, 1, 'A low drawing must not be zoomed up');
    for (const frame of entries) {
      assert.ok(Object.isFrozen(frame)); assert.ok(Object.isFrozen(frame.sourceRect));
      assert.equal(frame.profileId, identity.profileId); assert.equal(frame.variant, null);
      assert.equal(frame.sourceFacing, identity.facing); assert.equal(frame.canonExact, false); assert.equal(frame.visualRevision, 246);
      assert.ok(frame.id.startsWith('v246-')); assert.ok(frame.path.startsWith('/assets/openai/xeno-trials-v246/xeno/'));
      assert.ok(frame.sourceStatus.endsWith('identity-preserved'));
      assert.ok(frame.franchiseReferences.every(reference => reference.url.startsWith('https://') && reference.access && reference.role));
      assert.ok(frame.limitations.some(limit => /canon/.test(limit)));
      assert.ok(frame.statureHeight > 250 && frame.statureHeight < 600);
      assert.equal(frame.groundExtensionPx, undefined); assert.equal(frame.groundExtensionPart, undefined);
      if (frame.kind === 'pose') {
        assert.ok(['light', 'heavy', 'low', 'anti-air'].includes(frame.action));
        assert.ok(['windup', 'contact', 'recovery'].includes(frame.phase));
      } else {
        assert.ok(['guard', 'low', 'evade'].includes(frame.kind));
        assert.equal(frame.action, null); assert.equal(frame.phase, null);
      }
    }
  }
  assert.equal(frames.filter(frame => frame.kind === 'evade').length, 3);
  assert.equal(frames.filter(frame => frame.kind === 'low').length, 3);
  assert.ok(frames.filter(frame => frame.kind === 'evade').every(frame => frame.supports.length === 1));

});

for (const [id, identity] of expected) test(`${id}: exact neutral bytes, logical crop, physical texture and facing`, () => {
  const art = getXenoTrialsArtV96(id), entries = frames.filter(frame => frame.fighterId === id);
  assert.equal(art.profileId, identity.profileId);
  if (identity.basename) assert.equal(art.basename, identity.basename);
  assert.deepEqual([art.sourceWidth, art.sourceHeight], identity.logical);
  for (const frame of entries) {
    const ref = frame.referenceSource, bitmap = decode(ref.path);
    assert.equal(ref.path, art.path); assert.equal(digest(bitmap.bytes), ref.sha256);
    if (art.sha256) assert.equal(ref.sha256, art.sha256);
    assert.deepEqual([ref.width, ref.height], identity.logical);
    assert.deepEqual([bitmap.width, bitmap.height], identity.physical);
    assert.deepEqual([ref.textureWidth ?? ref.width, ref.textureHeight ?? ref.height], identity.physical);
    assert.deepEqual(ref.rect, art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight]);
    assert.equal(ref.facing, art.sourceFacing); assert.equal(ref.facing, identity.facing);
  }
});

for (const path of assets) test(`${path.split('/').at(-1)}: unchanged RGBA pixels, complete unique crops and real opaque feet`, () => {
  const bitmap = decode(path), entries = frames.filter(frame => frame.path === path);
  assert.deepEqual([bitmap.width, bitmap.height], [1536, 1024]);
  assert.equal(digest(bitmap.bytes), entries[0].sha256);
  let transparent = 0, mass = 0, lowMass = 0;
  for (let offset = 3; offset < bitmap.rgba.length; offset += 4) {
    const alpha = bitmap.rgba[offset]; mass += alpha; if (!alpha) transparent++; if (alpha <= 16) lowMass += alpha;
  }
  const transparentFraction = transparent / (bitmap.width * bitmap.height), lowAlphaMassFraction = lowMass / mass;
  assert.ok(transparentFraction > .5); assert.ok(lowAlphaMassFraction < .008);
  const unique = new Set();
  for (const [index, frame] of entries.entries()) {
    assert.equal(frame.transparentFraction, transparentFraction); assert.equal(frame.lowAlphaMassFraction, lowAlphaMassFraction);
    assert.equal(frame.sha256, entries[0].sha256);
    assert.deepEqual([frame.sourceWidth, frame.sourceHeight], [bitmap.width, bitmap.height]);
    const [sx, sy, width, height] = frame.sourceRect;
    assert.ok([sx, sy, width, height].every(Number.isInteger));
    assert.ok(sx >= 0 && sy >= 0 && width > 0 && height > 0 && sx + width <= bitmap.width && sy + height <= bitmap.height);
    assert.equal(frame.alphaThreshold, 16); assert.equal(frame.supportAlphaMin, 128);
    let left = width, top = height, right = 0, bottom = 0, edge = 0;
    const pixels = Buffer.alloc(width * height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const alpha = bitmap.alpha(sx + x, sy + y); pixels[y * width + x] = alpha;
      if (!x || !y || x === width - 1 || y === height - 1) edge = Math.max(edge, alpha);
      if (alpha > frame.alphaThreshold) {
        left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x + 1); bottom = Math.max(bottom, y + 1);
      }
    }
    assert.deepEqual([left, top, right, bottom], frame.alphaBounds);
    assert.ok(left > 1 && top > 1 && right < width - 1 && bottom < height - 1, `${frame.id}: measured meaningful-alpha gutter`);
    assert.equal(edge, frame.cutEdgeAlphaMax); assert.ok(edge <= 8, 'Only measured faint alpha is present at cut edges');
    assert.ok(Number.isInteger(frame.rootX) && Number.isInteger(frame.rootY));
    assert.ok(frame.rootX > left && frame.rootX < right && frame.rootY > top && frame.rootY <= bottom);
    assert.ok(frame.supports.length > 0);
    for (const [x, y] of frame.supports) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y) && x >= left && x < right && y >= top && y < bottom);
      assert.ok(bitmap.alpha(sx + x, sy + y) >= frame.supportAlphaMin, `${frame.id}: anatomical toe is actually opaque`);
      assert.ok(frame.rootY - y >= 0 && frame.rootY - y <= 2, 'The pivot stays within two source pixels below the true toe');
    }
    assert.ok(frame.rootY >= bottom - 3, 'No tail or hand is moved below the floor as a new extension');
    for (const previous of entries.slice(0, index)) {
      const [px, py, pw, ph] = previous.sourceRect;
      assert.ok(sx >= px + pw || sx + width <= px || sy >= py + ph || sy + height <= py);
    }
    unique.add(digest(pixels));
  }
  assert.equal(unique.size, 4, 'A repeated bitmap cannot count as another key drawing');
});

test('new keys are absent in the previous getter and old attack contacts remain intact', () => {
  for (const [id] of expected) {
    const old = oldEntries(getXenoTrialsFighterV96(id), getXenoTrialsArtV96(id));
    for (const row of frames.filter(frame => frame.fighterId === id)) {
      assert.ok(!old.some(frame => key(frame) === key(row)), `${row.id}: no previously admitted bitmap key is recounted`);
    }
  }
  for (const id of ['royal-guard', 'razor-claws']) {
    const oldContact = oldEntries(getXenoTrialsFighterV96(id), getXenoTrialsArtV96(id)).find(frame => frame.action === 'low' && frame.phase === 'contact');
    assert.ok(oldContact && oldContact.path.includes('/xeno-trials-v245/'));
    assert.equal(digest(decode(oldContact.path).bytes), oldContact.sha256);
    assert.ok(frames.filter(frame => frame.fighterId === id).every(frame => frame.statureHeight === oldContact.statureHeight));
  }
  const neo = oldEntries(getXenoTrialsFighterV96('mire-v209-neomorph'), getXenoTrialsArtV96('mire-v209-neomorph')).find(frame => frame.action === 'anti-air' && frame.phase === 'contact');
  assert.ok(neo && neo.path.includes('/xeno-trials-v241/')); assert.equal(digest(decode(neo.path).bytes), neo.sha256);
  assert.ok(!frames.some(frame => frame.fighterId === 'mire-v209-neomorph' && frame.action === 'anti-air' && frame.phase === 'contact'));
  assert.ok(!frames.some(frame => ['mire-v209-deacon', 'queen', 'warrior', 'grid'].includes(frame.fighterId)));
});
