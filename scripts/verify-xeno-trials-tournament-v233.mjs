import assert from 'node:assert/strict';
import test from 'node:test';
import { XENO_TRIALS_FIGHTERS_V96 as FIGHTERS } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsSimulationPowerV227 as power } from '../src/xeno-trials-power-v227.js';
import { createXenoTrialsProgressV96, beginXenoTrialsV96, settleXenoTrialsV96, checkpointXenoTrialsDuelV197 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, nextXenoTrialsRoundV96, getXenoTrialsSnapshotV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232, verifyXenoTrialsReplayV232, hashXenoTrialsReplayStateV232,
  XENO_TRIALS_REPLAY_STORAGE_KEY_V232 } from '../src/xeno-trials-replay-v232.js';
import { XENO_TRIALS_TOURNAMENT_STORAGE_KEY_V233 as KEY, XENO_TRIALS_TOURNAMENT_LIMITS_V233 as LIMITS,
  getXenoTrialsTournamentCatalogV233, createXenoTrialsTournamentSessionV233, normalizeXenoTrialsTournamentSessionV233,
  getXenoTrialsTournamentBracketV233, getNextXenoTrialsTournamentBoutConfigV233, beginXenoTrialsTournamentBoutV233,
  settleXenoTrialsTournamentBoutV233, abandonXenoTrialsTournamentSessionV233, listXenoTrialsTournamentSessionsV233,
  loadXenoTrialsTournamentSessionV233, saveXenoTrialsTournamentSessionV233, deleteXenoTrialsTournamentSessionV233,
  renderXenoTrialsTournamentV233, renderXenoTrialsTournamentSetupV233 } from '../src/xeno-trials-tournament-v233.js';

const clone = value => JSON.parse(JSON.stringify(value));
const options = { ownerId: 'campaign:2026-11-28T00:00:00.000Z' };
const playerId = 'import-xeno-titan-queen-nolegs';
const identity = id => ({ id, variant: FIGHTERS.find(fighter => fighter.id === id)?.variants[0] || null });
const selection = patch => ({ playerId, playerVariant: null, seed: 234, difficulty: 'easy',
  stageIds: ['containment-deck', 'reactor-ring', 'hive-vault'], roundsToWin: 1, roundSeconds: 30, record: true,
  opponents: ['afe2-spider', 'afe2-huntsman', 'runner', 'albino-runner', 'synth-sniper', 'synth-guard', 'synth-trooper'].map(identity), ...patch });
function profileFixture() {
  const profile = createXenoTrialsProgressV96(); profile.unlocked.push(playerId);
  return beginXenoTrialsV96(profile, { playerId: 'warrior', opponentId: 'runner' }).state;
}
function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
// Real native buttons and CPU. No injected HP, positions, damage, timers,
// snapshots, CPU decisions or results. The fixture explicitly owns the Titan
// adaptation; it keeps a real pending campaign ticket throughout the tournament.
function play(bout, { replay = false, idle = false } = {}) {
  const match = createXenoTrialsMatchV96(bout.config);
  const recorder = replay ? createXenoTrialsReplayRecorderV232(match) : null;
  if (replay) assert.ok(recorder);
  for (let index = 0; index < 30000 && !match.result; index++) {
    if (match.phase === 'round-over') {
      assert.equal(nextXenoTrialsRoundV96(match), true);
      if (recorder) assert.equal(recorder.recordRoundTransition(match), true);
    }
    const [player, opponent] = match.fighters;
    const controls = idle ? {} : { right: player.x < opponent.x, left: player.x > opponent.x,
      light: index % 50 < 2, heavy: index % 85 < 2, special: index % 300 < 2, super: index % 900 < 2 };
    if (recorder) assert.equal(recorder.beforeStep(match, 1 / 120, controls, null), true);
    stepXenoTrialsMatchV96(match, 1 / 120, controls);
    if (recorder) assert.equal(recorder.afterStep(match), true);
  }
  assert.ok(match.result, 'native bout must reach a final result');
  assert.ok(match.ai.decisions > 0, 'the actual CPU brain must have acted');
  assert.equal(match.opponentInputSourceV163, 'cpu');
  const recording = recorder?.finish(match) || null;
  if (recorder) assert.ok(recording);
  return { match, recording };
}

