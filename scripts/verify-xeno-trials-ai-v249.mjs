import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { getXenoTrialsPulseDuckPlanV249 as plan, chooseXenoTrialsHardTacticsV249 as choose,
  XENO_TRIALS_PULSE_DUCK_V249 as tuning } from '../src/xeno-trials-ai-v249.js';
import { chooseXenoTrialsHardTacticsV248 as legacy } from '../src/xeno-trials-ai-v248.js';
import { getXenoTrialsAIProfileV119 as profile } from '../src/xeno-trials-ai-v119.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 as body } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207 as hurt } from '../src/xeno-trials-moveset-v207.js';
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

// Every gameplay proof uses ordinary spawns/full HP/full stamina/meter0 and
// only P1 inputs. P2 is null, without a coach or a substituted CPU. Arranged
// negatives below are detached projections, never stepped as gameplay proof.
function native(options = {}) {
  return create({ playerId: 'xenoborg', opponentId: 'synth-guard', seed: 247, difficulty: 'hard',
    roundSeconds: 180, introSeconds: 0, roundsToWin: 1, holdRoundTransition: true, ...options });
}
function advance(match, ticks, firstShot = false) {
  for (let index = 0; index < ticks; index++) step(match, dt, { special: firstShot && index === 0 }, null);
}
function lowMatch() { const match = native(); advance(match, 60, true); assert.ok(match.fighters[1].movesetV207?.low); return match; }
function projection(match) { return plan(match, match.fighters[1], match.fighters[0], match.ai, dt); }
function journey(options) {
  const match = native(options), initial = snapshot(match), events = new Map();
  let emitted = null, entered = null, cleared = null, firstLow = null, released = null, resumed = null;
  let exactShot = null;
  for (let index = 0; index < 350 && match.phase === 'active'; index++) {
    const previousX = exactShot?.x;
    step(match, dt, { special: index === 0 }, null);
    const cpu = match.fighters[1], standing = body(cpu), low = hurt(cpu);
    if (!exactShot) {
      exactShot = match.projectiles.find(shot => shot.owner === 'player');
      if (exactShot) emitted = { tick: match.tick, id: exactShot.id, x: exactShot.x, y: exactShot.y };
    }
    if (cpu.movesetV207?.low && !firstLow) firstLow = { tick: match.tick, x: cpu.x,
      observationTick: match.ai.observation.tick, decisions: match.ai.decisions, moveset: copy(cpu.movesetV207),
      standing: copy(standing), hurt: copy(low), hp: cpu.hp };
    if (firstLow && !released && !cpu.movesetV207?.low) released = { tick: match.tick, decisions: match.ai.decisions };
    if (released && !resumed && cpu.attack) resumed = { tick: match.tick, kind: cpu.attack.kind, decisions: match.ai.decisions };
    if (exactShot && match.projectiles.includes(exactShot)) {
      if (!entered && previousX < standing.left - 9 && exactShot.x >= standing.left - 9) entered = { tick: match.tick,
        id: exactShot.id, sameObject: match.projectiles.includes(exactShot), x: exactShot.x, y: exactShot.y,
        standing: copy(standing), hurt: copy(low), low: Boolean(cpu.movesetV207?.low), hp: cpu.hp };
      if (entered && !cleared && exactShot.x > standing.right + 9) cleared = { tick: match.tick, id: exactShot.id,
        sameObject: match.projectiles.includes(exactShot), x: exactShot.x, y: exactShot.y,
        standing: copy(standing), hurt: copy(low), low: Boolean(cpu.movesetV207?.low), hp: cpu.hp };
    }
    for (const event of match.events) events.set(event.id, event);
  }
  return { match, initial, events: [...events.values()], emitted, entered, cleared, firstLow, released, resumed };
}

