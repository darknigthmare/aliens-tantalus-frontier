import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as release,
  getXenoTrialsSnapshotV96 as snapshot } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, createXenoTrialsReplayPlayerV232 as viewerFor,
  restoreXenoTrialsReplayPositionV237 as restorePosition, normalizeXenoTrialsReplayV232 as normalize,
  hashXenoTrialsReplayStateV232 as hash, getXenoTrialsReplayArchiveStatusV237 as archiveStatus,
  clearXenoTrialsReplayArchiveV237 as clearArchive, appendXenoTrialsReplayV232 as appendArchive,
  listXenoTrialsReplaysV232 as listArchive, XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as REPLAY_KEY,
  XENO_TRIALS_REPLAY_LIMITS_V232 as REPLAY_LIMITS } from '../src/xeno-trials-replay-v232.js';
import { createXenoTrialsReplayTakeoverV237 as takeover, XENO_TRIALS_REPLAY_TAKEOVER_V237 } from '../src/xeno-trials-replay-takeover-v237.js';
import { createXenoTrialsPracticeV207 as practiceFor } from '../src/xeno-trials-practice-v207.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsBodyGapV105 as bodyGap } from '../src/xeno-trials-geometry-v105.js';
import { buildXenoTrialsCoopConfigV235 } from '../src/xeno-trials-coop-ui-v235.js';

const dt = 1 / 120, ownerId = 'takeover237-owner';
// Declared ownership fixtures grant Spitter/Queen only where a projectile case
// needs those existing identities. Native HP, meter, positions, AI, results and
// contact events are never injected. Re-sealed corrupt archives are refusal data.
const profileFor = (...additional) => ({ ...createXenoTrialsProgressV96(),
  unlocked: [...new Set([...createXenoTrialsProgressV96().unlocked, ...additional])] });
const copy = value => JSON.parse(JSON.stringify(value));
function configFor({ playerId = 'warrior', opponentId = 'runner', playerVariant = null, opponentVariant = null,
  controls = 'local', introSeconds = 0, roundSeconds = 60, roundsToWin = 1, ...extra } = {}) {
  return { playerId, opponentId, playerVariant, opponentVariant, stageId: 'containment-deck',
    factionId: 'hive', difficulty: 'easy', seed: 237, introSeconds, roundSeconds, roundsToWin,
    holdRoundTransition: true, matchId: 'exhibition-v237-takeover', ...extra,
    exhibitionV232: { mode: 'duel', assists: false, controls,
      playerTeam: [{ id: playerId, variant: playerVariant }],
      opponentTeam: [{ id: opponentId, variant: opponentVariant }], ...extra.exhibitionV232 } };
}
const inputs = tick => [{ right: tick < 70, light: tick > 90 && tick % 81 === 0,
  heavy: tick > 90 && tick % 157 === 0 }, {}];
const nativeHeavyPressure = (tick, match) => {
  const [player, target] = match.fighters;
  if (bodyGap(player, target) > 8) return [player.x < target.x ? { right: true } : { left: true }, {}];
  return [!player.attack && player.stun <= 0 && !player.previousInput.heavy ? { heavy: true } : {}, {}];
};
function recorded({ config = configFor(), calls = 360, controls = inputs, at = [] } = {}) {
  const match = create(config), recorder = recorderFor(match), points = new Map(); assert.ok(recorder);
  if (at.includes(0)) points.set(0, snapshot(match));
  for (let i = 0; i < calls && !match.result; i++) {
    const [p1, requested] = controls(i, match), p2 = match.config.exhibitionV232?.controls === 'cpu' ? null : requested;
    assert.equal(recorder.beforeStep(match, dt, p1, p2), true);
    step(match, dt, p1, p2); assert.equal(recorder.afterStep(match), true);
    const position = recorder.getState().operations;
    if (at.includes(position)) points.set(position, snapshot(match));
  }
  const replay = recorder.finish(); assert.ok(replay); return { match, replay, points };
}
const sorted = value => Array.isArray(value) ? value.map(sorted) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])])) : value;
function reseal(value) {
  value.id = 'xtr232-' + createHash('sha256').update(JSON.stringify(sorted([
    value.sourceHash, value.config, value.runs, value.checks, value.finalHash,
  ]))).digest('hex').slice(0, 24); return value;
}

