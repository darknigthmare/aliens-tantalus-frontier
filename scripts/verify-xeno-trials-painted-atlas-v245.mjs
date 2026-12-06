import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V245 as normal,
  XENO_TRIALS_RETRIED_PAINTED_FRAMES_V245 as retried, XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V245 as added,
  XENO_TRIALS_PAINTED_FRAMES_V245 as all, normalizeXenoTrialsPaintedFrameV245 as normalize,
  getXenoTrialsPaintedAssetsV245 as assets, getXenoTrialsPaintedEntriesV245 as entries,
  getXenoTrialsPaintedPresentationV245 as plate, getXenoTrialsPaintedNativePoseV245 as pose,
  drawXenoTrialsPaintedFrameV245 as draw, getXenoTrialsPaintedFighterEnvelopeV245 as envelope
} from '../src/xeno-trials-painted-atlas-v245.js';
import { XENO_TRIALS_PAINTED_FRAMES_V244 as previous,
  getXenoTrialsPaintedNativePoseV244 as previousPose,
  getXenoTrialsPaintedPresentationV244 as previousPlate } from '../src/xeno-trials-painted-atlas-v244.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsGeometryV105 } from '../src/xeno-trials-geometry-v105.js';
import { getEnemyDisplayDimensionsV110 } from '../src/enemy-display-scale-v110.js';
import { getXenoTrialsPresentationPlateLayoutV230, drawXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-v230.js';
import { getXenoTrialsSelectionVisualV230, admitXenoTrialsSelectionPlateV230,
  drawXenoTrialsSelectionVisualV230 } from '../src/xeno-trials-selection-motion-v230.js';

const normalIds = ['mire-v209-six', 'stalker-arcade', 'boiler', 'royal-guard', 'razor-claws',
  'synth-incinerator', 'synth-containment', 'drive-v123-game-working-joe-standard',
  'drive-v123-creature-prometheus-engineer-biosuit', 'import-game-dd-guardian'];
const retryIds = ['gorilla', 'mire-v210-scorched', 'mire-v210-predalien-avpr'];
const ids = [...normalIds, ...retryIds];
const triplets = [['mire-v209-six', 'heavy'], ['stalker-arcade', 'anti-air'], ['royal-guard', 'anti-air'],
  ['razor-claws', 'anti-air'], ['synth-incinerator', 'anti-air'], ['synth-containment', 'heavy'],
  ['drive-v123-game-working-joe-standard', 'anti-air'], ['drive-v123-creature-prometheus-engineer-biosuit', 'anti-air'],
  ['import-game-dd-guardian', 'light'], ['mire-v210-scorched', 'anti-air'], ['mire-v210-predalien-avpr', 'heavy']];
const partials = [['boiler', 'low', ['windup', 'recovery']], ['mire-v209-six', 'low', ['windup']],
  ['royal-guard', 'low', ['contact']], ['razor-claws', 'low', ['contact']],
  ['synth-incinerator', 'low', ['windup']], ['synth-containment', 'low', ['recovery']],
  ['drive-v123-game-working-joe-standard', 'low', ['windup']],
  ['drive-v123-creature-prometheus-engineer-biosuit', 'low', ['recovery']],
  ['import-game-dd-guardian', 'low', ['contact']], ['mire-v210-scorched', 'low', ['contact']],
  ['mire-v210-predalien-avpr', 'low', ['contact']]];
const actor = id => ({ id, variant: null, hp: 200, y: 0, facing: 1, stun: 0, guard: false, movesetV207: {} });
const spec = { startup: .1, active: .1, recovery: .2 };
const bytes = path => readFileSync(new URL('..' + path, import.meta.url));
function dimensions(data) {
  if (data.subarray(1, 4).toString() === 'PNG') return [data.readUInt32BE(16), data.readUInt32BE(20)];
  const kind = data.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
  if (kind === 'VP8L') { const n = data.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
  assert.equal(kind, 'VP8 '); return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
}
function image(path) { const [naturalWidth, naturalHeight] = dimensions(bytes(path)); return { path, complete: true, naturalWidth, naturalHeight }; }
function context() { const commands = []; return new Proxy({ commands, globalAlpha: 1 },
  { get: (target, key) => target[key] ?? ((...args) => commands.push([key, ...args])) }); }

// These are explicit rendering projections, not played hits or earned ownership.
// Native input, results and state transitions are covered by runtime-v245.
test('40 normal and 11 retried drawings form 51 cells, retaining 235 previous cells and 72 total PNGs', () => {
  assert.equal(normal.length, 40); assert.equal(retried.length, 11); assert.equal(added.length, 51);
  assert.equal(all.length, 286); assert.equal(assets().length, 72);
  assert.deepEqual([...new Set(normal.map(row => row.fighterId))].sort(), [...normalIds].sort());
  assert.deepEqual([...new Set(retried.map(row => row.fighterId))].sort(), [...retryIds].sort());
  assert.equal(new Set(added.map(frame => frame.path)).size, 13);
  assert.equal(new Set(all.map(frame => `${frame.path}:${frame.sourceRect}`)).size, 286);
  assert.equal(added.filter(frame => frame.kind === 'pose').length, 45);
  assert.equal(added.filter(frame => ['select', 'intro', 'victory'].includes(frame.kind)).length, 3);
  for (const [kind, count] of [['guard', 1], ['low', 1], ['evade', 1]]) assert.equal(added.filter(frame => frame.kind === kind).length, count);
  assert.deepEqual(all.filter(frame => frame.visualRevision !== 245), previous);
  for (const frame of added) {
    assert.equal(createHash('sha256').update(bytes(frame.path)).digest('hex'), frame.sha256);
    assert.equal(createHash('sha256').update(bytes(frame.referenceSource.path)).digest('hex'), frame.referenceSource.sha256);
    assert.deepEqual(dimensions(bytes(frame.path)), [frame.sourceWidth, frame.sourceHeight]);
    const ref = frame.referenceSource;
    assert.deepEqual(dimensions(bytes(ref.path)), [ref.textureWidth ?? ref.width, ref.textureHeight ?? ref.height]);
    assert.equal(frame.canonExact, false);
  }
  for (const id of ['mire-v209-deacon', 'queen', 'warrior', 'grid']) assert.ok(!added.some(frame => frame.fighterId === id));
});

for (const id of ids) test(`${id}: independent crops, real dimensions, anatomical support and mirrors fit the admitted envelope`, () => {
  const own = added.filter(frame => frame.fighterId === id), art = getXenoTrialsArtV96(id);
  const height = getXenoTrialsRenderMetricsV110(id).visibleHeight, before = JSON.stringify(own);
  assert.equal(own.length, id === 'gorilla' ? 3 : 4);
  assert.equal(new Set(own.map(frame => frame.statureHeight)).size, 1);
  assert.equal(entries(actor(id), art).filter(frame => frame.visualRevision === 245).length, own.length);
  for (const frame of own) for (const facing of [-1, 1]) {
    const ctx = context(), receipt = draw(ctx, image(frame.path), frame, { x: 500, ground: 450, visibleHeight: height, facing });
    assert.deepEqual(receipt.poseV240.support, [500, 450]);
    assert.deepEqual(ctx.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect);
    assert.ok(receipt.poseV240.bounds.bottom >= 449 && receipt.poseV240.bounds.bottom <= 455);
    assert.ok(frame.supports.some(point => Math.abs(point[1] - frame.rootY) <= 3));
    assert.ok(frame.supports.every(([, y]) => y <= frame.rootY + 3));
    if (!['select', 'intro', 'victory'].includes(frame.kind)) {
      const safe = envelope({ ...actor(id), facing }, art, height);
      assert.ok(safe.left <= receipt.poseV240.bounds.left - 500 + 1e-8);
      assert.ok(safe.right >= receipt.poseV240.bounds.right - 500 - 1e-8);
      assert.ok(safe.top >= 450 - receipt.poseV240.bounds.top - 1e-8);
    }
  }
  assert.equal(JSON.stringify(own), before);
});

test('wrong neutral editions, profile IDs, hashes, facings and variants cannot borrow any new pose', () => {
  for (const id of ids) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const bad of [{ ...art, profileId: 'other' }, { ...art, path: '/assets/other.png' }, { ...art, sha256: '0'.repeat(64) },
      { ...art, sourceWidth: art.sourceWidth + 1 }, { ...art, sourceHeight: art.sourceHeight + 1 },
      { ...art, sourceFacing: -art.sourceFacing }, { ...art, sourceRectV209: [1, 0, art.sourceWidth - 1, art.sourceHeight] }])
      assert.equal(entries(fighter, bad).filter(frame => frame.visualRevision === 245).length, 0);
    assert.equal(entries({ ...fighter, variant: 'purple' }, art).filter(frame => frame.visualRevision === 245).length, 0);
  }
});

