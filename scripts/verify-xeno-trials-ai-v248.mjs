import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { getXenoTrialsAcidJumpPlanV248 as plan, chooseXenoTrialsHardTacticsV248 as choose,
  XENO_TRIALS_ACID_JUMP_V248 as tuning } from '../src/xeno-trials-ai-v248.js';
import { chooseXenoTrialsHardTacticsV209 as legacy } from '../src/xeno-trials-ai-v209.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, getXenoTrialsSnapshotV96 as snapshot,
  setXenoTrialsPausedV96 as pause, XENO_TRIALS_STEP_V96 as dt, XENO_TRIALS_ATTACKS_V96 as specs }
  from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsHurtBoundsV207 as hurt } from '../src/xeno-trials-moveset-v207.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalizeCheckpoint }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, createXenoTrialsReplayPlayerV232 as playerFor,
  verifyXenoTrialsReplayV232 as verifyReplay, hashXenoTrialsReplayStateV232 as hash,
  normalizeXenoTrialsReplayV232 as normalizeReplay, getXenoTrialsReplayArchiveStatusV237 as archiveStatus,
  appendXenoTrialsReplayV232 as appendReplay, XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as archiveKey,
  XENO_TRIALS_REPLAY_SOURCE_HASH_V232 as sourceHash } from '../src/xeno-trials-replay-v232.js';
const copy = value => JSON.parse(JSON.stringify(value)), proofs = [];

// Every positive journey starts at ordinary constructor spawns/full HP/full
// stamina/meter0 and uses only P1 inputs. P2 is always null (native CPU).
// Detached negative projections below are never stepped or used as play proof.
function native({ opponentId = 'warrior', seed = 247, difficulty = 'hard', playerId = 'spitter' } = {}) {
  return create({ playerId, opponentId, seed, difficulty, roundSeconds: 180,
    introSeconds: 0, roundsToWin: 1, holdRoundTransition: true });
}
function run(options = {}, ticks = 500) {
  const match = native(options), initial = snapshot(match), events = new Map(), shots = new Set();
  let emitted = null, jump = null, crossing = null, landed = null, previousY = 0;
  for (let index = 0; index < ticks && match.phase === 'active'; index++) {
    const before = match.projectiles.filter(shot => shot.owner === 'player').map(shot => ({ ref: shot, x: shot.x }));
    step(match, dt, { special: index === 0 }, null);
    for (const shot of match.projectiles.filter(shot => shot.owner === 'player')) { shots.add(shot); emitted ??= match.tick; }
    const cpu = match.fighters[1], body = hurt(cpu);
    if (!jump && previousY === 0 && cpu.y > 0) jump = { tick: match.tick, input: copy(cpu.previousInput),
      observationTick: match.ai.observation.tick, decisions: match.ai.decisions, hp: cpu.hp };
    if (jump && !landed && previousY > 0 && cpu.y === 0) landed = { tick: match.tick, decisions: match.ai.decisions };
    previousY = cpu.y;
    for (const prior of before) if (!crossing && prior.x <= body.right + 9 && prior.ref.x > body.right + 9
      && match.projectiles.includes(prior.ref) && cpu.y > prior.ref.y) crossing = { tick: match.tick,
        projectileId: prior.ref.id, projectileX: prior.ref.x, projectileY: prior.ref.y, hurt: body, hp: cpu.hp };
    for (const event of match.events) events.set(event.id, event);
  }
  return { match, initial, events: [...events.values()], shots: [...shots], emitted, jump, crossing, landed };
}

