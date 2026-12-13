import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause, XENO_TRIALS_ATTACKS_V96 as specs }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsWaveJumpPlanV252 as plan, chooseXenoTrialsHardTacticsV252 as choose }
  from '../src/xeno-trials-ai-v252.js';
import { chooseXenoTrialsHardTacticsV251 as previous } from '../src/xeno-trials-ai-v251.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsHurtBoundsV207 as hurt } from '../src/xeno-trials-moveset-v207.js';
import { xenoTrialsSegmentContactV147 as contact } from '../src/xeno-trials-signatures-v147.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalize }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as play,
  verifyXenoTrialsReplayV232 as verify, hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const playerId = 'drive-v123-fte-pathogen-brute-profile-v13';
const config = { playerId, opponentId: 'warrior', seed: 1, difficulty: 'hard', introSeconds: 0, holdRoundTransition: true };
const projection = m => plan(m, m.fighters[1], m.fighters[0], m.ai, dt);
function advance(m, ticks, direct = null) {
  for (let i = 0; i < ticks; i++) step(m, dt, { special: m.tick === 0 }, direct);
  return m;
}

// No arranged positions or combat state. P1 walks up for the short alternate,
// then sends one attack edge. All P2 movement and choices come from the CPU.
for (const [opponentId, action, walk, seed] of [
  ['warrior', 'special', 0, 1], ['grid', 'special', 0, 1], ['synth-trooper', 'special', 0, 1],
  ['warrior', 'signature3', 6, 6], ['grid', 'signature3', 12, 1],
]) test(`${opponentId} clears the two-front ${action} impact and returns to combat`, () => {
  const m = create({ ...config, opponentId, seed }), cpu = m.fighters[1], own = fighter(opponentId);
  let wave, emission, jump, overlap, ended, landing, response;
  for (let i = 0; i < 360 && !response; i++) {
    const previousX = wave?.x, life = wave?.life;
    step(m, dt, { right: i < walk, [action]: i === walk }, null);
    if (!wave && m.projectiles.length) {
      const fronts = m.projectiles.filter(s => s.owner === 'player');
      assert.equal(fronts.length, 2);
      assert.equal(fronts[0].groupIdV147, fronts[1].groupIdV147);
      assert.equal(fronts[0].vx, -fronts[1].vx);
      wave = fronts.find(s => s.direction === 1);
      assert.equal(wave.style, 'ground-wave');
      assert.equal(wave.radiusV147, action === 'special' ? 10 : 7);
      emission = m.tick;
    }
    if (!jump && cpu.y > 0) {
      jump = m.tick;
      assert.equal(cpu.previousInput.jump, true);
      assert.equal(m.ai.state, 'DEFEND');
      assert.equal(m.ai.observation.attack.id, wave.groupIdV147);
      assert.ok(m.ai.observation.projectileThreat && jump - m.ai.observation.tick >= 2);
      assert.ok(jump - emission >= Math.ceil(profile(own).reactionTime * .65 / dt));
    }
    if (previousX !== undefined && !ended) {
      const box = hurt(cpu);
      // Include the final fractional step, even when the engine just removed the wave.
      assert.ok(Math.abs(wave.x - previousX - wave.vx * Math.min(dt, life)) < 1e-6);
      const ground = { ...box, bottom: 0, top: box.height };
      if (contact(previousX, wave.y, wave.x, wave.y, ground, wave.radiusV147) !== null) {
        overlap ??= m.tick;
        assert.ok(cpu.y > wave.y + wave.radiusV147);
        assert.equal(contact(previousX, wave.y, wave.x, wave.y, box, wave.radiusV147), null);
      }
      if (!m.projectiles.includes(wave)) {
        assert.ok(life <= dt);
        ended = m.tick;
      }
    }
    if (jump && !landing && cpu.y === 0) landing = m.tick;
    if (landing && cpu.attack) response = m.tick;
    assert.equal(cpu.hp, own.hp);
    assert.equal(cpu.stats.blocks, 0);
  }
  assert.equal(m.opponentInputSourceV163, 'cpu');
  assert.ok(emission < jump && jump < overlap && overlap < ended && ended < landing && landing <= response);
});

test('the takeoff decision waits for physical emission, an observation and full reaction time', () => {
  const m = create(config);
  for (let i = 0; i < 73; i++) {
    advance(m, 1);
    assert.equal(projection(m), null);
    assert.equal(m.fighters[1].y, 0);
  }
  advance(m, 1);
  const before = structuredClone(m), p = projection(m);
  assert.equal(p.flightTicks, p.reactionTicks);
  assert.equal(p.input.jump, true);
  assert.deepEqual(m, before);
  advance(m, 1);
  assert.equal(m.fighters[1].previousInput.jump, true);
  assert.equal(projection(m), null, 'no second jump in the air');
});

