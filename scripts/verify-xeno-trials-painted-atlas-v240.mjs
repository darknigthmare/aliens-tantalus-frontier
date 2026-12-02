import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_PAINTED_FRAMES_V240 as frames, getXenoTrialsPaintedAssetsV240 as assets,
  normalizeXenoTrialsPaintedFrameV240 as normalize, getXenoTrialsPaintedPresentationV240 as plate,
  getXenoTrialsPaintedNativePoseV240 as pose, drawXenoTrialsPaintedFrameV240 as draw,
  getXenoTrialsPaintedFighterEnvelopeV240 as envelope } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsPresentationPlateLayoutV230, drawXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-v230.js';
import { getXenoTrialsSelectionVisualV230, admitXenoTrialsSelectionPlateV230,
  drawXenoTrialsSelectionVisualV230 } from '../src/xeno-trials-selection-motion-v230.js';

// Paint-only projection fixtures below deliberately do not claim a played move.
// Runtime V240 separately exercises real native inputs, hits and ending clocks.
const actor = id => ({ id, variant: null, hp: 200, y: 0, facing: 1, stun: 0, guard: false, movesetV207: {} });
const spec = { startup: .1, active: .1, recovery: .2 };
function image(path) { const bytes = readFileSync(new URL('..' + path, import.meta.url));
  return { complete: true, naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20), path }; }
function context() { const commands = []; return new Proxy({ commands, globalAlpha: 1 },
  { get: (target, key) => target[key] ?? ((...args) => commands.push([key, ...args])) }); }

