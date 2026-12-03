import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { getXenoTrialsAimedJumpPlanV250 as plan, chooseXenoTrialsHardTacticsV250 as choose,
  XENO_TRIALS_AIMED_JUMP_V250 as tuning } from '../src/xeno-trials-ai-v250.js';
import { chooseXenoTrialsHardTacticsV249 as legacy } from '../src/xeno-trials-ai-v249.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsHurtBoundsV207 as hurt } from '../src/xeno-trials-moveset-v207.js';
import { xenoTrialsSegmentContactV147 as contact } from '../src/xeno-trials-signatures-v147.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, getXenoTrialsSnapshotV96 as snapshot,
  setXenoTrialsPausedV96 as pause, XENO_TRIALS_STEP_V96 as dt, XENO_TRIALS_ATTACKS_V96 as specs }
  from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsProgressV96 as fresh, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsDuelCheckpointV197 as checkpoint, normalizeXenoTrialsDuelCheckpointV197 as normalizeCheckpoint }
  from '../src/xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, createXenoTrialsReplayPlayerV232 as playerFor,
  verifyXenoTrialsReplayV232 as verifyReplay, hashXenoTrialsReplayStateV232 as hash,
  normalizeXenoTrialsReplayV232 as normalizeReplay, getXenoTrialsReplayArchiveStatusV237 as archiveStatus,
  appendXenoTrialsReplayV232 as appendReplay, XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as archiveKey,
  XENO_TRIALS_REPLAY_SOURCE_HASH_V232 as sourceHash } from '../src/xeno-trials-replay-v232.js';
const copy = value => JSON.parse(JSON.stringify(value)), proofs = [];
const attacker = 'drive-v123-afe-spitter';

// Every positive journey uses ordinary constructor spawns/full HP/full stamina/
// meter0 and a single P1 special. P2 is null, without coach or fake CPU. Arranged
// negatives are detached read-only projections, never stepped as gameplay proof.
function native(options = {}) {
  return create({ playerId: attacker, opponentId: 'warrior', seed: 1, difficulty: 'hard',
    roundSeconds: 180, introSeconds: 0, roundsToWin: 1, holdRoundTransition: true, ...options });
}
function advance(match, ticks, firstShot = false) {
  for (let i = 0; i < ticks; i++) step(match, dt, { special: firstShot && i === 0 }, null);
}
function airborne() { const m = native(); advance(m, 100, true); assert.ok(m.fighters[1].y > 0); return m; }
const projection = m => plan(m, m.fighters[1], m.fighters[0], m.ai, dt);
function journey(options) {
  const m = native(options), initial = snapshot(m), events = new Map();
  let exactShot = null, emitted = null, jump = null, crossing = null, landed = null, resumed = null, previousY = 0;
  let standingContacts = 0;
  for (let i = 0; i < 450 && m.phase === 'active'; i++) {
    const previous = exactShot && { x: exactShot.x, y: exactShot.y };
    step(m, dt, { special: i === 0 }, null);
    const cpu = m.fighters[1], box = hurt(cpu);
    if (!exactShot) {
      exactShot = m.projectiles.find(s => s.owner === 'player');
      if (exactShot) emitted = { tick: m.tick, shot: copy(exactShot) };
    }
    if (!jump && previousY === 0 && cpu.y > 0) jump = { tick: m.tick, input: copy(cpu.previousInput),
      observationTick: m.ai.observation.tick, decisions: m.ai.decisions, hp: cpu.hp };
    if (jump && !landed && previousY > 0 && cpu.y === 0) landed = { tick: m.tick, decisions: m.ai.decisions };
    previousY = cpu.y;
    if (previous && m.projectiles.includes(exactShot)) {
      const actual = contact(previous.x, previous.y, exactShot.x, exactShot.y, box, exactShot.radiusV147);
      assert.equal(actual, null, 'the actual emitted object never intersects the real native hurtbox');
      const standing = { ...box, bottom: box.bottom - cpu.y, top: box.top - cpu.y };
      if (contact(previous.x, previous.y, exactShot.x, exactShot.y, standing, exactShot.radiusV147) !== null) standingContacts++;
      if (jump && !crossing && exactShot.x - exactShot.radiusV147 > box.right) crossing = { tick: m.tick,
        shot: copy(exactShot), hurt: copy(box), hp: cpu.hp, sameLiveObject: m.projectiles.includes(exactShot) };
    }
    for (const e of m.events) events.set(e.id, e);
    if (landed && !resumed) resumed = [...events.values()].find(e => e.type === 'attack' && e.side === 'opponent' && e.tick > landed.tick) || null;
  }
  return { m, initial, emitted, jump, crossing, landed, resumed, standingContacts, events: [...events.values()] };
}

