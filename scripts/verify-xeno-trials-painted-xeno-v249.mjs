// Native family checks only. Browser diagnostic receipts are retained privately.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V249 as frames,
  XENO_TRIALS_PAINTED_XENO_ASSETS_V249 as assets,
  XENO_TRIALS_PAINTED_XENO_PRODUCTION_V249 as production,
  XENO_TRIALS_PAINTED_XENO_REFUSALS_V249 as refusals
} from '../src/xeno-trials-painted-xeno-v249.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V248 as oldRaw, getXenoTrialsPaintedEntriesV248 as oldEntries } from '../src/xeno-trials-painted-atlas-v248.js';

import { normalizeXenoTrialsPaintedFrameContractV241 as normalize } from '../src/xeno-trials-painted-atlas-v241.js';

import { drawXenoTrialsPaintedFrameV240 as draw, getXenoTrialsPaintedEnvelopeV240 as envelope } from '../src/xeno-trials-painted-atlas-v240.js';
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
  ['queen', { profile: 'castes-film_queen_aliens_1986', source: '/assets/user/castes-v87/film_queen_aliens_1986.png', neutralSha: '985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991', sha: 'aff3300ffc00c0ac6578f5e3be4b7efff6b01b829272179883749bbfa4abcd02', stature: 474, keys: ['low:windup', 'low:contact', 'low:recovery', 'evade'] }],
  ['crusher-acm', { profile: 'castes-game_acm_crusher', source: '/assets/user/castes-v87/game_acm_crusher.png', neutralSha: 'eca7855c29455b87bf9fc4e26afe2ab07adbd3ff4afa2c5ffb36dc6b4ebc2baa', sha: 'fe061cd5356777333159f4e7e266a6d2f2dcdd9196b1a63e490cc0a3808a9612', stature: 355, keys: ['anti-air:windup', 'anti-air:contact', 'anti-air:recovery', 'evade'] }],
  ['drive-v123-afe-prowler', { profile: 'pose-v123-drive-afe-prowler', source: '/assets/user/drive-v123/enemies/afe-prowler.png', neutralSha: 'ec7d6be2ecdbf0b02a6b6148ead52338f483b8a8813d7cf7b2cea6f07f6d2d1f', sha: '8e9ef79c326ca87df038128d33f3854bc55f3ac79c390ca2792815057fdf8aef', stature: 442, keys: ['low:windup', 'low:contact', 'low:recovery', 'guard'] }],
  ['drive-v123-acm-boiler', { profile: 'pose-v123-drive-acm-boiler', source: '/assets/user/drive-v123/enemies/acm-boiler.png', neutralSha: 'aa46ca7430e0a61d8387217b07393609e82e36f52eea48dd2c5278bf20af8109', sha: 'beab77621b3bb5eed890e0b919979647d71d56ee15a522db42c42473f85514eb', stature: 438, keys: ['low:windup', 'low:contact', 'low:recovery', 'guard'] }]
]);
const policy = { revision: 249, prefix: '/assets/openai/xeno-trials-v249/', actions: ['low', 'anti-air'], passiveKinds: ['guard', 'evade'] };
const key = frame => frame.kind === 'pose' ? `${frame.action}:${frame.phase}` : frame.kind;