for (const options of [{ opponentId: 'warrior', seed: 1 }, { opponentId: 'warrior', seed: 247 },
  { opponentId: 'grid', seed: 247 }, { opponentId: 'synth-trooper', seed: 1 }]) test(
  `${options.opponentId}/${options.seed}: autonomous CPU reads a real L, jumps, clears its exact object and resumes native decisions`, () => {
    const r = run(options), cpu = r.match.fighters[1], own = definition(options.opponentId);
    assert.deepEqual(r.initial.fighters.map(f => [f.x, f.y, f.hp, f.stamina, f.superMeterV148]),
      [[310, 0, 185, 100, 0], [690, 0, own.hp, 100, 0]]);
    assert.equal(r.match.opponentInputSourceV163, 'cpu'); assert.equal(r.shots.length, 1);
    assert.ok(r.jump && r.crossing && r.landed); assert.equal(r.jump.input.jump, true);
    assert.equal(r.shots[0].id, r.crossing.projectileId); assert.equal(r.crossing.hp, own.hp); assert.equal(cpu.hp, own.hp);
    assert.ok(r.crossing.projectileY < r.crossing.hurt.bottom); assert.ok(r.crossing.projectileX > r.crossing.hurt.right + 9);
    const delay = Math.ceil(profile(own).reactionTime * tuning.hardReactionScale / dt);
    assert.ok(r.jump.tick - r.emitted >= delay); assert.ok(r.jump.tick - r.jump.observationTick >= tuning.observationTicks);
    assert.ok(r.emitted < r.jump.tick && r.jump.tick < r.crossing.tick && r.crossing.tick < r.landed.tick);
    assert.ok(r.match.ai.decisions > r.landed.decisions); assert.ok(r.events.some(e => e.type === 'attack' && e.side === 'opponent' && e.tick > r.landed.tick));
    assert.equal(r.events.filter(e => ['hit', 'block', 'guard-break'].includes(e.type) && e.side === 'opponent').length, 0);
    assert.equal(r.match.projectiles.filter(shot => shot.owner === 'player').length, 0); assert.equal(r.match.result, null);
    proofs.push({ ...options, initial: r.initial.fighters.map(f => ({ id: f.id, x: f.x, y: f.y, hp: f.hp,
      stamina: f.stamina, meter: f.superMeterV148 })), emitted: r.emitted, jump: r.jump, crossing: r.crossing,
      landed: r.landed, finalHp: cpu.hp, finalDecisions: r.match.ai.decisions, events: r.events,
      opponentInputSource: r.match.opponentInputSourceV163 });
  });

test('the new planner does not privilege a fighter name and preserves two different viable axes', () => {
  const neutral = run({ seed: 1 }), retreat = run({ seed: 247 });
  assert.equal(neutral.jump.input.left, false); assert.equal(neutral.jump.input.right, false);
  assert.equal(retreat.jump.input.right, true); assert.equal(retreat.jump.input.guard, false);
  assert.equal(neutral.jump.tick, 57); assert.equal(retreat.jump.tick, 57);
  assert.equal(neutral.crossing.tick, 100); assert.equal(retreat.crossing.tick, 124);
});

test('an actually late short-range opportunity keeps the legacy defense and receives native damage', () => {
  const r = run({ seed: 17 }, 100); assert.equal(r.jump, null); assert.equal(r.crossing, null);
  assert.equal(r.match.fighters[1].hp, 188); assert.ok(r.events.some(e => e.type === 'hit' && e.side === 'opponent' && e.damage === 32));
});

test('ground-traversal and zero-jump AI profiles keep their ordinary fallback', () => {
  for (const opponentId of ['defender', 'synth-guard']) {
    const r = run({ opponentId, seed: 1 }, 150); assert.equal(r.jump, null);
    assert.ok(r.match.ai.decisions > 0); assert.equal(r.match.opponentInputSourceV163, 'cpu');
  }
});

test('easy/normal difficulty and a direct local opponent never gain a forced hard jump', () => {
  for (const difficulty of ['easy', 'normal']) {
    const m = native({ difficulty }); for (let tick = 0; tick < 60; tick++) step(m, dt, { special: tick === 0 }, null);
    assert.equal(plan(m, m.fighters[1], m.fighters[0], m.ai, dt), null);
  }
  const local = native(); for (let tick = 0; tick < 120; tick++) step(local, dt, { special: tick === 0 }, {});
  assert.equal(local.opponentInputSourceV163, 'direct'); assert.equal(local.fighters[1].y, 0);
  assert.equal(local.fighters[1].hp, 188); assert.equal(local.ai.decisions, 0);
});

test('no physical emission or no observed emission can manufacture a jump', () => {
  const m = native(); for (let tick = 0; tick < 34; tick++) {
    step(m, dt, { special: tick === 0 }, null);
    assert.equal(m.projectiles.length, 0); assert.equal(plan(m, m.fighters[1], m.fighters[0], m.ai, dt), null);
  }
  assert.equal(m.fighters[1].y, 0);
});

