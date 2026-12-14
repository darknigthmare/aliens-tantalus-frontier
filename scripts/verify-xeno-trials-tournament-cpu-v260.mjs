import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import test from 'node:test';
import { XENO_TRIALS_FIGHTERS_V96 as fighters } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsTournamentSessionV233 as create, beginXenoTrialsTournamentBoutV233 as begin,
  XENO_TRIALS_TOURNAMENT_LIMITS_V233 as limits } from '../src/xeno-trials-tournament-v233.js';
import { simulateXenoTrialsTournamentCpuV260 as simulate } from '../src/xeno-trials-tournament-cpu-v260.js';

// Use a real bracket launch to obtain the canonical bout and independently
// check the native result shape. Only the fixture's first entrant is owned.
// No supplied decisions, HP, round transitions, verdicts or stat overrides.
function launch(playerId = 'warrior', opponentId = 'runner', settings = {}) {
  const identity = id => ({ id, variant: fighters.find(f => f.id === id).variants[0] ?? null });
  const selection = { playerId, playerVariant: identity(playerId).variant,
    opponents: [opponentId, ...fighters.map(f => f.id).filter(id => id !== playerId && id !== opponentId)
      .slice(0, 6)].map(identity), seed: 234, difficulty: 'easy',
    stageIds: ['containment-deck'], roundsToWin: 1, roundSeconds: 15, record: true, ...settings };
  const profile = { unlocked: [playerId] }, options = { ownerId: 'tournament-cpu-test' };
  const bout = begin(create(selection, profile, options), profile, options);
  assert.ok(bout);
  return bout;
}

const fast = { yieldFrame() {} };
function accepted(bout, result) {
  assert.ok(bout.signResult(result), 'native tournament receipt must accept the unmodified result');
  assert.ok(result.durationTicks > 0 && result.durationTicks <= limits.ticks);
  assert.deepEqual(result.exhibitionV232, bout.config.exhibitionV232);
  assert.deepEqual(result.rulesV119, bout.config.rulesV119);
}

test('V260 · both entrants fight, change rounds and earn native stats under the default scheduler', async () => {
  const bout = launch('warrior', 'runner', { roundsToWin: 2, roundSeconds: 99, difficulty: 'normal' });
  const original = structuredClone(bout.config);
  const result = await simulate(bout.config);
  accepted(bout, result);
  assert.deepEqual(bout.config, original);
  assert.equal(result.reason, 'ko');
  assert.ok(result.rounds >= 2);
  assert.equal(Math.max(result.wins.player, result.wins.opponent), 2);
  for (const stats of [result.playerStats, result.opponentStats]) {
    assert.ok(stats.hits > 0 && stats.damage > 0 && stats.specials > 0);
  }
});

test('V260 · independent streams and fixed time survive concurrent bouts and different yield schedules', async () => {
  const bout = launch('arachnoid', 'synth-heavy', { playerVariant: 'purple', difficulty: 'normal',
    stageIds: ['xt254-orsay'] });
  let calls = 0;
  const { signal } = new AbortController();
  const [a, b] = await Promise.all([
    simulate(bout.config, { signal, async yieldFrame() { calls++; await Promise.resolve(); } }),
    simulate(structuredClone(bout.config), fast)
  ]);
  assert.deepEqual(a, b);
  accepted(bout, a);
  assert.equal(a.reason, 'time');
  assert.equal(a.playerVariant, 'purple');
  assert.equal(a.stageId, 'xt254-orsay');
  assert.ok(calls > 1);
  assert.equal(getEventListeners(signal, 'abort').length, 0);
});

test('V260 · reversing a duel mirrors the two controllers while seed and difficulty affect decisions', async () => {
  const run = async (p, o, options) => {
    const bout = launch(p, o, options);
    const result = await simulate(bout.config, fast);
    accepted(bout, result);
    return result;
  };
  const first = await run('warrior', 'runner');
  const reverse = await run('runner', 'warrior');
  assert.notEqual(first.winner, 'draw');
  assert.notEqual(first.winner, reverse.winner);
  assert.deepEqual(first.playerStats, reverse.opponentStats);
  assert.deepEqual(first.opponentStats, reverse.playerStats);
  const changed = await run('warrior', 'runner', { seed: 235 });
  const hard = await run('warrior', 'runner', { difficulty: 'hard' });
  assert.notDeepEqual(first.playerStats, changed.playerStats);
  assert.notDeepEqual(first.playerStats, hard.playerStats);
});

test('V260 · a real double knockout reaches the draw limit without being reseeded or awarded a win', async () => {
  const bout = launch('synth-detonator', 'import-game-afe2-exploder', { difficulty: 'hard' });
  const result = await simulate(bout.config, fast);
  accepted(bout, result);
  assert.equal(result.winner, 'draw');
  assert.equal(result.reason, 'double-ko');
  assert.equal(result.rounds, 3);
  assert.deepEqual(result.wins, { player: 0, opponent: 0 });
  assert.ok(result.playerStats.specials > 0 && result.opponentStats.specials > 0);
});

test('V260 · seven native rounds are possible at the upper bracket settings', async () => {
  const bout = launch('synth-detonator', 'import-game-afe2-exploder',
    { difficulty: 'hard', roundsToWin: 3, roundSeconds: 180 });
  const result = await simulate(bout.config, fast);
  accepted(bout, result);
  assert.equal(result.rounds, 7);
  assert.equal(result.reason, 'double-ko');
});

test('V260 · cancellation is prompt before kickoff and while a frame is suspended', async () => {
  const { config } = launch();
  const early = new AbortController();
  early.abort();
  let count = 0;
  await assert.rejects(simulate(config, { signal: early.signal, yieldFrame() { count++; } }), { name: 'AbortError' });
  assert.equal(count, 0);
  const playing = new AbortController();
  const suspended = simulate(config, { signal: playing.signal, yieldFrame() {
    count++;
    return new Promise(() => {});
  } });
  playing.abort();
  await assert.rejects(suspended, { name: 'AbortError' });
  assert.equal(count, 1);
  assert.equal(getEventListeners(playing.signal, 'abort').length, 0);
});

test('V260 · scheduler errors propagate without leaking listeners or contaminating the next bout', async () => {
  const bout = launch();
  const { signal } = new AbortController();
  const failure = new Error('Yield failed');
  await assert.rejects(simulate(bout.config, { signal, yieldFrame: async () => { throw failure; } }),
    error => error === failure);
  assert.equal(getEventListeners(signal, 'abort').length, 0);
  accepted(bout, await simulate(bout.config, fast));
});

test('V260 · rejects invalid duels before running a substitute match', async () => {
  const { config } = launch();
  const local = { ...config.exhibitionV232, controls: 'local' };
  const extra = { ...config.exhibitionV232, assists: true };
  const malformed = [null, {}, { ...config, exhibitionV232: local }, { ...config, exhibitionV232: extra },
    { ...config, playerId: 'runner' }, { ...config, playerVariant: 'other' }, { ...config, seed: 0 },
    { ...config, roundSeconds: 181 }, { ...config, roundsToWin: 4 }, { ...config, stageId: 'missing' },
    { ...config, difficulty: 'unknown' }, { ...config, activityV119: { branch: 'campaign', id: 'other' } }];
  let calls = 0;
  for (const value of malformed)
    await assert.rejects(simulate(value, { yieldFrame() { calls++; } }), TypeError);
  assert.equal(calls, 0);
});