for (const options of [{ opponentId: 'synth-guard', seed: 247 }, { opponentId: 'synth-guard', seed: 1 },
  { opponentId: 'spitter', seed: 1 }]) test(`${options.opponentId}/${options.seed}: autonomous low posture clears a real high pulse and resumes combat`, () => {
  const r = journey(options), cpu = r.match.fighters[1], own = definition(options.opponentId);
  assert.deepEqual(r.initial.fighters.map(f => [f.hp, f.stamina, f.superMeterV148]),
    [definition('xenoborg').hp, own.hp].map(hp => [hp, 100, 0]));
  assert.equal(r.match.opponentInputSourceV163, 'cpu');
  assert.ok(r.emitted && r.firstLow && r.entered && r.cleared && r.released && r.resumed);
  const reactionTicks = Math.ceil(profile(own).reactionTime * tuning.hardReactionScale / dt);
  assert.ok(r.firstLow.tick - r.emitted.tick >= reactionTicks);
  assert.ok(r.firstLow.tick - r.firstLow.observationTick >= tuning.observationTicks);
  assert.equal(r.firstLow.moveset.held & 1, 1); assert.equal(r.firstLow.moveset.low, true);
  for (const contact of [r.entered, r.cleared]) {
    assert.equal(contact.id, r.emitted.id); assert.equal(contact.sameObject, true); assert.equal(contact.low, true);
    assert.ok(contact.y <= contact.standing.top && contact.y > contact.hurt.top);
    assert.equal(contact.hp, own.hp);
  }
  assert.equal(r.released.tick, r.cleared.tick + 1);
  assert.ok(r.resumed.decisions > r.firstLow.decisions); assert.equal(cpu.hp, own.hp);
  assert.ok(!r.events.some(event => ['hit', 'block', 'guard-break'].includes(event.type) && event.side === 'opponent'));
  proofs.push({ ...options, emitted: r.emitted, firstLow: r.firstLow, entered: r.entered, cleared: r.cleared,
    released: r.released, resumed: r.resumed, finalHp: cpu.hp });
});

test('a windup and the early observation never produce an anticipatory crouch', () => {
  const match = native();
  for (let index = 0; index < 56; index++) {
    step(match, dt, { special: index === 0 }, null);
    assert.ok(!match.fighters[1].movesetV207?.low); assert.equal(projection(match), null);
    if (match.tick < 35) assert.equal(match.projectiles.length, 0);
  }
  advance(match, 1); assert.ok(match.fighters[1].movesetV207.low);
});

test('normal, easy and local direct input retain their existing decisions', () => {
  for (const difficulty of ['normal', 'easy']) {
    const match = native({ difficulty }); advance(match, 110, true);
    assert.ok(!match.fighters[1].movesetV207?.low); assert.equal(projection(match), null);
  }
  const local = native();
  for (let index = 0; index < 110; index++) step(local, dt, { special: index === 0 }, {});
  assert.equal(local.opponentInputSourceV163, 'direct'); assert.equal(local.ai.decisions, 0);
  assert.ok(!local.fighters[1].movesetV207?.low);
});

test('the continuation is immutable and reads the native vx fallback without state writes', () => {
  const match = lowMatch(), before = copy(match), p = projection(match);
  assert.ok(p && p.continuing && Object.isFrozen(p) && Object.isFrozen(p.input));
  assert.deepEqual(p.input, { crouch: true }); assert.equal(match.projectiles[0].vx, undefined);
  assert.deepEqual(match, before);
});

test('detached actor/action negatives refuse airborne, stun, attack and conflicting native states', () => {
  const match = lowMatch();
  for (const gate of ['air', 'rising', 'dead', 'target-dead', 'stun', 'attack', 'evade', 'turn', 'recovery', 'opening', 'rearm']) {
    const m = copy(match), cpu = m.fighters[1];
    if (gate === 'air') cpu.y = 1;
    if (gate === 'rising') cpu.vy = 1;
    if (gate === 'dead') cpu.hp = 0;
    if (gate === 'target-dead') m.fighters[0].hp = 0;
    if (gate === 'stun') cpu.stun = .1;
    if (gate === 'attack') cpu.attack = { kind: 'light' };
    if (gate === 'evade') cpu.movesetV207.evade = { ticks: 1 };
    if (gate === 'turn') cpu.movementV210 = { kind: 'ground-turn' };
    if (gate === 'recovery') cpu.groundRecoveryV211 = { tick: m.tick };
    if (gate === 'opening') cpu.parryV208 = { openingId: 1 };
    if (gate === 'rearm') cpu.movesetV207.rearm = 1;
    assert.equal(projection(m), null, gate);
  }
});

