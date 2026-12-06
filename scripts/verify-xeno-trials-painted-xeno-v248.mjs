// Native family checks only. Browser diagnostic receipts are retained privately.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V248 as frames,
  XENO_TRIALS_PAINTED_XENO_ASSETS_V248 as assets,
  XENO_TRIALS_PAINTED_XENO_PRODUCTION_V248 as production,
  XENO_TRIALS_PAINTED_XENO_REFUSALS_V248 as refusals
} from '../src/xeno-trials-painted-xeno-v248.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V247 as oldRaw, getXenoTrialsPaintedEntriesV247 as oldEntries } from '../src/xeno-trials-painted-atlas-v247.js';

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

function texture(path){
  const bytes=readFileSync(new URL(`..${path}`,import.meta.url));
  if(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a')return decode(path);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
  for(let at=12;at+8<=bytes.length;){
    const type=bytes.toString('ascii',at,at+4),size=bytes.readUInt32LE(at+4),p=at+8;
    assert.ok(p+size<=bytes.length);
    if(type==='VP8X')return{bytes,width:1+bytes.readUIntLE(p+4,3),height:1+bytes.readUIntLE(p+7,3)};
    if(type==='VP8L'){assert.equal(bytes[p],0x2f);const bits=bytes.readUInt32LE(p+1);return{bytes,width:1+(bits&0x3fff),height:1+((bits>>>14)&0x3fff)};}
    if(type==='VP8 '){assert.equal(bytes.subarray(p+3,p+6).toString('hex'),'9d012a');return{bytes,width:bytes.readUInt16LE(p+6)&0x3fff,height:bytes.readUInt16LE(p+8)&0x3fff};}
    at=p+size+(size&1);
  }throw Error('Missing WEBP dimensions');
}

const expected = new Map([
  ['gorilla',{profileId:'pose-v94-kenner-gorilla',basename:'kenner-gorilla-neca',facing:1,keys:['anti-air:windup','anti-air:recovery','low','evade'],logical:[1254,1254],physical:[1254,1254]}],
  ['mire-v209-blight',{profileId:'castes-game_pathogen_blight',basename:'game_pathogen_blight',facing:1,keys:['heavy:windup','heavy:contact','heavy:recovery','low:contact'],logical:[1536,1024],physical:[1536,1024]}],
  ['mire-v209-bigchap',{profileId:'v209-big-chap',facing:1,keys:['low:windup','low:contact','low:recovery','evade'],logical:[256,256],physical:[1024,2048]}],
  ['drive-v123-afe-prowler',{profileId:'pose-v123-drive-afe-prowler',basename:'afe-prowler',facing:1,keys:['heavy:windup','heavy:contact','heavy:recovery','evade'],logical:[1536,1024],physical:[1536,1024]}],
  ['drive-v123-acm-boiler',{profileId:'pose-v123-drive-acm-boiler',basename:'acm-boiler',facing:1,keys:['heavy:windup','heavy:contact','heavy:recovery','evade'],logical:[1536,1024],physical:[1536,1024]}]
]);
const admittedNative = new Map([
 ['gorilla',['549a0c9fe9571b21b5c0a8a1b1fab484abef0870df304c21bdb22fbbb5f505bf',520]],
 ['mire-v209-blight',['86cc05dbc07d60bd533cfdef0de5bd83674243be3dfd7c134437dc4beb98dc54',463]],
 ['mire-v209-bigchap',['2e54a302f31ab0d317d7009a6c42430f9150749914b847c938272c6864584508',490]],
 ['drive-v123-afe-prowler',['93f6b907ddb6a4f2a57c38504010e7b9ce3c51018c39578e020e199d3c368f20',450]],
 ['drive-v123-acm-boiler',['99a2f267c5f6532b40a42d52b3b52e37f385fd548308b54f174e9a518805c692',470]]
]);
const policy = {revision:248,prefix:'/assets/openai/xeno-trials-v248/',actions:['heavy','low','anti-air'],passiveKinds:['low','evade']};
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
      assert.equal(frame.sha256,admittedNative.get(id)[0]);assert.equal(frame.statureHeight,admittedNative.get(id)[1]);
      assert.equal(frame.sourceFacing, identity.facing); assert.equal(frame.canonExact, false); assert.equal(frame.visualRevision, 248);
      assert.ok(frame.id.startsWith('v248-')); assert.ok(frame.path.startsWith('/assets/openai/xeno-trials-v248/xeno/'));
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
  assert.equal(frames.filter(frame => frame.kind === 'evade').length, 4);
  assert.equal(frames.filter(frame => frame.kind === 'low').length, 1);
  assert.ok(frames.filter(frame => frame.kind === 'evade').every(frame => frame.supports.length >= 1));

});