test('the projection is read-only and an already airborne CPU gets no second jump command', () => {
  const m = native(); for (let tick = 0; tick < 60; tick++) step(m, dt, { special: tick === 0 }, null);
  assert.ok(m.fighters[1].y > 0); const before = copy(m), p = plan(m, m.fighters[1], m.fighters[0], m.ai, dt);
  assert.ok(p); assert.equal(p.airborne, true); assert.equal(p.input.jump, undefined); assert.ok(Object.isFrozen(p.input));
  assert.deepEqual(m, before);
});

test('detached negative gates reject pause, stun, attack, ground recovery and substituted traversal', () => {
  const m = native(); for (let tick = 0; tick < 60; tick++) step(m, dt, { special: tick === 0 }, null);
  for (const gate of ['paused', 'stun', 'attack', 'groundRecovery', 'evade', 'turn', 'horde', 'coop', 'tag', 'presentation']) {
    const p = copy(m), cpu = p.fighters[1];
    if (gate === 'paused') p.paused = true;
    if (gate === 'stun') cpu.stun = .1;
    if (gate === 'attack') cpu.attack = { kind: 'light' };
    if (gate === 'groundRecovery') cpu.groundRecoveryV211 = { tick: p.tick };
    if (gate === 'evade') cpu.movesetV207 = { evade: { ticks: 1 } };
    if (gate === 'turn') cpu.movementV210 = { kind: 'ground-turn' };
    if (['horde', 'coop', 'tag'].includes(gate)) p[gate + (gate === 'horde' ? 'V180' : gate === 'coop' ? 'V234' : 'V232')] = {};
    if (gate === 'presentation') p.presentation = { blocksSimulation: true };
    assert.equal(plan(p, cpu, p.fighters[0], p.ai, dt), null, gate);
  }
  const low = copy(m); Object.assign(low.fighters[1], { y: 0, vy: 0, stamina: 0 });
  assert.equal(plan(low, low.fighters[1], low.fighters[0], low.ai, dt), null);
});

test('absent actors/edge maps and configured non-duel modes fail closed without throwing', () => {
  const m = native(); for (let tick = 0; tick < 60; tick++) step(m, dt, { special: tick === 0 }, null);
  for (const omitted of ['cpu', 'target', 'brain', 'previousInput', 'rearmControls']) {
    const p = copy(m), cpu = p.fighters[1], target = p.fighters[0];
    if (['previousInput', 'rearmControls'].includes(omitted)) delete cpu[omitted];
    assert.equal(plan(p, omitted === 'cpu' ? undefined : cpu, omitted === 'target' ? undefined : target,
      omitted === 'brain' ? undefined : p.ai, dt), null, omitted);
  }
  const invalid = copy(m); invalid.fighters[1].id = 'unknown-negative-fixture';
  assert.equal(plan(invalid, invalid.fighters[1], invalid.fighters[0], invalid.ai, dt), null);
  assert.equal(plan(m, m.fighters[1], m.fighters[0], m.ai, undefined), null);
  for (const mode of ['hordeV180', 'coopV234', 'operationV188', 'tag']) {
    const p = copy(m); if (mode === 'tag') p.config.exhibitionV232 = { mode: 'tag' }; else p.config[mode] = {};
    assert.equal(plan(p, p.fighters[1], p.fighters[0], p.ai, dt), null, mode);
  }
});

test('detached projectile ambiguity and unsupported geometry retain the fallback', () => {
  const m = native(); for (let tick = 0; tick < 60; tick++) step(m, dt, { special: tick === 0 }, null);
  for (const gate of ['second', 'vertical', 'signature', 'pulse', 'expired', 'behind', 'wrong-owner']) {
    const p = copy(m), shot = p.projectiles[0];
    if (gate === 'second') p.projectiles.push({ ...shot, id: shot.id + 100 });
    if (gate === 'vertical') shot.vy = 1;
    if (gate === 'signature') shot.signatureIdV147 = 'negative-projection';
    if (gate === 'pulse') shot.style = 'pulse';
    if (gate === 'expired') shot.life = 0;
    if (gate === 'behind') shot.x = hurt(p.fighters[1]).right + 10;
    if (gate === 'wrong-owner') shot.owner = p.fighters[1].side;
    assert.equal(plan(p, p.fighters[1], p.fighters[0], p.ai, dt), null, gate);
  }
});

