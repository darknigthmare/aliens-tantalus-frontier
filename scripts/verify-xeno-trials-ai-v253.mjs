import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  XENO_TRIALS_ATTACKS_V96 as specs, getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsCadencePlanV253 as plan, chooseXenoTrialsHardTacticsV253 as choose }
  from '../src/xeno-trials-ai-v253.js';
import { chooseXenoTrialsHardTacticsV252 as previous } from '../src/xeno-trials-ai-v252.js';
import { XENO_TRIALS_PARRY_V208 as parry } from '../src/xeno-trials-defense-v208.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const jab = { opponentId: 'warrior', seed: 2, walk: 78, interval: 54, kind: 'light', contact: 197 };
const low = { ...jab, walk: 88, interval: 65, kind: 'low', contact: 236 };
const synth = { ...jab, opponentId: 'synth-guard', seed: 10, walk: 80, interval: 48, contact: 187 };
const config = ({ opponentId, seed }) => ({ playerId: 'warrior', opponentId, seed, difficulty: 'hard',
  introSeconds: 0, holdRoundTransition: true });
const read = m => plan(m, m.fighters[1], m.fighters[0], m.ai, specs, dt);
const impacts = m => m.events.filter(e => e.type === 'hit' && e.side === 'opponent');

// Untouched spawns. The first two attacks and the approach stay identical even
// if P1 delays the third press or leaves it out entirely. P2 is always native.
function input(tick, { walk, interval, kind }, delay = 0) {
  const third = walk + 2 * interval;
  const light = tick === walk || tick === walk + interval || tick === third + delay;
  return { right: tick < third, light, crouch: kind === 'low' && light };
}
function run(row, end, delay = 0, m = create(config(row)), direct = null) {
  while (m.tick < end) step(m, dt, input(m.tick, row, delay), direct);
  return m;
}

for (const row of [jab, low, synth, { ...low, opponentId: 'grid' }]) {
  test(`${row.opponentId} reads two ${row.kind} hits, telegraphs, pays and parries on the third beat`, () => {
    const reaction = Math.ceil(profile(fighter(row.opponentId)).reactionTime * .65 / dt);
    const start = row.contact - 3, m = run(row, start - reaction - 1), cpu = m.fighters[1];
    const hits = impacts(m);
    assert.equal(m.opponentInputSourceV163, 'cpu');
    assert.equal(hits.length, 2);
    assert.equal(hits[1].tick - hits[0].tick, row.interval);
    assert.ok(m.tick - hits[1].tick >= reaction);
    assert.equal(cpu.guard, false);
    assert.equal(read(m), null);
    const before = cpu.stamina;
    run(row, start - 1, 0, m);
    assert.equal(cpu.guard, true);
    assert.equal(Boolean(cpu.movesetV207?.low), row.kind === 'low');
    assert.ok(Math.abs(cpu.stamina - (before - reaction * 5 * dt)) < 1e-8);
    const saved = cpu.stamina;
    run(row, start, 0, m);
    assert.equal(cpu.parryV208.started, start);
    assert.equal(cpu.parryV208.readyTick, start + parry.cooldownTicks);
    assert.equal(cpu.stamina, saved - parry.cost);
    assert.equal(cpu.guard, false);
    run(row, row.contact, 0, m);
    const receipt = m.events.at(-1);
    assert.equal(receipt.type, 'parry-v208');
    assert.equal(receipt.tick, row.contact);
    assert.equal(receipt.attackIdV208, m.fighters[0].attack.id);
    assert.equal(receipt.damage, 0);
    assert.equal(cpu.stats.blocks, 1);
    assert.equal(cpu.hp, fighter(row.opponentId).hp - 2 * specs[row.kind].damage);
    assert.equal(cpu.parryV208.openingId, receipt.id);
    run(row, row.contact + 36, 0, m);
    assert.ok(m.events.some(e => e.tick > row.contact && e.type === 'hit' && e.side === 'player'));
  });
}

for (const row of [jab, low]) test(`${row.kind} bait spends the same parry and a delayed third strike lands`, () => {
  const start = row.contact - 3;
  const real = run(row, start), late = run(row, start, 9), absent = run(row, start, Infinity);
  assert.equal(absent.fighters[0].attack, null);
  for (const m of [late, absent]) {
    assert.deepEqual(m.fighters[1].parryV208, real.fighters[1].parryV208);
    assert.equal(m.fighters[1].stamina, real.fighters[1].stamina);
    run(row, start + parry.activeTicks, m === absent ? Infinity : 9, m);
    assert.equal(m.fighters[1].parryV208.started, 0);
    assert.equal(m.fighters[1].parryV208.openingId, 0);
    assert.equal(m.fighters[1].guard, false);
  }
  run(row, row.contact + 9, 9, late);
  assert.equal(impacts(late).length, 3);
  assert.equal(impacts(late).at(-1).damage, specs[row.kind].damage);
  assert.equal(late.fighters[1].stats.blocks, 0);
  assert.equal(late.fighters[1].parryV208.readyTick, start + parry.cooldownTicks);
});