const neutralSha = new Map([
 ['gorilla','c91b539cebeb76fd69ac39ef5c9966166584a45f8a51a064c09a7306d54f4685'],
 ['mire-v209-blight','0a8080a14a63f942bea16b811e0d3050e37c2b71fc89a9d57e75955da66d9a3f'],
 ['mire-v209-bigchap','fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb'],
 ['drive-v123-afe-prowler','ec7d6be2ecdbf0b02a6b6148ead52338f483b8a8813d7cf7b2cea6f07f6d2d1f'],
 ['drive-v123-acm-boiler','aa46ca7430e0a61d8387217b07393609e82e36f52eea48dd2c5278bf20af8109']
]);
for (const [id, identity] of expected) test(`${id}: exact neutral bytes, logical crop, physical texture and facing`, () => {
  const art = getXenoTrialsArtV96(id), entries = frames.filter(frame => frame.fighterId === id);
  assert.equal(art.profileId, identity.profileId);
  if (identity.basename) assert.equal(art.basename, identity.basename);
  assert.deepEqual([art.sourceWidth, art.sourceHeight], identity.logical);
  for (const frame of entries) {
    const ref = frame.referenceSource, bitmap = texture(ref.path);
    assert.equal(ref.path, art.path); assert.equal(digest(bitmap.bytes), ref.sha256); assert.equal(ref.sha256,neutralSha.get(id));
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
    const alpha = bitmap.rgba[offset]; mass += alpha; if (!alpha) transparent++; if (alpha < 16) lowMass += alpha;
  }
  const transparentFraction = transparent / (bitmap.width * bitmap.height), lowAlphaMassFraction = lowMass / mass;
  assert.ok(transparentFraction > .5);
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
      if (alpha >= frame.alphaThreshold) {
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

test('all twenty keys are absent in the previous getter and raw registry; old contact and guard stay exact', () => {
  assert.equal(oldRaw.length,379);
  for (const [id] of expected) {
    const old = oldEntries(getXenoTrialsFighterV96(id), getXenoTrialsArtV96(id));
    for (const row of frames.filter(frame => frame.fighterId === id)) {
      assert.ok(!old.some(frame => key(frame) === key(row)), `${row.id}: no admitted key is recounted`);
      assert.ok(!oldRaw.some(frame => frame.fighterId === id && key(frame) === key(row)), `${row.id}: absent in raw too`);
    }
  }
  const preserved = [
    ['gorilla','anti-air:contact','7d1d38fe0f64c05d6ac222825a82b77168281534f8f5a29890a3556a8c21fe88',[0,0,1536,1024],[245,10,1254,1013],990],
    ['mire-v209-blight','anti-air:contact','4a085ad7682c6de0697e297fb1f5031a0756ea6a26b0a5ad3f820a153792b8c8',[600,600,654,654],[28,53,627,516],463],
    ['mire-v209-bigchap','guard','ee885015fe7c2aa54fe3aa6ef3cf50b10d155bf0b87fb9e3fd08db444846da18',[630,623,631,624],[57,94,518,568],522]
  ];
  for(const[id,wanted,sha,rect,bounds,stature] of preserved){
    const f=oldEntries(getXenoTrialsFighterV96(id),getXenoTrialsArtV96(id)).find(f=>key(f)===wanted);
    assert.ok(f);assert.equal(f.sha256,sha);assert.equal(digest(decode(f.path).bytes),sha);
    assert.deepEqual(f.sourceRect,rect);assert.deepEqual(f.alphaBounds,bounds);assert.equal(f.statureHeight,stature);
    assert.ok(!frames.some(n=>n.fighterId===id&&key(n)===wanted));
  }
  assert.ok(!frames.some(f=>['scorched','mire-v210-scorched','grid','mire-v210-predalien-avpr','prowler','boiler','warrior','crusher-acm'].includes(f.fighterId)));
});

test('three single-call rejected identities have zero drawings and no replacement key closure',()=>{
  assert.equal(refusals.length,3);assert.ok(Object.isFrozen(refusals));
  assert.deepEqual(refusals.map(r=>r.fighterId),['mire-v210-scorched','grid','mire-v210-predalien-avpr']);
  for(const row of refusals){assert.equal(row.attemptedOnce,true);assert.equal(row.retryAttempted,false);assert.equal(row.producedDrawings,0);assert.equal(row.code,'moderation_blocked');assert.equal(row.status,'imagegen-rejected-no-output');assert.ok(!frames.some(f=>f.fighterId===row.fighterId));}
});
