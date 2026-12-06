import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241 as added, XENO_TRIALS_PAINTED_FRAMES_V241 as all,
  getXenoTrialsPaintedAssetsV241 as assets, getXenoTrialsPaintedEntriesV241 as entries,
  normalizeXenoTrialsPaintedFrameV241 as normalize, getXenoTrialsPaintedPresentationV241 as plate,
  getXenoTrialsPaintedNativePoseV241 as pose, drawXenoTrialsPaintedFrameV241 as draw,
  getXenoTrialsPaintedFighterEnvelopeV241 as envelope } from '../src/xeno-trials-painted-atlas-v241.js';
import { XENO_TRIALS_PAINTED_FRAMES_V240 as previous, getXenoTrialsPaintedNativePoseV240 as previousPose } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsPresentationPlateLayoutV230, drawXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-v230.js';
import { getXenoTrialsSelectionVisualV230, admitXenoTrialsSelectionPlateV230,
  drawXenoTrialsSelectionVisualV230 } from '../src/xeno-trials-selection-motion-v230.js';

// These are pure rendering projections, not played-move or economy receipts.
// The runtime suite and final browser journeys separately exercise native input.
const actor = id => ({ id, variant: null, hp: 200, y: 0, facing: 1, stun: 0, guard: false, movesetV207: {} });
const spec = { startup: .1, active: .1, recovery: .2 };
function bytes(path) { return readFileSync(new URL('..' + path, import.meta.url)); }
function image(path) { const data = bytes(path); return { complete: true, naturalWidth: data.readUInt32BE(16), naturalHeight: data.readUInt32BE(20), path }; }
function context() { const commands = []; return new Proxy({ commands, globalAlpha: 1 },
  { get: (target, key) => target[key] ?? ((...args) => commands.push([key, ...args])) }); }

test('48 additional drawings are distinct from the 36 preserved V240 cells and pin twelve complete PNGs', () => {
  assert.equal(added.length, 48); assert.equal(all.length, 84); assert.equal(assets().length, 21);
  assert.equal(new Set(added.map(frame => frame.path)).size, 12);
  assert.equal(new Set(all.map(frame => `${frame.path}:${frame.sourceRect}`)).size, 84);
  assert.deepEqual(all.filter(frame => frame.visualRevision !== 241), previous);
  for (const frame of added) {
    const data = bytes(frame.path), reference = bytes(frame.referenceSource.path);
    assert.equal(createHash('sha256').update(data).digest('hex'), frame.sha256);
    assert.equal(createHash('sha256').update(reference).digest('hex'), frame.referenceSource.sha256);
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [frame.sourceWidth, frame.sourceHeight]);
    assert.equal(frame.canonExact, false);
  }
});

for (const id of [...new Set(added.map(frame => frame.fighterId))]) {
  test(`${id}: four admitted cells preserve independent texture crops, mirrored supports and a common stature`, () => {
    const frames = added.filter(frame => frame.fighterId === id), art = getXenoTrialsArtV96(id);
    const height = getXenoTrialsRenderMetricsV110(id).visibleHeight;
    assert.equal(frames.length, 4); assert.equal(new Set(frames.map(frame => frame.statureHeight)).size, 1);
    assert.equal(entries(actor(id), art).filter(frame => frame.visualRevision === 241).length, 4);
    const unchanged = JSON.stringify(frames);
    for (const frame of frames) for (const facing of [-1, 1]) {
      const ctx = context(), receipt = draw(ctx, image(frame.path), frame, { x: 500, ground: 450, visibleHeight: height, facing });
      assert.deepEqual(receipt.poseV240.support, [500, 450]);
      assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect);
      const maxBottom = frame.groundExtensionPx === undefined ? 454 : 450 + frame.groundExtensionPx * height / frame.statureHeight + .01;
      assert.ok(receipt.poseV240.bounds.bottom >= 449 && receipt.poseV240.bounds.bottom <= maxBottom);
      const safe = envelope({ ...actor(id), facing }, art, height);
      if (['pose', 'guard'].includes(frame.kind)) {
        assert.ok(safe.left <= receipt.poseV240.bounds.left - 500 + 1e-8);
        assert.ok(safe.right >= receipt.poseV240.bounds.right - 500 - 1e-8);
        assert.ok(safe.top >= 450 - receipt.poseV240.bounds.top - 1e-8);
      }
    }
    assert.equal(JSON.stringify(frames), unchanged);
  });
}

test('a different palette, profile, source digest, neutral crop or edition cannot borrow the new drawings', () => {
  assert.deepEqual(assets({ id: 'invented', variant: null }), []);
  for (const id of [...new Set(added.map(frame => frame.fighterId))]) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const wrong of [{ ...art, profileId: 'other' }, { ...art, path: '/assets/other.png' },
      { ...art, sha256: '0'.repeat(64) }, { ...art, sourceRectV209: [1, 0, art.sourceWidth - 1, art.sourceHeight] },
      { ...art, sourceFacing: -art.sourceFacing }])
      assert.equal(entries(fighter, wrong).filter(frame => frame.visualRevision === 241).length, 0);
    assert.equal(entries({ ...fighter, variant: 'purple' }, art).filter(frame => frame.visualRevision === 241).length, 0);
  }
});

