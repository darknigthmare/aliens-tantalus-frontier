import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V242 as added, XENO_TRIALS_PAINTED_FRAMES_V242 as all,
  normalizeXenoTrialsPaintedFrameV242 as normalize, getXenoTrialsPaintedAssetsV242 as assets,
  getXenoTrialsPaintedEntriesV242 as entries, getXenoTrialsPaintedPresentationV242 as plate,
  getXenoTrialsPaintedNativePoseV242 as pose, drawXenoTrialsPaintedFrameV242 as draw,
  getXenoTrialsPaintedFighterEnvelopeV242 as envelope } from '../src/xeno-trials-painted-atlas-v242.js';
import { XENO_TRIALS_PAINTED_FRAMES_V241 as previous, normalizeXenoTrialsPaintedFrameV241,
  getXenoTrialsPaintedNativePoseV241 as previousPose } from '../src/xeno-trials-painted-atlas-v241.js';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsPresentationPlateLayoutV230, drawXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-v230.js';
import { getXenoTrialsSelectionVisualV230, admitXenoTrialsSelectionPlateV230,
  drawXenoTrialsSelectionVisualV230 } from '../src/xeno-trials-selection-motion-v230.js';

const ids = ['smasher', 'chrysalis', 'burster', 'boiler', 'stalker-arcade', 'mire-v209-blight', 'gorilla', 'rhino',
  'synth-incinerator', 'synth-detonator', 'synth-containment', 'drive-v123-game-working-joe-standard',
  'drive-v123-creature-prometheus-engineer-biosuit', 'import-game-dd-wy-commando', 'import-game-dd-guardian', 'dd-darwin-era-cultist'];
const triplets = [['smasher', 'low'], ['chrysalis', 'low'], ['burster', 'low'], ['stalker-arcade', 'light'],
  ['mire-v209-blight', 'light'], ['gorilla', 'low'], ['rhino', 'low'], ['drive-v123-creature-prometheus-engineer-biosuit', 'light']];
const guardians = ['boiler', 'synth-incinerator', 'synth-detonator', 'synth-containment', 'drive-v123-game-working-joe-standard',
  'import-game-dd-wy-commando', 'import-game-dd-guardian', 'dd-darwin-era-cultist'];
const actor = id => ({ id, variant: null, hp: 200, y: 0, facing: 1, stun: 0, guard: false, movesetV207: {} });
const spec = { startup: .1, active: .1, recovery: .2 };
const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
function image(path) { const data = bytes(path); return { path, complete: true, naturalWidth: data.readUInt32BE(16), naturalHeight: data.readUInt32BE(20) }; }
function context() { const commands = []; return new Proxy({ commands, globalAlpha: 1 },
  { get: (target, key) => target[key] ?? ((...args) => commands.push([key, ...args])) }); }

// Rendering projections below are explicit fixtures. They do not claim native
// hits, ownership earned, played introductions or completed victory journeys.
test('64 additional cells cover the locked 16 identities, while 84 older cells and all 37 PNGs remain distinct', () => {
  assert.equal(added.length, 64); assert.equal(all.length, 148); assert.equal(assets().length, 37);
  assert.deepEqual([...new Set(added.map(frame => frame.fighterId))].sort(), [...ids].sort());
  assert.equal(new Set(added.map(frame => frame.path)).size, 16);
  assert.equal(new Set(all.map(frame => `${frame.path}:${frame.sourceRect}`)).size, 148);
  assert.equal(added.filter(frame => ['select', 'intro', 'victory'].includes(frame.kind)).length, 31);
  assert.equal(added.filter(frame => frame.kind === 'pose').length, 25);
  assert.equal(added.filter(frame => frame.kind === 'guard').length, 8);
  assert.deepEqual(all.filter(frame => frame.visualRevision !== 242), previous);
  for (const frame of added) {
    const data = bytes(frame.path), reference = bytes(frame.referenceSource.path);
    assert.equal(createHash('sha256').update(data).digest('hex'), frame.sha256);
    assert.equal(createHash('sha256').update(reference).digest('hex'), frame.referenceSource.sha256);
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [frame.sourceWidth, frame.sourceHeight]);
    assert.equal(frame.canonExact, false);
  }
});

for (const id of ids) test(`${id}: four exact cells crop independently and preserve anatomical roots in both facings`, () => {
  const own = added.filter(frame => frame.fighterId === id), art = getXenoTrialsArtV96(id);
  const height = getXenoTrialsRenderMetricsV110(id).visibleHeight, before = JSON.stringify(own);
  assert.equal(own.length, 4); assert.equal(new Set(own.map(frame => frame.statureHeight)).size, 1);
  assert.equal(entries(actor(id), art).filter(frame => frame.visualRevision === 242).length, 4);
  for (const frame of own) for (const facing of [-1, 1]) {
    const ctx = context(), receipt = draw(ctx, image(frame.path), frame, { x: 500, ground: 450, visibleHeight: height, facing });
    assert.deepEqual(receipt.poseV240.support, [500, 450]);
    assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect);
    assert.ok(receipt.poseV240.bounds.bottom >= 449 && receipt.poseV240.bounds.bottom <= 455);
    assert.ok(frame.supports.some(point => Math.abs(point[1] - frame.rootY) <= 2));
    if (['pose', 'guard'].includes(frame.kind)) {
      const safe = envelope({ ...actor(id), facing }, art, height);
      assert.ok(safe.left <= receipt.poseV240.bounds.left - 500 + 1e-8);
      assert.ok(safe.right >= receipt.poseV240.bounds.right - 500 - 1e-8);
      assert.ok(safe.top >= 450 - receipt.poseV240.bounds.top - 1e-8);
    }
  }
  assert.equal(JSON.stringify(own), before);
});

