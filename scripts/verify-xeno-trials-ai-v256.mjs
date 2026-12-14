import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  XENO_TRIALS_ATTACKS_V96 as specs, getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsSweepPlanV256 as plan, chooseXenoTrialsTacticsV256 as choose } from '../src/xeno-trials-ai-v256.js';
import { chooseXenoTrialsTacticsV255 as previous } from '../src/xeno-trials-ai-v255.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { XENO_TRIALS_PARRY_V208 as parry } from '../src/xeno-trials-defense-v208.js';
import { beginXenoTrialsV96 as begin, createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const config = { playerId: 'warrior', opponentId: 'warrior', seed: 4, difficulty: 'normal',
  introSeconds: 0, holdRoundTransition: true, stageId: 'xt254-orsay' };
const standing = { guard: true }, crouching = { guard: true, crouch: true };
const approach = tick => tick < 80 ? { right: true } : standing;
const launches = m => m.events.filter(e => e.side === 'opponent' && e.type === 'attack' && e.kind === 'low');
function run(m, until, input = approach, direct = null) {
  while (m.tick < until && !m.result) step(m, dt, input(m.tick), direct);
  assert.equal(m.tick, until);
  return m;
}

// Normal spawns, actual blocks and no P2 commands. Keep a detached copy of
// P2 just before its first crouch to inspect the decision without injecting
// any position, history, guard, timer, damage or stamina into the duel.
function decision(options = config, tell = 225, input = approach) {
  const m = run(create(options), tell - 1, input);
  const prior = m.ai.observation, cpu = structuredClone(m.fighters[1]);
  run(m, tell, input);
  return { m, prior, cpu };
}

for (const [difficulty, opponentId, seed, tell, launch, stationary] of [
  ['normal', 'warrior', 4, 225, 241], ['hard', 'warrior', 4, 379, 388],
  ['normal', 'warrior', 8, 321, 337, true], ['hard', 'royal-guard', 15, 505, 514, true],
  ['normal', 'synth-guard', 14, 385, 401, true], ['normal', 'combat-synth', 2, 298, 312],
  ['hard', 'combat-synth', 10, 343, 351], ['hard', 'import-blue-drone', 4, 274, 283],
  ['normal', 'arachnoid', 12, 289, 305, true],
]) test(`${difficulty} ${opponentId} reads two blocks, signals, then sweeps at native cost (seed ${seed})`, () => {
  const input = stationary ? () => standing : approach;
  const { m, prior, cpu: before } = decision({ ...config, difficulty, opponentId, seed }, tell, input);
  const [player, cpu] = m.fighters, own = fighter(opponentId);
  const p = plan(m, before, player, m.ai, specs, dt, true, prior);
  assert.equal(p.launchTick, launch);
  assert.equal(p.reactionTicks, Math.ceil(profile(own).reactionTime * (difficulty === 'hard' ? .65 : 1) / dt));
  assert.ok(p.lastBlock < prior.tick && tell - prior.tick >= p.reactionTicks);
  assert.deepEqual(m.events.slice(-4).map(e => e.type), ['attack', 'block', 'attack', 'block']);
  assert.equal(m.events.at(-1).tick, p.lastBlock);
  const hp = player.hp;
  for (let tick = tell; tick < launch; tick++) {
    run(m, tick, input);
    assert.ok(cpu.movesetV207.low && !cpu.previousInput.light && !cpu.guard && !cpu.attack);
    assert.equal(cpu.x, before.x);
    assert.equal(m.ai.observation.tick, tell);
  }
  const stamina = cpu.stamina;
  run(m, launch, input);
  assert.equal(cpu.attack.kind, 'low');
  assert.equal(cpu.stamina, Math.min(own.stamina, stamina + dt * 24) - specs.low.cost);
  const contact = launch + Math.ceil(specs.low.startup / dt) - 1;
  run(m, contact - 1, input);
  assert.ok(player.guard && !player.movesetV207?.low);
  assert.equal(player.hp, hp);
  run(m, contact, input);
  assert.ok(cpu.attack.hit && player.stun > 0);
  assert.equal(player.hp, hp - Math.round(specs.low.damage * own.power));
  assert.equal(m.events.at(-1).type, 'hit');
  assert.equal(m.opponentInputSourceV163, 'cpu');
  assert.deepEqual(launches(m).map(e => e.tick), [launch]);
});

for (const [difficulty, tell, launch] of [['normal', 225, 241], ['hard', 379, 388]]) {
  test(`${difficulty} the announced sweep can be blocked low, evaded, jumped or interrupted`, () => {
    for (const response of [crouching, { left: true }, { jump: true }, { left: true, evade: true }, { light: true }]) {
      const m = run(create({ ...config, difficulty }), tell + 3);
      const [player, cpu] = m.fighters, hp = player.hp, blocks = player.stats.blocks;
      assert.ok(cpu.movesetV207.low && !cpu.guard && !cpu.attack);
      if (response.light) {
        run(m, tell + 14, () => response);
        assert.equal(player.hp, hp);
        assert.equal(cpu.hp, fighter(cpu.id).hp - specs.light.damage);
        assert.ok(cpu.stun > 0 && !cpu.attack);
        // Standard can be interrupted during the tell, Advanced during startup.
        assert.equal(launches(m).length, Number(difficulty === 'hard'));
      } else {
        run(m, launch + 30, () => response);
        assert.deepEqual(launches(m).map(e => e.tick), [launch]);
        assert.ok(cpu.attack.age >= specs.low.startup + specs.low.active);
        assert.equal(cpu.attack.hit, response === crouching);
        assert.equal(player.hp, hp - Number(response === crouching));
        assert.equal(player.stats.blocks, blocks + Number(response === crouching));
      }
    }
  });

  test(`${difficulty} a timed low parry opens a paid jab, standing parry still loses`, () => {
    const contact = launch + Math.ceil(specs.low.startup / dt) - 1;
    for (const crouch of [true, false]) {
      const m = run(create({ ...config, difficulty }), contact - 4);
      const [player, cpu] = m.fighters, stamina = player.stamina, hp = player.hp;
      const swing = cpu.attack.id;
      run(m, contact, () => ({ crouch, parry: true }));
      assert.equal(player.stamina, stamina - parry.cost);
      assert.equal(player.hp, hp - (crouch ? 0 : specs.low.damage));
      if (crouch) {
        assert.equal(m.events.at(-1).type, 'parry-v208');
        assert.equal(m.events.at(-1).attackIdV208, swing);
        run(m, contact + 1, () => ({ light: true }));
        assert.equal(player.stamina, stamina - parry.cost + 24 * dt - specs.light.cost);
        run(m, contact + 11, () => ({}));
        assert.equal(cpu.hp, fighter(cpu.id).hp - specs.light.damage);
        assert.ok(cpu.stun > 0);
      } else assert.equal(m.events.at(-1).type, 'hit');
    }
  });
}

test('after a real airborne side switch the CPU relearns the blocks facing right', () => {
  for (const [difficulty, opponentId, seed, takeoff, cross, landing, tell, contact] of [
    ['normal', 'arachnoid', 4, 91, 185, 194, 385, 418],
    ['hard', 'synth-guard', 2, 74, 138, 177, 547, 573],
  ]) {
    const input = tick => tick < cross ? { right: true, jump: tick === takeoff } : tick < landing ? {} : standing;
    const m = create({ ...config, difficulty, opponentId, seed, playerId: 'runner' });
    const [player, cpu] = m.fighters;
    assert.ok(player.x < cpu.x);
    run(m, cross, input);
    assert.ok(player.x > cpu.x && player.y > 0);
    run(m, tell, input);
    assert.ok(cpu.movesetV207.low && cpu.facing === 1 && player.facing === -1);
    assert.ok(m.events.filter(e => e.type === 'block' && e.tick > landing && e.side === 'player').length >= 2);
    assert.equal(launches(m).length, 0);
    run(m, contact, input);
    assert.ok(cpu.attack.hit && cpu.attack.kind === 'low' && cpu.attack.facing === 1);
    assert.equal(m.events.at(-1).type, 'hit');
    assert.equal(m.events.at(-1).side, 'player');
  }
});

test('a low or moving guard prevents the initial read, as does an unconfirmed first block', () => {
  const first = run(create(config), 161);
  assert.equal(first.fighters[0].stats.blocks, 1);
  assert.equal(first.fighters[1].attack.kind, 'light');
  for (const difficulty of ['normal', 'hard']) {
    for (const input of [crouching, { guard: true, left: true }]) {
      const m = run(create({ ...config, difficulty }), 420, tick => tick < 80 ? approach(tick) : input);
      assert.ok(m.fighters[0].stats.blocks >= 2);
      assert.equal(launches(m).length, 0);
    }
  }
});

test('the pressure requires verifiable recent blocks, stable reach and resources, never private commands', () => {
  const state = decision();
  const project = v => plan(v.m, v.cpu, v.m.fighters[0], v.m.ai, specs, dt, true, v.prior);
  const before = structuredClone(state), p = project(state);
  assert.equal(p.launchTick, 241);
  assert.deepEqual(state, before);
  const blind = structuredClone(state);
  for (const field of ['attack', 'previousInput', 'rearmControls', 'stats', 'stamina']) {
    Object.defineProperty(blind.m.fighters[0], field, { get() { throw new Error('read P1 ' + field); } });
  }
  assert.deepEqual(project(blind), p);
  for (const edit of [
    v => v.prior = null, v => v.prior.direction *= -1, v => v.prior.gap += 1, v => v.prior.roomBehind += 1,
    v => v.prior.tick++, v => v.prior.attack = {}, v => v.prior.projectileThreat = true,
    v => v.m.events.shift(), v => v.m.events.at(-1).type = 'hit', v => v.m.events[1].attacker = 'player',
    v => v.m.events.at(-1).tick -= 8, v => v.m.events[1].damage = 0, v => v.m.events[2].kind = 'special',
    v => v.m.events[2].id++, v => v.m.events.push({ type: 'attack', side: 'opponent', kind: 'light', tick: 210 }),
    v => v.m.events.splice(2, 0, { type: 'round-start', tick: 140 }),
    v => v.m.events.splice(2, 0, { type: 'attack', side: 'player', kind: 'light', tick: 140 }),
    v => v.m.events.unshift({ type: 'attack', side: 'opponent', kind: 'low', tick: 5 }),
    v => v.cpu.stamina = specs.low.cost - 1, v => v.cpu.rearmControls.light = true, v => v.cpu.attack = {},
    v => v.cpu.movesetV207 = { rearm: 1 }, v => v.cpu.stun = .1, v => v.cpu.y = 3,
    v => v.m.fighters[0].guard = false, v => v.m.fighters[0].x -= 55, v => v.m.fighters[0].facing *= -1,
    v => v.m.fighters[0].movesetV207 = { low: true }, v => v.m.ai.observation.targetAirborne = true,
    v => v.m.projectiles.push({ owner: 'player' }), v => v.m.acidDropsV152 = [{}], v => v.m.acidPoolsV152 = [{}],
  ]) {
    const copy = structuredClone(state);
    edit(copy);
    assert.equal(project(copy), null, edit.toString());
  }
});

test('difficulty, profiles, authored encounters, special locks, team modes and P2 ownership remain distinct', () => {
  for (const branch of ['character-routes', 'campaign', 'contracts', 'challenges', 'on-demand']) {
    const m = run(create({ ...config, activityV119: { branch, id: branch } }), 280);
    assert.equal(launches(m).length, Number(branch === 'on-demand'), branch);
  }
  for (const change of [{ difficulty: 'easy' }, { opponentId: 'runner' }]) {
    const m = run(create({ ...config, ...change }), 420);
    assert.equal(launches(m).length, 0);
  }
  const locked = run(create({ ...config, rulesV119: { noSpecial: true } }), 275);
  assert.deepEqual(launches(locked).map(e => e.tick), [241]);
  assert.equal(locked.fighters[1].stats.specials, 0);
  const { m, prior, cpu } = decision();
  for (const property of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153']) {
    const args = [{ ...m, [property]: true }, cpu, m.fighters[0], m.ai, specs, m.ai.input, dt, true, prior];
    assert.equal(choose(...args), previous(...args), property);
  }
  const direct = run(create(config), 280, approach, {});
  assert.equal(direct.ai.decisions, 0);
  assert.equal(launches(direct).length, 0);
  run(m, 230, approach, { crouch: true });
  run(m, 280);
  assert.equal(launches(m).length, 0, 'a borrowed crouch cannot complete a suspended CPU decision');
});

test('repeated pressure spends the opportunity and must earn it back', () => {
  const standard = run(create(config), 620);
  assert.deepEqual(launches(standard).map(e => e.tick), [241]);
  assert.ok(standard.events.filter(e => e.type === 'block' && e.tick > 258).length >= 2);
  const advanced = run(create({ ...config, difficulty: 'hard', rulesV119: { noSpecial: true } }), 600);
  assert.deepEqual(launches(advanced).map(e => e.tick), [262, 577]);
  assert.ok(advanced.events.filter(e => e.type === 'block' && e.tick > 279 && e.tick < 577).length >= 2);
});

test('native duel tickets preserve the two blocks, crouch, startup and hit across reload and frame batching', () => {
  const ticket = begin(fresh(), config);
  assert.ok(ticket.applied);
  const options = { ...ticket.config, seed: 4, introSeconds: 0, holdRoundTransition: true };
  for (const tick of [197, 230, 250, 270]) {
    const m = run(create(options), tick);
    pause(m, true);
    const saved = checkpoint(snapshot(m), options);
    assert.ok(saved);
    const restored = normalize(JSON.parse(JSON.stringify(saved)), options).snapshot;
    for (const state of [m, restored]) {
      pause(state, false);
      step(state, dt, {}, null);
    }
    run(m, tick + 81);
    for (let i = 0; i < 40; i++) step(restored, 2 * dt, standing, null);
    assert.deepEqual(launches(restored).map(e => e.tick), [241]);
    assert.ok(restored.events.some(e => e.type === 'hit' && e.tick === 258));
    assert.deepEqual(snapshot(m), snapshot(restored));
  }
});

test('native replays seek backward and forward across both low block and contact with autonomous P2', () => {
  for (const input of [approach, tick => tick < 228 ? approach(tick) : crouching]) {
    const m = create(config), recorder = record(m), digests = new Map();
    const seeks = [225, 107, 171, 241, 258, 300];
    while (m.tick < 300) {
      const controls = input(m.tick);
      assert.ok(recorder.beforeStep(m, dt, controls, null));
      step(m, dt, controls, null);
      assert.ok(recorder.afterStep(m));
      if (seeks.includes(m.tick)) digests.set(m.tick, hash(m));
    }
    const replay = recorder.finish(m), reader = play(replay);
    assert.ok(verify(replay).valid);
    assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
    for (const tick of seeks) {
      assert.ok(reader.seek(tick));
      assert.equal(reader.getDigest(), digests.get(tick));
    }
  }
});
