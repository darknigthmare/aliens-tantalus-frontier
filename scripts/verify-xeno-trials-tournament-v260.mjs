import assert from 'node:assert/strict';
import test from 'node:test';
import { XENO_TRIALS_TOURNAMENT_STORAGE_KEY_V233 as KEY,
  createXenoTrialsTournamentSessionV233 as createSession,
  normalizeXenoTrialsTournamentSessionV233 as normalize,
  getXenoTrialsTournamentBracketV233 as bracket,
  getNextXenoTrialsTournamentBoutConfigV233 as nextBout,
  beginXenoTrialsTournamentBoutV233 as beginBout,
  settleXenoTrialsTournamentBoutV233 as settleBout,
  advanceXenoTrialsTournamentV260 as advance,
  abandonXenoTrialsTournamentSessionV233 as abandon,
  listXenoTrialsTournamentSessionsV233 as list,
  loadXenoTrialsTournamentSessionV233 as load,
  saveXenoTrialsTournamentSessionV233 as save,
  deleteXenoTrialsTournamentSessionV233 as remove,
  renderXenoTrialsTournamentV233 as render } from '../src/xeno-trials-tournament-v233.js';
import { createXenoTrialsMatchV96 as createMatch, getXenoTrialsSnapshotV96 as snapshot,
  stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as STEP,
  nextXenoTrialsRoundV96 as nextRound } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as beginCareer,
  settleXenoTrialsV96 as settleCareer, checkpointXenoTrialsDuelV197 as checkpoint } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as replayKey, hashXenoTrialsReplayStateV232 as hash,
  createXenoTrialsReplayRecorderV232 as recordReplay, verifyXenoTrialsReplayV232 as verifyReplay } from '../src/xeno-trials-replay-v232.js';

const owner = { ownerId: 'campaign:podium-260', yieldFrame() {} };
const other = { ownerId: 'standalone:second-player' };
const quarters = ['qf-2', 'qf-3', 'qf-4'];
const humanPath = ['qf-1', 'sf-1', 'final'];
const stageIds = ['containment-deck', 'reactor-ring', 'hive-vault'];
const ids = rows => rows.map(row => row.nodeId);
const clone = value => JSON.parse(JSON.stringify(value));
const settings = () => ({
  nativeBracket: true, playerId: 'warrior', playerVariant: null, seed: 260,
  difficulty: 'easy', stageIds: [...stageIds], roundsToWin: 1, roundSeconds: 30, record: true,
  opponents: ['runner', 'prowler', 'mantis', 'albino-runner', 'afe2-huntsman', 'panther', 'user-antilope']
    .map(id => ({ id, variant: null }))
});
function readonly(obj) {
  if (obj && typeof obj === 'object') {
    for (const item of Object.values(obj)) readonly(item);
    Object.freeze(obj);
  }
  return obj;
}

// Keep an actual campaign ticket open. Any write to that profile fails even
// if an implementation tries to restore the old values before returning.
const profile = readonly(beginCareer(fresh(), { playerId: 'warrior', opponentId: 'runner' }).state);
const create = (opts = owner) => createSession(settings(), profile, opts);
const emptyStorage = () => new Map([[replayKey, 'existing replay'], ['campaign', JSON.stringify(profile)]]);
function storage(data = emptyStorage()) {
  const writes = [];
  return { data, writes, getItem: key => data.get(key) ?? null,
    setItem(key, value) { writes.push(key); data.set(key, value); } };
}
function persist(archive, session, opts = owner) {
  const result = save(archive, session, profile, opts);
  assert.ok(result.saved, result.reason);
  const detached = storage(new Map(archive.data));
  const restored = load(detached, session.id, profile, opts);
  assert.deepEqual(restored, session);
  assert.notEqual(restored, session);
  assert.equal(detached.writes.length, 0);
  return restored;
}
function checkStorage(archive) {
  assert.ok(archive.writes.length && archive.writes.every(key => key === KEY));
  for (const [key, original] of emptyStorage()) assert.equal(archive.data.get(key), original);
}

