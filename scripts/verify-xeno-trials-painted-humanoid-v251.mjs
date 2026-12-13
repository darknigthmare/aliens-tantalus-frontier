import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsGeometryV105 } from '../src/xeno-trials-geometry-v105.js';
import { drawXenoTrialsPaintedFrameV240 as draw, sampleXenoTrialsPaintedNativePoseV240 as sample }
  from '../src/xeno-trials-painted-atlas-v240.js';
import { normalizeXenoTrialsPaintedFrameContractV241 as normalize } from '../src/xeno-trials-painted-atlas-v241.js';
import { getXenoTrialsPaintedEntriesV250 as priorEntries } from '../src/xeno-trials-painted-atlas-v250.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V251 as frames,
  XENO_TRIALS_PAINTED_HUMANOID_ASSETS_V251 as assets } from '../src/xeno-trials-painted-humanoid-v251.js';

const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
const digest = value => createHash('sha256').update(value).digest('hex');
const spec = { startup: .1, active: .1, recovery: .2 };
const policy = { revision: 251, prefix: '/assets/openai/xeno-trials-v251/',
  actions: ['light', 'heavy'], passiveKinds: ['guard', 'low'] };
const targets = [
  ['import-engineer-armorsuit', 'light', 'low', 1],
  ['import-engineer-battlesuit', 'light', 'low', -1],
  ['import-engineer-respirator', 'heavy', 'low', 1],
  ['drive-v123-prometheus-engineer-chair-suit-v16', 'heavy', 'guard', 1]
];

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

test('the four supplied suits retain their neutral art, editions and existing V250 moves', () => {
  assert.equal(assets.length, 4);
  assert.equal(frames.length, 16);
  assert.equal(new Set(frames.map(f => f.id)).size, 16);
  for (const [id, action, passive, facing] of targets) {
    const art = getXenoTrialsArtV96(id);
    const fighter = { id, variant: null, hp: 100, y: 0, facing, stun: 0, guard: false };
    const old = priorEntries(fighter, art);
    const own = frames.filter(f => f.fighterId === id);
    assert.equal(old.length, 4);
    assert.equal(own.length, 4);
    assert.deepEqual(own.map(f => f.phase ?? f.kind), ['windup', 'contact', 'recovery', passive]);
    assert.equal(new Set(own.map(f => f.statureHeight)).size, 1);
    assert.equal(art.sourceFacing, facing);
    assert.equal(digest(bytes(art.path)), own[0].referenceSource.sha256);
    if (own[0].referenceOriginal) assert.equal(digest(bytes(own[0].referenceOriginal.path)), own[0].referenceOriginal.sha256);
    for (const f of own) {
      assert.ok(Object.isFrozen(f) && Object.isFrozen(f.supports) && Object.isFrozen(f.sourceRect));
      assert.equal(f.profileId, art.profileId);
      assert.equal(f.referenceSource.path, art.path);
      assert.equal(f.sourceFacing, facing);
      assert.equal(f.canonExact, false);
      assert.deepEqual(normalize(f, policy), f);
    }
    const all = [...own, ...old];
    for (const [i, age] of [0, .1, .2].entries()) {
      const current = { ...fighter, attack: { kind: action, age } };
      assert.equal(sample(current, old, { spec }), null);
      assert.equal(sample(current, all, { spec }), own[i]);
      assert.equal(sample(current, all, { spec, reducedMotion: true }), null);
      assert.equal(sample({ ...current, attack: { kind: old[0].action, age } }, all, { spec }), old[i]);
    }
    const held = passive === 'guard' ? { ...fighter, guard: true } : { ...fighter, movesetV207: { low: true } };
    assert.equal(sample(held, old), null);
    assert.equal(sample(held, all), own[3]);
    for (const patch of [{ hp: 0 }, { stun: 1 }, { y: 1 }]) assert.equal(sample({ ...held, ...patch }, all), null);
  }
});

