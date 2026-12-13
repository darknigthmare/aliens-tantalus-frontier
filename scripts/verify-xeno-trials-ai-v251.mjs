import assert from 'node:assert/strict';
import test from 'node:test';
import { getXenoTrialsLowPulseJumpPlanV251 as plan, chooseXenoTrialsHardTacticsV251 as choose }
  from '../src/xeno-trials-ai-v251.js';
import { chooseXenoTrialsHardTacticsV250 as prior } from '../src/xeno-trials-ai-v250.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { getXenoTrialsHurtBoundsV207 as hurt, getXenoTrialsLowScaleV207 as lowScale }
  from '../src/xeno-trials-moveset-v207.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  XENO_TRIALS_ATTACKS_V96 as specs, setXenoTrialsPausedV96 as pause, getXenoTrialsSnapshotV96 as snapshot }
  from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, createXenoTrialsReplayPlayerV232 as readerFor,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash,
  getXenoTrialsReplayArchiveStatusV237 as archive, XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as key }
  from '../src/xeno-trials-replay-v232.js';

const duel = (options = {}) => create({ playerId: 'synth-sniper', opponentId: 'warrior', seed: 247,
  difficulty: 'hard', introSeconds: 0, roundsToWin: 1, roundSeconds: 180, holdRoundTransition: true, ...options });
const projection = m => plan(m, m.fighters[1], m.fighters[0], m.ai, dt);
function advance(m, ticks, opponent = null) {
  for (let i = 0; i < ticks; i++) step(m, dt, { special: m.tick === 0 }, opponent);
  return m;
}

// Full native spawns and resources, one P1 button edge, no coach or P2 input.
// In particular, the Sniper used to hit the retreating Warrior for 39 HP.
for (const [playerId, opponentId, retreat] of [
  ['synth-sniper', 'warrior', false], ['synth-heavy', 'warrior', true],
  ['synth-trooper', 'runner', false], ['synth-sniper', 'grid', false]
]) test(`${playerId} vs ${opponentId} — clear a real low pulse and return to combat`, () => {
  const m = duel({ playerId, opponentId }), cpu = m.fighters[1], own = fighter(opponentId);
  const lowCeiling = hurt(cpu).height * lowScale(hurt(cpu));
  let shot, emitted, jump, overlap, cleared, landed, resumed;
  for (let i = 0; i < 360 && !resumed; i++) {
    const previous = shot?.x;
    advance(m, 1);
    if (!shot && m.projectiles.length) {
      shot = m.projectiles.find(p => p.owner === 'player');
      assert.equal(shot.style, 'pulse');
      assert.ok(shot.y <= lowCeiling, 'crouch would be hit');
      emitted = m.tick;
    }
    if (!jump && cpu.y > 0) {
      jump = m.tick;
      assert.equal(cpu.previousInput.jump, true);
      assert.equal(cpu.previousInput.right, retreat);
      assert.equal(m.ai.observation.attack.id, shot.id);
      assert.ok(m.ai.observation.projectileThreat && jump - m.ai.observation.tick >= 2);
      assert.ok(jump - emitted >= Math.ceil(profile(own).reactionTime * .65 / dt));
    }
    if (shot && !cleared) {
      assert.ok(m.projectiles.includes(shot), 'the actual shot survives until it exits the body');
      const box = hurt(cpu);
      if (shot.x >= box.left - 9 && previous <= box.right + 9) {
        overlap ??= m.tick;
        assert.ok(box.bottom > shot.y, 'each swept contact would hit a grounded body');
      }
      if (shot.x > box.right + 9) {
        cleared = m.tick;
        assert.equal(projection(m), null, 'steering stops once the object has cleared');
      }
    }
    if (jump && !landed && cpu.y === 0) landed = m.tick;
    if (landed && cpu.attack) resumed = m.tick;
    assert.equal(cpu.hp, own.hp);
  }
  assert.equal(m.opponentInputSourceV163, 'cpu');
  assert.ok(emitted < jump && jump < overlap && overlap < cleared && cleared < landed && landed < resumed);
});

test('no takeoff during startup, before an observation, or during hard reaction time', () => {
  const m = duel();
  for (let i = 0; i < 56; i++) {
    advance(m, 1);
    assert.equal(m.fighters[1].y, 0);
    assert.equal(projection(m), null);
  }
  advance(m, 1);
  assert.equal(m.fighters[1].previousInput.jump, true);
});

test('high pulse, nonjumping guard and unjumpable close pulse keep their defenses', () => {
  const duck = advance(duel({ playerId: 'xenoborg', opponentId: 'synth-guard' }), 80);
  assert.ok(duck.fighters[1].movesetV207.low);
  for (const options of [{ opponentId: 'synth-guard' }, { playerId: 'xenoborg', seed: 1 }]) {
    const m = advance(duel(options), 110);
    assert.equal(m.fighters[1].y, 0);
    assert.ok(m.events.some(e => e.side === 'opponent' && e.type === 'block' && e.damage === 3));
  }
});

