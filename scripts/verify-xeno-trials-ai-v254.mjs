import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  XENO_TRIALS_ATTACKS_V96 as specs, getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsGrabPlanV254 as plan, chooseXenoTrialsTacticsV254 as choose } from '../src/xeno-trials-ai-v254.js';
import { chooseXenoTrialsHardTacticsV253 as previous } from '../src/xeno-trials-ai-v253.js';
import { getXenoTrialsFighterV96 as fighter, XENO_TRIALS_STAGES_V96 as stages } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { getXenoTrialsGroundGrabPairV212 as pair, XENO_TRIALS_GROUND_GRAB_KIND_V212 as kind }
  from '../src/xeno-trials-grapple-v212.js';
import { XENO_TRIALS_GROUND_BREAK_V213 as escape } from '../src/xeno-trials-grapple-v213.js';
import { getXenoTrialsGrappleViewV153 as view } from '../src/xeno-trials-grapple-v153.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash,
  XENO_TRIALS_REPLAY_SOURCE_HASH_V232 as sourceHash } from '../src/xeno-trials-replay-v232.js';

const config = { playerId: 'warrior', opponentId: 'warrior', seed: 4, difficulty: 'normal', introSeconds: 0,
  holdRoundTransition: true, stageId: 'xt254-orsay' };
const approach = { right: true };
const launched = m => m.events.filter(e => e.side === 'opponent' && e.type === 'attack' && e.kind === kind);
function run(m, until, controls = approach, direct = null) {
  while (m.tick < until && !m.result) step(m, dt, controls, direct);
  assert.equal(m.tick, until);
  return m;
}

// P1 walks into contact from the ordinary spawn. No combat state, meter,
// positions, input for P2 or attack receipts are injected into these duels.
for (const [opponentId, playerId, difficulty, seed, launch] of [
  ['warrior', 'warrior', 'normal', 4, 177], ['warrior', 'warrior', 'easy', 4, 376],
  ['royal-guard', 'warrior', 'normal', 2, 177], ['arachnoid', 'synth-trooper', 'easy', 1, 426],
  ['synth-guard', 'synth-guard', 'normal', 2, 401], ['combat-synth', 'synth-guard', 'easy', 2, 367],
]) test(`${difficulty} ${opponentId} signals and pays for an admitted hold against ${playerId}`, () => {
  const own = fighter(opponentId), grab = pair(own, fighter(playerId));
  const reaction = Math.ceil(profile(own).reactionTime * (difficulty === 'easy' ? 1.6 : 1) / dt);
  const tell = Math.ceil(reaction / 2), entry = launch - tell;
  const m = run(create({ ...config, playerId, opponentId, difficulty, seed }), entry - 1);
  const [player, cpu] = m.fighters, prior = m.ai.observation, before = cpu.stamina;
  assert.ok(prior.gap <= grab.contactGap && entry - prior.tick >= reaction);
  assert.ok(m.events.some(e => e.type === 'hit' && e.side === 'player' && e.tick < prior.tick));
  for (let i = entry; i < launch; i++) {
    run(m, i);
    assert.equal(cpu.guard, true);
    assert.equal(cpu.previousInput.heavy, false);
    assert.equal(cpu.attack, null);
    assert.equal(m.ai.observation.tick, entry);
  }
  const paid = cpu.stamina;
  assert.ok(Math.abs(before - paid - tell * 5 * dt) < 1e-8);
  run(m, launch);
  assert.equal(cpu.attack.kind, kind);
  assert.equal(cpu.previousInput.guard && cpu.previousInput.heavy, true);
  assert.equal(cpu.stamina, paid - grab.spec.cost);
  assert.equal(cpu.specialCooldown, grab.spec.cooldown);
  assert.equal(cpu.guard, false);
  assert.equal(launched(m).length, 1);
  const contact = launch + Math.ceil(grab.spec.startup / dt) - 1;
  run(m, contact - 1);
  assert.equal(m.grappleV153, undefined);
  const hp = player.hp;
  run(m, contact);
  assert.equal(m.opponentInputSourceV163, 'cpu');
  assert.equal(m.grappleV153.attacker, 'opponent');
  assert.equal(m.grappleV153.target, 'player');
  assert.equal(m.grappleV153.grabIdV212, grab.id);
  assert.equal(m.grappleV153.expiresTick, contact + grab.durationTicks);
  assert.equal(player.hp, hp - Math.round(grab.spec.damage * own.power));
  const held = m.grappleV153;
  run(m, held.expiresTick, {});
  assert.equal(m.grappleV153, undefined);
  assert.equal(m.events.at(-1).reason, 'timeout');
  assert.equal(launched(m).length, 1);
});