test('eight entries admit owned exact variants and seven distinct roster CPU models', () => {
  const profile = profileFixture(), original = JSON.stringify(profile);
  const session = createXenoTrialsTournamentSessionV233(selection(), profile, options); assert.ok(session);
  assert.equal(session.entries.length, 8); assert.equal(new Set(session.entries.map(entry => entry.id)).size, 8);
  assert.ok(session.entries.slice(1).some(entry => !profile.unlocked.includes(entry.id)));
  assert.equal(getXenoTrialsTournamentCatalogV233(profile).some(entry => entry.id === 'afe2-spider'), false);
  assert.equal(getXenoTrialsTournamentCatalogV233(profile, { cpu: true }).some(entry => entry.id === 'afe2-spider'), true);
  for (const patch of [{ playerId: 'afe2-spider' }, { playerVariant: 'purple' }, { seed: 0 }, { seed: '233' },
    { difficulty: 'nightmare' }, { stageIds: [] }, { stageIds: ['absent'] }, { stageIds: ['hive-vault', 'hive-vault'] },
    { roundsToWin: 4 }, { roundSeconds: 14 }, { record: 'yes' }, { opponents: [identity('runner')] },
    { opponents: Array(7).fill(identity('runner')) },
    { opponents: [identity('mire-v210-facehugger'), ...selection().opponents.slice(1)] }])
    assert.equal(createXenoTrialsTournamentSessionV233(selection(patch), profile, options), null, JSON.stringify(patch));
  const purple = createXenoTrialsTournamentSessionV233(selection({ playerId: 'arachnoid', playerVariant: 'purple' }), profile, options);
  assert.equal(purple.entries[0].variant, 'purple');
  assert.equal(JSON.stringify(profile), original);
});

test('seeded draw and simulated branches are deterministic and never claim played receipts', () => {
  const profile = profileFixture(), supplied = selection(); delete supplied.opponents;
  const first = createXenoTrialsTournamentSessionV233(supplied, profile, options);
  const second = createXenoTrialsTournamentSessionV233(supplied, profile, options);
  assert.deepEqual(first.entries, second.entries);
  const bracket = getXenoTrialsTournamentBracketV233(first, profile, options);
  assert.deepEqual(bracket, getXenoTrialsTournamentBracketV233(second, profile, options));
  assert.equal(bracket.filter(node => node.kind === 'simulation').length, 4);
  assert.equal(bracket.filter(node => node.kind === 'ready').length, 1);
  assert.equal(bracket.find(node => node.id === 'final').kind, 'pending');
  assert.ok(bracket.filter(node => node.kind === 'simulation').every(node => node.result === null));
});

test('default CPU draw stays in the nearest roster power pool for each native difficulty', () => {
  const profile = profileFixture(), original = JSON.stringify(FIGHTERS);
  for (const [difficulty, poolSize] of [['easy', 12], ['normal', 24], ['hard', 36]]) {
    const supplied = selection({ playerId: 'warrior', difficulty }); delete supplied.opponents;
    const nearest = FIGHTERS.filter(fighter => fighter.id !== 'warrior')
      .map(fighter => ({ id: fighter.id, distance: Math.abs(power(fighter.id) - power('warrior')) }))
      .sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id)).slice(0, poolSize);
    const allowed = new Set(nearest.map(entry => entry.id));
    const first = createXenoTrialsTournamentSessionV233(supplied, profile, options);
    const second = createXenoTrialsTournamentSessionV233(supplied, profile, options);
    assert.deepEqual(first.entries, second.entries);
    assert.equal(first.entries.length, 8);
    assert.ok(first.entries.slice(1).every(entry => allowed.has(entry.id)));
    assert.ok(first.entries.slice(1).every(entry => Math.abs(power(entry.id) - power('warrior')) <= nearest.at(-1).distance));
    assert.equal(getNextXenoTrialsTournamentBoutConfigV233(first, profile, options).difficulty, difficulty);
  }
  assert.equal(JSON.stringify(FIGHTERS), original);
});