for (const path of assets) test(path.split('/').at(-1) + ' has four separate, complete silhouettes and planted feet', () => {
  const rows = frames.filter(f => f.path === path);
  const file = bytes(path);
  const sha = digest(file);
  const image = decodePng(file);
  const { width, height, rgba, alpha } = image;
  assert.equal(rows.length, 4);
  assert.deepEqual([width, height], [1536, 1024]);
  let mass = 0, faint = 0, zero = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    const a = rgba[i];
    mass += a;
    if (a < 16) faint += a;
    if (a === 0) zero++;
  }
  // The slightly higher measured fraction belongs exclusively to this exact PNG.
  const battleSuit = rows[0].fighterId === 'import-engineer-battlesuit';
  if (battleSuit) assert.equal(sha, '8ce3a8496c68261d07362ee70f1cc86ca8c43f616a246f3ada7aa2719d9510f7');
  assert.ok(faint / mass < (battleSuit ? .00204 : .002));
  assert.ok(zero / (width * height) > .65);
  const crops = new Set();
  for (const [i, f] of rows.entries()) {
    assert.equal(sha, f.sha256);
    assert.equal(f.transparentFraction, zero / (width * height));
    assert.equal(f.lowAlphaMassFraction, faint / mass);
    const [sx, sy, w, h] = f.sourceRect;
    for (const other of rows.slice(0, i)) {
      const [x, y, rw, rh] = other.sourceRect;
      assert.ok(sx + w <= x || x + rw <= sx || sy + h <= y || y + rh <= sy);
    }
    let l = w, t = h, r = 0, b = 0, edge = 0, full = 0, low = 0;
    const hash = createHash('sha256');
    for (let y = 0; y < h; y++) {
      const at = ((sy + y) * width + sx) * 4;
      hash.update(rgba.subarray(at, at + w * 4));
      for (let x = 0; x < w; x++) {
        const a = alpha(sx + x, sy + y);
        full += a;
        if (a < 16) low += a;
        else { l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + 1); b = Math.max(b, y + 1); }
        if (!x || !y || x === w - 1 || y === h - 1) edge = Math.max(edge, a);
      }
    }
    crops.add(hash.digest('hex'));
    assert.ok(low / full < .008);
    assert.deepEqual(f.alphaBounds, [l, t, r, b]);
    assert.ok(l >= 4 && t >= 4 && r <= w - 4 && b <= h - 4 && edge <= 2);
    assert.equal(f.cutEdgeAlphaMax, edge);
    assert.equal(f.supports.length, 2);
    assert.equal(f.rootX, (f.supports[0][0] + f.supports[1][0]) / 2);
    assert.equal(f.rootY, Math.max(...f.supports.map(p => p[1])));
    assert.ok(f.rootY >= b - 3 && f.rootY < b);
    for (const [x, y] of f.supports) {
      assert.ok(alpha(sx + x, sy + y) >= 128 && f.rootY - y <= 35);
      assert.ok(alpha(sx + x, sy + y + 1) < 128);
    }
  }
  assert.equal(crops.size, 4);
});

test('all sixteen measured crops retain both native facing directions and ground coordinates', () => {
  for (const f of frames) for (const facing of [-1, 1]) {
    const calls = [];
    const ctx = { save() {}, restore() {}, translate(...v) { calls.push(v); }, scale(...v) { calls.push(v); },
      drawImage(image, ...v) { calls.push(v); } };
    const image = { complete: true, naturalWidth: f.sourceWidth, naturalHeight: f.sourceHeight };
    const visibleHeight = getXenoTrialsGeometryV105(f.fighterId, null).visibleHeight;
    const receipt = draw(ctx, image, f, { x: 320, ground: 420, visibleHeight, facing });
    assert.deepEqual(receipt.poseV240.support, [320, 420]);
    assert.deepEqual(calls[1], [facing * f.sourceFacing, 1]);
    assert.deepEqual(calls[2].slice(0, 4), f.sourceRect);
    assert.ok(receipt.poseV240.bounds.bottom >= 420 && receipt.poseV240.bounds.bottom < 422);
  }
});