test('a live takeover between recorded checks equals the independently captured native state', () => {
  const { replay, points } = recorded({ at: [137] }), profile = profileFor(), before = copy(profile), source = copy(replay);
  assert.ok(!replay.checks.some(([position]) => position === 137));
  const fork = takeover(replay, 137, profile, { ownerId }); assert.ok(fork);
  assert.deepEqual(fork.match, points.get(137)); assert.equal(fork.provenance.sourceStateHash, hash(points.get(137)));
  assert.equal(fork.provenance.position, 137); assert.equal(fork.provenance.ownerId, ownerId);
  assert.equal(fork.provenance.rewardEligible, false); assert.equal(fork.provenance.sourceReplayReadOnly, true);
  assert.deepEqual(profile, before); assert.deepEqual(replay, source);
  assert.equal(fork.match.replayV232, undefined); assert.equal(fork.match.result, null);
});

test('a completed source replay may fork an earlier living active point but never its terminal verdict', () => {
  const { replay, match, points } = recorded({ config: configFor({ roundSeconds: 120 }), calls: 5000,
    controls: nativeHeavyPressure, at: [120] });
  assert.equal(replay.complete, true); assert.equal(match.phase, 'match-over');
  const fork = takeover(replay, 120, profileFor(), { ownerId }); assert.ok(fork);
  assert.deepEqual(fork.match, points.get(120)); assert.equal(fork.match.result, null);
  assert.equal(takeover(replay, replay.operations, profileFor(), { ownerId }), null);
  assert.equal(restorePosition(replay, replay.operations), null);
});

test('a forged later native hash cannot be hidden by requesting an honest earlier prefix', () => {
  const { replay } = recorded({ at: [50] }), bad = copy(replay);
  bad.finalHash = '0'.repeat(64); bad.checks.at(-1)[1] = bad.finalHash; reseal(bad);
  assert.ok(normalize(bad)); assert.equal(takeover(bad, 50, profileFor(), { ownerId }), null);
  assert.equal(restorePosition(bad, 50), null);
});

test('changing controls after a desired point also fails complete source verification', () => {
  const { replay } = recorded({ calls: 500, controls: () => [{}, {}] }), bad = copy(replay);
  // Re-sealed malicious fixture: no state or event injection is used in a win.
  assert.ok(bad.runs[0][0] > 400); const original = bad.runs[0];
  bad.runs = [[300, original[1], original[2], original[3]], [200, original[1], 2, original[3]]]; reseal(bad);
  assert.ok(normalize(bad)); assert.equal(takeover(bad, 100, profileFor(), { ownerId }), null);
});

test('malformed, negative, fractional, excessive and unknown operation points fail closed', () => {
  const { replay } = recorded({ calls: 60 });
  for (const position of [-1, .5, 61, NaN, Infinity, '20', null, undefined]) {
    assert.equal(restorePosition(replay, position), null);
    assert.equal(takeover(replay, position, profileFor(), { ownerId }), null);
  }
  assert.ok(takeover(replay, 0, profileFor(), { ownerId }));
});

test('native mid-attack and in-flight projectile state survive the fork and ordinary pause/release', () => {
  let selected = null, sourceState = null;
  const { replay } = recorded({ config: configFor({ playerId: 'spitter', opponentId: 'queen', roundSeconds: 120 }),
    calls: 100, controls: (tick, match) => {
      if (selected === null && match.projectiles.length) { selected = tick; sourceState = snapshot(match); }
      return [{ special: tick === 0 }, {}];
    } });
  assert.ok(selected > 0); assert.ok(sourceState.projectiles.length > 0);
  const fork = takeover(replay, selected, profileFor('spitter', 'queen'), { ownerId, behavior: 'idle' });
  assert.ok(fork); assert.deepEqual(fork.match, sourceState);
  const projectiles = copy(fork.match.projectiles), hp = fork.match.fighters.map(fighter => fighter.hp);
  assert.equal(pause(fork.match, true), true); release(fork.match, 'player', {}); release(fork.match, 'opponent', {});
  assert.deepEqual(fork.match.projectiles, projectiles); assert.deepEqual(fork.match.fighters.map(fighter => fighter.hp), hp);
  const practice = practiceFor('sandbox', fork.match, fork.sandboxSettings); assert.ok(practice);
  assert.equal(pause(fork.match, false), true);
  for (let tick = 0; tick < 180; tick++) {
    const input = {}; step(fork.match, dt, input, practice.opponentInput(input)); practice.observe(input, true);
  }
  assert.ok(fork.match.fighters[0].stats.hits > sourceState.fighters[0].stats.hits);
});