test('detached match and config negatives exclude every non-duel mode and suspended simulation', () => {
  const match = lowMatch();
  for (const field of ['hordeV180', 'coopV234', 'tagV232', 'operationV188', 'grappleV153']) {
    const m = copy(match); m[field] = {}; assert.equal(projection(m), null, field);
  }
  for (const field of ['hordeV180', 'coopV234', 'operationV188', 'tag']) {
    const m = copy(match); if (field === 'tag') m.config.exhibitionV232 = { mode: 'tag' }; else m.config[field] = {};
    assert.equal(projection(m), null, field);
  }
  for (const field of ['paused', 'result', 'phase', 'presentation']) {
    const m = copy(match);
    if (field === 'paused') m.paused = true;
    if (field === 'result') m.result = {};
    if (field === 'phase') m.phase = 'round-over';
    if (field === 'presentation') m.presentation = { blocksSimulation: true };
    assert.equal(projection(m), null, field);
  }
});

test('absent actors, edge maps and malformed step fail closed without throwing', () => {
  const match = lowMatch();
  for (const field of ['cpu', 'target', 'brain', 'previousInput', 'rearmControls', 'unknown-id']) {
    const m = copy(match), cpu = m.fighters[1];
    if (['previousInput', 'rearmControls'].includes(field)) delete cpu[field];
    if (field === 'unknown-id') cpu.id = 'negative-unknown';
    assert.equal(plan(m, field === 'cpu' ? undefined : cpu, field === 'target' ? undefined : m.fighters[0],
      field === 'brain' ? undefined : m.ai, dt), null, field);
  }
  for (const bad of [undefined, 0, NaN, dt * 2]) assert.equal(plan(match, match.fighters[1], match.fighters[0], match.ai, bad), null);
  assert.equal(choose(undefined, undefined, undefined, undefined, undefined, undefined, dt), undefined);
});

test('low, overhead, reversed, ambiguous and expiring projectiles keep the fallback', () => {
  const match = lowMatch();
  for (const gate of ['low', 'overhead', 'reverse', 'behind', 'missing', 'second', 'vertical', 'signature', 'assist', 'acid', 'expired', 'short-life']) {
    const m = copy(match), shot = m.projectiles[0], b = body(m.fighters[1]);
    if (gate === 'low') shot.y = hurt(m.fighters[1]).top;
    if (gate === 'overhead') shot.y = b.top + 1;
    if (gate === 'reverse') shot.vx = -560;
    if (gate === 'behind') shot.x = b.right + 10;
    if (gate === 'missing') m.projectiles = [];
    if (gate === 'second') m.projectiles.push({ ...shot, id: 100 });
    if (gate === 'vertical') shot.vy = 1;
    if (gate === 'signature') shot.signatureIdV147 = 'negative';
    if (gate === 'assist') shot.ownerAssistInstanceV233 = 'negative';
    if (gate === 'acid') shot.style = 'acid';
    if (gate === 'expired') shot.life = 0;
    if (gate === 'short-life') shot.life = dt;
    assert.equal(projection(m), null, gate);
  }
});

test('a naturally low pulse cannot be ducked by the same native defender', () => {
  const match = native({ playerId: 'synth-sniper' }); advance(match, 110, true);
  assert.ok(!match.fighters[1].movesetV207?.low);
  assert.ok(match.events.some(event => event.type === 'block' && event.side === 'opponent'));
});

test('unobserved or unissued shots cannot establish a new low decision in detached negatives', () => {
  const match = lowMatch();
  for (const gate of ['launch', 'observation', 'id', 'startup', 'delay']) {
    const m = copy(match); m.fighters[1].movesetV207.low = false;
    if (gate === 'launch') m.events = [];
    if (gate === 'observation') m.ai.observation.projectileThreat = false;
    if (gate === 'id') m.ai.observation.attack.id = 999;
    if (gate === 'startup') m.ai.observation.attack.age = 0;
    if (gate === 'delay') m.ai.observation.tick = m.tick;
    assert.equal(projection(m), null, gate);
  }
});