test('sixteen additional keys belong to four exact existing identities; quality edit and failed call are explicit', () => {
  assert.equal(production.producedDrawings, 16); assert.equal(production.producedPngs, 4);
  assert.equal(production.normalInvocations, 5); assert.equal(production.qualityEdits, 1);
  assert.equal(production.independentAppendixInvocations, 1);
  assert.equal(production.excludedInitialQualityOutputs, 1);
  assert.equal(frames.length, 16); assert.equal(new Set(frames.map(f => f.id)).size, 16);
  assert.deepEqual([...new Set(frames.map(f => f.fighterId))], [...expected.keys()]);
  assert.equal(assets.length, 4); assert.deepEqual(assets, [...new Set(frames.map(f => f.path))]);
  assert.ok(Object.isFrozen(frames) && Object.isFrozen(assets) && Object.isFrozen(production));
  for (const [id, identity] of expected) {
    const rows = frames.filter(f => f.fighterId === id), fighter = getXenoTrialsFighterV96(id);
    assert.equal(fighter.profileId, identity.profile); assert.deepEqual(rows.map(key), identity.keys);
    assert.equal(new Set(rows.map(f => f.statureHeight)).size, 1, 'A low drawing must retain the common atlas scale');
    for (const f of rows) {
      assert.equal(f.profileId, identity.profile); assert.equal(f.variant, null);
      assert.equal(f.sha256, identity.sha); assert.equal(f.statureHeight, identity.stature);
      assert.equal(f.sourceFacing, 1); assert.equal(f.canonExact, false); assert.equal(f.visualRevision, 249);
      assert.ok(f.id.startsWith(`v249-${id}-`)); assert.ok(f.path.startsWith('/assets/openai/xeno-trials-v249/xeno/'));
      assert.ok(f.sourceStatus.endsWith('identity-preserved'));
      assert.ok(f.franchiseReferences.every(r => r.url.startsWith('https://') && r.access === 'opened-v249' && r.role));
      assert.ok(f.limitations.some(limit => /canon/.test(limit)));
      assert.ok(Object.isFrozen(f) && Object.isFrozen(f.sourceRect) && Object.isFrozen(f.supports));
      assert.deepEqual(normalize(f, policy), f);
      for (const patch of [{ profileId: 'another-profile' }, { sourceRect: [-1, 0, 10, 10] }, { canonExact: true }, { sourceFacing: 0 }]) {
        assert.equal(normalize({ ...f, ...patch }, policy), null);
      }
      assert.equal(f.groundExtensionPx, undefined); assert.equal(f.groundExtensionPart, undefined);
    }
  }
});

for (const [id, identity] of expected) test(`${id}: exact neutral bytes, full physical texture, crop and source-facing binding`, () => {
  const art = getXenoTrialsArtV96(id), rows = frames.filter(f => f.fighterId === id);
  assert.equal(art.profileId, identity.profile); assert.equal(art.path, identity.source);
  for (const f of rows) {
    const r = f.referenceSource, bitmap = texture(r.path);
    assert.equal(r.path, art.path); assert.equal(digest(bitmap.bytes), identity.neutralSha); assert.equal(r.sha256, identity.neutralSha);
    assert.deepEqual([r.width, r.height], [art.sourceWidth, art.sourceHeight]);
    assert.deepEqual([r.textureWidth, r.textureHeight], [bitmap.width, bitmap.height]);
    assert.deepEqual([bitmap.width, bitmap.height], [1536, 1024]);
    assert.deepEqual(r.rect, art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight]);
    assert.equal(r.facing, art.sourceFacing); assert.equal(r.facing, 1);
  }
});