test('native quarter, semi and final win, survive reload, record normally and preserve the whole campaign profile', () => {
  const profile = profileFixture(), original = JSON.stringify(profile), storage = memoryStorage({ [XENO_TRIALS_REPLAY_STORAGE_KEY_V232]: 'existing replay archive' });
  let session = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, session, profile, options).saved, true);
  const ids = [], stages = [];
  for (let index = 0; index < 3; index++) {
    // New storage facade + serialized load is a real persistence round trip.
    session = loadXenoTrialsTournamentSessionV233(memoryStorage(Object.fromEntries(storage.data)), session.id, profile, options);
    const bout = beginXenoTrialsTournamentBoutV233(session, profile, options); assert.ok(bout); session = bout.session;
    assert.equal(saveXenoTrialsTournamentSessionV233(storage, session, profile, options).saved, true);
    assert.equal(bout.config.exhibitionV232.mode, 'duel'); assert.equal(bout.config.exhibitionV232.controls, 'cpu');
    for (const key of ['activityV119', 'tournamentV233', 'rewardEligible', 'replayV232']) assert.equal(Object.hasOwn(bout.config, key), false);
    ids.push(bout.config.matchId); stages.push(bout.config.stageId);
    const { match, recording } = play(bout, { replay: true });
    assert.equal(match.result.winner, 'player');
    const verified = verifyXenoTrialsReplayV232(recording); assert.equal(verified.valid, true, verified.issue);
    assert.equal(recording.complete, true); assert.equal(recording.config.matchId, bout.config.matchId);
    assert.equal(beginXenoTrialsV96(profile, bout.config).applied, false);
    assert.equal(settleXenoTrialsV96(profile, match.result).applied, false);
    assert.equal(checkpointXenoTrialsDuelV197(profile, getXenoTrialsSnapshotV96(match)).applied, false);
    const receipt = bout.signResult(match.result); assert.ok(receipt);
    assert.equal(settleXenoTrialsTournamentBoutV233(session, clone(receipt), profile, options).applied, false);
    const settled = settleXenoTrialsTournamentBoutV233(session, receipt, profile, options);
    assert.equal(settled.applied, true, settled.reason); session = settled.session;
    assert.equal(settleXenoTrialsTournamentBoutV233(session, receipt, profile, options).applied, false);
    assert.equal(saveXenoTrialsTournamentSessionV233(storage, session, profile, options).saved, true);
    assert.equal(JSON.stringify(profile), original);
  }
  assert.equal(new Set(ids).size, 3); assert.deepEqual(stages, selection().stageIds);
  assert.equal(session.status, 'won'); assert.equal(session.results.length, 3);
  assert.equal(getNextXenoTrialsTournamentBoutConfigV233(session, profile, options), null);
  const bracket = getXenoTrialsTournamentBracketV233(session, profile, options);
  assert.equal(bracket.filter(node => node.kind === 'played').length, 3);
  assert.equal(bracket.filter(node => node.kind === 'simulation').length, 4);
  assert.equal(bracket.at(-1).winner.entryId, 'player');
  assert.deepEqual(listXenoTrialsTournamentSessionsV233(storage, profile, options), [session]);
  assert.equal(storage.data.get(XENO_TRIALS_REPLAY_STORAGE_KEY_V232), 'existing replay archive');
  assert.deepEqual([...storage.data.keys()].sort(), [KEY, XENO_TRIALS_REPLAY_STORAGE_KEY_V232].sort());
});

test('active tournament snapshots cannot replace a matching legacy campaign checkpoint', () => {
  const profile = profileFixture(), original = JSON.stringify(profile);
  const session = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  const bout = beginXenoTrialsTournamentBoutV233(session, profile, options), match = createXenoTrialsMatchV96(bout.config);
  stepXenoTrialsMatchV96(match, .25, {});
  assert.equal(checkpointXenoTrialsDuelV197(profile, getXenoTrialsSnapshotV96(match)).applied, false);
  const matchingTicket = clone(profile);
  matchingTicket.pending.config = { ...matchingTicket.pending.config, ...bout.config, matchId: matchingTicket.pending.matchId };
  const matching = createXenoTrialsMatchV96({ ...bout.config, matchId: matchingTicket.pending.matchId });
  stepXenoTrialsMatchV96(matching, .25, {});
  assert.equal(checkpointXenoTrialsDuelV197(matchingTicket, getXenoTrialsSnapshotV96(matching)).applied, false);
  assert.equal(JSON.stringify(profile), original);
});