test('already engaged attack and jump intents keep the previous tactics priority', () => {
  const match = lowMatch();
  for (const action of ['light', 'heavy', 'special', 'super', 'jump', 'parry', 'evade', 'antiAir', 'signature2', 'signature3']) {
    const controls = { [action]: true }, args = [match, match.fighters[1], match.fighters[0], match.ai, specs, controls, dt, false, match.ai.observation];
    assert.deepEqual(choose(...args), legacy(...args), action);
  }
});

test('a genuine mid-duck pause and validated checkpoint resume the same native CPU', () => {
  // Declared pre-existing permanent Xenoborg ownership, without an acquisition
  // transaction. The ordinary ticket supplies the public two-round contract.
  const saved = fresh(); saved.unlocked = [...saved.unlocked, 'xenoborg'];
  const issued = begin(saved, { playerId: 'xenoborg', opponentId: 'synth-guard', difficulty: 'hard' });
  assert.equal(issued.applied, true);
  const config = { ...issued.config, seed: 247, introSeconds: 0, holdRoundTransition: true }, match = create(config);
  advance(match, 65, true); assert.ok(match.fighters[1].movesetV207.low); pause(match, true);
  const parked = checkpoint(snapshot(match), config); assert.ok(parked);
  const imported = normalizeCheckpoint(copy(parked), config); assert.ok(imported);
  const restored = imported.snapshot, frozen = snapshot(match); advance(match, 50); assert.deepEqual(snapshot(match), frozen);
  for (const m of [match, restored]) { pause(m, false); advance(m, 285); }
  assert.deepEqual(snapshot(restored), snapshot(match)); assert.equal(match.fighters[1].hp, 230);
});

test('fresh replay verifies, seeks, and refuses the previous source without rewriting its archive', () => {
  const match = native(), recorder = recorderFor(match); assert.ok(recorder);
  for (let index = 0; index < 350; index++) {
    assert.equal(recorder.beforeStep(match, dt, { special: index === 0 }, null), true);
    step(match, dt, { special: index === 0 }, null); assert.equal(recorder.afterStep(match), true);
  }
  const replay = recorder.finish(match); assert.ok(replay); assert.equal(verifyReplay(replay).valid, true);
  assert.ok(replay.runs.filter(row => typeof row[0] === 'number').every(row => row[3] === null));
  const reader = playerFor(replay); assert.ok(reader); assert.equal(reader.step(replay.operations), true);
  assert.equal(reader.getDigest(), hash(match)); assert.equal(reader.seek(65), true); assert.equal(reader.seek(replay.operations), true);
  assert.equal(reader.getDigest(), hash(match));
  const old = { ...copy(replay), sourceHash: '33e353766c9330a5b23686dc52b39536b21ac05711831deba74708e22db44231' };
  assert.notEqual(sourceHash, old.sourceHash); assert.equal(normalizeReplay(old), null); assert.equal(playerFor(old), null);
  const archived = JSON.stringify({ version: 232, replays: [old] }); let writes = 0;
  const storage = { getItem: key => key === archiveKey ? archived : null, setItem() { writes++; } };
  assert.equal(archiveStatus(storage).issue, 'archive-source'); assert.equal(appendReplay(storage, replay).saved, false);
  assert.equal(writes, 0); assert.equal(storage.getItem(archiveKey), archived);
});

test('native tick batching preserves the exact deterministic low-defense outcome', () => {
  const a = native(), b = native(); step(a, dt, { special: true }, null); step(b, dt, { special: true }, null);
  advance(a, 349);
  for (let remaining = 349; remaining > 0;) { const ticks = Math.min(2, remaining); step(b, dt * ticks, {}, null); remaining -= ticks; }
  assert.deepEqual(snapshot(a), snapshot(b)); assert.equal(a.fighters[1].hp, 230);
});

after(() => {
  if (process.env.XENO_TRIALS_AI_RECEIPT) writeFileSync(process.env.XENO_TRIALS_AI_RECEIPT, JSON.stringify({
    revision: 249, kind: 'native-autonomous-high-pulse-low-defense-from-ordinary-spawn', directOpponentInput: false,
    coachOrFakeCpu: false, positivePostStartHpStaminaMeterPositionTickOutcomeInjections: false,
    negativeDetachedProjectionsDeclared: true, globalG21CompletionClaim: false, proofs }, null, 2) + '\n');
});