for (const path of assets) test(`${path.split('/').at(-1)}: unchanged actual RGBA, measured cuts, unique figures and anatomical opaque toe`, () => {
  const b = decode(path), rows = frames.filter(f => f.path === path);
  assert.deepEqual([b.width, b.height], [1536, 1024]); assert.equal(digest(b.bytes), rows[0].sha256);
  let transparent = 0, mass = 0, lowMass = 0;
  for (let n = 3; n < b.rgba.length; n += 4) {
    const a = b.rgba[n]; if (!a) transparent++; mass += a; if (a < 16) lowMass += a;
  }
  const transparentFraction = transparent / (b.width * b.height), lowAlphaMassFraction = lowMass / mass;
  assert.ok(transparentFraction > .5); assert.ok(lowAlphaMassFraction < .008);
  const unique = new Set();
  for (const [i, f] of rows.entries()) {
    assert.equal(f.transparentFraction, transparentFraction); assert.equal(f.lowAlphaMassFraction, lowAlphaMassFraction);
    const [sx, sy, width, height] = f.sourceRect;
    assert.ok([sx, sy, width, height].every(Number.isInteger));
    assert.ok(sx >= 0 && sy >= 0 && width > 0 && height > 0 && sx + width <= b.width && sy + height <= b.height);
    assert.equal(f.alphaThreshold, 16); assert.equal(f.supportAlphaMin, 128);
    let l = width, t = height, r = 0, bottom = 0, edge = 0;
    const alpha = Buffer.alloc(width * height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const a = b.alpha(sx + x, sy + y); alpha[y * width + x] = a;
      if (!x || !y || x === width - 1 || y === height - 1) edge = Math.max(edge, a);
      if (a >= 16) { l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + 1); bottom = Math.max(bottom, y + 1); }
    }
    assert.deepEqual(f.alphaBounds, [l, t, r, bottom]); assert.equal(edge, f.cutEdgeAlphaMax); assert.ok(edge <= 2);
    assert.ok(l > 1 && t > 1 && r < width - 1 && bottom < height - 1);
    assert.ok(Number.isInteger(f.rootX) && Number.isInteger(f.rootY));
    assert.ok(f.rootX > l && f.rootX < r && f.rootY > t && f.rootY <= bottom);
    assert.ok(f.rootY >= bottom - 3, 'No hand or tail is hidden beneath a fabricated floor extension');
    assert.ok(f.supports.length > 0);
    for (const [x, y] of f.supports) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y) && x >= l && x < r && y >= t && y < bottom);
      assert.ok(b.alpha(sx + x, sy + y) >= 128); assert.ok(f.rootY - y >= 0 && f.rootY - y <= 2);
    }
    for (const prev of rows.slice(0, i)) {
      const [px, py, pw, ph] = prev.sourceRect;
      assert.ok(sx >= px + pw || sx + width <= px || sy >= py + ph || sy + height <= py);
    }
    unique.add(digest(alpha));
  }
  assert.equal(unique.size, 4);
});

test('no planned key existed in either previous registry path; old contacts and low/guard remain byte-exact', () => {
  assert.equal(oldRaw.length, 428);
  for (const [id] of expected) {
    const old = oldEntries(getXenoTrialsFighterV96(id), getXenoTrialsArtV96(id));
    for (const f of frames.filter(f => f.fighterId === id)) {
      assert.ok(!old.some(o => key(o) === key(f))); assert.ok(!oldRaw.some(o => o.fighterId === id && key(o) === key(f)));
    }
  }
  for (const [id, wanted, sha] of [
    ['queen', 'low', 'ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb'],
    ['crusher-acm', 'low:contact', '0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647'],
    ['drive-v123-afe-prowler', 'heavy:contact', '93f6b907ddb6a4f2a57c38504010e7b9ce3c51018c39578e020e199d3c368f20'],
    ['drive-v123-acm-boiler', 'heavy:contact', '99a2f267c5f6532b40a42d52b3b52e37f385fd548308b54f174e9a518805c692']
  ]) {
    const f = oldEntries(getXenoTrialsFighterV96(id), getXenoTrialsArtV96(id)).find(f => key(f) === wanted);
    assert.ok(f); assert.equal(f.sha256, sha); assert.equal(digest(decode(f.path).bytes), sha);
    assert.ok(!frames.some(n => n.fighterId === id && key(n) === wanted));
  }
  assert.ok(!frames.some(f => ['mire-v210-scorched', 'grid', 'mire-v210-predalien-avpr', 'drive-v123-acm-crusher', 'prowler', 'boiler'].includes(f.fighterId)));
});