test('restarting an interrupted tour creates a fresh match identity and refuses previous, forged and replay results', () => {
  const profile = profileFixture(), initial = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  const first = beginXenoTrialsTournamentBoutV233(initial, profile, options), played = play(first);
  for (const patch of [{ matchId: 'another-match' }, { seed: 999 }, { replayV232: true }, { readOnly: true },
    { exhibitionV232: { ...first.config.exhibitionV232, controls: 'local' } }, { stageId: 'reactor-ring' }])
    assert.equal(first.signResult({ ...played.match.result, ...patch }), null);
  const receipt = first.signResult(played.match.result); assert.ok(receipt);
  assert.equal(first.signResult(played.match.result), null);
  const resumed = beginXenoTrialsTournamentBoutV233(clone(first.session), profile, options);
  assert.notEqual(resumed.config.matchId, first.config.matchId); assert.equal(resumed.config.seed, first.config.seed);
  assert.equal(resumed.config.opponentId, first.config.opponentId);
  assert.equal(resumed.config.stageId, first.config.stageId);
  assert.equal(settleXenoTrialsTournamentBoutV233(resumed.session, receipt, profile, options).reason, 'bout-mismatch');
  assert.equal(settleXenoTrialsTournamentBoutV233(first.session, { ...receipt, resultHash: 'forged' }, profile, options).applied, false);
  const second = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  assert.equal(settleXenoTrialsTournamentBoutV233(second, receipt, profile, options).applied, false);
  assert.equal(settleXenoTrialsTournamentBoutV233(first.session, receipt, profile, options).applied, true);
  assert.equal(settleXenoTrialsTournamentBoutV233(first.session, receipt, profile, options).applied, false);
});

test('loss closes the human path and remaining CPU branches remain explicit simulations', () => {
  const profile = profileFixture(), original = JSON.stringify(profile);
  const session = createXenoTrialsTournamentSessionV233(selection({ playerId: 'warrior', opponents: [identity(playerId), ...selection().opponents.slice(1)] }), profile, options);
  const bout = beginXenoTrialsTournamentBoutV233(session, profile, options);
  const { match } = play(bout, { idle: true }); assert.equal(match.result.winner, 'opponent');
  const settled = settleXenoTrialsTournamentBoutV233(bout.session, bout.signResult(match.result), profile, options);
  assert.equal(settled.applied, true); assert.equal(settled.session.status, 'lost');
  assert.equal(getNextXenoTrialsTournamentBoutConfigV233(settled.session, profile, options), null);
  const bracket = getXenoTrialsTournamentBracketV233(settled.session, profile, options);
  assert.equal(bracket.filter(node => node.kind === 'played').length, 1);
  assert.equal(bracket.filter(node => node.kind === 'simulation').length, 6);
  assert.ok(bracket.at(-1).winner); assert.notEqual(bracket.at(-1).winner.entryId, 'player');
  assert.equal(JSON.stringify(profile), original);
});

test('saved state reconstruction rejects skipped gates, reordered results, edits and borrowed ownership', () => {
  const profile = profileFixture(); let session = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  for (let index = 0; index < 2; index++) {
    const bout = beginXenoTrialsTournamentBoutV233(session, profile, options), { match } = play(bout);
    session = settleXenoTrialsTournamentBoutV233(bout.session, bout.signResult(match.result), profile, options).session;
  }
  assert.deepEqual(normalizeXenoTrialsTournamentSessionV233(clone(session), profile, options), session);
  const mutations = [value => value.results.reverse(), value => value.results[0].nodeId = 'final',
    value => value.results[0].result.stageId = 'hive-vault', value => value.results[0].resultHash = 'forged',
    value => value.attempt = 0, value => value.status = 'won', value => value.entries[1].variant = 'purple',
    value => value.entries[2] = clone(value.entries[1]), value => value.next = 'final',
    value => { value.results[0].result.seed = 99; value.results[0].resultHash = hashXenoTrialsReplayStateV232(value.results[0].result); }];
  for (const mutate of mutations) { const modified = clone(session); mutate(modified); assert.equal(normalizeXenoTrialsTournamentSessionV233(modified, profile, options), null); }
  assert.equal(normalizeXenoTrialsTournamentSessionV233(session, createXenoTrialsProgressV96(), options), null);
  assert.equal(normalizeXenoTrialsTournamentSessionV233(session, profile, { ownerId: 'other-owner' }), null);
  assert.equal(getNextXenoTrialsTournamentBoutConfigV233({ ...session, attempt: LIMITS.attempts }, profile, options), null);
});