// Real engine, authored HP and timing, native CPU on the right. Use the
// ordinary starter's walk and light inputs. Leaving P1 idle tests elimination.
function fight(launch, { idle = false, replay = false } = {}) {
  assert.equal(launch.config.exhibitionV232.mode, 'duel');
  assert.equal(launch.config.exhibitionV232.controls, 'cpu');
  assert.equal(beginCareer(fresh(), launch.config).applied, false);
  const m = createMatch(launch.config);
  for (const actor of m.fighters) assert.equal(actor.hp, fighter(actor.id).hp);
  const tape = replay && recordReplay(m);
  if (replay) assert.ok(tape);
  for (let i = 0; i < 18000 && !m.result; i++) {
    if (m.phase === 'round-over' && m.phaseTime <= 0) {
      assert.equal(nextRound(m), true);
      if (tape) assert.ok(tape.recordRoundTransition(m));
    }
    const [player, target] = m.fighters, distance = gap(player, target);
    const input = idle || m.phase !== 'active' ? {} : {
      left: distance > 0 && player.x > target.x, right: distance > 0 && player.x < target.x,
      light: distance <= 56 && player.stamina > 20 && i % 3 === 0
    };
    if (tape) assert.ok(tape.beforeStep(m, STEP, input, null));
    step(m, STEP, input, null);
    if (tape) assert.ok(tape.afterStep(m));
    if (i === 59) assert.equal(checkpoint(profile, snapshot(m)).applied, false);
  }
  assert.ok(m.ai.decisions > 0);
  assert.equal(m.opponentInputSourceV163, 'cpu');
  assert.equal(m.result?.winner, idle ? 'opponent' : 'player');
  assert.ok(m.result.completed);
  assert.equal(settleCareer(profile, m.result).applied, false);
  if (tape) {
    const record = tape.finish(m);
    assert.ok(record?.complete);
    assert.equal(record.config.matchId, launch.config.matchId);
    const checked = verifyReplay(record);
    assert.ok(checked.valid, checked.issue);
  }
  return m.result;
}

function assertTree(session) {
  const nodes = bracket(session, profile, owner);
  assert.deepEqual(nodes.map(node => node.id), ['qf-1', ...quarters, 'sf-1', 'sf-2', 'final']);
  const children = { 'sf-1': ['qf-1', 'qf-2'], 'sf-2': ['qf-3', 'qf-4'], final: ['sf-1', 'sf-2'] };
  const played = nodes.filter(node => node.kind === 'played'), cpu = nodes.filter(node => node.kind === 'cpu');
  assert.deepEqual(played.map(node => node.id), ids(session.results));
  assert.deepEqual(cpu.map(node => node.id), ids(session.cpuResults));
  assert.ok(!nodes.some(node => node.kind === 'simulation'));
  const records = [...session.results, ...session.cpuResults];
  assert.equal(new Set(records.map(row => row.result.matchId)).size, records.length);
  for (const node of nodes) {
    if (children[node.id]) {
      const propagated = children[node.id].map(id => nodes.find(other => other.id === id).winner);
      assert.deepEqual(node.entrants, propagated, node.id);
    }
    if (node.kind !== 'played' && node.kind !== 'cpu') {
      assert.equal(node.winner, null);
      continue;
    }
    const [left, right] = node.entrants, row = records.find(r => r.nodeId === node.id);
    assert.equal(left.entryId === 'player', node.kind === 'played');
    assert.notEqual(right.entryId, 'player');
    assert.equal(row.resultHash, hash(row.result));
    const { result } = row;
    assert.deepEqual(node.result, result);
    assert.equal(result.completed, true);
    assert.equal(result.playerId, left.id);
    assert.equal(result.opponentId, right.id);
    assert.equal(result.playerVariant, left.variant);
    assert.equal(result.opponentVariant, right.variant);
    assert.equal(result.stageId, session.stageIds[node.round % session.stageIds.length]);
    assert.equal(result.difficulty, session.difficulty);
    assert.ok(Number.isSafeInteger(result.seed) && result.seed > 0);
    assert.ok(result.durationTicks > 0 && result.rounds >= 1);
    assert.ok(result.playerStats && result.opponentStats);
    assert.ok(node.entrants.some(entry => entry.entryId === node.winner.entryId));
    if (result.winner !== 'draw') assert.deepEqual(node.winner, result.winner === 'player' ? left : right);
    for (const field of ['credits', 'xp', 'rewardEligible', 'activityV119', 'unlockId', 'modeReward'])
      assert.equal(Object.hasOwn(result, field), false);
  }
  return nodes;
}