test('sandbox observer creation does not refill earned meter, HP or resources at a native contact point', () => {
  const { replay, points } = recorded({ calls: 600, controls: nativeHeavyPressure, at: [500] }), fork = takeover(replay, 500, profileFor(), { ownerId });
  assert.ok(fork); assert.ok(fork.match.fighters[0].stats.hits > 0);
  assert.ok(fork.match.fighters[0].superMeterV148 > 0 && fork.match.fighters[0].superMeterV148 < 100);
  const before = hash(fork.match), practice = practiceFor('sandbox', fork.match, fork.sandboxSettings);
  assert.ok(practice); assert.equal(hash(fork.match), before); assert.equal(before, hash(points.get(500)));
  assert.equal(fork.sandboxSettings.readySupers, false);
  assert.equal(practice.view().sandbox, true); assert.equal(practice.view().state, 'active');
});

test('new player controls actually change a fork while the source archive and viewer remain read-only', () => {
  const { replay, points } = recorded({ controls: () => [{}, {}], at: [80] }), source = copy(replay);
  const fork = takeover(replay, 80, profileFor(), { ownerId, behavior: 'idle' }), viewer = viewerFor(replay);
  assert.ok(fork); assert.ok(viewer.seek(80)); const originalX = fork.match.fighters[0].x;
  const practice = practiceFor('sandbox', fork.match, fork.sandboxSettings);
  for (let i = 0; i < 30; i++) {
    const input = { left: true }; step(fork.match, dt, input, practice.opponentInput(input)); practice.observe(input, true);
  }
  assert.ok(fork.match.fighters[0].x < originalX - 20); assert.equal(viewer.getDigest(), hash(points.get(80)));
  assert.deepEqual(replay, source); assert.equal(viewer.getState().replayV232.readOnly, true);
});

test('CPU-source and local-source ordinary duels both admit deterministic free practice forks', () => {
  for (const controls of ['cpu', 'local']) {
    const { replay } = recorded({ config: configFor({ controls }), calls: 50 });
    const fork = takeover(replay, 25, profileFor(), { ownerId }); assert.ok(fork);
    assert.equal(fork.provenance.sourceControlMode, controls); assert.equal(fork.match.tick, 25);
  }
});

test('archetype variant and the active round clock remain native even outside ordinary sandbox duration choices', () => {
  const { replay, points } = recorded({ config: configFor({ playerId: 'arachnoid', playerVariant: 'purple', roundSeconds: 75 }),
    calls: 100, at: [73] }), fork = takeover(replay, 73, profileFor(), { ownerId });
  assert.ok(fork); assert.equal(fork.match.fighters[0].variant, 'purple'); assert.equal(fork.match.config.roundSeconds, 75);
  assert.deepEqual(fork.match, points.get(73)); assert.ok(practiceFor('sandbox', fork.match, fork.sandboxSettings));
});

test('ownership and active owner identity are required independently of a structurally valid replay', () => {
  const { replay } = recorded();
  for (const profile of [{ unlocked: ['warrior'] }, { unlocked: ['runner'] }, { unlocked: [] }, {},
    { ...profileFor(), pending: { id: 'paid-evaluation' } }]) assert.equal(takeover(replay, 50, profile, { ownerId }), null);
  for (const owner of ['', null, 237, 'bad owner', '../escape', 'a'.repeat(161)])
    assert.equal(takeover(replay, 50, profileFor(), { ownerId: owner }), null);
});

test('takeover offers only real existing dummy behaviors without accepting resource or configuration overrides', () => {
  const { replay } = recorded({ calls: 70 });
  for (const behavior of XENO_TRIALS_REPLAY_TAKEOVER_V237.behaviors) {
    const fork = takeover(replay, 60, profileFor(), { ownerId, behavior, readySupers: true, hp: 9999 });
    assert.ok(fork); assert.equal(fork.sandboxSettings.behavior, behavior); assert.equal(fork.sandboxSettings.readySupers, false);
  }
  for (const behavior of ['recording', 'invincible', 'replay', null, 237])
    assert.equal(takeover(replay, 60, profileFor(), { ownerId, behavior }), null);
});