for (const opponentId of ['warrior', 'grid', 'runner']) test(`${opponentId}: native hard CPU clears an actual aimed acid object with its radius and resumes combat`, () => {
  const r = journey({ opponentId }), own = definition(opponentId);
  assert.deepEqual(r.initial.fighters.map(f => [f.hp, f.stamina, f.superMeterV148]), [[185, 100, 0], [own.hp, 100, 0]]);
  assert.deepEqual(r.initial.fighters.map(f => [f.x, f.y]), [[310, 0], [690, 0]]);
  assert.ok(r.emitted && r.jump && r.crossing && r.landed && r.resumed && r.standingContacts > 0);
  assert.equal(r.emitted.shot.signatureIdV147, 'fte-spitter-aimed-acid'); assert.equal(r.emitted.shot.radiusV147, 7);
  assert.notEqual(r.emitted.shot.vy, 0); assert.equal(r.jump.input.jump, true);
  const delay = Math.ceil(profile(own).reactionTime * tuning.hardReactionScale / dt);
  assert.ok(r.jump.tick - r.emitted.tick >= delay); assert.ok(r.jump.tick - r.jump.observationTick >= 2);
  assert.equal(r.crossing.sameLiveObject, true); assert.equal(r.crossing.shot.id, r.emitted.shot.id);
  assert.ok(r.crossing.shot.y + r.crossing.shot.radiusV147 < r.crossing.hurt.bottom);
  assert.ok(r.jump.tick < r.crossing.tick && r.crossing.tick < r.landed.tick && r.resumed.tick > r.landed.tick);
  assert.equal(r.m.opponentInputSourceV163, 'cpu'); assert.equal(r.m.fighters[1].hp, own.hp);
  assert.ok(!r.events.some(e => ['hit', 'block', 'guard-break'].includes(e.type) && e.side === 'opponent'));
  proofs.push({ opponentId, initial: r.initial.fighters.map(f => ({ id: f.id, x: f.x, y: f.y, hp: f.hp,
    stamina: f.stamina, meter: f.superMeterV148 })), emitted: r.emitted, jump: r.jump, crossing: r.crossing,
    landed: r.landed, resumed: r.resumed, standingContacts: r.standingContacts, finalHp: r.m.fighters[1].hp });
});

test('no windup or early observation anticipates a physical aimed emission', () => {
  const m = native();
  for (let i = 0; i < 72; i++) {
    step(m, dt, { special: i === 0 }, null); assert.equal(m.fighters[1].y, 0); assert.equal(projection(m), null);
    if (m.tick < 51) assert.equal(m.projectiles.length, 0);
  }
  advance(m, 1); assert.equal(m.fighters[1].previousInput.jump, true); assert.ok(m.fighters[1].y > 0);
});

test('an actually close Warden keeps native block and chip instead of an impossible late takeoff', () => {
  const m = native({ playerId: 'import-game-afe2-warden' }); advance(m, 100, true);
  assert.equal(m.fighters[1].y, 0); assert.equal(m.fighters[1].hp, 217);
  assert.ok(m.events.some(e => e.type === 'block' && e.side === 'opponent' && e.tick === 64 && e.damage === 3));
});

test('the airborne projection is immutable and never emits a second jump', () => {
  const m = airborne(), before = copy(m), p = projection(m); assert.ok(p && p.airborne && Object.isFrozen(p));
  assert.equal(p.input.jump, undefined); assert.ok(Object.isFrozen(p.input)); assert.deepEqual(m, before);
});

test('normal, easy and direct local inputs keep their original native decisions', () => {
  for (const difficulty of ['easy', 'normal']) {
    const m = native({ difficulty }); advance(m, 100, true); assert.equal(projection(m), null);
  }
  const m = native(); for (let i = 0; i < 160; i++) step(m, dt, { special: i === 0 }, {});
  assert.equal(m.opponentInputSourceV163, 'direct'); assert.equal(m.ai.decisions, 0); assert.equal(m.fighters[1].hp, 192);
});

test('native no-special rules emit nothing and grant no forced defense', () => {
  const m = native({ rulesV119: { noSpecial: true } }); advance(m, 90, true);
  assert.equal(m.projectiles.length, 0); assert.equal(m.fighters[0].stamina, 100); assert.equal(projection(m), null);
});

