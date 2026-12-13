import test from 'node:test';
import assert from 'node:assert/strict';
import { readXenoTrialsShiftV254 as read, getXenoTrialsShiftMatchV254 as start, settleXenoTrialsShiftV254 as settle,
  normalizeXenoTrialsShiftV254 as normalize } from '../src/xeno-trials-shift-v254.js';
import { XENO_TRIALS_NEW_CHARACTER_ROUTES_V254 as routes } from '../src/xeno-trials-character-routes-v254.js';
import { createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { createStandaloneTrialsStore } from '../src/xeno-trials-standalone-save.js';
import { tick } from './xeno-trials-character-route-test-host.mjs';

const ids = ['gate', 'weighbridge', 'conveyor', 'payroll'];
// Fixture for admission only. The route suite separately plays all 32 readings.
// Every result below is obtained against the native CPU with both teams active.
function profileFor(...indices) {
  const profile = fresh();
  const paths = profile.modesV119.characterRoutesClearedV254 = {};
  for (const i of indices) {
    const route = routes[i];
    paths[route.id] = route.chapters.map(entry => entry.id);
    profile.unlocked.push(route.fighterId);
  }
  return profile;
}
const all = () => profileFor(0, 1, 2, 3, 4, 5, 6, 7);

function play(config, { swap = false, idle = false } = {}) {
  const match = createXenoTrialsMatchV96(config);
  assert.ok(match.tagV232);
  assert.equal(match.config.roundsToWin, 1);
  if (swap) stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, { tag: true }, null);
  for (let i = 0; i < 40000 && !match.result; i++) {
    if (idle) stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, {}, null);
    else tick(match);
  }
  assert.ok(match.ai.decisions > 0);
  assert.equal(match.opponentInputSourceV163, 'cpu');
  assert.ok(match.result?.completed, config.matchId);
  return match.result;
}

test('each ORSAY station requires its own two routes and permanent rights, with a starter reserve', () => {
  for (const [i, id] of ids.entries()) {
    const first = i * 2, second = first + 1;
    const partial = profileFor(first);
    assert.equal(read(partial).stations[i].lead, routes[second].id);
    assert.equal(read(partial).stations[i].count, 4);
    assert.equal(start(partial, id, 'runner'), null);
    const ready = profileFor(first, second), row = read(ready).stations[i];
    assert.equal(row.count, 8);
    assert.equal(row.lead, null);
    assert.ok(row.released && !row.won);
    assert.deepEqual(row.partners, [{ id: 'runner', label: 'Runner', opponentLabel: 'Warrior' }]);
    const config = start(ready, id, 'runner');
    assert.equal(config.playerId, routes[first].fighterId);
    assert.equal(config.opponentId, routes[second].fighterId);
    assert.equal(config.exhibitionV232.playerTeam[1].id, 'runner');
    assert.equal(config.exhibitionV232.opponentTeam[1].id, 'warrior');
    const missing = { ...ready, unlocked: ready.unlocked.slice(0, -1) };
    assert.equal(read(missing).stations[i].released, false);
    assert.equal(start(missing, id, 'runner'), null);
    assert.equal(normalize([id], missing), null);
    assert.equal(normalize([id], partial), null);
  }
});

test('the night roster excludes other management models, loans, repeats and busy profiles', () => {
  const profile = all();
  const fr = read(profile, 'fr'), en = read(profile, 'en');
  assert.deepEqual(fr.stations.map(row => row.id), ids);
  assert.equal(fr.count, 0);
  assert.equal(fr.complete, false);
  assert.deepEqual(fr.stations.map(row => row.seconds), [45, 60, 75, 90]);
  assert.deepEqual(fr.stations.map(row => row.difficulty), ['easy', 'normal', 'normal', 'hard']);
  for (const [i, station] of fr.stations.entries()) {
    assert.notEqual(station.title, en.stations[i].title);
    assert.notEqual(station.text, en.stations[i].text);
    assert.equal(station.partners.length, 4);
    for (const wrong of ['warrior', 'unknown', routes[i * 2].fighterId, routes[i * 2 + 1].fighterId, null])
      assert.equal(start(profile, station.id, wrong), null);
    const partial = profileFor(i * 2, i * 2 + 1);
    assert.equal(start(partial, station.id, station.partners[1].id), null);
  }
  assert.equal(start(profile, 'unassigned', 'runner'), null);
  for (const blocked of [{ ...profile, pending: {} }, { ...profile, modesV119: { ...profile.modesV119, challengeRun: {} } }]) {
    assert.ok(read(blocked).busy);
    assert.equal(start(blocked, ids[0], 'runner'), null);
  }
});

test('only earned stations survive normalization, once each and in shift order', () => {
  const half = profileFor(0, 1, 6, 7);
  for (const value of [null, {}, 'gate', [false, 'unknown']]) assert.equal(normalize(value, half), null);
  const shuffled = ['payroll', 'gate', 'conveyor', 'unassigned', 'gate'];
  assert.deepEqual(normalize(shuffled, half), ['gate', 'payroll']);
  assert.deepEqual(normalize(shuffled, all()), ['gate', 'conveyor', 'payroll']);
  assert.equal(normalize(ids, fresh()), null);
  assert.equal(read({ ...half, shiftV254: shuffled }).count, 2);
});