test('bad crops, roots, sources and unsupported role/action pairs are rejected without changing historical policy', () => {
  const frame = added[0];
  for (const patch of [{ sourceRect: [-1, 0, 10, 10] }, { sourceRect: [0, 0, 99999, 10] }, { alphaBounds: [0, 0, 99999, 10] },
    { rootY: 0 }, { statureHeight: 0 }, { sourceFacing: 0 }, { sha256: 'missing' }, { referenceSource: null },
    { profileId: 'other' }, { visualRevision: 244 }, { kind: 'select', action: 'low' },
    { kind: 'pose', action: 'invented', phase: 'contact' }, { groundExtensionPx: 99 }]) assert.equal(normalize({ ...frame, ...patch }), null);
  assert.equal(draw(context(), { ...image(frame.path), naturalHeight: 1 }, frame, { x: 500, ground: 450, visibleHeight: 200 }), null);
});

test('11 full native triplets and 11 partial groups use new cells only at their authored phases', () => {
  for (const [id, action, phases] of [...triplets.map(([id, action]) => [id, action, ['windup', 'contact', 'recovery']]), ...partials]) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const [age, phase] of [[0, 'windup'], [.1, 'contact'], [.2, 'recovery']]) {
      fighter.attack = { kind: action, age }; const before = JSON.stringify(fighter), frame = pose(fighter, art, { spec });
      if (phases.includes(phase)) { assert.equal(frame?.visualRevision, 245); assert.equal(frame.phase, phase); }
      else assert.equal(frame, previousPose(fighter, art, { spec }));
      if (id === 'boiler' && action === 'low' && phase === 'contact') assert.equal(frame?.visualRevision, 244);
      assert.equal(JSON.stringify(fighter), before);
    }
    fighter.attack.age = .4; assert.equal(pose(fighter, art, { spec }), null);
    fighter.attack.age = .1;
    for (const options of [{ phase: 'match-over' }, { reducedMotion: true }]) assert.equal(pose(fighter, art, { spec, ...options }), null);
    fighter.y = 1; assert.equal(pose(fighter, art, { spec }), null);
  }
});