test('missing actors, edge maps, unknown identities and invalid timesteps fail closed', () => {
  const m = airborne();
  for (const field of ['cpu', 'target', 'brain', 'previousInput', 'rearmControls', 'cpuId', 'targetId']) {
    const p = copy(m), cpu = p.fighters[1], target = p.fighters[0];
    if (['previousInput', 'rearmControls'].includes(field)) delete cpu[field];
    if (field === 'cpuId') cpu.id = 'negative-unknown'; if (field === 'targetId') target.id = 'negative-unknown';
    assert.equal(plan(p, field === 'cpu' ? undefined : cpu, field === 'target' ? undefined : target,
      field === 'brain' ? undefined : p.ai, dt), null, field);
  }
  for (const bad of [undefined, 0, NaN, dt * 2]) assert.equal(plan(m, m.fighters[1], m.fighters[0], m.ai, bad), null);
  assert.equal(choose(undefined, undefined, undefined, undefined, undefined, undefined, dt), undefined);
});

test('detached actor/action negatives preserve stun, attacks, low posture and engaged defenses', () => {
  for (const gate of ['dead', 'targetDead', 'stun', 'attack', 'low', 'evade', 'turn', 'recovery', 'opening', 'groundTraversal', 'tank', 'resource']) {
    const m = copy(airborne()), cpu = m.fighters[1];
    if (gate === 'dead') cpu.hp = 0; if (gate === 'targetDead') m.fighters[0].hp = 0;
    if (gate === 'stun') cpu.stun = .1; if (gate === 'attack') cpu.attack = { kind: 'light' };
    if (gate === 'low') cpu.movesetV207 = { low: true }; if (gate === 'evade') cpu.movesetV207 = { evade: { ticks: 1 } };
    if (gate === 'turn') cpu.movementV210 = { kind: 'ground-turn' }; if (gate === 'recovery') cpu.groundRecoveryV211 = {};
    if (gate === 'opening') cpu.parryV208 = { openingId: 1 };
    if (gate === 'groundTraversal') cpu.id = 'facehugger'; if (gate === 'tank') cpu.id = 'crusher-acm';
    if (gate === 'resource') Object.assign(cpu, { y: 0, vy: 0, stamina: 0 });
    assert.equal(projection(m), null, gate);
  }
});

test('detached paused/non-duel configurations and other live hazards retain fallback', () => {
  const base = airborne();
  for (const gate of ['paused', 'result', 'phase', 'presentation', 'hordeV180', 'tagV232', 'coopV234', 'operationV188', 'grappleV153', 'pool', 'drop']) {
    const m = copy(base);
    if (gate === 'paused') m.paused = true; if (gate === 'result') m.result = {};
    if (gate === 'phase') m.phase = 'round-over'; if (gate === 'presentation') m.presentation = { blocksSimulation: true };
    if (gate.endsWith('V180') || gate.endsWith('V232') || gate.endsWith('V234') || gate.endsWith('V188') || gate.endsWith('V153')) m[gate] = {};
    if (gate === 'pool') m.acidPoolsV152 = [{ owner: 'player', expiresTick: m.tick + 1 }];
    if (gate === 'drop') m.acidDropsV152 = [{ owner: 'player' }];
    assert.equal(projection(m), null, gate);
  }
  for (const gate of ['hordeV180', 'coopV234', 'operationV188', 'tag']) {
    const m = copy(base); if (gate === 'tag') m.config.exhibitionV232 = { mode: 'tag' }; else m.config[gate] = {};
    assert.equal(projection(m), null, gate);
  }
});

test('ambiguous, altered, outgoing and unsupported physical objects are not jump opportunities', () => {
  const base = airborne();
  for (const gate of ['missing', 'second', 'owner', 'style', 'signature', 'radius', 'velocity', 'behind', 'floor', 'expired', 'nearExpiry', 'assist']) {
    const m = copy(base), shot = m.projectiles.find(s => s.owner === 'player');
    if (gate === 'missing') m.projectiles = []; if (gate === 'second') m.projectiles.push({ ...shot, id: 100 });
    if (gate === 'owner') shot.owner = 'opponent'; if (gate === 'style') shot.style = 'pulse';
    if (gate === 'signature') shot.signatureIdV147 = 'negative'; if (gate === 'radius') shot.radiusV147 = 0;
    if (gate === 'velocity') shot.vx = 0; if (gate === 'behind') shot.x = hurt(m.fighters[1]).right + 8;
    if (gate === 'floor') shot.y = -1; if (gate === 'expired') shot.life = 0; if (gate === 'nearExpiry') shot.life = dt;
    if (gate === 'assist') shot.ownerAssistInstanceV233 = 'negative';
    assert.equal(projection(m), null, gate);
  }
});