// Reuse only a frozen, serializable opening bracket, never a receipt or a
// running engine. Each test continues from its own detached session.
let opening;
async function prepared() {
  opening ??= advance(create(), profile, owner).then(readonly);
  return clone(await opening);
}

test('Podium waits for the actual three quarterfinals and leaves the CPU semifinal for the next round', async () => {
  const initial = create(), archive = storage();
  assert.deepEqual(initial.cpuResults, []);
  const first = persist(archive, initial);
  const before = assertTree(first);
  assert.deepEqual(before.filter(n => n.kind === 'cpu-pending').map(n => n.id), quarters);
  assert.equal(nextBout(first, profile, owner), null);
  assert.equal(beginBout(first, profile, owner), null);
  const updated = await advance(readonly(first), profile, owner);
  assert.deepEqual(first, initial);
  assert.deepEqual(ids(updated.cpuResults), quarters);
  assert.equal(updated.attempt, 0);
  assert.deepEqual(updated.results, []);
  const nodes = assertTree(updated);
  assert.equal(nodes[5].kind, 'pending');
  assert.equal(nodes[5].winner, null);
  assert.equal(nodes[6].kind, 'pending');
  assert.equal(nextBout(updated, profile, owner).stageId, stageIds[0]);
  const reloaded = persist(archive, updated);
  assert.deepEqual(await advance(reloaded, profile, owner), updated);
  assert.equal(save(archive, initial, profile, owner).saved, false, 'a stale write must not discard completed CPU bouts');
  assert.deepEqual(load(archive, initial.id, profile, owner), updated);
  checkStorage(archive);
});