test('ordinary unextended recordings, native tag teams and clashes cannot become an unauthorized sandbox fork', () => {
  const native = recorded({ config: { playerId: 'warrior', opponentId: 'runner', seed: 237, introSeconds: 0 }, calls: 50 });
  assert.equal(takeover(native.replay, 10, profileFor(), { ownerId }), null);
  const tagConfig = configFor({ exhibitionV232: { mode: 'tag', assists: true,
    playerTeam: [{ id: 'warrior', variant: null }, { id: 'runner', variant: null }],
    opponentTeam: [{ id: 'runner', variant: null }, { id: 'warrior', variant: null }] } });
  const tag = recorded({ config: tagConfig, calls: 50 }); assert.equal(takeover(tag.replay, 10, profileFor(), { ownerId }), null);
  const clash = recorded({ config: configFor({ exhibitionV232: { clashV233: { mode: 'timing' } } }), calls: 50 });
  assert.equal(takeover(clash.replay, 10, profileFor(), { ownerId }), null);
});

test('intro and between-round positions are refused while the next active native position is admissible', () => {
  const intro = recorded({ config: configFor({ introSeconds: .5 }), calls: 100 });
  assert.equal(takeover(intro.replay, 1, profileFor(), { ownerId }), null);
  assert.ok(takeover(intro.replay, 90, profileFor(), { ownerId }));
  const round = recorded({ config: configFor({ roundSeconds: 15, roundsToWin: 2 }), calls: 2000, controls: () => [{}, {}] });
  assert.equal(round.match.phase, 'round-over'); assert.equal(round.replay.complete, false);
  assert.equal(takeover(round.replay, round.replay.operations, profileFor(), { ownerId }), null);
});

test('source identity, malformed raw snapshots and altered terminal metadata are never migrated into live control', () => {
  const { replay, match } = recorded({ calls: 80 });
  const old = copy(replay); old.sourceHash = '0'.repeat(64); const before = copy(old);
  assert.equal(takeover(old, 50, profileFor(), { ownerId }), null); assert.deepEqual(old, before);
  assert.equal(takeover(snapshot(match), 50, profileFor(), { ownerId }), null);
  const fake = copy(replay); fake.ticks++; assert.equal(takeover(fake, 50, profileFor(), { ownerId }), null);
});

test('a valid two-owner cooperative transcript remains resumable only by its own cooperative adapter', () => {
  const profile = profileFor(), config = buildXenoTrialsCoopConfigV235({ player: 'warrior::', partner: 'runner::',
    protocolId: 'xth180-incoming-1', seed: 237 }, profile);
  assert.ok(config); const { replay } = recorded({ config, calls: 60, controls: () => [{}, {}] });
  assert.ok(normalize(replay)); assert.ok(restorePosition(replay, 30));
  assert.equal(takeover(replay, 30, profile, { ownerId }), null);
});

test('a recorded active pause is rebuilt exactly without clearing its native attack or inventing resources', () => {
  const match = create(configFor({ playerId: 'spitter', opponentId: 'queen' })), recorder = recorderFor(match);
  for (let i = 0; i < 12; i++) {
    const a = { special: i === 0 }; recorder.beforeStep(match, dt, a, {}); step(match, dt, a, {}); recorder.afterStep(match);
  }
  assert.ok(match.fighters[0].attack); assert.equal(pause(match, true), true); recorder.recordPause(match, true);
  release(match, 'player', {}); recorder.recordRelease(match, 'player', {});
  const source = recorder.finish(), expected = snapshot(match), fork = takeover(source, source.operations,
    profileFor('spitter', 'queen'), { ownerId });
  assert.ok(fork); assert.deepEqual(fork.match, expected); assert.equal(fork.match.paused, true);
  assert.ok(fork.match.fighters[0].attack); assert.equal(hash(fork.match), fork.provenance.sourceStateHash);
  assert.ok(practiceFor('sandbox', fork.match, fork.sandboxSettings));
});

