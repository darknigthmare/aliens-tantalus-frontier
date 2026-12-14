import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  XENO_TRIALS_ATTACKS_V96 as specs, getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBreakPlanV257 as plan, chooseXenoTrialsTacticsV257 as choose } from '../src/xeno-trials-ai-v257.js';
import { chooseXenoTrialsTacticsV256 as previous } from '../src/xeno-trials-ai-v256.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 as gap, XENO_TRIALS_ARENA_V105 as arena } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { XENO_TRIALS_GROUND_RELEASE_V218 as release, getXenoTrialsGrappleViewV153 as view } from '../src/xeno-trials-grapple-v153.js';
import { getXenoTrialsGroundGrabPairV212 as pair } from '../src/xeno-trials-grapple-v212.js';
import { XENO_TRIALS_GROUND_BREAK_V213 as rules, XENO_TRIALS_GROUND_BREAK_START_V213 as effort }
  from '../src/xeno-trials-grapple-v213.js';
import { beginXenoTrialsV96 as begin, createXenoTrialsProgressV96 as fresh } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const config = { playerId: 'warrior', opponentId: 'warrior', seed: 4, difficulty: 'hard',
  introSeconds: 0, holdRoundTransition: true, stageId: 'xt254-orsay' };
const chord = { guard: true, heavy: true };
const idle = () => ({});
const attempts = m => m.events.filter(e => e.type === effort);
const ending = m => m.events.findLast(e => e.type === 'grapple-end-v153');

// P1 walks into contact from the real spawn, then taps heavy while guarding.
// No actor, meter, contact, clock or CPU controls are injected into these fights.
function attempt(m) {
  const [a, b] = m.fighters;
  if (gap(a, b, a.facing) > 5 && !a.attack) return a.x < b.x ? { right: true } : { left: true };
  return { guard: true, heavy: m.tick % 4 === 0 };
}
function run(m, until, input = idle, direct = null) {
  while (m.tick < until && !m.result) step(m, dt, input(m), direct);
  assert.equal(m.tick, until);
  return m;
}
function capture(born, options = {}) {
  const m = run(create({ ...config, ...options }), born, attempt);
  assert.equal(m.grappleV153?.bornTick, born);
  assert.equal(m.grappleV153.target, 'opponent');
  assert.equal(m.grappleV153.attacker, 'player');
  assert.equal(m.opponentInputSourceV163, 'cpu');
  return m;
}

for (const [difficulty, playerId, opponentId, seed, born, start] of [
  ['normal', 'warrior', 'warrior', 4, 273, 309], ['hard', 'warrior', 'warrior', 4, 257, 292],
  ['hard', 'warrior', 'grid', 1, 125, 152], ['hard', 'warrior', 'import-blue-drone', 2, 109, 145],
  ['hard', 'royal-guard', 'warrior', 2, 143, 170], ['hard', 'synth-guard', 'combat-synth', 2, 193, 217],
  ['hard', 'combat-synth', 'synth-guard', 1, 371, 398], ['hard', 'warrior', 'armored-joe', 1, 353, 380],
  ['hard', 'acid-combat-synth', 'albino-combat-synth', 2, 203, 235],
]) test(`${difficulty} ${opponentId} avoids the next damage tick from ${playerId} at native cost`, () => {
  const m = capture(born, { playerId, opponentId, seed, difficulty }), [player, cpu] = m.fighters;
  const hold = m.grappleV153, hp = cpu.hp, playerHp = player.hp, stamina = cpu.stamina;
  const own = fighter(opponentId), grab = pair(fighter(playerId), own);
  const end = start + rules.effortTicks;
  assert.equal(hold.grabIdV212, grab.id);
  assert.ok(end <= hold.nextDamageTick);
  run(m, start - 1);
  assert.equal(hold.breakV213, undefined);
  assert.equal(view(m).escapeV213.state, 'ready');
  assert.ok(start + grab.escapeTicks - hold.escapeProgress - 1 > hold.nextDamageTick);
  assert.ok(start - born > release.minimumHeldTicks);
  run(m, start);
  assert.equal(cpu.stamina, stamina - rules.cost);
  assert.ok(cpu.previousInput.guard && cpu.previousInput.light);
  const receipt = attempts(m)[0];
  assert.equal(receipt.tick, start);
  assert.equal(receipt.grappleId, hold.id);
  assert.equal(receipt.staminaBeforeV213, stamina);
  for (let tick = start + 1; tick < end; tick++) {
    run(m, tick);
    assert.ok(cpu.previousInput.guard && !cpu.previousInput.light);
    assert.equal(view(m).escapeV213.state, 'committed');
  }
  run(m, end);
  assert.equal(m.grappleV153, undefined);
  assert.equal(ending(m).reason, 'countered');
  assert.equal(ending(m).breakStartV213, receipt.id);
  assert.equal(attempts(m).length, 1);
  assert.equal(cpu.hp, hp);
  assert.equal(cpu.stamina, stamina - rules.cost);
  assert.equal(cpu.stats.grappleEscapesV153, 1);
  assert.equal(player.stun, rules.captorRecovery);
  assert.equal(cpu.stun, rules.captiveRecovery);
  const reaction = Math.ceil(profile(own).reactionTime * .65 / dt);
  run(m, end + reaction - 1);
  assert.equal(cpu.attack, null);
  const before = cpu.stamina;
  run(m, end + reaction);
  if (difficulty === 'normal') {
    assert.equal(cpu.attack, null);
    return;
  }
  assert.equal(cpu.attack.kind, 'light');
  assert.equal(cpu.stamina, Math.min(before + 24 * dt, own.stamina) - specs.light.cost);
  const contact = m.tick + Math.ceil(specs.light.startup / dt) - 1;
  assert.ok((contact - end) * dt < rules.captorRecovery);
  run(m, contact);
  assert.equal(player.hp, playerHp - Math.round(specs.light.damage * own.power));
  assert.equal(m.events.at(-1).side, 'player');
});