test('held guard, held crouch and native evade remain distinct and cannot show while stunned or defeated', () => {
  for (const frame of added.filter(frame => ['guard', 'low', 'evade'].includes(frame.kind))) {
    const fighter = actor(frame.fighterId), art = getXenoTrialsArtV96(frame.fighterId);
    fighter.guard = frame.kind === 'guard';
    if (frame.kind === 'low') fighter.movesetV207.low = true;
    if (frame.kind === 'evade') fighter.movesetV207.evade = { age: .05 };
    const before = JSON.stringify(fighter); assert.equal(pose(fighter, art), frame); assert.equal(JSON.stringify(fighter), before);
    fighter.stun = .1; assert.equal(pose(fighter, art), null);
    fighter.stun = 0; fighter.hp = 0; assert.equal(pose(fighter, art), null);
  }
});

test('all three new presentation plates preserve the historical selection owners consume one exact measured crop', () => {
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
      assert.equal(drawXenoTrialsSelectionVisualV230(selectedContext, visual, image(frame.path), { width: 300, height: 240 },
        { opacity: 1, slide: 0, gesture: 0 }).mode, 'drawn-plate');
      assert.deepEqual(selectedContext.commands.find(row => row[0] === 'drawImage').slice(2, 6), frame.sourceRect); selections++;
    }
  }
  assert.equal(count, 3); assert.equal(selections, 0);
  for (const id of ids) assert.equal(plate('select', id), previousPlate('select', id));
});

test('the 235 historical cells and their earlier native action projections keep their exact objects', () => {
  for (const frame of previous) assert.ok(all.includes(frame));
  for (const [id, action] of [['runner', 'low'], ['synth-guard', 'low'], ['warrior', 'light'], ['chrysalis', 'low']]) {
    const fighter = actor(id), art = getXenoTrialsArtV96(id);
    for (const age of [0, .1, .2]) { fighter.attack = { kind: action, age }; assert.equal(pose(fighter, art, { spec }), previousPose(fighter, art, { spec })); }
  }
});

// The current Scorched neutral is a cell inside a larger PNG, not a full-texture binding.
test('Scorched keeps its corrected V243 logical neutral and exact physical texture identity', () => {
  const art = getXenoTrialsArtV96('mire-v210-scorched');
  for (const frame of added.filter(frame => frame.fighterId === 'mire-v210-scorched')) {
    const source = frame.referenceSource;
    assert.deepEqual([source.width, source.height], [631, 600]);
    assert.deepEqual(source.rect, [0, 0, 631, 600]);
    assert.deepEqual(dimensions(bytes(source.path)), [1262, 1246]);
    assert.equal(source.path, art.path); assert.equal(source.sha256, art.sha256);
    assert.equal(source.sha256, 'cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab');
  }
});