test('abandon, deletion, owner boundaries, write failures and stale storage writes preserve campaign and replay data', () => {
  const profile = profileFixture(), original = JSON.stringify(profile), storage = memoryStorage();
  const initial = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, initial, profile, options).saved, true);
  const launched = beginXenoTrialsTournamentBoutV233(initial, profile, options).session;
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, launched, profile, options).saved, true);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, initial, profile, options).reason, 'stale-session');
  assert.equal(listXenoTrialsTournamentSessionsV233(storage, profile, { ownerId: 'other-owner' }).length, 0);
  assert.equal(deleteXenoTrialsTournamentSessionV233(storage, initial.id, { ownerId: 'other-owner' }).removed, false);
  const abandoned = abandonXenoTrialsTournamentSessionV233(launched, profile, options);
  assert.equal(abandoned.applied, true); assert.equal(abandoned.session.status, 'abandoned');
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, abandoned.session, profile, options).saved, true);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, launched, profile, options).saved, false);
  assert.equal(beginXenoTrialsTournamentBoutV233(abandoned.session, profile, options), null);
  assert.equal(deleteXenoTrialsTournamentSessionV233(storage, initial.id, options).removed, true);
  assert.equal(listXenoTrialsTournamentSessionsV233(storage, profile, options).length, 0);
  const failed = { getItem() { return null; }, setItem() { throw new Error('quota'); } };
  assert.equal(saveXenoTrialsTournamentSessionV233(failed, initial, profile, options).reason, 'storage-unavailable');
  assert.equal(saveXenoTrialsTournamentSessionV233(memoryStorage({ [KEY]: 'invalid' }), initial, profile, options).saved, false);
  assert.equal(listXenoTrialsTournamentSessionsV233(memoryStorage({ [KEY]: 'x'.repeat(LIMITS.bytes + 1) }), profile, options).length, 0);
  assert.equal(JSON.stringify(profile), original);
});

test('a failed result write can retry the settled session without reapplying its consumed live receipt', () => {
  const profile = profileFixture(), original = JSON.stringify(profile), storage = memoryStorage();
  const initial = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  const bout = beginXenoTrialsTournamentBoutV233(initial, profile, options);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, bout.session, profile, options).saved, true);
  const { match } = play(bout), receipt = bout.signResult(match.result);
  const settled = settleXenoTrialsTournamentBoutV233(bout.session, receipt, profile, options);
  assert.equal(settled.applied, true);
  const failed = { getItem: storage.getItem, setItem() { throw new Error('quota'); } };
  assert.equal(saveXenoTrialsTournamentSessionV233(failed, settled.session, profile, options).saved, false);
  assert.equal(loadXenoTrialsTournamentSessionV233(storage, initial.id, profile, options).results.length, 0);
  assert.equal(settleXenoTrialsTournamentBoutV233(bout.session, receipt, profile, options).applied, false);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, settled.session, profile, options).saved, true);
  assert.equal(loadXenoTrialsTournamentSessionV233(storage, initial.id, profile, options).results.length, 1);
  assert.equal(JSON.stringify(profile), original);
});

test('local archive has a hard session bound and never evicts another owner', () => {
  const profile = profileFixture(), storage = memoryStorage();
  for (let index = 0; index < LIMITS.sessions; index++) {
    const session = createXenoTrialsTournamentSessionV233(selection({ seed: index + 1 }), profile, options);
    assert.equal(saveXenoTrialsTournamentSessionV233(storage, session, profile, options).saved, true);
  }
  const next = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, next, profile, options).reason, 'archive-full');
  const previous = listXenoTrialsTournamentSessionsV233(storage, profile, options)[0];
  const closed = abandonXenoTrialsTournamentSessionV233(previous, profile, options).session;
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, closed, profile, options).saved, true);
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, next, profile, options).saved, true);
  assert.equal(listXenoTrialsTournamentSessionsV233(storage, profile, options).length, LIMITS.sessions);
});

test('pure setup and bracket views expose exact owned variants, real outcomes and simulation labels', () => {
  const profile = profileFixture(), original = JSON.stringify(profile);
  const form = renderXenoTrialsTournamentSetupV233(profile, { player: 'arachnoid::purple' });
  assert.match(form, /data-xt-tournament-form/); assert.match(form, /value="arachnoid::purple" selected/);
  for (const field of ['player', 'seed', 'difficulty', 'roundsToWin', 'roundSeconds', 'stage0', 'stage1', 'stage2', 'record'])
    assert.ok(form.includes(`data-xt-tournament="${field}"`));
  assert.ok(!form.includes('value="afe2-spider::"'));
  const session = createXenoTrialsTournamentSessionV233(selection(), profile, options);
  const view = renderXenoTrialsTournamentV233(session, profile, options);
  assert.match(view, /data-xt-tournament-start=/); assert.match(view, /data-xt-tournament-abandon=/); assert.match(view, /data-xt-tournament-delete=/);
  assert.equal((view.match(/data-kind="simulation"/g) || []).length, 4);
  assert.equal((view.match(/data-kind="played"/g) || []).length, 0);
  assert.ok(!view.includes('resultHash')); assert.ok(!view.includes('ownerId'));
  assert.equal(JSON.stringify(profile), original);
});
