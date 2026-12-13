import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, getXenoTrialsSnapshotV96, restoreXenoTrialsHordeMatchV180,
  setXenoTrialsPausedV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { drawXenoTrialsHordeBreachV251 } from '../src/xeno-trials-horde-breach-v251.js';
import { getXenoTrialsReinforcementV201 } from '../src/xeno-trials-reinforcements-v201.js';

const create = id => createXenoTrialsMatchV96({ playerId: 'warrior', seed: 180, introSeconds: 0,
  ...(id && { activityV119: { branch: 'horde', id } }) });
function step(match) {
  const [player, ...contacts] = match.fighters;
  const nearest = contacts.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
  stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, { left: nearest?.x < player.x, right: nearest?.x > player.x,
    heavy: match.tick % 180 === 0, light: match.tick % 180 === 90 });
}
function intermission(id) {
  const match = create(id);
  while (!match.result && match.tick < 4200 && match.hordeV180.phase !== 'intermission') step(match);
  assert.equal(match.hordeV180.phase, 'intermission');
  return match;
}

// The Canvas double records actual paint calls, including the positions of
// the added rear assemblies. Enemy HP, spawn clocks and AI remain native.
function paint(match, reducedMotion = false, center = 500) {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (_, key) => (...args) => calls.push([key, ...args]),
    set: (_, key, value) => { calls.push([key, value]); return true; }
  });
  const camera = Object.freeze({ center, floor: 450 });
  const cue = drawXenoTrialsHordeBreachV251(ctx, match, camera, reducedMotion);
  assert.equal(calls.filter(c => c[0] === 'save').length, calls.filter(c => c[0] === 'restore').length);
  const mounts = calls.filter(c => c[0] === 'translate').map(c => c[1]);
  return { cue, calls, mounts, plume: calls.some(c => c[0] === 'ellipse') };
}

test('gates follow the real directional wave, freeze through checkpoint restore and vent on the first spawn tick', () => {
  const match = intermission('xth213-airlock-relay');
  const initial = getXenoTrialsSnapshotV96(match);
  const start = paint(match);
  assert.equal(start.cue.remainingTicks, 120);
  assert.deepEqual(start.mounts, [start.cue.fixtures[1]]);
  assert.equal(start.plume, false);
  assert.deepEqual(getXenoTrialsSnapshotV96(match), initial);
  for (let i = 0; i < 86; i++) step(match);
  const charged = paint(match);
  assert.notDeepEqual(charged.calls, start.calls);
  setXenoTrialsPausedV96(match, true);
  const restored = restoreXenoTrialsHordeMatchV180(getXenoTrialsSnapshotV96(match));
  assert.equal(restored.paused, true);
  step(restored);
  assert.deepEqual(paint(restored), charged);
  setXenoTrialsPausedV96(restored, false);
  while (restored.tick < start.cue.arrivalTick - 1) step(restored);
  assert.equal(paint(restored).plume, false);
  assert.equal(restored.fighters.length, 1);
  step(restored);
  const breach = paint(restored);
  assert.equal(breach.cue.phase, 'arrived');
  assert.equal(breach.plume, true);
  assert.deepEqual(breach.mounts, start.mounts);
  const arrivals = restored.events.filter(event => event.type === 'horde-spawn-v180' && event.tick === restored.tick);
  assert.equal(arrivals.length, start.cue.contacts);
  assert.ok(arrivals.every(event => event.gateV213 === 'right'));
  assert.equal(paint(restored, true).plume, false);
  for (let i = 0; i < 24; i++) step(restored);
  assert.equal(paint(restored).plume, false);
  for (let i = 0; i < 24; i++) step(restored);
  assert.equal(paint(restored).cue, null);
});

test('both sides of a split assault remain readable at extreme camera pans, including reduced motion', () => {
  const match = intermission('xth213-reactor-switchback');
  const before = paint(match, true);
  assert.deepEqual(before.cue.gateContactsV213, { left: 2, right: 2 });
  assert.deepEqual(before.mounts, [136, 864]);
  for (const center of [-1500, 2500]) {
    const { mounts, cue } = paint(match, false, center);
    assert.deepEqual(mounts, cue.fixtures);
    assert.ok(mounts[0] >= 40 && mounts[1] <= 960);
  }
  for (let i = 0; i < 90; i++) step(match);
  const after = paint(match, true, -1500);
  assert.notEqual(after.cue.remainingTicks, before.cue.remainingTicks);
  assert.deepEqual(after.calls, before.calls);
});

test('free approaches issue no directional arrows, and full waves, ordinary duels and settled matches stay quiet', () => {
  const match = intermission('xth180-incoming-1');
  const free = paint(match);
  assert.deepEqual(free.mounts, free.cue.fixtures);
  assert.equal(free.cue.gateContactsV213, undefined);
  // The two original beam polygons remain, without any extra arrowheads.
  assert.equal(free.calls.filter(c => c[0] === 'closePath').length, 2);
  for (const quiet of [create(), create('xth180-incoming-1'), { ...match, phase: 'match-over' },
    { ...match, result: { winner: 'player' } }, { ...match, presentation: { blocksSimulation: true } }]) {
    assert.equal(getXenoTrialsReinforcementV201(quiet), null);
    assert.deepEqual(paint(quiet).calls, []);
  }
});

test('a replacement lights its own gate, then a major wave identifies the genuine boss arrival', () => {
  const match = create('xth221-hangar-watch');
  // Advance to the finale with the troop-health fixture used by the V201
  // director tests. The engine still owns the slots, ingress and timings.
  let replacement = null;
  while (match.tick < 1200 && match.hordeV180.wavesCleared < 2) {
    for (const enemy of match.fighters.slice(1)) enemy.hp = 0;
    step(match);
    const signal = getXenoTrialsReinforcementV201(match);
    if (!replacement && signal?.kind === 'replacement' && signal.phase === 'incoming') {
      const { cue, mounts, plume } = paint(match);
      assert.equal(cue.contacts, 1);
      assert.deepEqual(mounts, [cue.fixtures[0]]);
      assert.equal(plume, false);
      replacement = cue;
      while (match.tick < cue.arrivalTick) step(match);
      assert.equal(paint(match).plume, true);
      assert.equal(match.events.find(e => e.type === 'horde-spawn-v180' && e.tick === match.tick)?.gateV213, 'left');
    }
  }
  assert.ok(replacement);
  const warning = paint(match);
  assert.equal(warning.cue.major, true);
  assert.deepEqual(warning.mounts, warning.cue.fixtures);
  assert.ok(warning.calls.some(c => c[0] === 'fillStyle' && c[1] === '#ff8754'));
  while (match.tick < warning.cue.arrivalTick) step(match);
  assert.ok(match.fighters.some(f => f.enemyRankV186 === 'boss' && f.spawnTickV180 === match.tick));
  assert.equal(paint(match).plume, true);
});