test('wrong neutral editions, profile IDs, source hashes and mirrored references cannot borrow new poses', () => {
  for (const id of ids) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const bad of [{ ...art, profileId: 'other' }, { ...art, path: '/assets/other.png' },
      { ...art, sha256: '0'.repeat(64) }, { ...art, sourceFacing: -art.sourceFacing },
      { ...art, sourceRectV209: [1, 0, art.sourceWidth - 1, art.sourceHeight] }])
      assert.equal(entries(fighter, bad).filter(frame => frame.visualRevision === 242).length, 0);
    assert.equal(entries({ ...fighter, variant: 'purple' }, art).filter(frame => frame.visualRevision === 242).length, 0);
  }
});

test('invalid crops, roots, sources and unsupported role/action pairs are rejected by the shared contract', () => {
  const frame = added[0];
  for (const patch of [{ sourceRect: [-1, 0, 10, 10] }, { sourceRect: [0, 0, 99999, 10] },
    { alphaBounds: [0, 0, 99999, 10] }, { rootY: 0 }, { statureHeight: 0 }, { sourceFacing: 0 },
    { sha256: 'missing' }, { referenceSource: null }, { profileId: 'other' }, { visualRevision: 241 },
    { kind: 'select', action: 'low' }, { kind: 'pose', action: 'invented', phase: 'contact' }, { groundExtensionPx: 99 }])
    assert.equal(normalize({ ...frame, ...patch }), null);
  assert.equal(normalizeXenoTrialsPaintedFrameV241(frame), null);
  assert.equal(draw(context(), { ...image(frame.path), naturalHeight: 1 }, frame, { x: 500, ground: 450, visibleHeight: 200 }), null);
});

test('eight native triplets project only the accepted action phase and never change their supplied state', () => {
  for (const [id, action] of triplets) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const [age, phase] of [[0, 'windup'], [.1, 'contact'], [.2, 'recovery']]) {
      fighter.attack = { kind: action, age }; const before = JSON.stringify(fighter);
      const frame = pose(fighter, art, { spec }); assert.equal(frame.visualRevision, 242); assert.equal(frame.phase, phase);
      assert.equal(JSON.stringify(fighter), before);
    }
    fighter.attack.age = .4; assert.equal(pose(fighter, art, { spec }), null);
    fighter.attack.age = .1;
    for (const options of [{ phase: 'match-over' }, { reducedMotion: true }]) assert.equal(pose(fighter, art, { spec, ...options }), null);
    fighter.y = 1; assert.equal(pose(fighter, art, { spec }), null);
  }
  const fighter = actor('mire-v209-blight'), art = getXenoTrialsArtV96(fighter.id);
  fighter.attack = { kind: 'anti-air', age: 0 }; assert.equal(pose(fighter, art, { spec }), null);
  fighter.attack.age = .1; assert.equal(pose(fighter, art, { spec }).visualRevision, 242);
  fighter.attack.age = .2; assert.equal(pose(fighter, art, { spec }), null);
});

test('eight guards require their native held guard and do not manufacture a defense while stunned or defeated', () => {
  for (const id of guardians) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    assert.equal(pose(fighter, art), null);
    fighter.guard = true; assert.equal(pose(fighter, art).visualRevision, 242);
    fighter.stun = .1; assert.equal(pose(fighter, art), null);
    fighter.stun = 0; fighter.hp = 0; assert.equal(pose(fighter, art), null);
  }
});

test('all 31 new presentation plates and 15 selection owners use a single measured crop', () => {
  let count = 0, selections = 0;
  for (const frame of added.filter(frame => ['select', 'intro', 'victory'].includes(frame.kind))) {
    const fighter = actor(frame.fighterId), metrics = getXenoTrialsRenderMetricsV110(frame.fighterId), ctx = context();
    assert.equal(plate(frame.kind, frame.fighterId), frame);
    const layout = getXenoTrialsPresentationPlateLayoutV230(frame, fighter, metrics, frame.kind);
    assert.ok(layout); assert.equal(drawXenoTrialsPresentationPlateV230(ctx, image(frame.path), layout, 400, 450), true);
    assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect); count++;
    if (frame.kind === 'select') {
      const visual = admitXenoTrialsSelectionPlateV230(getXenoTrialsSelectionVisualV230(frame.fighterId, null), frame), selectedContext = context();
      assert.ok(visual?.atlasCrop);
      assert.equal(drawXenoTrialsSelectionVisualV230(selectedContext, visual, image(frame.path), { width: 300, height: 240 }, { opacity: 1, slide: 0, gesture: 0 }).mode, 'drawn-plate');
      assert.deepEqual(selectedContext.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect); selections++;
    }
  }
  assert.equal(count, 31); assert.equal(selections, 15);
});

test('the 84 historical cells and their earlier pose projection retain their object identities', () => {
  for (const frame of previous) assert.ok(all.includes(frame));
  for (const [id, action] of [['runner', 'low'], ['synth-guard', 'low'], ['warrior', 'light']]) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const age of [0, .1, .2]) {
      fighter.attack = { kind: action, age };
      assert.equal(pose(fighter, art, { spec }), previousPose(fighter, art, { spec }));
    }
  }
});