test('already engaged attack/jump intents retain the earlier tactics priority', () => {
  const m = airborne();
  for (const action of ['light', 'heavy', 'special', 'super', 'jump', 'parry', 'evade', 'antiAir', 'signature2', 'signature3']) {
    const controls = { [action]: true }, args = [m, m.fighters[1], m.fighters[0], m.ai, specs, controls, dt, false, m.ai.observation];
    assert.deepEqual(choose(...args), legacy(...args), action);
  }
});

test('a real mid-flight pause and validated public duel checkpoint resume exactly', () => {
  // Declared pre-existing permanent FTE Spitter rights; no acquisition is run.
  const progress = fresh(); progress.unlocked = [...progress.unlocked, attacker];
  const issued = begin(progress, { playerId: attacker, opponentId: 'warrior', difficulty: 'hard' }); assert.equal(issued.applied, true);
  const config = { ...issued.config, seed: 1, introSeconds: 0, holdRoundTransition: true }, m = create(config);
  advance(m, 100, true); assert.ok(m.fighters[1].y > 0); pause(m, true);
  const saved = checkpoint(snapshot(m), config); assert.ok(saved); const imported = normalizeCheckpoint(copy(saved), config); assert.ok(imported);
  const restored = imported.snapshot, frozen = snapshot(m); advance(m, 50); assert.deepEqual(snapshot(m), frozen);
  for (const state of [m, restored]) { pause(state, false); advance(state, 300); }
  assert.deepEqual(snapshot(m), snapshot(restored)); assert.equal(m.fighters[1].hp, 220);
});

test('fresh replay verifies/seeks and the previous native source stays archived without writes', () => {
  const m = native(), recorder = recorderFor(m); assert.ok(recorder);
  for (let i = 0; i < 400; i++) {
    assert.equal(recorder.beforeStep(m, dt, { special: i === 0 }, null), true);
    step(m, dt, { special: i === 0 }, null); assert.equal(recorder.afterStep(m), true);
  }
  const replay = recorder.finish(m); assert.ok(replay); assert.equal(verifyReplay(replay).valid, true);
  assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
  const reader = playerFor(replay); assert.ok(reader); assert.equal(reader.step(replay.operations), true);
  assert.equal(reader.getDigest(), hash(m)); assert.equal(reader.seek(100), true); assert.equal(reader.seek(replay.operations), true);
  assert.equal(reader.getDigest(), hash(m));
  const old = { ...copy(replay), sourceHash: 'b6ad01953254259d32e3bd853c538e3d5d8983d776c19d2252e4054fd1db7fbf' };
  assert.notEqual(sourceHash, old.sourceHash); assert.equal(normalizeReplay(old), null); assert.equal(playerFor(old), null);
  const archived = JSON.stringify({ version: 232, replays: [old] }); let writes = 0;
  const storage = { getItem: key => key === archiveKey ? archived : null, setItem() { writes++; } };
  assert.equal(archiveStatus(storage).issue, 'archive-source'); assert.equal(appendReplay(storage, replay).saved, false);
  assert.equal(writes, 0); assert.equal(storage.getItem(archiveKey), archived);
});

test('native frame batching preserves exact CPU geometry and outcome', () => {
  const a = native(), b = native(); step(a, dt, { special: true }, null); step(b, dt, { special: true }, null);
  advance(a, 399); for (let remaining = 399; remaining > 0;) { const ticks = Math.min(2, remaining); step(b, dt * ticks, {}, null); remaining -= ticks; }
  assert.deepEqual(snapshot(a), snapshot(b)); assert.equal(a.fighters[1].hp, 220);
});

after(() => {
  if (process.env.XENO_TRIALS_AI_V250_RECEIPT) writeFileSync(process.env.XENO_TRIALS_AI_V250_RECEIPT, JSON.stringify({
    revision: 250, kind: 'native-autonomous-aimed-acid-defense-from-ordinary-spawn', coach: false, directP2: false,
    positivePostStartHpStaminaMeterPositionTickOutcomeAssignments: false, detachedNegativeProjectionsDeclared: true,
    globalG21CompletionClaim: false, proofs }, null, 2) + '\n');
});