test('an already engaged attack intent is never neutralized by the new wrapper', () => {
  const m = native(); for (let tick = 0; tick < 60; tick++) step(m, dt, { special: tick === 0 }, null);
  const controls = { heavy: true }, args = [m, m.fighters[1], m.fighters[0], m.ai, specs, controls, dt, false, m.ai.observation];
  assert.equal(choose(...args), legacy(...args));
});

test('native pause and a validated mid-flight duel checkpoint resume the same deterministic CPU', () => {
  // Pre-existing permanent Spitter rights fixture; the normal public ticket
  // supplies the two-round checkpoint contract before ordinary match creation.
  const saved = { ...fresh(), unlocked: [...fresh().unlocked, 'spitter'] };
  const issued = begin(saved, { playerId: 'spitter', opponentId: 'warrior', difficulty: 'hard' }); assert.equal(issued.applied, true);
  const config = { ...issued.config, seed: 247, introSeconds: 0, holdRoundTransition: true };
  const m = create(config); for (let tick = 0; tick < 75; tick++) step(m, dt, { special: tick === 0 }, null);
  assert.ok(m.fighters[1].y > 0); assert.equal(pause(m, true), true);
  const parked = checkpoint(snapshot(m), config); assert.ok(parked);
  const imported = normalizeCheckpoint(copy(parked), config); assert.ok(imported);
  const restored = imported.snapshot, frozen = snapshot(m);
  for (let tick = 0; tick < 50; tick++) step(m, dt, {}, null);
  assert.deepEqual(snapshot(m), frozen);
  for (const match of [m, restored]) { pause(match, false); for (let tick = 0; tick < 300; tick++) step(match, dt, {}, null); }
  assert.deepEqual(snapshot(restored), snapshot(m)); assert.equal(m.fighters[1].hp, 220);
});

test('a fresh autonomous CPU recording verifies and the previous native source identity is refused explicitly', () => {
  const m = native(), recorder = recorderFor(m); assert.ok(recorder);
  for (let tick = 0; tick < 500; tick++) {
    const input = { special: tick === 0 }; assert.equal(recorder.beforeStep(m, dt, input, null), true);
    step(m, dt, input, null); assert.equal(recorder.afterStep(m), true);
  }
  const replay = recorder.finish(m); assert.ok(replay); assert.equal(verifyReplay(replay).valid, true);
  assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
  const reader = playerFor(replay); assert.ok(reader); assert.equal(reader.step(replay.operations), true);
  assert.equal(reader.getDigest(), hash(m)); assert.equal(reader.seek(75), true); assert.equal(reader.seek(replay.operations), true);
  assert.equal(reader.getDigest(), hash(m));
  const old = { ...copy(replay), sourceHash: '778a961bddd41ee08779d57773ef6c9dff8ff182e1995d2efb402466766b2805' };
  assert.notEqual(sourceHash, old.sourceHash); assert.equal(normalizeReplay(old), null); assert.equal(playerFor(old), null);
  const archived = JSON.stringify({ version: 232, replays: [old] }); let writes = 0;
  const storage = { getItem: key => key === archiveKey ? archived : null, setItem() { writes++; } };
  assert.equal(archiveStatus(storage).issue, 'archive-source'); assert.equal(archiveStatus(storage).canAppend, false);
  assert.equal(appendReplay(storage, replay).saved, false); assert.equal(writes, 0); assert.equal(storage.getItem(archiveKey), archived);
});

after(() => {
  if (process.env.XENO_TRIALS_AI_RECEIPT) writeFileSync(process.env.XENO_TRIALS_AI_RECEIPT, JSON.stringify({
    revision: 248, kind: 'native-autonomous-cpu-from-ordinary-spawn', directOpponentInput: false,
    coachOrFakeCpu: false, positivePostStartHpStaminaMeterPositionTickOutcomeInjections: false,
    negativeDetachedProjectionsDeclared: true, globalG21CompletionClaim: false, proofs }, null, 2) + '\n');
});
