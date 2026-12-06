import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { normalizeXenoTrialsPaintedFrameContractV241 as normalize } from '../src/xeno-trials-painted-atlas-v241.js';
import { drawXenoTrialsPaintedFrameV240 as draw, getXenoTrialsPaintedEnvelopeV240 as envelope,
  sampleXenoTrialsPaintedNativePoseV240 as sample } from '../src/xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_FRAMES_V249 as previous,
  getXenoTrialsPaintedEntriesV249 as previousEntries } from '../src/xeno-trials-painted-atlas-v249.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V250 as entries } from '../src/xeno-trials-painted-retries-v250.js';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const key = frame => JSON.stringify([frame.fighterId, frame.profileId, frame.variant ?? null,
  frame.kind, frame.action ?? null, frame.phase ?? null]);
const specs = {
  'mire-v209-bigchap': {
    profile: 'v209-big-chap', sourceSha: 'fcbe7d2625a8878afc5d91fc34636d27f8ac6f4f40ed34bebf052a5883ccd9fb',
    texture: [1024, 2048], logical: [256, 256], rect: [0, 0, 256, 256], stature: 490,
    atlasSha: '4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d',
    action: 'anti-air', passive: 'low', reference: 'Alien (1979)',
    oldGuard: 'v243-retry-big-chap-presentations-guard-guard',
  },
  'mire-v209-deacon': {
    profile: 'castes-film_deacon_2012', sourceSha: '6788ba772edfcb4b7989b1fa55606670c610a9fec74230316b5e36c906048853',
    texture: [1536, 1024], logical: [1536, 1024], rect: [0, 0, 1536, 1024], stature: 579,
    atlasSha: 'c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2',
    action: 'low', passive: 'evade', reference: 'Prometheus (2012)',
    oldGuard: 'v247-retry-deacon-guard',
  },
};
const assets = [...new Set(entries.map(frame => frame.path))];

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
  const bytes = await readFile(new URL('..' + path, import.meta.url));
  return [path, { bytes, ...decodePng(bytes) }];
})));

test('two unchanged RGBA atlases contain eight complete distinct crops and opaque anatomical foot supports', () => {
  assert.equal(entries.length, 8); assert.equal(assets.length, 2);
  const signatures = new Set();
  for (const image of decoded.values()) {
    let zero = 0;
    for (let at = 3; at < image.rgba.length; at += 4) if (image.rgba[at] === 0) zero++;
    assert.ok(zero / (image.width * image.height) > .5);
  }
  for (const frame of entries) {
    const image = decoded.get(frame.path), [sx, sy, width, height] = frame.sourceRect;
    assert.equal(hash(image.bytes), specs[frame.fighterId].atlasSha);
    assert.equal(frame.sha256, specs[frame.fighterId].atlasSha);
    assert.deepEqual([image.width, image.height], [1536, 1024]);
    assert.deepEqual([frame.sourceWidth, frame.sourceHeight], [1536, 1024]);
    const crop = Buffer.alloc(width * height * 4);
    let left = width, top = height, right = -1, bottom = -1, edge = 0, mass = 0, low = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const alpha = image.alpha(sx + x, sy + y), at = ((sy + y) * image.width + sx + x) * 4;
      image.rgba.copy(crop, (y * width + x) * 4, at, at + 4);
      if (alpha >= 16) { left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y); }
      if (!x || !y || x === width - 1 || y === height - 1) edge = Math.max(edge, alpha);
      mass += alpha; if (alpha < 16) low += alpha;
    }
    assert.deepEqual([left, top, right + 1, bottom + 1], frame.alphaBounds);
    assert.equal(hash(crop), frame.pixelSha256); signatures.add(frame.pixelSha256);
    assert.ok(mass > 1e6 && low / mass < .008);
    assert.ok(Math.abs(low / mass - frame.lowAlphaMassFraction) < 1e-12);
    assert.equal(edge, frame.cutEdgeAlphaMax); assert.ok(edge <= 2);
    assert.ok(left >= 4 && top >= 4 && right < width - 4 && bottom < height - 4);
    assert.equal(frame.supports.length, 2); assert.notDeepEqual(...frame.supports);
    assert.equal(frame.rootX, frame.supports.reduce((sum, point) => sum + point[0], 0) / 2);
    assert.equal(frame.rootY, Math.max(...frame.supports.map(point => point[1])));
    assert.ok(bottom - frame.rootY >= 0 && bottom - frame.rootY <= 2);
    for (const [x, y] of frame.supports) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y) && y <= frame.rootY && y >= frame.rootY - 35);
      assert.ok(image.alpha(sx + x, sy + y) >= 128);
    }
  }
  assert.equal(signatures.size, 8);
});