function archiveStorage(raw) {
  // Declared independent storage sentinels; none is passed as native gameplay.
  const values = new Map([['atf-save', 'campaign-preserved'],
    ['atf:xeno-trials:standalone:v1', 'profile-preserved'],
    ['atf:xeno-trials:coop-checkpoints:v236', 'checkpoint-preserved']]);
  if (raw !== undefined) values.set(REPLAY_KEY, raw);
  const storage = { values, writes: [], removals: [], failRemove: false, failWrite: false,
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { if (this.failWrite) throw Error('quota'); this.writes.push(key); values.set(key, value); },
    removeItem(key) { if (this.failRemove) throw Error('access denied'); this.removals.push(key); values.delete(key); } };
  return storage;
}
function preservedOtherSlots(storage) {
  assert.equal(storage.getItem('atf-save'), 'campaign-preserved');
  assert.equal(storage.getItem('atf:xeno-trials:standalone:v1'), 'profile-preserved');
  assert.equal(storage.getItem('atf:xeno-trials:coop-checkpoints:v236'), 'checkpoint-preserved');
  assert.ok(storage.writes.every(key => key === REPLAY_KEY)); assert.ok(storage.removals.every(key => key === REPLAY_KEY));
}
const archiveBytes = rows => JSON.stringify({ version: 232, replays: rows }, null, 3);
function foreignSource(replay) { const old = copy(replay); old.sourceHash = '0'.repeat(64); return reseal(old); }

test('a foreign-source replay blocks new recording and keeps the exact previous archive bytes', () => {
  const { replay } = recorded({ calls: 40 }), old = foreignSource(replay), raw = archiveBytes([old]), storage = archiveStorage(raw);
  assert.equal(normalize(old), null);
  assert.deepEqual(archiveStatus(storage), { version: 237, status: 'blocked', issue: 'archive-source',
    compatibleCount: 0, blockedCount: 1, totalCount: 1, canAppend: false, canClear: true });
  assert.deepEqual(appendArchive(storage, replay), { saved: false, issue: 'archive-source' });
  assert.equal(storage.getItem(REPLAY_KEY), raw); assert.deepEqual(storage.writes, []); assert.deepEqual(storage.removals, []);
  assert.deepEqual(listArchive(storage), []); preservedOtherSlots(storage);
});

test('unreadable JSON, unknown wrappers and oversized archives refuse replacement without a write', () => {
  const { replay } = recorded({ calls: 30 });
  for (const raw of ['{broken', 'null', '[]', JSON.stringify({ version: 231, replays: [] }),
    JSON.stringify({ version: 232, replays: [], snapshot: {} }),
    'x'.repeat(REPLAY_LIMITS.bytes * REPLAY_LIMITS.stored + 1025)]) {
    const storage = archiveStorage(raw), status = archiveStatus(storage);
    assert.equal(status.status, 'blocked'); assert.equal(status.issue, 'archive-invalid'); assert.equal(status.canAppend, false);
    assert.equal(status.totalCount, null); assert.equal(status.blockedCount, null);
    assert.deepEqual(appendArchive(storage, replay), { saved: false, issue: 'archive-invalid' });
    assert.equal(storage.getItem(REPLAY_KEY), raw); assert.deepEqual(storage.writes, []); preservedOtherSlots(storage);
  }
});

test('a mixed compatible and foreign archive is preserved in full rather than partly rewritten', () => {
  const { replay } = recorded({ calls: 30 }), old = foreignSource(replay), raw = archiveBytes([replay, old]), storage = archiveStorage(raw);
  const status = archiveStatus(storage);
  assert.equal(status.compatibleCount, 1); assert.equal(status.blockedCount, 1); assert.equal(status.totalCount, 2);
  assert.equal(status.status, 'blocked'); assert.equal(status.issue, 'archive-source');
  assert.deepEqual(appendArchive(storage, replay), { saved: false, issue: 'archive-source' });
  assert.equal(storage.getItem(REPLAY_KEY), raw); assert.deepEqual(storage.writes, []); preservedOtherSlots(storage);
});

test('corrupt current entries block the entire archive while status reports only bounded counts', () => {
  const { replay } = recorded({ calls: 30 }), bad = copy(replay); bad.runs[0][2] = -1;
  const raw = archiveBytes([replay, bad]), storage = archiveStorage(raw), status = archiveStatus(storage);
  assert.equal(status.status, 'blocked'); assert.equal(status.issue, 'archive-invalid');
  assert.equal(status.compatibleCount, 1); assert.equal(status.blockedCount, 1); assert.equal(status.totalCount, 2);
  assert.equal(Object.hasOwn(status, 'replays'), false); assert.equal(Object.hasOwn(status, 'raw'), false);
  assert.deepEqual(appendArchive(storage, replay), { saved: false, issue: 'archive-invalid' });
  assert.equal(storage.getItem(REPLAY_KEY), raw); assert.deepEqual(storage.writes, []); preservedOtherSlots(storage);
});

