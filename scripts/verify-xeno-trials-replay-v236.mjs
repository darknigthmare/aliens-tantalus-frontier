import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as release } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, restoreXenoTrialsReplayRecorderV236 as restore,
  createXenoTrialsReplayPlayerV232 as playerFor, normalizeXenoTrialsReplayV232 as normalize,
  hashXenoTrialsReplayStateV232 as hash, verifyXenoTrialsReplayV232 as verify } from '../src/xeno-trials-replay-v232.js';

// Native deterministic controls only: no HP, resources, positions, brain, RNG,
// clock, or snapshot injection. Re-sealed corrupt files below are explicitly
// malicious fixtures, not claims of legitimate play.
const dt = 1 / 120;
const matchFor = () => create({ playerId: 'warrior', opponentId: 'runner', seed: 236,
  roundSeconds: 15, roundsToWin: 1, introSeconds: 0, holdRoundTransition: true });
const advance = (match, recorder, p1 = {}, p2 = {}) => {
  assert.equal(recorder.beforeStep(match, dt, p1, p2), true);
  step(match, dt, p1, p2); assert.equal(recorder.afterStep(match), true);
};
const controls = tick => [{ right: tick % 180 < 110, light: tick % 61 === 0, heavy: tick % 139 === 0,
  jump: tick % 281 === 0 }, { left: tick % 217 < 100, guard: tick % 89 > 50, heavy: tick % 127 === 0 }];
const setPause = (match, recorder, value) => {
  assert.equal(pause(match, value), true); assert.equal(recorder.recordPause(match, value), true);
};
const sorted = value => Array.isArray(value) ? value.map(sorted) : value !== null && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])])) : value;
function resealReplayV236(replay) {
  replay.id = 'xtr232-' + createHash('sha256').update(JSON.stringify(sorted([
    replay.sourceHash, replay.config, replay.runs, replay.checks, replay.finalHash,
  ]))).digest('hex').slice(0, 24);
  return replay;
}

test('nonstopping capture returns a detached verified archive and keeps both input streams live', () => {
  const match = matchFor(), recorder = recorderFor(match); assert.ok(recorder);
  assert.equal(recorder.capture(), null);
  for (let tick = 0; tick < 341; tick++) advance(match, recorder, ...controls(tick));
  const prefix = recorder.capture(), frozen = JSON.stringify(prefix);
  assert.ok(prefix); assert.equal(recorder.getState().active, true); assert.equal(verify(prefix).valid, true);
  for (let tick = 341; tick < 900; tick++) advance(match, recorder, ...controls(tick));
  const final = recorder.finish(); assert.ok(final);
  assert.equal(JSON.stringify(prefix), frozen); assert.equal(recorder.getState().active, false);
  assert.equal(final.finalHash, hash(match)); assert.equal(verify(final).valid, true);
  assert.ok(final.operations > prefix.operations); assert.equal(recorder.capture(), null);
});

test('a resumed recorder preserves the exact prefix and produces the same final archive after native continuation', () => {
  const match = matchFor(), recorder = recorderFor(match);
  for (let tick = 0; tick < 187; tick++) advance(match, recorder, ...controls(tick));
  recorder.capture();
  for (let tick = 187; tick < 411; tick++) advance(match, recorder, ...controls(tick));
  setPause(match, recorder, true);
  for (const side of ['player', 'opponent']) {
    assert.equal(release(match, side, { light: true, interact: true }), true);
    assert.equal(recorder.recordRelease(match, side, { light: true, interact: true }), true);
  }
  const prefix = recorder.capture(), live = restore(prefix); assert.ok(live);
  assert.equal(hash(live.match), hash(match)); assert.equal(live.match.paused, true);
  assert.deepEqual(live.recorder.capture(), prefix);
  setPause(match, recorder, false); setPause(live.match, live.recorder, false);
  for (let tick = 411; tick < 1220 && !match.result; tick++) {
    advance(match, recorder, ...controls(tick)); advance(live.match, live.recorder, ...controls(tick));
  }
  assert.equal(hash(live.match), hash(match)); assert.deepEqual(live.recorder.finish(), recorder.finish());
  assert.equal(live.match.replayV232, undefined); assert.equal(live.match.result?.replayV232, undefined);
});

