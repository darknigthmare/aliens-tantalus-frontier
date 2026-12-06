import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V247 as frames,
  XENO_TRIALS_PAINTED_XENO_ASSETS_V247 as assets,
  XENO_TRIALS_PAINTED_XENO_PRODUCTION_V247 as production
} from '../src/xeno-trials-painted-xeno-v247.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsPaintedEntriesV246 as oldEntries } from '../src/xeno-trials-painted-atlas-v246.js';

import { normalizeXenoTrialsPaintedFrameContractV241 as normalize } from '../src/xeno-trials-painted-atlas-v241.js';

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
  ['runner', { profileId:'castes-film_runner_alien3_1992', basename:'film_runner_alien3_1992', facing:1,
    keys:['anti-air:windup','anti-air:recovery','low','evade'], logical:[1536,1024], physical:[1536,1024] }],
  ['ravager', { profileId:'castes-game_avp_extinction_ravager', basename:'game_avp_extinction_ravager', facing:1,
    keys:['low:windup','low:recovery','low','evade'], logical:[1536,1024], physical:[1536,1024] }],
  ['mire-v210-scorched', { profileId:'design-v210-scorched', facing:1,
    keys:['light:windup','light:contact','light:recovery','low'], logical:[631,600], physical:[1262,1246] }],
  ['mire-v209-blight', { profileId:'castes-game_pathogen_blight', basename:'game_pathogen_blight', facing:1,
    keys:['anti-air:windup','anti-air:recovery','low','evade'], logical:[1536,1024], physical:[1536,1024] }],
  ['drive-v123-acm-crusher', { profileId:'pose-v123-drive-acm-crusher', basename:'acm-crusher', facing:1,
    keys:['heavy:windup','heavy:contact','heavy:recovery','guard'], logical:[1536,1024], physical:[1536,1024] }]
]);
const policy = { revision:247, prefix:'/assets/openai/xeno-trials-v247/', actions:['light','heavy','low','anti-air'], passiveKinds:['guard','low','evade'] };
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
      assert.equal(frame.sourceFacing, identity.facing); assert.equal(frame.canonExact, false); assert.equal(frame.visualRevision, 247);
      assert.ok(frame.id.startsWith('v247-')); assert.ok(frame.path.startsWith('/assets/openai/xeno-trials-v247/xeno/'));
      assert.ok(frame.sourceStatus.endsWith('identity-preserved'));
      assert.ok(frame.franchiseReferences.every(reference => reference.url.startsWith('https://') && reference.access && reference.role));
      assert.ok(frame.limitations.some(limit => /canon/.test(limit)));
      assert.ok(frame.statureHeight > 250 && frame.statureHeight < 600);
      assert.deepEqual(normalize(frame, policy), frame, `${frame.id}: shared V241 measured-cell admission`);
      assert.equal(normalize({...frame, profileId:'another-profile'}, policy), null);
      assert.equal(normalize({...frame, sourceRect:[-1,0,10,10]}, policy), null);
      assert.equal(normalize({...frame, canonExact:true}, policy), null);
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
  assert.equal(frames.filter(frame => frame.kind === 'low').length, 4);
  assert.ok(frames.filter(frame => frame.kind === 'evade').every(frame => frame.supports.length >= 1));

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
  // ROOT visually reviewed the four Blight cells at V105 1x on light/dark
  // backgrounds. This sole unchanged PNG retains faint native alpha outside
  // its bodies; its exact bytes/cells/metrics are pinned, without lowering the
  // standard >.5 fully transparent area gate or the .008 low-alpha mass gate.
  const reviewedBlight = digest(bitmap.bytes) === '79461ee26bfc1bea63506df866ba4288a64ea203950496ddd1fa642786271469';
  if (reviewedBlight) {
    assert.equal(path, '/assets/openai/xeno-trials-v247/xeno/blight-anti-air-passive-atlas-v247.png');
    assert.ok(entries.every(f => f.fighterId === 'mire-v209-blight' && f.profileId === 'castes-game_pathogen_blight'));
    assert.deepEqual(entries.map(f => [key(f), f.sourceRect, f.alphaBounds]), [
      ['anti-air:windup',[0,0,768,512],[75,21,750,491]],
      ['anti-air:recovery',[768,0,768,512],[7,102,702,491]],
      ['low',[0,512,720,512],[74,76,661,449]],
      ['evade',[720,512,816,512],[46,61,693,447]]
    ]);
    assert.ok(transparentFraction >= .4306);
    assert.ok(Math.abs(transparentFraction - .4306100209554036) < 1e-12);
    assert.ok(Math.abs(lowAlphaMassFraction - .0060113341107948) < 1e-12);
    assert.ok(entries.every(f => f.cutEdgeAlphaMax <= 2));
  } else assert.ok(transparentFraction > .5);
  assert.ok(lowAlphaMassFraction < .008);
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

test('new keys are absent in the previous getter and four old contacts remain intact', () => {
  for (const [id] of expected) {
    const old = oldEntries(getXenoTrialsFighterV96(id), getXenoTrialsArtV96(id));
    for (const row of frames.filter(frame => frame.fighterId === id)) {
      assert.ok(!old.some(frame => key(frame) === key(row)), `${row.id}: no previously admitted bitmap key is recounted`);
    }
  }
  const priorContacts=[
    ['runner','anti-air','/xeno-trials-v241/',286,'bba3c1eb4dce8e429845518b596e30ee7352e5c4e20176f9c22eb0c9c16b9c50'],
    ['ravager','low','/xeno-trials-v241/',474,'b5432e9869e7b4bae418cda460a5f4edbf4cf7747e87d008019a2b6849cf9818'],
    ['mire-v210-scorched','low','/xeno-trials-v245/',460,'f2cb59dafdfd7701257e24311887fb202082a78d5436afb7fc33aef509ec29ae'],
    ['mire-v209-blight','anti-air','/xeno-trials-v242/',463,'4a085ad7682c6de0697e297fb1f5031a0756ea6a26b0a5ad3f820a153792b8c8']
  ];
  for(const[id,action,version,stature,sha]of priorContacts){
    const contact=oldEntries(getXenoTrialsFighterV96(id),getXenoTrialsArtV96(id)).find(f=>f.action===action&&f.phase==='contact');
    assert.ok(contact&&contact.path.includes(version));assert.equal(contact.sha256,sha);assert.equal(digest(decode(contact.path).bytes),sha);
    assert.ok(frames.filter(f=>f.fighterId===id).every(f=>f.statureHeight===stature&&f.continuityAtlas===contact.path));
    if(id!=='mire-v210-scorched')assert.ok(!frames.some(f=>f.fighterId===id&&f.action===action&&f.phase==='contact'));
  }
  assert.ok(!frames.some(frame => ['mire-v209-praetorian','crusher-acm','warrior','queen','mire-v209-deacon'].includes(frame.fighterId)), 'Ambiguous Praetorian and original Crusher remain separate');
});