test('the free on-demand ticket permits the jump while authored route and challenge encounters keep legacy behavior', () => {
  const activity = branch => ({ activityV119: { branch, id: branch === 'character-routes' ? 'xt245-synth-heavy-afe-4' : branch } });
  const free = advance(duel(activity('on-demand')), 80);
  assert.ok(projection(free)?.airborne);
  for (const branch of ['character-routes', 'campaign', 'challenges', 'contracts']) {
    const m = advance(duel(activity(branch)), 110);
    assert.equal(m.config.activityV119.branch, branch);
    assert.equal(m.fighters[1].y, 0);
    assert.ok(m.events.some(e => e.type === 'hit' && e.side === 'opponent'));
  }
});

test('direct local input bypasses the CPU and lower difficulties retain their own decisions', () => {
  const local = advance(duel(), 110, {});
  assert.equal(local.opponentInputSourceV163, 'direct');
  assert.equal(local.ai.decisions, 0);
  assert.ok(local.fighters[1].hp < fighter('warrior').hp);
  for (const difficulty of ['easy', 'normal']) {
    const m = duel({ difficulty });
    for (let i = 0; i < 120; i++) assert.equal(projection(advance(m, 1)), null);
  }
});

test('airborne steering is pure and respects previously committed inputs', () => {
  const m = advance(duel({ playerId: 'synth-heavy' }), 85), before = structuredClone(m);
  const p = projection(m);
  assert.equal(p.airborne, true);
  assert.deepEqual(p.input, { right: true });
  assert.deepEqual(m, before);
  for (const key of ['light', 'heavy', 'special', 'jump', 'crouch', 'parry', 'evade', 'antiAir', 'signature2', 'signature3', 'super']) {
    const args = [m, m.fighters[1], m.fighters[0], m.ai, specs, { [key]: true }, dt, false, m.ai.observation];
    assert.deepEqual(choose(...args), prior(...args), key);
  }
});

test('detached projections decline conflicting states, other modes and ambiguous or expired shots', () => {
  const m = advance(duel(), 80);
  assert.ok(projection(m));
  for (const field of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153']) {
    assert.equal(projection({ ...m, [field]: true }), null, field);
  }
  for (const edit of [
    v => { v.fighters[1].movesetV207 = { low: true }; }, v => { v.fighters[1].attack = { kind: 'light' }; },
    v => { v.acidPoolsV152 = [{ owner: 'player', expiresTick: v.tick + 1 }]; },
    v => { v.acidDropsV152 = [{ owner: 'player' }]; }, v => { v.projectiles.push({ ...v.projectiles[0], id: 20 }); },
    v => { v.fighters[0].id = 'warrior'; }, v => { v.fighters[1].stun = .2; }
  ]) {
    const copy = structuredClone(m);
    edit(copy);
    assert.equal(projection(copy), null);
  }
  for (const change of [{ owner: 'opponent' }, { direction: -1 }, { style: 'acid' }, { life: dt },
    { vy: 1 }, { vx: 400 }, { radiusV147: 4 }, { signatureIdV147: 'other' }, { ownerAssistInstanceV233: 'assist' },
    { y: hurt(m.fighters[1]).height }, { x: hurt(m.fighters[1]).right + 10 }]) {
    assert.equal(projection({ ...m, projectiles: [{ ...m.projectiles[0], ...change }] }), null);
  }
});

test('a live midair duel checkpoint resumes identically with batched input', () => {
  const progress = fresh();
  progress.unlocked.push('synth-sniper'); // Fixture starts with this right, no acquisition.
  const ticket = begin(progress, { playerId: 'synth-sniper', opponentId: 'warrior', difficulty: 'hard' });
  assert.ok(ticket.applied);
  const config = { ...ticket.config, seed: 247, introSeconds: 0, holdRoundTransition: true };
  const m = advance(create(config), 90);
  assert.ok(projection(m)?.airborne);
  pause(m, true);
  const saved = checkpoint(snapshot(m), config);
  const restored = normalize(JSON.parse(JSON.stringify(saved)), config).snapshot;
  for (const state of [m, restored]) pause(state, false);
  advance(m, 240);
  for (let i = 0; i < 120; i++) step(restored, dt * 2, {}, null);
  assert.deepEqual(snapshot(restored), snapshot(m));
});

test('fresh CPU replay seeks across clearance and the preceding source remains archived', () => {
  const m = duel(), recorder = recorderFor(m);
  for (let i = 0; i < 330; i++) {
    const input = { special: i === 0 };
    assert.ok(recorder.beforeStep(m, dt, input, null));
    step(m, dt, input, null);
    assert.ok(recorder.afterStep(m));
  }
  const replay = recorder.finish(m), reader = readerFor(replay);
  assert.ok(verify(replay).valid);
  assert.ok(reader.seek(90) && reader.seek(replay.operations));
  assert.equal(reader.getDigest(), hash(m));
  const old = { ...replay, sourceHash: '5787ce604c9ffd355aa75cd7974679a30f0f36c00303415e65095381ce908bb7' };
  assert.equal(readerFor(old), null);
  const storage = { getItem: k => k === key ? JSON.stringify({ version: 232, replays: [old] }) : null };
  assert.equal(archive(storage).issue, 'archive-source');
});