test('capturing an unfinished operation cannot truncate or replace the recorder', () => {
  const match = matchFor(), recorder = recorderFor(match);
  assert.equal(recorder.beforeStep(match, dt, { right: true }, { left: true }), true);
  assert.equal(recorder.capture(match), null); assert.equal(recorder.getState().active, true);
  step(match, dt, { right: true }, { left: true }); assert.equal(recorder.afterStep(match), true);
  assert.ok(recorder.capture(match)); assert.equal(recorder.capture(structuredClone(match)), null);
  assert.equal(recorder.getState().active, true); assert.ok(recorder.finish(match));
});

test('live reconstruction retains a native projectile in flight, its timing and its eventual contact', () => {
  const match = create({ playerId: 'spitter', opponentId: 'queen', seed: 236,
    roundSeconds: 180, roundsToWin: 1, introSeconds: 0 }), recorder = recorderFor(match);
  for (let tick = 0; tick < 80 && !match.projectiles.length; tick++)
    advance(match, recorder, { special: tick === 0 }, {});
  assert.equal(match.projectiles.length, 1); assert.equal(match.projectiles[0].style, 'acid');
  const prefix = recorder.capture(), live = restore(prefix); assert.ok(live);
  assert.deepEqual(live.match.projectiles, match.projectiles);
  for (let tick = 0; tick < 250; tick++) {
    advance(match, recorder, {}, { left: true }); advance(live.match, live.recorder, {}, { left: true });
  }
  assert.equal(hash(live.match), hash(match)); assert.ok(match.fighters[0].stats.hits > 0);
  assert.deepEqual(live.recorder.finish(), recorder.finish());
});

test('self-consistent malicious hashes, false ticks and illegal lifecycle operations cannot become a live match', () => {
  const match = matchFor(), recorder = recorderFor(match);
  for (let tick = 0; tick < 90; tick++) advance(match, recorder, ...controls(tick));
  const good = recorder.capture(); assert.ok(restore(good));
  const corruptHash = structuredClone(good);
  corruptHash.finalHash = '0'.repeat(64); corruptHash.checks.at(-1)[1] = corruptHash.finalHash;
  resealReplayV236(corruptHash); assert.ok(normalize(corruptHash)); assert.equal(restore(corruptHash), null);
  const ticks = structuredClone(good); ticks.ticks++;
  assert.ok(normalize(ticks)); assert.equal(restore(ticks), null);
  const lifecycle = structuredClone(good);
  lifecycle.runs.push(['round']); lifecycle.operations++; lifecycle.checks.at(-1)[0]++;
  resealReplayV236(lifecycle); assert.ok(normalize(lifecycle)); assert.equal(restore(lifecycle), null);
});

test('terminal archives and old native source identities remain viewer records and cannot resume live', () => {
  // The one-HP setup is an existing admitted match rule, not a state mutation.
  const match = create({ ...matchFor().config, rulesV119: { initialHp: 1 } }), recorder = recorderFor(match);
  for (let tick = 0; tick < 2500 && !match.result; tick++)
    advance(match, recorder, { right: true, light: tick % 90 === 0 }, { left: true });
  assert.ok(match.result); const complete = recorder.finish(); assert.equal(complete.complete, true);
  assert.equal(restore(complete), null); assert.equal(verify(complete).valid, true);
  const viewer = playerFor(complete); assert.equal(viewer.seek(complete.operations), true);
  assert.equal(viewer.getVerdict().rewardEligible, false);
  const old = structuredClone(complete); old.sourceHash = 'f'.repeat(64);
  assert.equal(normalize(old), null); assert.equal(restore(old), null);
  assert.equal(restore(match), null);
});