test('Three native player wins, four CPU duels and seven unique reports survive reloads without career awards', async () => {
  const archive = storage(), seen = [];
  let session = await prepared();
  for (const [i, nodeId] of humanPath.entries()) {
    if (i === 1) {
      assert.equal(assertTree(session)[5].kind, 'cpu-pending');
      assert.equal(nextBout(session, profile, owner), null);
      assert.equal(beginBout(session, profile, owner), null);
    }
    session = await advance(session, profile, { ...owner, onCheckpoint: (_, id) => seen.push(id) });
    assert.deepEqual(seen, i ? ['sf-2'] : []);
    assert.deepEqual(ids(session.cpuResults), [...quarters, ...seen]);
    session = persist(archive, session);
    const node = assertTree(session).find(n => n.kind === 'ready');
    assert.equal(node.id, nodeId);
    const launch = beginBout(session, profile, owner);
    assert.deepEqual(launch.config, nextBout(session, profile, owner));
    assert.equal(launch.config.opponentId, node.entrants[1].id);
    assert.equal(launch.config.stageId, stageIds[i]);
    const stored = persist(archive, launch.session);
    const result = fight(launch, { replay: !i });
    assert.equal(launch.signResult({ ...result, seed: 0 }), null);
    assert.equal(launch.signResult({ ...result, credits: 99 }), null);
    const receipt = launch.signResult(result);
    assert.ok(receipt && Object.isFrozen(receipt));
    assert.equal(launch.signResult(result), null);
    assert.equal(settleBout(stored, clone(receipt), profile, owner).applied, false);
    assert.equal(settleBout(stored, receipt, profile, other).applied, false);
    const completed = settleBout(stored, receipt, profile, owner);
    assert.ok(completed.applied, completed.reason);
    assert.equal(settleBout(stored, receipt, profile, owner).applied, false);
    session = persist(archive, completed.session);
    assert.deepEqual(ids(session.results), humanPath.slice(0, i + 1));
    assert.equal(session.attempt, i + 1);
    assert.equal(session.status, i === 2 ? 'won' : 'active');
    assert.equal(save(archive, stored, profile, owner).saved, false);
  }
  const nodes = assertTree(session);
  assert.equal(new Set(nodes.map(n => n.result.seed)).size, 7);
  assert.equal(nodes.at(-1).winner.entryId, 'player');
  assert.equal(nextBout(session, profile, owner), null);
  assert.equal(beginBout(session, profile, owner), null);
  assert.deepEqual(await advance(session, profile, owner), session);
  assert.equal(normalize({ ...session, results: [], status: 'active', attempt: 0 }, profile, owner), null);
  assert.equal(normalize({ ...session, cpuResults: session.cpuResults.slice(0, 3) }, profile, owner), null);
  for (const language of ['en', 'fr']) {
    const html = render(session, profile, { ...owner, language });
    assert.match(html, /data-xt-champion/);
    assert.equal(html.match(/data-kind="played"/g).length, 3);
    assert.equal(html.match(/data-kind="cpu"/g).length, 4);
    assert.equal(html.match(/data-qualified="true"/g).length, 7);
    assert.equal(html.match(language === 'fr' ? /Rapport de duel/g : /Match report/g).length, 7);
    assert.doesNotMatch(html, /data-xt-tournament-start/);
  }
  checkStorage(archive);
});

test('An interrupted player duel retries the same seed but cannot spend the previous attempt’s receipt', async () => {
  const archive = storage(), session = await prepared();
  const initial = beginBout(session, profile, owner);
  const restored = persist(archive, initial.session);
  const result = fight(initial), old = initial.signResult(result);
  assert.ok(old);
  const retry = beginBout(restored, profile, owner);
  assert.notEqual(retry.config.matchId, initial.config.matchId);
  assert.deepEqual(retry.config, { ...initial.config, matchId: retry.config.matchId });
  assert.deepEqual(retry.session.cpuResults, session.cpuResults);
  assert.equal(retry.session.attempt, 2);
  const saved = persist(archive, retry.session);
  assert.equal(settleBout(saved, old, profile, owner).reason, 'bout-mismatch');
  assert.equal(retry.signResult(result), null);
  assert.equal(save(archive, restored, profile, owner).saved, false);
  const repeat = fight(retry);
  assert.deepEqual(repeat, { ...result, matchId: retry.config.matchId });
  const completed = settleBout(saved, retry.signResult(repeat), profile, owner);
  assert.ok(completed.applied, completed.reason);
  assert.equal(persist(archive, completed.session).results[0].attempt, 2);
  checkStorage(archive);
});

test('Elimination in a native quarter-final queues both semifinals and the final, even across checkpoints', async () => {
  const launch = beginBout(await prepared(), profile, owner);
  const result = fight(launch, { idle: true });
  const lost = settleBout(launch.session, launch.signResult(result), profile, owner);
  assert.ok(lost.applied, lost.reason);
  assert.equal(lost.session.status, 'lost');
  const archive = storage(), saved = persist(archive, lost.session), seen = [];
  assert.equal(beginBout(saved, profile, owner), null);
  assert.deepEqual(assertTree(saved).filter(n => n.kind === 'cpu-pending').map(n => n.id), ['sf-1', 'sf-2']);
  const finished = await advance(saved, profile, { ...owner, onCheckpoint(current, id) {
    seen.push(id);
    assert.equal(persist(archive, current).status, 'lost');
    assert.equal(nextBout(current, profile, owner), null);
  } });
  assert.deepEqual(seen, ['sf-1', 'sf-2', 'final']);
  assert.deepEqual(ids(finished.cpuResults), [...quarters, ...seen]);
  assert.equal(finished.attempt, 1);
  const champion = assertTree(finished).at(-1).winner;
  assert.notEqual(champion.entryId, 'player');
  assert.equal(save(archive, saved, profile, owner).saved, false);
  assert.deepEqual(load(archive, saved.id, profile, owner), finished);
  assert.deepEqual(await advance(finished, profile, owner), finished);
  checkStorage(archive);
});