test('the close jab fallback needs a genuine parry, full reaction, reach and recovery time', () => {
  const m = run(synth, 207), cpu = m.fighters[1];
  assert.equal(read(m), null);
  const decision = { ...m, tick: m.tick + 1 };
  const answer = read(decision);
  assert.equal(answer.input.light, true);
  assert.equal(decision.tick - synth.contact, answer.reactionTicks);
  for (const edit of [
    v => v.fighters[0].attack.id++, v => v.fighters[0].attack.age += .03,
    v => v.fighters[0].attack.hit = false, v => v.fighters[0].x -= 30,
    v => v.fighters[1].stamina = specs.light.cost - 1, v => v.fighters[1].previousInput.light = true,
    v => v.fighters[1].rearmControls.light = true, v => v.events.pop(),
  ]) {
    const copy = structuredClone(decision);
    edit(copy);
    assert.equal(read(copy), null, edit.toString());
  }
  run(synth, 208, 0, m);
  assert.equal(cpu.attack.kind, 'light');
  assert.equal(cpu.previousInput.light, true);
  assert.equal(m.ai.input.light, false, 'V119 did not already request the jab');
  run(synth, 218, 0, m);
  assert.equal(m.events.at(-1).type, 'hit');
  assert.equal(m.events.at(-1).side, 'player');
});

test('prediction is pure, ignores current commands, and rejects incomplete or mixed evidence', () => {
  const m = run(jab, 180, Infinity), before = structuredClone(m);
  const answer = read(m);
  assert.equal(answer.parryTick, 194);
  assert.deepEqual(answer.input, { guard: true });
  assert.deepEqual(m, before);
  const blind = structuredClone(m);
  for (const field of ['attack', 'previousInput', 'rearmControls']) {
    Object.defineProperty(blind.fighters[0], field, { get() { throw new Error('read P1 ' + field); } });
  }
  assert.deepEqual(read(blind), answer);
  for (const edit of [
    v => v.events.shift(), v => v.events[0].kind = 'low', v => v.events[0].tick--,
    v => v.events[2].type = 'block', v => v.events[2].damage = 1,
    v => v.events[3].type = 'round-start', v => v.events[3].side = 'player',
    v => v.events.at(-1).attacker = 'opponent', v => v.events.at(-1).tick--,
    v => v.ai.observation.tick = answer.lastHitTick, v => v.ai.observation.projectileThreat = true,
    v => v.fighters[1].id = 'runner', v => v.fighters[1].stamina = 24,
    v => v.fighters[1].facing = 1, v => v.fighters[1].y = 1, v => v.fighters[0].x -= 100,
    v => v.fighters[1].stun = .1, v => v.fighters[1].rearmControls.guard = true,
    v => v.fighters[1].parryV208 = { readyTick: 200 }, v => v.fighters[1].attack = { kind: 'heavy' },
    v => v.projectiles.push({ owner: 'player' }), v => v.acidPoolsV152 = [{}],
  ]) {
    const copy = structuredClone(m);
    edit(copy);
    assert.equal(read(copy), null, edit.toString());
  }
});

test('lower difficulties, authored activities, suspended fights and non-duel controls keep their behavior', () => {
  const m = run(jab, 180);
  for (const field of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153']) {
    assert.equal(read({ ...m, [field]: true }), null, field);
  }
  for (const difficulty of ['normal', 'easy']) assert.equal(read({ ...m, config: { ...m.config, difficulty } }), null);
  for (const branch of ['character-routes', 'campaign', 'challenges', 'contracts', 'on-demand']) {
    const full = run(jab, jab.contact, 0, create({ ...config(jab), activityV119: { branch, id: branch } }));
    assert.equal(impacts(full).length, branch === 'on-demand' ? 2 : 3, branch);
  }
  const direct = run(jab, jab.contact, 0, create(config(jab)), {});
  assert.equal(direct.opponentInputSourceV163, 'direct');
  assert.equal(direct.ai.decisions, 0);
  assert.equal(direct.fighters[1].parryV208, undefined);
});

test('movement and dedicated controls retain their previous priorities', () => {
  const m = run(jab, 180);
  for (const action of ['left', 'right', 'jump', 'special', 'super', 'parry', 'evade', 'crouch', 'antiAir', 'signature2', 'signature3']) {
    const args = [m, m.fighters[1], m.fighters[0], m.ai, specs, { [action]: true }, dt, false, m.ai.observation];
    assert.deepEqual(choose(...args), previous(...args), action);
  }
});

test('a native ticket resumes during low guard, active low parry and the confirmed opening', () => {
  const ticket = begin(fresh(), config(low));
  assert.ok(ticket.applied);
  const options = { ...ticket.config, seed: low.seed, introSeconds: 0, holdRoundTransition: true };
  for (const at of [225, 234, 237]) {
    const m = run(low, at, 0, create(options));
    pause(m, true);
    const saved = checkpoint(snapshot(m), options);
    assert.ok(saved);
    const restored = normalize(JSON.parse(JSON.stringify(saved)), options).snapshot;
    for (const state of [m, restored]) pause(state, false);
    run(low, at + 80, 0, m);
    for (let k = 0; k < 40; k++) step(restored, 2 * dt, {}, null);
    assert.ok(restored.events.some(e => e.type === 'parry-v208' && e.tick === low.contact));
    assert.deepEqual(snapshot(m), snapshot(restored));
  }
});

test('native replay seeks across the setup, parry and jab without a P2 input stream', () => {
  const m = create(config(synth)), recorder = record(m);
  for (let tick = 0; tick < 260; tick++) {
    const controls = input(tick, synth);
    assert.ok(recorder.beforeStep(m, dt, controls, null));
    step(m, dt, controls, null);
    assert.ok(recorder.afterStep(m));
  }
  const replay = recorder.finish(m), reader = play(replay);
  assert.ok(verify(replay).valid);
  assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
  for (const tick of [185, 218, 163, 187, 208, replay.operations]) {
    assert.ok(reader.seek(tick));
    assert.equal(reader.getDigest(), hash(run(synth, tick)));
  }
});