test('four CPU wins recover four bilingual proofs without a farmable payout, including a win by a reserve', () => {
  let raw = null;
  const store = createStandaloneTrialsStore({ getItem: () => raw, setItem: (_, file) => { raw = file; } });
  store.commitProgress(all());
  const initial = store.progress();
  let state = initial;
  for (const [i, id] of ids.entries()) {
    const config = start(state, id, 'runner');
    const result = play(config, { swap: i === 0 });
    assert.equal(result.winner, 'player', id);
    if (i === 0) assert.equal(result.playerId, 'runner');
    const receipt = settle(state, id, 'runner', config, result);
    assert.ok(receipt.applied, id);
    assert.equal(settle(state, id, 'runner', config, result).applied, false);
    store.commitProgress(receipt.state);
    const file = store.exportBackup();
    store.importBackup(file);
    state = store.progress();
    assert.deepEqual(state, { ...initial, shiftV254: ids.slice(0, i + 1) });
    assert.equal(read(state).complete, i === 3);
    assert.equal(read(state).count, i + 1);
    for (const language of ['fr', 'en']) {
      const row = read(state, language).stations[i];
      assert.ok(row.won);
      assert.notEqual(row.text, read(initial, language).stations[i].text);
    }
    const replay = start(state, id, 'runner');
    const repeated = settle(state, id, 'runner', replay, result);
    assert.ok(!repeated.applied && repeated.state === state);
  }
  assert.ok(!Object.hasOwn(initial, 'shiftV254'));
  const intact = store.exportBackup();
  for (const impossible of [['gate', 'gate'], ['ghost'], ['gate', 'payroll', 'unknown']]) {
    const forged = JSON.parse(intact);
    forged.progress.shiftV254 = impossible;
    assert.throws(() => store.importBackup(JSON.stringify(forged)), /profile-incompatible/);
    assert.equal(store.exportBackup(), intact);
  }
});

test('twelve additional lineups pair both reserves by station and win with real CPU substitutions', () => {
  const profile = all(), seeds = new Set();
  for (const row of read(profile).stations) {
    for (const partner of row.partners.slice(1)) {
      const config = start(profile, row.id, partner.id);
      const index = routes.findIndex(route => route.fighterId === partner.id);
      const mode = config.exhibitionV232;
      assert.equal(mode.mode, 'tag');
      assert.equal(mode.controls, 'cpu');
      assert.equal(mode.assists, true);
      assert.equal(mode.playerTeam[1].id, routes[index].fighterId);
      assert.equal(mode.opponentTeam[1].id, routes[index + 1].fighterId);
      assert.equal(config.stageId, 'xt254-orsay');
      assert.equal(config.roundSeconds, row.seconds);
      assert.equal(config.difficulty, row.difficulty);
      seeds.add(config.seed);
      const result = play(config);
      assert.equal(result.winner, 'player');
      assert.ok(settle(profile, row.id, partner.id, config, result).applied);
    }
  }
  assert.equal(seeds.size, 12);
});

test('an unrelated launch, crossed reserves, forged final score, cancellation or loss never earns evidence', () => {
  const profile = all(), config = start(profile, 'gate', 'runner');
  const result = play(config);
  const reject = (options = {}) => {
    const { state = profile, id = 'gate', partner = 'runner', launch = config, verdict = result } = options;
    const receipt = settle(state, id, partner, launch, verdict);
    assert.equal(receipt.applied, false);
    assert.equal(receipt.state, state);
  };
  reject({ launch: structuredClone(config) });
  reject({ state: null });
  reject({ state: { ...profile, pending: {} } });
  reject({ state: fresh() });
  reject({ id: 'conveyor' });
  reject({ partner: 'ultramorph' });
  reject({ verdict: null });
  for (const patch of [
    { stageId: 'hive-vault' }, { matchId: 'other' }, { seed: result.seed + 1 }, { winner: 'draw' },
    { completed: false }, { activityV119: {} }, { wins: { player: 2, opponent: 0 } }, { durationTicks: 0 },
    { difficulty: 'hard' }, { rounds: 4 }, { reason: 'time', durationTicks: 12 }, { playerId: 'warrior' },
    { rulesV119: { ...result.rulesV119, initialHp: 1 } }, { opponentVariant: 'grey' },
    { exhibitionV232: { ...result.exhibitionV232, controls: 'local' } },
    { playerStats: { ...result.playerStats, damage: 0 } }, { opponentStats: { ...result.opponentStats, hits: -1 } }
  ]) reject({ verdict: { ...result, ...patch } });
  config.exhibitionV232.playerTeam[1].id = 'ultramorph';
  reject();
  const loss = start(profile, 'gate', 'runner'), actualLoss = play(loss, { idle: true });
  assert.equal(actualLoss.winner, 'opponent');
  reject({ launch: loss, verdict: actualLoss });
});