test('Pausing after the first CPU checkpoint resumes from the next pair only, with the same scores', async () => {
  const initial = create(), archive = storage(), cancel = new AbortController(), seen = [];
  await assert.rejects(advance(initial, profile, { ...owner, signal: cancel.signal,
    onCheckpoint(partial, id) {
      assert.equal(id, 'qf-2');
      persist(archive, partial);
      cancel.abort();
    }
  }), { name: 'AbortError' });
  assert.deepEqual(initial.cpuResults, []);
  const partial = load(archive, initial.id, profile, owner);
  assert.deepEqual(ids(partial.cpuResults), ['qf-2']);
  assert.equal(beginBout(partial, profile, owner), null);
  const resumed = await advance(partial, profile, { ...owner, onCheckpoint(copy, id) {
    seen.push(id);
    persist(archive, copy);
    copy.cpuResults.length = 0; // callbacks do not own the running session
  } });
  assert.deepEqual(seen, ['qf-3', 'qf-4']);
  assert.deepEqual(resumed, await advance(initial, profile, owner));
  assert.deepEqual(load(archive, initial.id, profile, owner), resumed);
  const stopped = abandon(partial, profile, owner);
  assert.ok(stopped.applied);
  assert.deepEqual(await advance(stopped.session, profile, owner), stopped.session);
  assert.equal(beginBout(stopped.session, profile, owner), null);
  assert.equal(assertTree(stopped.session).some(n => n.kind === 'cpu-pending'), false);
  checkStorage(archive);
});

test('A genuine CPU double KO qualifies one fighter without inventing a score', async () => {
  const selection = { ...settings(), difficulty: 'hard', seed: 234, roundSeconds: 15 };
  selection.opponents.splice(1, 2, { id: 'synth-detonator', variant: null }, { id: 'import-game-afe2-exploder', variant: null });
  const session = await advance(createSession(selection, profile, owner), profile, owner);
  const restored = persist(storage(), session);
  const tie = assertTree(restored)[1];
  assert.equal(tie.result.winner, 'draw');
  assert.equal(tie.result.reason, 'double-ko');
  assert.deepEqual(tie.result.wins, { player: 0, opponent: 0 });
  assert.equal(tie.result.rounds, 3);
  for (const field of ['damage', 'hits'])
    assert.equal(tie.result.playerStats[field], tie.result.opponentStats[field]);
  const seed = Number.parseInt(hash({ seed: selection.seed, salt: 'tie-qf-2' }).slice(0, 8), 16) || 1;
  assert.deepEqual(tie.winner, tie.entrants[seed % 2]);
  assert.match(render(restored, profile, { ...owner, language: 'en' }), /Tie-break/);
  assert.match(render(restored, profile, { ...owner, language: 'fr' }), /Départage/);
});

