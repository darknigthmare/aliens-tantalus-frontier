import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  XENO_TRIALS_ATTACKS_V96 as specs, getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsJumpInPlanV255 as plan, chooseXenoTrialsTacticsV255 as choose } from '../src/xeno-trials-ai-v255.js';
import { chooseXenoTrialsTacticsV254 as previous } from '../src/xeno-trials-ai-v254.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const config = { playerId: 'warrior', opponentId: 'warrior', seed: 4, difficulty: 'normal', introSeconds: 0,
  holdRoundTransition: true, stageId: 'xt254-orsay' };
const anti = specs['anti-air'];
const jump = tick => ({ jump: tick === 0, right: true });
const bait = tell => tick => ({ jump: tick === 0, right: tick < tell + 3 || tick >= tell + 17, light: tick === 106 });
const launches = m => m.events.filter(e => e.side === 'opponent' && e.type === 'attack' && e.kind === 'anti-air');
function run(m, until, input = jump, direct = null) {
  while (m.tick < until && !m.result) step(m, dt, input(m.tick), direct);
  assert.equal(m.tick, until);
  return m;
}

// Native CPU, ordinary spawns and only the jump and forward controls for P1.
// Retain the CPU before its guard starts so we can independently project the
// decision using the same airborne observation seen after P1's movement.
function decision(options, tell) {
  const m = run(create(options), tell - 1);
  const prior = m.ai.observation, cpu = structuredClone(m.fighters[1]);
  run(m, tell);
  return { m, prior, cpu };
}

for (const [difficulty, opponentId, seed, tell, launch, contact, playerId = 'warrior'] of [
  ['normal', 'warrior', 4, 65, 75, 90], ['normal', 'royal-guard', 1, 65, 75, 90],
  ['normal', 'synth-guard', 10, 65, 75, 90], ['normal', 'combat-synth', 10, 55, 64, 79],
  ['hard', 'synth-trooper', 2, 55, 61, 76], ['hard', 'warrior', 4, 43, 50, 65],
  ['hard', 'import-blue-drone', 2, 43, 50, 71], ['hard', 'warrior', 1, 43, 50, 67, 'runner'],
  ['hard', 'synth-trooper', 1, 55, 61, 85, 'arachnoid'], ['normal', 'synth-guard', 10, 65, 75, 90, 'arachnoid'],
]) test(`${difficulty} ${opponentId} guards then intercepts a sustained ${playerId} jump-in at its own timing`, () => {
  const { m, prior, cpu: before } = decision({ ...config, difficulty, playerId, opponentId, seed }, tell);
  const [player, cpu] = m.fighters, own = fighter(opponentId), hp = player.hp;
  const p = plan(m, before, player, m.ai, specs, dt, true, prior);
  assert.equal(p.launchTick, launch);
  assert.equal(p.contactTick, contact);
  assert.ok(prior.targetAirborne && m.ai.observation.targetAirborne && tell - prior.tick >= p.reactionTicks);
  assert.equal(p.reactionTicks, Math.ceil(profile(own).reactionTime * (difficulty === 'hard' ? .65 : 1) / dt));
  assert.ok(Math.abs(p.closing - fighter(player.id).speed * dt) < 1e-8);
  for (let tick = tell; tick < launch; tick++) {
    run(m, tick);
    assert.ok(cpu.guard && !cpu.attack && cpu.previousInput.guard);
    assert.equal(m.ai.observation.tick, tell);
    assert.equal(cpu.x, before.x);
  }
  const paid = cpu.stamina;
  assert.ok(Math.abs(before.stamina - paid - (launch - tell) * 5 * dt) < 1e-8);
  run(m, launch);
  assert.equal(cpu.attack.kind, 'anti-air');
  assert.equal(cpu.guard, false);
  assert.equal(cpu.stamina, Math.min(own.stamina, paid + dt * 24) - anti.cost);
  run(m, contact - 1);
  assert.equal(player.hp, hp);
  run(m, contact);
  assert.ok(player.y > 0 && player.vy < 0 && cpu.attack.hit);
  assert.equal(player.hp, hp - Math.round(anti.damage * own.power));
  assert.equal(m.opponentInputSourceV163, 'cpu');
  assert.deepEqual(launches(m).map(e => e.tick), [launch]);
});

for (const [difficulty, tell, launch] of [['normal', 65, 75], ['hard', 43, 50]]) {
  test(`${difficulty} brief neutral after the tell baits a real whiff, then a jab punishes recovery`, () => {
    const m = run(create({ ...config, difficulty }), tell);
    const [player, cpu] = m.fighters, hp = cpu.hp;
    assert.ok(cpu.guard);
    run(m, 104, bait(tell));
    assert.deepEqual(launches(m).map(e => e.tick), [launch]);
    assert.equal(player.hp, fighter(player.id).hp);
    assert.equal(player.y, 0);
    assert.ok(cpu.attack.age >= anti.startup + anti.active && !cpu.attack.hit && cpu.stamina < 79);
    run(m, 117, bait(tell));
    assert.equal(cpu.attack, null);
    assert.ok(cpu.stun > 0 && cpu.hp === hp - specs.light.damage);
    assert.equal(m.events.at(-1).side, 'opponent');
  });
}