test('each exact neutral binds its edition, source hash, logical crop and physical texture dimensions', async () => {
  for (const [id, spec] of Object.entries(specs)) {
    const art = getXenoTrialsArtV96(id), bytes = await readFile(new URL('..' + art.path, import.meta.url));
    assert.equal(hash(bytes), spec.sourceSha);
    let size;
    if (id === 'mire-v209-bigchap') {
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF'); assert.equal(bytes.toString('ascii', 12, 16), 'VP8L');
      assert.equal(bytes[20], 0x2f); const bits = bytes.readUInt32LE(21);
      size = [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
    } else { const image = decodePng(bytes); size = [image.width, image.height]; }
    assert.deepEqual(size, spec.texture);
    for (const frame of entries.filter(frame => frame.fighterId === id)) {
      const source = frame.referenceSource;
      assert.equal(frame.profileId, spec.profile); assert.equal(frame.profileId, art.profileId);
      assert.equal(frame.variant, null); assert.equal(source.path, art.path); assert.equal(source.sha256, spec.sourceSha);
      assert.deepEqual([source.width, source.height], spec.logical);
      assert.deepEqual([source.width, source.height], [art.sourceWidth, art.sourceHeight]);
      assert.deepEqual(source.rect, spec.rect); assert.deepEqual(source.rect, art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight]);
      assert.deepEqual([source.textureWidth ?? source.width, source.textureHeight ?? source.height], spec.texture);
      assert.equal(source.facing, art.sourceFacing); assert.equal(frame.sourceFacing, 1);
      assert.ok(frame.referenceWork.startsWith(spec.reference)); assert.equal(frame.canonExact, false);
    }
  }
});

test('the eight exact previously refused keys form two complete attack chains and two distinct passive drawings', () => {
  assert.deepEqual([...new Set(entries.map(frame => frame.fighterId))], Object.keys(specs));
  for (const [id, spec] of Object.entries(specs)) {
    const own = entries.filter(frame => frame.fighterId === id);
    assert.deepEqual(own.map(frame => frame.action ? frame.action + ':' + frame.phase : frame.kind),
      ['windup', 'contact', 'recovery'].map(phase => spec.action + ':' + phase).concat(spec.passive));
    assert.deepEqual(own.map(frame => frame.sourceRect), [[0, 0, 768, 512], [768, 0, 768, 512], [0, 512, 768, 512], [768, 512, 768, 512]]);
    assert.deepEqual([...new Set(own.map(frame => frame.statureHeight))], [spec.stature]);
  }
  assert.equal(entries.filter(frame => frame.kind === 'pose').length, 6);
  assert.equal(entries.filter(frame => frame.kind === 'low').length, 1);
  assert.equal(entries.filter(frame => frame.kind === 'evade').length, 1);
});

test('all eight keys are absent from the previous 476 objects and from their real identity getters', () => {
  assert.equal(previous.length, 476); const old = new Set(previous.map(key));
  assert.equal(new Set(entries.map(key)).size, 8);
  for (const frame of entries) {
    assert.ok(!old.has(key(frame)));
    const own = previousEntries({ id: frame.fighterId, variant: null }, getXenoTrialsArtV96(frame.fighterId));
    assert.ok(!own.some(prior => key(prior) === key(frame)));
  }
});

test('deeply frozen retry data uses the unchanged measured-cell contract and rejects identity or geometry substitutions', () => {
  const policy = { revision: 250, prefix: '/assets/openai/xeno-trials-v250/', actions: ['low', 'anti-air'], passiveKinds: ['low', 'evade'] };
  assert.ok(Object.isFrozen(entries));
  for (const frame of entries) {
    assert.equal(frame.alphaThreshold, 16); assert.equal(frame.visualRevision, 250); assert.ok(normalize(frame, policy));
    for (const value of [frame, frame.sourceRect, frame.alphaBounds, frame.supports, ...frame.supports, frame.referenceSource, frame.referenceSource.rect]) assert.ok(Object.isFrozen(value));
  }
  for (const patch of [{ visualRevision: 249 }, { variant: 'other' }, { profileId: 'other' }, { canonExact: true },
    { sourceRect: [0, 0, 1, 1] }, { rootY: -1 }, { action: 'unsupported' }]) assert.equal(normalize({ ...entries[0], ...patch }, policy), null);
});