test('reacting to the tell makes the committed grab miss, chip or lose to a jab', () => {
  for (const response of [{ left: true }, { jump: true }, { crouch: true }, { guard: true }, { light: true }]) {
    const m = run(create(config), 161), [player, cpu] = m.fighters;
    const hp = player.hp;
    if (response.light) run(m, 177);
    run(m, 205, response);
    assert.equal(launched(m)[0].tick, 177);
    assert.ok(cpu.specialCooldown > 0, 'a missed grab is still paid');
    assert.equal(m.grappleV153, undefined);
    assert.equal(player.hp, hp - Number(!!response.guard));
    if (response.guard) assert.equal(m.events.at(-1).type, 'block');
    if (response.light) {
      assert.equal(cpu.attack, null);
      assert.equal(cpu.hp, fighter(cpu.id).hp - specs.light.damage);
    }
  }
});

test('guard escape and the faster paid break both work against a native captor', () => {
  const slow = run(create(config), 205);
  const grab = pair(fighter('warrior'), fighter('warrior'));
  run(slow, 205 + grab.escapeTicks, { guard: true });
  assert.equal(slow.events.at(-1).reason, 'escaped');
  assert.equal(slow.fighters[1].stats.grappleTicksV153, 1);
  const fast = run(create(config), 205), [player, cpu] = fast.fighters;
  run(fast, 225, { guard: true });
  assert.equal(view(fast).escapeV213.state, 'ready');
  const stamina = player.stamina;
  run(fast, 226, { guard: true, light: true });
  assert.equal(player.stamina, stamina - escape.cost);
  assert.equal(view(fast).escapeV213.state, 'committed');
  run(fast, 226 + escape.effortTicks, { guard: true });
  assert.equal(fast.events.at(-1).reason, 'countered');
  assert.equal(cpu.stun, escape.captorRecovery);
  assert.equal(player.stun, escape.captiveRecovery);
  assert.equal(player.stats.grappleEscapesV153, 1);
  assert.equal(cpu.stats.grappleTicksV153, undefined);
});

test('the read requires two observations, contact evidence and resources, without seeing player commands', () => {
  const m = run(create(config), 160), prior = m.ai.observation;
  run(m, 161);
  const project = (state, last = prior) => plan(state, state.fighters[1], state.fighters[0], state.ai, specs, dt, true, last);
  const before = structuredClone(m), p = project(m);
  assert.equal(p.launchTick, 177);
  assert.deepEqual(m, before);
  const blind = structuredClone(m);
  for (const field of ['attack', 'previousInput', 'rearmControls', 'guard']) {
    Object.defineProperty(blind.fighters[0], field, { get() { throw new Error('read P1 ' + field); } });
  }
  assert.deepEqual(project(blind), p);
  for (const change of [{ gap: 9 }, { targetAirborne: true }, { tick: 160 }, { direction: 1 }, { tick: 106 }])
    assert.equal(project(m, { ...prior, ...change }), null);
  for (const edit of [
    v => v.events.shift(), v => v.events.at(-1).type = 'block', v => v.events.at(-1).damage++,
    v => v.events[0].tick -= 30, v => v.events.splice(1, 0, { tick: 103, type: 'round-start' }),
    v => v.fighters[0].id = 'runner', v => v.fighters[0].x -= 12, v => v.fighters[1].facing = 1,
    v => v.fighters[1].stamina = 22, v => v.fighters[1].rearmControls.heavy = true,
    v => v.fighters[1].specialCooldown = .1, v => v.fighters[1].attack = { kind: 'light' },
    v => v.ai.observation.gap = 12, v => v.ai.observation.projectileThreat = true,
    v => v.projectiles.push({ owner: 'player' }), v => v.acidPoolsV152 = [{}],
    v => v.config.rulesV119.noSpecial = true, v => v.config.rulesV119.specialLockSeconds = 20,
  ]) {
    const copy = structuredClone(m);
    edit(copy);
    assert.equal(project(copy), null, edit.toString());
  }
});

