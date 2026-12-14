import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { XENO_TRIALS_FIGHTERS_V96 as roster, getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_PAINTED_FRAMES_V261 as prior, getXenoTrialsPaintedAssetsV261 as priorAssets,
  getXenoTrialsPaintedEntriesV261 as priorEntries, getXenoTrialsPaintedNativePoseV261 as priorPose } from '../src/xeno-trials-painted-atlas-v261.js';
import { XENO_TRIALS_PAINTED_FRAMES_V262 as all, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262 as frames,
  getXenoTrialsPaintedAssetsV262 as paths, getXenoTrialsPaintedEntriesV262 as entries,
  getXenoTrialsPaintedNativePoseV262 as pose, getXenoTrialsPaintedEnvelopeV262 as bounds,
  getXenoTrialsPaintedFighterEnvelopeV262 as envelope, drawXenoTrialsPaintedFrameV262 as draw } from '../src/xeno-trials-painted-atlas-v262.js';

const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
const digest = value => createHash('sha256').update(value).digest('hex');
const assets = [...new Set(frames.map(f => f.path))];
const phases = ['windup', 'contact', 'recovery'];
const guards = ['warrior', 'runner', 'queen', 'ravager', 'spitter', 'prowler', 'crusher-acm', 'burster',
  'synth-trooper', 'synth-guard', 'import-game-afe-synth-warden', 'chrysalis', 'smasher', 'mire-v210-praetorian-avp'];
const attacks = [
  ['warrior', 'anti-air'], ['spitter', 'anti-air'], ['prowler', 'anti-air'], ['import-game-dd-wy-commando', 'anti-air'],
  ['mire-v209-blight', 'low'], ['mire-v210-scorched', 'heavy'], ['mire-v210-predalien-avpr', 'light'],
  ['mire-v210-predalien-avpr', 'anti-air'], ['grid', 'light'], ['drive-v123-creature-resurrection-newborn-v2', 'low']
];

test('15 sheets fill 14 missing guards and the remaining 21 phases of ten attacks', () => {
  assert.equal(assets.length, 15);
  assert.equal(frames.length, 35);
  assert.equal(new Set(frames.map(f => f.pixelSha256)).size, frames.length);
  assert.deepEqual(all, [...frames, ...prior]);
  assert.deepEqual(paths(), [...assets, ...priorAssets()]);
  const expected = guards.map(id => [id, 'guard', null, null]);
  for (const [id, action] of attacks) {
    for (const phase of phases) {
      if (!prior.some(f => f.fighterId === id && f.variant == null && f.action === action && f.phase === phase)) {
        expected.push([id, 'pose', action, phase]);
      }
    }
  }
  assert.deepEqual(frames.map(f => [f.fighterId, f.kind, f.action, f.phase]).sort(), expected.sort());
  // Twelve early cells have no id. The gameplay slot still identifies each one.
  const slot = f => JSON.stringify([f.fighterId, f.variant, f.action || f.kind, f.phase, f.walkIndex]);
  assert.equal(new Set(all.map(slot)).size, all.length);
  assert.equal(new Set(frames.map(f => f.id)).size, frames.length);
  assert.ok(frames.every(f => f.id && !prior.some(old => old.id === f.id)));
  for (const f of frames) {
    assert.equal(f.variant, null);
    assert.equal(f.visualRevision, 262);
    assert.equal(f.canonExact, false);
    assert.ok(Object.isFrozen(f) && Object.isFrozen(f.supports) && f.supports.every(Object.isFrozen));
    assert.ok(Object.isFrozen(f.sourceRect) && Object.isFrozen(f.alphaBounds) && Object.isFrozen(f.referenceSource.rect));
  }
});

test('each fighter admits only its own neutral model, stored dimensions, facing and original source', () => {
  for (const id of new Set(frames.map(f => f.fighterId))) {
    const fighter = { id, variant: null }, art = getXenoTrialsArtV96(id);
    const rows = frames.filter(f => f.fighterId === id);
    assert.deepEqual(entries(fighter, art), [...rows, ...priorEntries(fighter, art)]);
    assert.deepEqual(paths(fighter), [...new Set(rows.map(f => f.path)), ...priorAssets(fighter)]);
    const wrong = [{ sourceFacing: -art.sourceFacing }, { profileId: 'other' }, { path: '/other.png' },
      { sha256: '0'.repeat(64) }, { sourceWidth: 1 }, { sourceHeight: 1 },
      { sourceRectV209: [1, 2, art.sourceWidth, art.sourceHeight] }];
    if (art.originalPath) wrong.push({ originalPath: '/other.png' }, { sourceSha256: '0'.repeat(64) });
    const admitted = f => f.visualRevision === 262;
    for (const patch of wrong) assert.ok(!entries(fighter, { ...art, ...patch }).some(admitted), id);
    assert.ok(!entries({ ...fighter, variant: 'foreign' }, art).some(admitted), id);
    assert.ok(!entries(fighter, null).some(admitted), id);
    for (const f of rows) {
      const source = f.referenceSource;
      assert.equal(f.profileId, art.profileId);
      assert.equal(f.sourceFacing, art.sourceFacing);
      assert.equal(source.facing, art.sourceFacing);
      assert.equal(source.path, art.path);
      assert.deepEqual(source.rect, art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight]);
      assert.deepEqual(source.rect.slice(2), [art.sourceWidth, art.sourceHeight]);
      if (art.sha256) assert.equal(source.sha256, art.sha256);
      assert.equal(f.referenceOriginal?.path, art.originalPath ?? undefined);
      if (art.sourceSha256) assert.equal(f.referenceOriginal?.sha256, art.sourceSha256);
    }
  }
});