test('Big Chap rejected once: four keys stay open and the genuine WEBP remains physical 1024x2048 with a 256-square logical cell', () => {
  assert.equal(refusals.length, 2); const refusal = refusals[0]; assert.ok(Object.isFrozen(refusals));
  assert.equal(refusal.fighterId, 'mire-v209-bigchap'); assert.equal(refusal.profileId, 'v209-big-chap');
  assert.equal(refusal.attemptedOnce, true); assert.equal(refusal.retryAttempted, false); assert.equal(refusal.producedDrawings, 0);
  assert.equal(refusal.code, 'moderation_blocked'); assert.equal(refusal.stage, 'output'); assert.equal(refusal.status, 'imagegen-rejected-no-output');
  assert.deepEqual(refusal.openKeys, ['anti-air:windup', 'anti-air:contact', 'anti-air:recovery', 'low']);
  assert.ok(!frames.some(f => f.fighterId === refusal.fighterId));
  const art = getXenoTrialsArtV96(refusal.fighterId), b = texture(art.path);
  assert.deepEqual([b.width, b.height], [1024, 2048]); assert.deepEqual([art.sourceWidth, art.sourceHeight], [256, 256]);
  assert.deepEqual(art.sourceRectV209, [0, 0, 256, 256]); assert.equal(art.sourceFacing, 1);
  assert.equal(digest(b.bytes), 'fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb');
});

test('independent Deacon appendix was refused once without borrowing any Big Chap key or identity', () => {
  const refusal = refusals[1]; assert.equal(refusal.fighterId, 'mire-v209-deacon');
  assert.equal(refusal.profileId, 'castes-film_deacon_2012'); assert.equal(refusal.independentAppendix, true);
  assert.equal(refusal.attemptedOnce, true); assert.equal(refusal.retryAttempted, false); assert.equal(refusal.producedDrawings, 0);
  assert.equal(refusal.code, 'moderation_blocked'); assert.equal(refusal.stage, 'output');
  assert.deepEqual(refusal.openKeys, ['low:windup', 'low:contact', 'low:recovery', 'evade']);
  assert.ok(!frames.some(f => f.fighterId === refusal.fighterId));
  const art = getXenoTrialsArtV96(refusal.fighterId), b = texture(art.path);
  assert.equal(art.profileId, refusal.profileId); assert.equal(art.sourceFacing, 1);
  assert.deepEqual([b.width, b.height, art.sourceWidth, art.sourceHeight], [1536, 1024, 1536, 1024]);
  assert.equal(digest(b.bytes), '6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853');
  const old = oldEntries(getXenoTrialsFighterV96(refusal.fighterId), art);
  for (const wanted of refusal.openKeys) {
    assert.ok(!old.some(f => key(f) === wanted));
    assert.ok(!oldRaw.some(f => f.fighterId === refusal.fighterId && key(f) === wanted));
  }
});

test('native V240 renderer receives the actual measured crop at both faces and preserves ground support', () => {
  for (const f of frames) for (const facing of [-1, 1]) {
    const calls = [], context = { save() {}, restore() {}, translate(...args) { calls.push(['translate', ...args]); }, scale(...args) { calls.push(['scale', ...args]); }, drawImage(...args) { calls.push(['drawImage', ...args.slice(1)]); } };
    const image = { naturalWidth: f.sourceWidth, naturalHeight: f.sourceHeight, complete: true };
    const result = draw(context, image, f, { x: 320, ground: 480, visibleHeight: 160, facing });
    assert.equal(result.drawn, true); assert.deepEqual(result.poseV240.sourceRect, f.sourceRect);
    assert.deepEqual(result.poseV240.support, [320, 480]); assert.equal(result.poseV240.canonExact, false);
    assert.deepEqual(calls[0], ['translate', 320, 480]); assert.deepEqual(calls[1], ['scale', facing, 1]);
    assert.deepEqual(calls[2].slice(1, 5), f.sourceRect);
    const layout = envelope(f, 160, facing); assert.ok(layout.bottom >= 0 && layout.bottom < 2);
  }
});