test('an approaching front alone or an unrelated pair cannot justify the technique', () => {
  const m = advance(create(config), 74);
  assert.ok(projection(m));
  for (const edit of [
    v => v.projectiles.shift(), v => v.projectiles.push({ ...v.projectiles[0], id: 50 }),
    v => v.projectiles[0].groupIdV147++, v => v.projectiles[0].direction = 1,
    v => v.projectiles[0].superIdV148 = 'multi', v => v.projectiles[1].ownerAssistInstanceV233 = 'ally',
    v => v.projectiles[1].vx++, v => v.projectiles[1].radiusV147++, v => v.projectiles[1].vy++,
    v => v.projectiles[1].x = hurt(v.fighters[1]).left - 11,
    v => v.projectiles.forEach(p => { p.life = dt; }),
    v => v.ai.observation.attack.id++, v => v.ai.observation.projectileThreat = false,
    v => v.ai.observation.tick = v.tick, v => v.fighters[1].stamina = 0,
    v => v.fighters[1].id = 'crusher-acm', v => v.fighters[1].rearmControls.jump = true,
    v => v.acidDropsV152 = [{ owner: 'player' }], v => v.acidPoolsV152 = [{ owner: 'player', expiresTick: 200 }],
  ]) {
    const copy = structuredClone(m);
    edit(copy);
    assert.equal(projection(copy), null, edit.toString());
  }
});

test('suspended play, authored encounters, team modes and lower difficulties keep their defenses', () => {
  const m = advance(create(config), 74);
  for (const field of ['paused', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153']) {
    assert.equal(projection({ ...m, [field]: true }), null, field);
  }
  for (const difficulty of ['normal', 'easy']) assert.equal(projection({ ...m, config: { ...m.config, difficulty } }), null);
  for (const branch of ['character-routes', 'campaign', 'challenges', 'contracts']) {
    const authored = advance(create({ ...config, activityV119: { branch, id: branch } }), 110);
    assert.ok(authored.events.some(e => e.type === 'block' && e.side === 'opponent' && e.damage === 3), branch);
  }
  const free = advance(create({ ...config, activityV119: { branch: 'on-demand', id: 'on-demand' } }), 110);
  assert.ok(free.fighters[1].y > 20);
  const direct = advance(create(config), 110, {});
  assert.equal(direct.ai.decisions, 0);
  assert.equal(direct.opponentInputSourceV163, 'direct');
  assert.ok(direct.fighters[1].hp < fighter('warrior').hp);
});

test('retreat, attack, parry and directional guards retain earlier input priorities', () => {
  const m = advance(create(config), 74);
  for (const controls of [{}, { right: true }, { guard: true, right: true }, { guard: true, crouch: true },
    { guard: true, heavy: true }, { guard: true, parry: true }, { guard: true, evade: true }]) {
    const args = [m, m.fighters[1], m.fighters[0], m.ai, specs, controls, dt, false, m.ai.observation];
    assert.deepEqual(choose(...args), previous(...args));
  }
});

test('a real checkpoint between emission and takeoff resumes the same jump and landing', () => {
  const progress = fresh();
  progress.unlocked.push(playerId); // Initial Brute ownership for the fixture only.
  const issued = begin(progress, config);
  assert.ok(issued.applied);
  const options = { ...issued.config, seed: 1, introSeconds: 0, holdRoundTransition: true };
  const m = advance(create(options), 70);
  pause(m, true);
  const saved = checkpoint(snapshot(m), options), restored = normalize(JSON.parse(JSON.stringify(saved)), options).snapshot;
  for (const instance of [m, restored]) {
    pause(instance, false);
    advance(instance, 30);
    assert.ok(instance.fighters[1].y > 20);
  }
  advance(m, 180);
  for (let i = 0; i < 90; i++) step(restored, 2 * dt, {}, null);
  assert.deepEqual(snapshot(m), snapshot(restored));
});

test('the native CPU replay seeks across both fronts and the landing without direct P2 input', () => {
  const m = create(config), recorder = record(m);
  for (let i = 0; i < 250; i++) {
    const input = { special: i === 0 };
    assert.ok(recorder.beforeStep(m, dt, input, null));
    step(m, dt, input, null);
    assert.ok(recorder.afterStep(m));
  }
  const replay = recorder.finish(m), reader = play(replay);
  assert.ok(verify(replay).valid);
  assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
  assert.ok(reader.seek(110) && reader.seek(65) && reader.seek(replay.operations));
  assert.equal(reader.getDigest(), hash(m));
});