test('neutral textures and original illustrations match their pinned SHA-256 digests', () => {
  const sources = new Map();
  for (const { referenceSource: source, referenceOriginal: original } of frames) {
    for (const ref of [source, original].filter(Boolean)) {
      if (!sources.has(ref.path)) {
        const file = bytes(ref.path);
        sources.set(ref.path, { sha256: digest(file), width: file.readUInt32BE(16), height: file.readUInt32BE(20) });
      }
      const file = sources.get(ref.path);
      assert.equal(ref.sha256, file.sha256, ref.path);
      if (ref === source) {
        // V243 records the neutral cell and its containing PNG separately.
        assert.deepEqual([ref.textureWidth ?? ref.width, ref.textureHeight ?? ref.height], [file.width, file.height], ref.path);
        const [x, y, w, h] = ref.rect;
        assert.ok(x >= 0 && y >= 0 && x + w <= file.width && y + h <= file.height, ref.path);
      }
    }
  }
});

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

function checkSupports(f, alpha, bottom) {
  const [sx, sy] = f.sourceRect;
  assert.equal(f.supports.length, f.fighterId === 'runner' ? 3 : 2);
  assert.equal(f.rootX, f.supports.reduce((sum, [x]) => sum + x, 0) / f.supports.length);
  assert.equal(f.rootY, Math.max(...f.supports.map(([, y]) => y)));
  assert.ok(f.rootY >= bottom - 3 && f.rootY < bottom, f.id);
  for (const [index, [x, y]] of f.supports.entries()) {
    assert.ok(Number.isInteger(x) && Number.isInteger(y) && x >= f.alphaBounds[0] && x < f.alphaBounds[2]);
    assert.ok(f.rootY - y <= 7 && alpha(sx + x, sy + y) >= 128 && alpha(sx + x, sy + y + 1) < 128, f.id);
    // Each contact must belong to a separate planted limb, including the Runner's third support.
    if (!index) continue;
    const [left, leftY] = f.supports[index - 1];
    let separate = false;
    for (let column = left + 1; column < x && !separate; column++) {
      separate = true;
      for (let row = Math.min(leftY, y) - 3; row <= f.rootY; row++) {
        if (alpha(sx + column, sy + row) >= 16) { separate = false; break; }
      }
    }
    assert.ok(separate, f.id);
  }
}

for (const path of assets) test(path.split('/').at(-1) + ' retains distinct RGBA crops, clean edges and planted supports', () => {
  const rows = frames.filter(f => f.path === path);
  const file = bytes(path), sha = digest(file);
  const { width, height, rgba, alpha } = decodePng(file);
  let mass = 0, faint = 0, zero = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    const a = rgba[i];
    mass += a;
    if (a < 16) faint += a;
    if (!a) zero++;
  }
  assert.ok(faint / mass < .008 && zero / (width * height) > .5);
  assert.equal(rows.reduce((sum, f) => sum + f.sourceRect[2] * f.sourceRect[3], 0), width * height);
  for (const [i, f] of rows.entries()) {
    assert.equal(f.sha256, sha);
    assert.deepEqual([f.sourceWidth, f.sourceHeight], [width, height]);
    assert.equal(f.alphaThreshold, 16);
    assert.equal(f.supportAlphaMin, 128);
    assert.equal(f.transparentFraction, zero / (width * height));
    assert.equal(f.lowAlphaMassFraction, faint / mass);
    const [sx, sy, w, h] = f.sourceRect;
    assert.ok(f.sourceRect.every(Number.isInteger) && sx >= 0 && sy >= 0 && w > 0 && h > 0 && sx + w <= width && sy + h <= height);
    for (const other of rows.slice(0, i)) {
      const [x, y, rw, rh] = other.sourceRect;
      assert.ok(sx + w <= x || x + rw <= sx || sy + h <= y || y + rh <= sy);
      if (other.fighterId === f.fighterId && other.action === f.action) assert.equal(f.statureHeight, other.statureHeight);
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
    assert.equal(f.pixelSha256, hash.digest('hex'), f.id);
    assert.ok(low / full < .008);
    assert.deepEqual(f.alphaBounds, [l, t, r, b]);
    assert.ok(l >= 4 && t >= 4 && r <= w - 4 && b <= h - 4 && edge <= 1, f.id);
    assert.equal(f.cutEdgeAlphaMax, edge);
    checkSupports(f, alpha, b);
  }
});