for (const [playerId, opponentId, seed, born, end] of [
  ['runner', 'synth-trooper', 2, 202, 243], ['arachnoid', 'synth-sniper', 3, 402, 441],
  ['combat-synth', 'acid-combat-synth', 1, 343, 387], ['acid-combat-synth', 'synth-enforcer', 2, 511, 549],
  ['acid-combat-synth', 'cryo-combat-synth', 2, 519, 551],
]) test(`${opponentId} gives ground after breaking ${playerId}'s hold`, () => {
  const m = capture(born, { playerId, opponentId, seed }), [player, cpu] = m.fighters;
  const own = fighter(opponentId), hp = cpu.hp;
  run(m, end);
  assert.equal(ending(m).reason, 'countered');
  assert.equal(cpu.hp, hp);
  const origin = cpu.x, before = gap(cpu, player, cpu.facing);
  const reaction = Math.ceil(profile(own).reactionTime * .65 / dt);
  run(m, end + reaction - 1);
  assert.equal(cpu.x, origin);
  const available = Math.ceil(rules.captorRecovery / dt);
  for (let tick = end + reaction; tick < end + available; tick++) {
    const x = cpu.x;
    run(m, tick);
    assert.equal(cpu.attack, null);
    assert.ok(player.stun > 0);
    assert.ok(Math.abs(cpu.x - x + cpu.facing * own.speed * dt) < 1e-8);
  }
  assert.ok(Math.abs(gap(cpu, player, cpu.facing) - before - (available - reaction) * own.speed * dt) < 1e-8);
  assert.equal(attempts(m).length, 1);
});

test('a timely voluntary release beats the counter, a late or premature chord does not', () => {
  for (const delay of [release.minimumHeldTicks - 1, release.minimumHeldTicks, 34, 35, 36]) {
    const m = capture(257), [player, cpu] = m.fighters, stamina = cpu.stamina;
    run(m, 257 + delay - 1);
    step(m, dt, chord, null);
    if (delay >= release.minimumHeldTicks && delay < 35) {
      assert.equal(ending(m).reason, 'released');
      assert.equal(ending(m).heldTicksV218, delay);
      assert.equal(cpu.stamina, stamina);
      assert.equal(cpu.stun, release.captiveRecovery);
      assert.equal(player.stun, release.captorRecovery);
      assert.equal(attempts(m).length, 0);
    } else {
      run(m, 300);
      assert.equal(ending(m).reason, 'countered');
      assert.equal(attempts(m).length, 1);
    }
  }
});

test('releasing at the first opportunity lets P1 interrupt the next normal CPU decision', () => {
  const m = run(capture(257), 268), [player, cpu] = m.fighters;
  const hp = player.hp, targetHp = cpu.hp;
  step(m, dt, chord, null);
  assert.equal(ending(m).reason, 'released');
  run(m, 300);
  assert.equal(cpu.attack.kind, 'signature-2');
  assert.equal(player.stun, 0);
  step(m, dt, { light: true }, null);
  run(m, 311);
  assert.equal(cpu.hp, targetHp - specs.light.damage);
  assert.equal(player.hp, hp);
  assert.ok(!cpu.attack && cpu.stun > 0);
  assert.equal(attempts(m).length, 0);
});