test('campaign and team modes, advanced CPU, direct controls and restricted contracts keep their tactics', () => {
  for (const branch of ['character-routes', 'campaign', 'contracts', 'challenges', 'on-demand']) {
    const m = run(create({ ...config, activityV119: { branch, id: branch } }), 225);
    assert.equal(launched(m).length, Number(branch === 'on-demand'), branch);
  }
  for (const extra of [{ rulesV119: { noSpecial: true } }, { rulesV119: { specialLockSeconds: 20 } }, { difficulty: 'hard' }]) {
    assert.equal(launched(run(create({ ...config, ...extra }), 225)).length, 0);
  }
  const m = run(create(config), 160), prior = m.ai.observation;
  run(m, 161);
  for (const property of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153']) {
    const altered = { ...m, [property]: true };
    const args = [altered, m.fighters[1], m.fighters[0], m.ai, specs, m.ai.input, dt, true, prior];
    assert.equal(choose(...args), previous(...args), property);
  }
  const direct = run(create(config), 225, approach, {});
  assert.equal(direct.ai.decisions, 0);
  assert.equal(launched(direct).length, 0);
  run(m, 166, approach, { guard: true });
  run(m, 205);
  assert.equal(launched(m).length, 0, 'returning from P2 guard cannot complete the CPU tell');
});

test('holding forward cannot chain consecutive grabs after a break or timeout', () => {
  for (const difficulty of ['easy', 'normal']) {
    const m = run(create({ ...config, difficulty }), difficulty === 'easy' ? 404 : 205);
    const born = m.tick;
    if (difficulty === 'normal') {
      run(m, born + 20, { guard: true });
      run(m, born + 21, { guard: true, light: true });
      run(m, born + 29, { guard: true });
      assert.equal(m.events.at(-1).reason, 'countered');
    }
    run(m, born + 500);
    assert.equal(launched(m).length, 1);
    assert.equal(m.grappleV153, undefined);
  }
});

test('native ticket survives the tell, grab startup and an active player hold at two frame rates', () => {
  const ticket = begin(fresh(), config);
  assert.ok(ticket.applied);
  const options = { ...ticket.config, seed: 4, introSeconds: 0, holdRoundTransition: true };
  for (const tick of [170, 190, 212]) {
    const m = run(create(options), tick);
    pause(m, true);
    const saved = checkpoint(snapshot(m), options);
    assert.ok(saved);
    const restored = normalize(JSON.parse(JSON.stringify(saved)), options).snapshot;
    for (const state of [m, restored]) pause(state, false);
    run(m, tick + 160, {});
    for (let i = 0; i < 80; i++) step(restored, 2 * dt, {}, null);
    assert.ok(restored.events.some(e => e.type === 'grapple-start-v153' && e.tick === 205));
    assert.deepEqual(snapshot(m), snapshot(restored));
  }
});

function capture(stageId, frames) {
  const m = create({ ...config, stageId }), recorder = record(m);
  for (let tick = 0; tick < frames; tick++) {
    const controls = tick < 205 ? approach : { guard: true, light: tick === 225 };
    assert.ok(recorder.beforeStep(m, dt, controls, null));
    step(m, dt, controls, null);
    assert.ok(recorder.afterStep(m));
  }
  return { m, replay: recorder.finish(m) };
}

test('each registered stage retains its exact identity on native replay creation and playback', () => {
  const ids = new Set(stages.map(stage => stage.id));
  assert.equal(ids.size, stages.length);
  assert.ok(ids.has(config.stageId));
  for (const id of ids) {
    const { replay } = capture(id, 2), reader = play(replay);
    assert.equal(replay.config.stageId, id);
    assert.ok(reader.step(2));
    assert.equal(reader.getState().config.stageId, id);
    assert.equal(reader.getView().verified, true);
  }
});

test('Orsay replay seeks across the tell, grab, escape and recovery with autonomous P2', () => {
  const { m, replay } = capture(config.stageId, 275), reader = play(replay);
  assert.equal(replay.sourceHash, sourceHash);
  assert.equal(replay.config.stageId, 'xt254-orsay');
  assert.ok(verify(replay).valid);
  assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
  for (const tick of [205, 170, 177, 226, 234, replay.operations]) {
    assert.ok(reader.seek(tick));
    assert.equal(reader.getDigest(), hash(capture(config.stageId, tick).m));
  }
  assert.equal(reader.getDigest(), hash(m));
  assert.equal(m.events.at(-1).reason, 'countered');
});