function checkPose(fighter, art, options, expected, room, height) {
  const frame = pose(fighter, art, options);
  assert.equal(frame, expected, expected.id);
  if (frame.visualRevision !== 262) assert.equal(frame, priorPose(fighter, art, options), frame.id);
  const box = bounds(frame, height, fighter.facing);
  assert.ok(room && box.left >= room.left && box.right <= room.right
    && box.top <= room.top && box.bottom <= room.bottom, frame.id);
  assert.equal(pose(fighter, art, { ...options, reducedMotion: true }), null);
  if (frame.visualRevision !== 262) return;
  for (const patch of [{ hp: 0 }, { y: 1 }, { stun: 1 }, { variant: 'foreign' }]) {
    assert.equal(pose({ ...fighter, ...patch }, art, options), null, frame.id);
  }
  assert.equal(pose(fighter, art, { ...options, phase: 'intro' }), null, frame.id);
  assert.equal(pose(fighter, { ...art, path: '/foreign.png' }, options), null, frame.id);
}

for (const facing of [-1, 1]) test('77 guards and 148 complete trios resolve on native attack clocks facing ' + facing, () => {
  let guardsSeen = 0, triosSeen = 0;
  const seen = new Set();
  for (const { id, variants } of roster) for (const variant of variants.length ? variants : [null]) {
    const fighter = { id, variant, y: 0, hp: 100, facing };
    const art = getXenoTrialsArtV96(id, variant);
    const rows = entries(fighter, art);
    if (!rows.length) continue;
    const height = getXenoTrialsRenderMetricsV110(id, variant).visibleHeight;
    const room = envelope(fighter, art, height);
    const guard = rows.find(f => f.kind === 'guard');
    if (guard) {
      checkPose({ ...fighter, guard: true }, art, {}, guard, room, height);
      seen.add(guard);
      guardsSeen++;
    }
    // Six V240 synthetic contact cells use low-hit or anti-air as kind.
    // The engine resolves all generations by action and phase.
    const moves = rows.filter(f => phases.includes(f.phase));
    for (const kind of new Set(moves.map(f => f.action))) {
      const trio = moves.filter(f => f.action === kind);
      assert.equal(trio.length, 3, id + ' ' + kind);
      assert.equal(new Set(trio.map(f => [f.path, f.sourceRect].join())).size, 3);
      const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(id), kind, XENO_TRIALS_ATTACKS_V96[kind]);
      const { startup, active, recovery } = spec;
      assert.ok(startup > 0 && active > 0 && recovery > 0);
      for (const [index, age] of [0, startup, startup + active].entries()) {
        const f = trio.find(f => f.phase === phases[index]);
        assert.ok(f && f.fighterId === id && f.variant === variant, id + ' ' + kind);
        checkPose({ ...fighter, attack: { kind, age } }, art, { spec }, f, room, height);
        seen.add(f);
      }
      for (const age of [-1, startup + active + recovery]) {
        assert.equal(pose({ ...fighter, attack: { kind, age } }, art, { spec }), null);
      }
      triosSeen++;
    }
  }
  assert.equal(guardsSeen, 77);
  assert.equal(triosSeen, 148);
  assert.equal(seen.size, 77 + 3 * 148);
  assert.ok(frames.every(f => seen.has(f)));
});

test('each new drawing keeps its measured root, scale and facing and rejects unavailable textures', () => {
  for (const f of frames) for (const facing of [-1, 1]) {
    const calls = [];
    const ctx = { save() {}, restore() {}, translate(...v) { calls.push(v); }, scale(...v) { calls.push(v); },
      drawImage(image, ...v) { calls.push(v); } };
    const image = { complete: true, naturalWidth: f.sourceWidth, naturalHeight: f.sourceHeight };
    const visibleHeight = getXenoTrialsRenderMetricsV110(f.fighterId).visibleHeight;
    const options = { x: 320, ground: 420, visibleHeight, facing };
    for (const patch of [{ complete: false }, { naturalWidth: 1 }, { naturalHeight: 1 }]) {
      assert.equal(draw(ctx, { ...image, ...patch }, f, options), null);
    }
    assert.equal(calls.length, 0);
    const receipt = draw(ctx, image, f, options).poseV240;
    assert.equal(receipt.path, f.path);
    assert.equal(receipt.sha256, f.sha256);
    assert.deepEqual(receipt.sourceRect, f.sourceRect);
    assert.deepEqual(receipt.support, [320, 420]);
    const scale = visibleHeight / f.statureHeight;
    const flip = facing * f.sourceFacing;
    assert.deepEqual(calls, [[320, 420], [flip, 1], [...f.sourceRect, -f.rootX * scale, -f.rootY * scale,
      f.sourceRect[2] * scale, f.sourceRect[3] * scale]]);
    // Stature is calibrated standing height. A low pose may be much shorter,
    // and a raised arm can extend beyond it.
    const [l, t, r, b] = f.alphaBounds;
    const edges = [l, r].map(x => 320 + (x - f.rootX) * scale * flip);
    assert.deepEqual(receipt.bounds, { left: Math.min(...edges), right: Math.max(...edges),
      top: 420 - (f.rootY - t) * scale, bottom: 420 + (b - f.rootY) * scale });
    assert.ok(receipt.bounds.bottom >= 420 && receipt.bounds.bottom < 422, f.id);
  }
});