test('an early enough free escape, low reserve or a late guard avoids a wasteful effort', () => {
  for (const [options, born, end, damage] of [
    [{ playerId: 'arachnoid', opponentId: 'synth-sniper', seed: 2 }, 250, 297, 0],
    [{ difficulty: 'normal', seed: 2 }, 369, 436, 4],
    [{ difficulty: 'normal', seed: 7 }, 269, 340, 4],
    [{ difficulty: 'easy' }, 173, 252, 4],
  ]) {
    const m = capture(born, options), cpu = m.fighters[1], stamina = cpu.stamina, hp = cpu.hp;
    if (!damage) assert.ok(m.grappleV153.nextDamageTick >= end && stamina >= rules.cost + specs.light.cost);
    if (options.seed === 2 && options.difficulty === 'normal')
      assert.ok(stamina >= rules.cost && stamina < rules.cost + specs.heavy.cost);
    run(m, end);
    assert.equal(ending(m).reason, 'escaped');
    assert.equal(attempts(m).length, 0);
    assert.equal(cpu.stamina, stamina);
    assert.equal(cpu.hp, hp - damage);
  }
});

// Detached negatives inspect a decision between P1 and P2 at the fixed step.
// Only the clock and the brain are advanced here, using the actual next step.
function inspect(tick) {
  const m = run(capture(257), tick - 1), before = structuredClone(m);
  step(m, dt, {}, null);
  before.ai = m.ai;
  before.tick = m.tick;
  return before;
}
const project = m => plan(m, m.fighters[1], m.fighters[0], m.ai, specs, dt);

test('after a real crossover the ranged CPU retreats left, respecting the wall and recovery window', () => {
  const m = create({ ...config, playerId: 'runner', opponentId: 'synth-trooper', seed: 2 });
  const [player, cpu] = m.fighters;
  assert.ok(player.x < cpu.x);
  run(m, 257, state => ({ right: true, jump: state.tick === 169 }));
  assert.ok(player.x > cpu.x && player.y > 0);
  run(m, 272);
  assert.equal(player.y, 0);
  run(m, 298, attempt);
  assert.equal(m.grappleV153.target, 'opponent');
  run(m, 333);
  assert.equal(ending(m).reason, 'countered');
  assert.equal(cpu.facing, 1);
  const origin = cpu.x;
  run(m, 350);
  assert.equal(cpu.x, origin);
  run(m, 351);
  assert.deepEqual(project(m).input, { left: true });
  assert.equal(cpu.x, origin - fighter(cpu.id).speed * dt);

  // The detached wall case preserves spacing and changes only free room.
  const boundary = structuredClone(m);
  boundary.fighters[0].x += arena.left - cpu.x;
  boundary.fighters[1].x = arena.left;
  assert.equal(project(boundary), null);
  run(m, 372);
  assert.equal(player.stun, 0);
  assert.equal(project(m), null);
});

test('only an admitted, witnessed, preventable hold can spend stamina without inspecting release controls', () => {
  const m = inspect(292), original = structuredClone(m), p = project(m);
  assert.equal(p.action, 'break');
  assert.equal(p.breakTick, 300);
  assert.ok(p.freeTick > m.grappleV153.nextDamageTick);
  assert.deepEqual(m, original);
  const blind = structuredClone(m);
  for (const key of ['previousInput', 'rearmControls', 'attack', 'guard', 'stamina']) {
    Object.defineProperty(blind.fighters[0], key, { get() { throw new Error('read P1 ' + key); } });
  }
  assert.deepEqual(project(blind), p);
  const danger = structuredClone(m);
  danger.fighters[1].stamina = rules.cost;
  assert.equal(project(danger), null);
  danger.fighters[1].hp = 4;
  assert.equal(project(danger).action, 'break');
  danger.fighters[1].stamina--;
  assert.equal(project(danger), null);
  for (const edit of [
    v => v.grappleV153.target = 'player', v => delete v.grappleV153.grabIdV212,
    v => v.grappleV153.nextDamageTick--, v => v.grappleV153.escapeProgress = rules.minHeld - 1,
    v => v.grappleV153.escapeProgress = rules.maxHeld + 1, v => v.grappleV153.breakV213 = {},
    v => v.events.splice(-2, 1), v => v.events.at(-3).kind = 'special', v => v.events.at(-3).tick += 8,
    v => v.fighters[1].id = 'runner', v => v.fighters[1].previousInput.light = true,
    v => v.fighters[1].rearmControls.light = true, v => v.fighters[1].rearmControls.guard = true,
    v => v.fighters[1].stun = .1, v => v.fighters[1].y = 1, v => v.config.rulesV119.noSpecial = true,
    v => v.ai.decisionIn += dt, v => v.ai.observation.projectileThreat = true,
    v => v.projectiles.push({ owner: 'player' }), v => v.acidPoolsV152 = [{}], v => v.acidDropsV152 = [{}],
  ]) {
    const copy = structuredClone(m);
    edit(copy);
    assert.equal(project(copy), null, edit.toString());
  }
});