test('explicit recovery clears the replay key alone and only then permits a fresh current recording', () => {
  const { replay } = recorded({ calls: 30 }), raw = archiveBytes([foreignSource(replay)]), storage = archiveStorage(raw);
  assert.equal(storage.getItem(REPLAY_KEY), raw); assert.deepEqual(storage.removals, []);
  assert.deepEqual(clearArchive(storage), { cleared: true, issue: null, count: 1 });
  assert.equal(storage.getItem(REPLAY_KEY), null); assert.deepEqual(storage.removals, [REPLAY_KEY]);
  assert.equal(archiveStatus(storage).status, 'empty'); assert.equal(appendArchive(storage, replay).saved, true);
  assert.deepEqual(listArchive(storage), [replay]); preservedOtherSlots(storage);
  const invalid = archiveStorage('{broken'); assert.equal(clearArchive(invalid).cleared, true); preservedOtherSlots(invalid);
});

test('failed explicit clearing and failed reads preserve all existing slots for retry', () => {
  const { replay } = recorded({ calls: 30 }), raw = archiveBytes([foreignSource(replay)]), storage = archiveStorage(raw);
  storage.failRemove = true; assert.deepEqual(clearArchive(storage), { cleared: false, issue: 'storage-unavailable', count: 1 });
  assert.equal(storage.getItem(REPLAY_KEY), raw); assert.deepEqual(storage.removals, []); preservedOtherSlots(storage);
  storage.failRemove = false; assert.equal(clearArchive(storage).cleared, true);
  const denied = { removals: 0, getItem() { throw Error('access denied'); }, removeItem() { this.removals++; } };
  assert.equal(archiveStatus(denied).status, 'unavailable'); assert.deepEqual(appendArchive(denied, replay), { saved: false, issue: 'storage-unavailable' });
  assert.deepEqual(clearArchive(denied), { cleared: false, issue: 'storage-unavailable', count: null }); assert.equal(denied.removals, 0);
});

test('a stale recovery action refuses to erase a current valid or already empty archive', () => {
  const { replay } = recorded({ calls: 30 }), storage = archiveStorage(archiveBytes([foreignSource(replay)]));
  assert.equal(archiveStatus(storage).canClear, true);
  // Declared second-tab replacement fixture between rendering and user action.
  const current = archiveBytes([replay]); storage.values.set(REPLAY_KEY, current);
  assert.deepEqual(clearArchive(storage), { cleared: false, issue: 'archive-not-blocked', count: 0 });
  assert.equal(storage.getItem(REPLAY_KEY), current); assert.deepEqual(storage.removals, []);
  storage.values.delete(REPLAY_KEY); assert.deepEqual(clearArchive(storage), { cleared: false, issue: 'archive-not-blocked', count: 0 });
  preservedOtherSlots(storage);
});

test('current compatible recordings retain four-record eviction and failed writes leave their prior archive intact', () => {
  const storage = archiveStorage(); assert.equal(archiveStatus(storage).status, 'empty');
  for (let seed = 1; seed <= 6; seed++) {
    const { replay } = recorded({ config: configFor({ seed }), calls: 20 });
    assert.equal(appendArchive(storage, replay).saved, true);
  }
  assert.deepEqual(listArchive(storage).map(row => row.config.seed), [6, 5, 4, 3]);
  const ready = archiveStatus(storage); assert.equal(ready.status, 'ready'); assert.equal(ready.compatibleCount, 4);
  assert.equal(ready.blockedCount, 0); assert.equal(ready.canClear, false);
  const previous = storage.getItem(REPLAY_KEY), { replay } = recorded({ config: configFor({ seed: 7 }), calls: 20 });
  storage.failWrite = true; assert.deepEqual(appendArchive(storage, replay), { saved: false, issue: 'storage-unavailable' });
  assert.equal(storage.getItem(REPLAY_KEY), previous); preservedOtherSlots(storage);
});