test('native accepted attack phases and low or evade states select the exact drawings without mutating actors', () => {
  const spec = { startup: .1, active: .1, recovery: .2 };
  for (const [id, definition] of Object.entries(specs)) {
    const own = entries.filter(frame => frame.fighterId === id);
    for (const [age, phase] of [[0, 'windup'], [.1, 'contact'], [.2, 'recovery']]) {
      const actor = { id, variant: null, hp: 100, y: 0, stun: 0, facing: 1, attack: { kind: definition.action, age } };
      const before = JSON.stringify(actor);
      assert.equal(sample(actor, own, { spec }), own.find(frame => frame.phase === phase));
      assert.equal(JSON.stringify(actor), before);
      for (const patch of [{ stun: 1 }, { hp: 0 }, { y: 1 }]) assert.equal(sample({ ...actor, ...patch }, own, { spec }), null);
      assert.equal(sample(actor, own, { spec, reducedMotion: true }), null);
      assert.equal(sample(actor, own, { spec, phase: 'intro' }), null);
    }
    const actor = { id, variant: null, hp: 100, y: 0, stun: 0, movesetV207: definition.passive === 'low' ? { low: true } : { evade: { age: .05 } } };
    const before = JSON.stringify(actor);
    assert.equal(sample(actor, own), own.find(frame => frame.kind === definition.passive));
    assert.equal(JSON.stringify(actor), before);
  }
});

test('native projections preserve the measured support in both directions and refuse incomplete or wrong-sized images', () => {
  const before = JSON.stringify(entries);
  for (const frame of entries) for (const facing of [-1, 1]) {
    const calls = [], context = { save() {}, restore() {}, translate(...args) { calls.push(['translate', ...args]); }, scale(...args) { calls.push(['scale', ...args]); }, drawImage(image, ...args) { calls.push(['drawImage', ...args]); } };
    const image = { complete: true, naturalWidth: 1536, naturalHeight: 1024 }, visibleHeight = getXenoTrialsRenderMetricsV110(frame.fighterId).visibleHeight;
    const receipt = draw(context, image, frame, { x: 500, ground: 450, visibleHeight, facing });
    assert.equal(receipt.drawn, true); assert.deepEqual(receipt.poseV240.support, [500, 450]);
    assert.deepEqual(calls.find(call => call[0] === 'drawImage').slice(1, 5), frame.sourceRect);
    assert.deepEqual(calls.find(call => call[0] === 'scale'), ['scale', facing * frame.sourceFacing, 1]);
    assert.ok(receipt.poseV240.bounds.bottom >= 450 && receipt.poseV240.bounds.bottom <= 455);
    const bounds = envelope(frame, visibleHeight, facing); assert.ok(bounds.left <= bounds.right && bounds.top > 0);
    for (const patch of [{ complete: false }, { naturalWidth: 1 }, { naturalHeight: 1 }]) assert.equal(draw(context, { ...image, ...patch }, frame, { x: 500, ground: 450, visibleHeight, facing }), null);
  }
  assert.equal(JSON.stringify(entries), before);
});

test('prior guard and presentation drawings retain their exact objects and bytes without being recounted', async () => {
  assert.ok(entries.every(frame => !['guard', 'select', 'intro', 'victory'].includes(frame.kind)));
  for (const [id, spec] of Object.entries(specs)) {
    const art = getXenoTrialsArtV96(id), old = previousEntries({ id, variant: null }, art);
    const guard = old.find(frame => frame.id === spec.oldGuard); assert.ok(guard);
    assert.equal(hash(await readFile(new URL('..' + guard.path, import.meta.url))), guard.sha256);
    const actor = { id, variant: null, hp: 100, y: 0, stun: 0, guard: true, movesetV207: {} };
    assert.equal(sample(actor, [...entries.filter(frame => frame.fighterId === id), ...old]), guard);
    for (const kind of ['select', 'intro', 'victory']) assert.ok(old.some(frame => frame.kind === kind));
  }
});