test('two current samples, a descending contact in reach and sufficient stamina are necessary', () => {
  const { m, prior, cpu } = decision(config, 65);
  const state = { m, prior, cpu };
  const project = v => plan(v.m, v.cpu, v.m.fighters[0], v.m.ai, specs, dt, true, v.prior);
  const before = structuredClone(state), expected = project(state);
  assert.equal(expected.launchTick, 75);
  assert.deepEqual(state, before);
  const blind = structuredClone(state);
  for (const field of ['attack', 'previousInput', 'rearmControls', 'guard']) {
    Object.defineProperty(blind.m.fighters[0], field, { get() { throw new Error('read P1 ' + field); } });
  }
  assert.deepEqual(project(blind), expected);
  for (const edit of [
    v => v.prior = null, v => v.prior.tick++, v => v.prior.direction *= -1, v => v.prior.targetAirborne = false,
    v => v.prior.projectileThreat = true, v => v.prior.roomBehind -= 60, v => v.prior.gap += 70,
    v => v.cpu.stamina = anti.cost, v => v.cpu.rearmControls.guard = true, v => v.cpu.stun = .2,
    v => v.cpu.movementV210 = {}, v => v.cpu.attack = { kind: 'light' }, v => v.cpu.facing *= -1,
    v => v.m.fighters[0].y = 5, v => v.m.fighters[0].x -= 20, v => v.m.fighters[0].vy = 500,
    v => v.m.projectiles.push({ owner: 'player' }), v => v.m.acidPoolsV152 = [{}], v => v.m.acidDropsV152 = [{}],
    v => v.m.events.push({ type: 'attack', tick: 10, kind: 'anti-air', side: 'opponent' }),
  ]) {
    const copy = structuredClone(state);
    edit(copy);
    assert.equal(project(copy), null, edit.toString());
  }
});

test('the CPU never mistakes its own pursuit for a jump-in, nor reads a jump button on takeoff', () => {
  for (const difficulty of ['normal', 'hard']) {
    for (const input of [tick => ({ jump: tick === 0 }), tick => ({ ...jump(tick), left: true, right: false }),
      tick => ({ right: true, jump: tick === 61 })]) {
      assert.equal(launches(run(create({ ...config, difficulty }), 92, input)).length, 0);
    }
  }
});

test('on-demand duels opt in, campaigns, other modes and direct P2 keep the previous tactics', () => {
  for (const branch of ['character-routes', 'campaign', 'contracts', 'challenges', 'on-demand']) {
    const m = run(create({ ...config, activityV119: { branch, id: branch } }), 95);
    assert.equal(launches(m).length, Number(branch === 'on-demand'), branch);
  }
  assert.equal(launches(run(create({ ...config, difficulty: 'easy' }), 95)).length, 0);
  const { m, prior, cpu } = decision(config, 65);
  for (const property of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153']) {
    const args = [{ ...m, [property]: true }, cpu, m.fighters[0], m.ai, specs, m.ai.input, dt, true, prior];
    assert.equal(choose(...args), previous(...args), property);
  }
  const direct = run(create(config), 95, jump, {});
  assert.equal(direct.ai.decisions, 0);
  assert.equal(launches(direct).length, 0);
  run(m, 68, jump, { guard: true });
  run(m, 95);
  assert.equal(launches(m).length, 0, 'direct guard cannot complete the interrupted CPU tell');
});

test('the original specialists and incompatible committed actions retain priority', () => {
  const runner = run(create({ ...config, opponentId: 'runner', difficulty: 'hard' }), 92);
  assert.deepEqual(launches(runner).map(e => e.tick), [49]);
  const setup = run(create({ ...config, seed: 1 }), 92);
  assert.equal(setup.fighters[1].attack.kind, 'special');
  assert.equal(launches(setup).length, 0);
});

test('checkpoint and reload preserve guard, startup and recovery across frame rates', () => {
  const ticket = begin(fresh(), config);
  assert.ok(ticket.applied);
  const options = { ...ticket.config, seed: 4, introSeconds: 0, holdRoundTransition: true };
  for (const tick of [68, 79, 108]) {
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
    for (let i = 0; i < 40; i++) step(restored, 2 * dt, jump(1), null);
    assert.deepEqual(launches(restored).map(e => e.tick), [75]);
    assert.ok(restored.events.some(e => e.type === 'hit' && e.tick === 90));
    assert.deepEqual(snapshot(m), snapshot(restored));
  }
});

test('native replay seeks across both a paid miss and contact with only P1 inputs', () => {
  for (const input of [jump, bait(65)]) {
    const m = create(config), recorder = record(m), digests = new Map();
    const seeks = [75, 68, 90, 117, 140];
    while (m.tick < 140) {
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