test('the recoil response requires matching receipts, an open lane and time for an ordinary light', () => {
  const m = inspect(321);
  assert.equal(project(m).action, 'jab');
  for (const edit of [
    v => v.events.at(-1).reason = 'released', v => v.events.at(-1).breakStartV213++,
    v => v.events.at(-2).grappleId++, v => v.events.at(-2).tick--, v => v.events.at(-2).staminaBeforeV213 = 0,
    v => v.events.at(-2).heldTicksV213 = 1, v => v.events.splice(-4, 1),
    v => v.fighters[0].stun = .02, v => v.fighters[0].x -= 80, v => v.fighters[1].facing *= -1,
    v => v.fighters[1].stamina = specs.light.cost - 1, v => v.fighters[1].rearmControls.light = true,
  ]) {
    const copy = structuredClone(m);
    edit(copy);
    assert.equal(project(copy), null, edit.toString());
  }
});

test('authored fights, team modes and direct P2 preserve their own tactic and on-demand remains playable', () => {
  for (const branch of ['character-routes', 'campaign', 'contracts', 'challenges', 'on-demand']) {
    const m = run(capture(257, { activityV119: { branch, id: branch } }), 325);
    assert.equal(ending(m).reason, branch === 'on-demand' ? 'countered' : 'escaped');
  }
  const m = inspect(292);
  for (const property of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188']) {
    const args = [{ ...m, [property]: true }, m.fighters[1], m.fighters[0], m.ai, specs, m.ai.input, dt, false, null];
    assert.equal(choose(...args), previous(...args), property);
  }
  const direct = run(capture(257), 325, idle, { guard: true });
  assert.equal(ending(direct).reason, 'escaped');
  assert.equal(attempts(direct).length, 0);
  assert.equal(direct.opponentInputSourceV163, 'direct');
});

for (const [playerId, opponentId, seed, born, ticks] of [
  ['warrior', 'warrior', 4, 257, [290, 295, 304, 316, 325]],
  ['runner', 'synth-trooper', 2, 202, [232, 238, 251, 269]],
]) test(`${opponentId} preserves guard, effort, recoil and follow-up across reload and frame batching`, () => {
  const ticket = begin(fresh(), { ...config, playerId, opponentId, seed });
  assert.ok(ticket.applied);
  const options = { ...ticket.config, seed, introSeconds: 0, holdRoundTransition: true };
  for (const tick of ticks) {
    const m = run(capture(born, options), tick);
    const origin = m.fighters[1].x;
    pause(m, true);
    const saved = checkpoint(snapshot(m), options);
    assert.ok(saved);
    const restored = normalize(JSON.parse(JSON.stringify(saved)), options).snapshot;
    for (const state of [m, restored]) pause(state, false);
    run(m, tick + 70);
    for (let i = 0; i < 35; i++) step(restored, 2 * dt, {}, null);
    assert.equal(attempts(restored).length, 1);
    assert.equal(ending(restored).reason, 'countered');
    if (opponentId === 'warrior')
      assert.ok(restored.events.some(e => e.type === 'hit' && e.side === 'player' && e.tick === 331));
    else assert.ok(restored.fighters[1].x > origin);
    assert.deepEqual(snapshot(m), snapshot(restored));
  }
});

test('native replay seeks across both the voluntary release and the complete CPU reversal', () => {
  for (const releaseEarly of [false, true]) {
    const m = create(config), recorder = record(m), digests = new Map();
    const seeks = [257, 229, 269, 292, 300, 321, 331, 350];
    while (m.tick < 350) {
      const input = m.tick < 257 ? attempt(m) : releaseEarly && m.tick === 268 ? chord : {};
      assert.ok(recorder.beforeStep(m, dt, input, null));
      step(m, dt, input, null);
      assert.ok(recorder.afterStep(m));
      if (seeks.includes(m.tick)) digests.set(m.tick, hash(m));
    }
    const replay = recorder.finish(m), reader = play(replay);
    assert.equal(ending(m).reason, releaseEarly ? 'released' : 'countered');
    assert.ok(verify(replay).valid);
    assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
    for (const tick of seeks) {
      assert.ok(reader.seek(tick));
      assert.equal(reader.getDigest(), digests.get(tick));
    }
  }
});