test('invalid cells, references and action roles fail before admission or drawing', () => {
  const frame = added[0];
  for (const patch of [{ sourceRect: [-1, 0, 100, 100] }, { sourceRect: [0, 0, 99999, 100] },
    { alphaBounds: [0, 0, 99999, 100] }, { statureHeight: 0 }, { rootY: 0 }, { sourceFacing: 0 },
    { sha256: 'not-a-digest' }, { referenceSource: null }, { profileId: 'other' },
    { kind: 'select', action: 'low' }, { kind: 'pose', action: 'made-up', phase: 'contact' }])
    assert.equal(normalize({ ...frame, ...patch }), null);
  assert.equal(draw(context(), { ...image(frame.path), naturalWidth: 1 }, frame,
    { x: 0, ground: 450, visibleHeight: 200 }), null);
});

test('low triplets and anti-air contacts project only their accepted attack ages, without mutating state', () => {
  for (const id of ['runner', 'mire-v209-neomorph', 'prowler', 'spitter']) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const [age, phase] of [[0, 'windup'], [.1, 'contact'], [.2, 'recovery']]) {
      fighter.attack = { kind: 'low', age, facing: 1 };
      const before = JSON.stringify(fighter), frame = pose(fighter, art, { spec });
      assert.equal(frame.visualRevision, 241); assert.equal(frame.phase, phase);
      assert.equal(JSON.stringify(fighter), before);
    }
    fighter.attack = { kind: 'anti-air', age: 0, facing: 1 }; assert.equal(pose(fighter, art, { spec }), null);
    fighter.attack.age = .1; assert.equal(pose(fighter, art, { spec }).visualRevision, 241);
    fighter.attack.age = .2; assert.equal(pose(fighter, art, { spec }), null);
    fighter.attack.age = .1;
    for (const options of [{ phase: 'match-over' }, { reducedMotion: true }]) assert.equal(pose(fighter, art, { spec, ...options }), null);
    fighter.y = 1; assert.equal(pose(fighter, art, { spec }), null);
  }
});

test('synth windups join their preserved V240 contact while guards require native guard state', () => {
  for (const id of ['synth-guard', 'synth-trooper']) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    fighter.attack = { kind: 'low', age: 0 }; assert.equal(pose(fighter, art, { spec }).visualRevision, 241);
    fighter.attack.age = .1; assert.match(pose(fighter, art, { spec }).path, /\/xeno-trials-v240\//);
  }
  for (const id of ['combat-synth', 'synth-heavy', 'royal-guard', 'razor-claws', 'mire-v209-blight']) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    assert.equal(pose(fighter, art), null);
    fighter.guard = true; assert.equal(pose(fighter, art).visualRevision, 241);
    fighter.stun = .1; assert.equal(pose(fighter, art), null);
  }
});

test('new presentation and selection plates draw exactly one measured cell for each of the eight models', () => {
  for (const id of ['royal-guard', 'razor-claws', 'ravager', 'combat-synth', 'synth-guard', 'synth-trooper', 'synth-heavy', 'mire-v209-blight']) {
    const fighter = actor(id), metric = getXenoTrialsRenderMetricsV110(id);
    for (const kind of ['select', 'intro', 'victory']) {
      const frame = plate(kind, id); assert.equal(frame.visualRevision, 241);
      const layout = getXenoTrialsPresentationPlateLayoutV230(frame, fighter, metric, kind), ctx = context();
      assert.ok(layout); assert.equal(drawXenoTrialsPresentationPlateV230(ctx, image(frame.path), layout, 400, 450), true);
      assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect);
    }
    const frame = plate('select', id), selected = admitXenoTrialsSelectionPlateV230(getXenoTrialsSelectionVisualV230(id, null), frame);
    const ctx = context(); assert.ok(selected?.atlasCrop);
    assert.equal(drawXenoTrialsSelectionVisualV230(ctx, selected, image(frame.path), { width: 300, height: 240 }, { opacity: 1, slide: 0, gesture: 0 }).mode, 'drawn-plate');
    assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect);
  }
});

test('successful V240 Warrior drawings remain byte-identical and no refused V241 Warrior frame is invented', () => {
  const fighter = actor('warrior'), art = getXenoTrialsArtV96(fighter.id);
  assert.equal(added.some(frame => frame.fighterId === fighter.id), false);
  for (const [kind, age] of [['light', 0], ['light', .1], ['light', .2]]) {
    fighter.attack = { kind, age };
    assert.equal(pose(fighter, art, { spec }), previousPose(fighter, art, { spec }));
  }
});