test('the registry admits 36 unique measured drawings in nine unedited PNGs', () => {
  assert.equal(frames.length, 36); assert.equal(assets().length, 9);
  assert.equal(new Set(frames.map(f => `${f.path}:${f.sourceRect.join(',')}`)).size, 36);
  for (const frame of frames) {
    const bytes = readFileSync(new URL('..' + frame.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), frame.sha256);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [frame.sourceWidth, frame.sourceHeight]);
    assert.equal(frame.canonExact, false);
  }
});
for (const id of [...new Set(frames.map(frame => frame.fighterId))]) {
  test(`${id}: every cell crops only itself, mirrors around one measured foot pivot and preserves anatomy scale`, () => {
    const own = frames.filter(frame => frame.fighterId === id), before = JSON.stringify(own);
    assert.equal(new Set(own.map(frame => frame.statureHeight)).size, 1);
    const height = getXenoTrialsRenderMetricsV110(id).visibleHeight;
    for (const frame of own) for (const facing of [-1, 1]) {
      const ctx = context(), receipt = draw(ctx, image(frame.path), frame, { x: 500, ground: 450, visibleHeight: height, facing });
      assert.ok(receipt); assert.deepEqual(receipt.poseV240.support, [500, 450]);
      assert.deepEqual(receipt.poseV240.sourceRect, [...frame.sourceRect]);
      const command = ctx.commands.find(row => row[0] === 'drawImage');
      assert.deepEqual(command.slice(2, 6), [...frame.sourceRect]);
      assert.ok(receipt.poseV240.bounds.bottom >= 449 && receipt.poseV240.bounds.bottom <= 454);
      const safe = envelope({ id, variant: null, facing }, getXenoTrialsArtV96(id), height);
      if (!['select', 'intro', 'victory'].includes(frame.kind)) {
        assert.ok(safe.left <= receipt.poseV240.bounds.left - 500 + 1e-8);
        assert.ok(safe.right >= receipt.poseV240.bounds.right - 500 - 1e-8);
      }
    }
    assert.equal(JSON.stringify(own), before);
  });
}
test('foreign identity, source, edition and palette cannot borrow painted poses or assets', () => {
  assert.deepEqual(assets({ id: 'invented', variant: null }), []);
  assert.deepEqual(assets({ id: 'runner', variant: 'purple' }), []);
  assert.deepEqual(assets({ id: 'combat-synth', variant: null }, getXenoTrialsArtV96('synth-guard')), []);
  assert.equal(plate('select', 'mire-v209-bigchap'), null);
  assert.equal(plate('intro', 'mire-v209-deacon'), null);
  assert.equal(plate('victory', 'mire-v209-six'), null);
});
test('bad cells, missing stature and truncated roots are refused before drawing', () => {
  const frame = frames[0];
  for (const patch of [{ sourceRect: [-1, 0, 768, 512] }, { sourceRect: [0, 0, 99999, 512] },
    { alphaBounds: [0, 0, 9999, 9999] }, { referenceStature: 0 }, { rootY: 0 }, { sourceFacing: 0 }])
    assert.equal(normalize({ ...frame, ...patch }), null);
  assert.equal(draw(context(), { ...image(frame.path), naturalWidth: 1 }, frame,
    { x: 0, ground: 450, visibleHeight: 200 }), null);
});
test('painted light keys follow accepted native attack age and never grant a move or mutate it', () => {
  const fighter = actor('warrior'), art = getXenoTrialsArtV96('warrior');
  for (const [age, expected] of [[0, 'windup'], [.1, 'contact'], [.2, 'recovery']]) {
    fighter.attack = { kind: 'light', age, facing: 1 };
    const before = JSON.stringify(fighter); assert.equal(pose(fighter, art, { spec }).phase, expected);
    assert.equal(JSON.stringify(fighter), before);
  }
  fighter.attack.age = .4; assert.equal(pose(fighter, art, { spec }), null);
  fighter.attack.age = .1;
  for (const options of [{ reducedMotion: true }, { phase: 'match-over' }]) assert.equal(pose(fighter, art, { spec, ...options }), null);
  fighter.y = 1; assert.equal(pose(fighter, art, { spec }), null);
});
test('single contact, evade and guard-break keys require their native states', () => {
  const fighter = actor('combat-synth'), art = getXenoTrialsArtV96(fighter.id);
  fighter.attack = { kind: 'low', age: .01, facing: 1 }; assert.equal(pose(fighter, art, { spec }), null);
  fighter.attack.age = .1; assert.equal(pose(fighter, art, { spec }).kind, 'low-hit');
  fighter.attack = null; assert.equal(pose(fighter, art), null);
  fighter.movesetV207.evade = { remaining: .1 }; assert.equal(pose(fighter, art).kind, 'evade');
  fighter.movesetV207.evade = null; fighter.stun = .2;
  assert.equal(pose(fighter, art, { cue: { state: 'hurt' } }), null);
  assert.equal(pose(fighter, art, { cue: { state: 'guard-break' } }).kind, 'break');
});
test('standing-equivalent scale is retained for new crouch and guard keys', () => {
  for (const [id, state] of [['prowler', 'low'], ['spitter', 'low'], ['mire-v209-neomorph', 'guard']]) {
    const fighter = actor(id); if (state === 'guard') fighter.guard = true; else fighter.movesetV207.low = true;
    assert.equal(pose(fighter, getXenoTrialsArtV96(id)).kind, state);
    fighter.attack = { kind: 'super', age: 0, facing: 1 };
    assert.equal(pose(fighter, getXenoTrialsArtV96(id), { spec }), null);
  }
});
test('presentation and selection renderers consume a single atlas cell rather than the full sheet', () => {
  for (const id of ['runner', 'mire-v209-neomorph', 'prowler', 'spitter']) {
    const frame = plate('select', id); assert.ok(frame);
    const base = getXenoTrialsSelectionVisualV230(id, null), admitted = admitXenoTrialsSelectionPlateV230(base, frame);
    assert.ok(admitted?.atlasCrop); const ctx = context();
    const receipt = drawXenoTrialsSelectionVisualV230(ctx, admitted, image(frame.path), { width: 300, height: 240 }, { opacity: 1, slide: 0, gesture: 0 });
    assert.equal(receipt.mode, 'drawn-plate'); assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), [...frame.sourceRect]);
    const layout = getXenoTrialsPresentationPlateLayoutV230(frame, actor(id), getXenoTrialsRenderMetricsV110(id), 'select');
    assert.ok(layout); assert.equal(drawXenoTrialsPresentationPlateV230(context(), image(frame.path), layout, 400, 450), true);
    assert.equal(getXenoTrialsFighterV96(id).id, id);
  }
});