test('Reject invalid CPU paths and incompatible results even if the damaged report has been rehashed', async () => {
  const original = await prepared(), archive = storage();
  persist(archive, original);
  const raw = archive.data.get(KEY);
  const mutations = {
    'missing reports': s => { delete s.cpuResults; },
    'wrong version': s => { s.version = 233; delete s.cpuResults; },
    'wrong stage order': s => s.stageIds.reverse(),
    'duplicate node': s => { s.cpuResults[1] = clone(s.cpuResults[0]); },
    'wrong order': s => s.cpuResults.reverse(),
    'premature semifinal': s => { s.cpuResults[2].nodeId = 'sf-2'; },
    'missing opener': s => s.cpuResults.shift(),
    'premature attempt': s => { s.cpuResults.pop(); s.attempt = 1; },
    'missing hash': s => { delete s.cpuResults[0].resultHash; },
    'wrong hash': s => { s.cpuResults[1].resultHash = s.cpuResults[0].resultHash; },
    'forged champion': s => { s.status = 'won'; },
    'stored pointer': s => { s.cpuResults[0].winner = 'player'; }
  };
  const invalidResults = {
    credits: r => { r.credits = 99; },
    playerId: r => { r.playerId = 'warrior'; },
    opponentId: r => { r.opponentId = 'runner'; },
    seed: r => { r.seed++; },
    stageId: r => { r.stageId = stageIds[1]; },
    matchId: r => { r.matchId += '-altered'; },
    winner: r => { r.winner = r.winner === 'player' ? 'opponent' : 'player'; },
    score: r => { r.wins.player = 2; },
    stats: r => { r.opponentStats.damage = -5; },
    ticks: r => { r.durationTicks = 0; },
    exhibition: r => { r.exhibitionV232.controls = 'local'; },
    rules: r => { r.rulesV119.initialHp = 1; }
  };
  for (const [name, edit] of Object.entries(invalidResults)) mutations[name] = s => {
    const report = s.cpuResults[0];
    edit(report.result);
    report.resultHash = hash(report.result);
  };
  for (const [name, edit] of Object.entries(mutations)) {
    const corrupt = clone(original);
    edit(corrupt);
    assert.equal(normalize(corrupt, profile, owner), null, name);
    assert.deepEqual(bracket(corrupt, profile, owner), [], name);
    assert.equal(beginBout(corrupt, profile, owner), null, name);
    assert.equal(await advance(corrupt, profile, owner), null, name);
    assert.equal(save(archive, corrupt, profile, owner).saved, false, name);
    const stored = storage(new Map([[KEY, JSON.stringify({ version: 233, sessions: [corrupt] })]]));
    assert.equal(load(stored, original.id, profile, owner), null, name);
  }
  assert.equal(archive.data.get(KEY), raw);
  checkStorage(archive);
});

test('Campaign and standalone owners stay isolated, including legacy V233 projections and storage errors', async () => {
  const archive = storage(), native = await prepared(), second = create(other);
  const selection = settings();
  delete selection.nativeBracket;
  const legacy = createSession(selection, profile, owner);
  assert.equal(legacy.version, 233);
  assert.equal(native.version, 260);
  persist(archive, native);
  persist(archive, second, other);
  persist(archive, legacy);
  assert.equal(bracket(legacy, profile, owner).filter(n => n.kind === 'simulation').length, 4);
  assert.equal(await advance(legacy, profile, owner), null);
  assert.deepEqual(list(archive, profile, owner), [legacy, native]);
  assert.deepEqual(list(archive, profile, other), [second]);
  assert.equal(load(archive, native.id, profile, other), null);
  assert.equal(save(archive, { ...native, ownerId: other.ownerId }, profile, other).saved, false);
  assert.equal(remove(archive, native.id, other).removed, false);
  assert.equal(await advance(native, profile, other), null);
  assert.equal(beginBout(native, profile, other), null);
  assert.equal(abandon(native, profile, other).applied, false);
  const fault = { ...archive, setItem() { throw new Error('quota'); } };
  assert.equal(save(fault, beginBout(native, profile, owner).session, profile, owner).reason, 'storage-unavailable');
  assert.deepEqual(load(archive, native.id, profile, owner), native);
  assert.equal(remove(archive, native.id, owner).removed, true);
  assert.deepEqual(list(archive, profile, owner), [legacy]);
  assert.deepEqual(load(archive, second.id, profile, other), second);
  checkStorage(archive);
});
