import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96,
  setXenoTrialsPausedV96, releaseXenoTrialsControlsV150 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_CLASH_V233 as RULES, maybeBeginXenoTrialsClashV233,
  getXenoTrialsClashViewV233 } from '../src/xeno-trials-clash-v233.js';
import { XENO_TRIALS_AIR_CLASH_V237 as AIR,
  isXenoTrialsAirHeavyContactV237, isXenoTrialsAirClashHeldV237 } from '../src/xeno-trials-clash-v237.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';

const DT = 1 / 120, copy = value => JSON.parse(JSON.stringify(value));
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const pose = match => match.fighters.map(actor => [actor.x, actor.y, actor.vy, actor.attack?.age, actor.stamina]);
function config({ id = 'warrior', variant = null, mode = 'timing', air = true, tag = false, roundsToWin = 2 } = {}) {
  return { playerId: id, opponentId: id, playerVariant: variant, opponentVariant: variant,
    seed: 237, introSeconds: 0, roundSeconds: 180, roundsToWin, holdRoundTransition: true,
    exhibitionV232: { mode: tag ? 'tag' : 'duel', controls: 'local', assists: tag,
      playerTeam: [{ id, variant }, ...(tag ? [{ id: 'runner', variant: null }] : [])],
      opponentTeam: [{ id, variant }, ...(tag ? [{ id: 'runner', variant: null }] : [])],
      clashV233: { mode, ...(air ? { airHeavyV237: true } : {}) } } };
}
function fixture(options) {
  const match = createXenoTrialsMatchV96(config(options));
  const recorder = options?.record ? createXenoTrialsReplayRecorderV232(match) : null;
  if (options?.record) assert.ok(recorder);
  const step = (player = {}, opponent = {}, interval = DT) => {
    const captured = recorder?.beforeStep(match, interval, player, opponent);
    stepXenoTrialsMatchV96(match, interval, player, opponent);
    if (captured) recorder.afterStep(match);
    return match;
  };
  const approach = () => {
    let budget = 400;
    while (getXenoTrialsBodyGapV105(...match.fighters) > 18 && budget-- > 0) step({ right: true }, { left: true });
    assert.ok(budget > 0); step();
  };
  const opening = (player = { jump: true, heavy: true }, opponent = { jump: true, heavy: true }) => {
    approach();
    for (let tick = 0; tick < 90 && !match.clashV233.active; tick++) step(tick === 0 ? player : {}, tick === 0 ? opponent : {});
    return match.clashV233.active;
  };
  const finish = (playerTick = RULES.targetTick, opponentTick = RULES.targetTick + 20) => {
    let budget = RULES.maximumTicks + 2;
    while (match.clashV233.active && budget-- > 0) {
      const next = match.clashV233.active.elapsedTicks + 1;
      step({ light: next === playerTick }, { light: next === opponentTick });
    }
    assert.ok(budget > 0);
  };
  return { match, step, approach, opening, finish, recorder };
}

test('the air group is an explicit true extension; malformed values retain the unextended native config', () => {
  const admitted = createXenoTrialsMatchV96(config());
  assert.deepEqual(admitted.config.exhibitionV232.clashV233, { mode: 'timing', airHeavyV237: true });
  const legacy = createXenoTrialsMatchV96(config({ air: false }));
  for (const value of [false, 1, 'true', {}, null]) {
    const supplied = config(); supplied.exhibitionV232.clashV233.airHeavyV237 = value;
    assert.deepEqual(createXenoTrialsMatchV96(supplied), legacy);
  }
  assert.equal(AIR.canonExact, false); assert.equal(AIR.evidence, 'original-mire-exhibition-rule');
});

test('three pre-edit native command traces stay byte-identical without the air option', () => {
  // Baseline SHA values captured from45588439 BEFORE editing this engine or
  // either clash module. All commands are native; no state fixture is injected.
  const baselines = [
    [null, '2e82f62d80000fcf86e6d571ec98b645ab18e277a5ad4a73d6295846f36a6b1c'],
    [{ mode: 'timing' }, 'ce0ad516ee7f91eed62825deddfd46ce87b21e8e1e9d90289967aa21cff4f81d'],
    [{ mode: 'auto' }, '0ff7c94ca96faee91be6d54068c1287fc621ea00334dedaaab4557faf1d8c532'],
  ];
  for (const [clash, expected] of baselines) {
    const supplied = config({ air: false });
    if (clash) supplied.exhibitionV232.clashV233 = clash; else delete supplied.exhibitionV232.clashV233;
    const match = createXenoTrialsMatchV96(supplied);
    for (let i = 0; i < 480; i++) {
      const walk = i < 55;
      stepXenoTrialsMatchV96(match, DT, walk ? { right: true } : i === 60 ? { jump: true, heavy: true } : i === 300 ? { heavy: true } : {},
        walk ? { left: true } : i === 60 ? { jump: true, heavy: true } : i === 300 ? { heavy: true } : {});
    }
    assert.equal(hash(match), expected);
  }
});

test('two genuine native jumps and heavy contacts open an aerial clash without committing either hit', () => {
  const f = fixture(); assert.ok(f.opening());
  assert.equal(f.match.tick, 85); assert.equal(f.match.clashV233.active.compatibilityGroupV237, AIR.compatibilityGroup);
  assert.ok(f.match.fighters.every(actor => actor.y > 0 && actor.vy > 0 && actor.attack.kind === 'heavy'));
  assert.deepEqual(f.match.fighters.map(actor => actor.hp), [220, 220]);
  assert.equal(f.match.events.filter(event => event.type === 'hit').length, 0);
  assert.equal(f.match.events.find(event => event.type === 'clash-start-v233').compatibilityGroup, AIR.compatibilityGroup);
  assert.equal(isXenoTrialsAirClashHeldV237(f.match, f.match.clashV233.active), true);
});

test('aerial timing holds actual height, velocity, attacks, stamina and time until its one original contact', () => {
  for (const winner of ['player', 'opponent']) {
    const f = fixture(); f.opening(); const before = pose(f.match), time = f.match.timeRemaining;
    const meters = f.match.fighters.map(actor => actor.superMeterV148);
    for (let i = 0; i < RULES.maximumTicks - 1; i++) {
      const next = f.match.clashV233.active.elapsedTicks + 1;
      f.step({ light: next === (winner === 'player' ? 96 : 116) }, { light: next === (winner === 'opponent' ? 96 : 116) });
    }
    assert.deepEqual(pose(f.match), before); assert.equal(f.match.timeRemaining, time);
    assert.deepEqual(f.match.fighters.map(actor => actor.superMeterV148), meters);
    f.step();
    const hits = f.match.events.filter(event => event.type === 'hit');
    assert.equal(hits.length, 1); assert.equal(hits[0].attacker, winner); assert.equal(hits[0].damage, 28);
    assert.equal(f.match.clashV233.lastResult.winner, winner);
    assert.equal(f.match.clashV233.lastResult.compatibilityGroupV237, AIR.compatibilityGroup);
    assert.equal(f.match.timeRemaining, time);
    assert.ok(f.match.fighters.every((actor, index) => actor.y === before[index][1] && actor.vy === before[index][2]));
    f.step(); assert.ok(f.match.fighters.every((actor, index) => actor.y !== before[index][1] && actor.vy !== before[index][2]));
  }
});

test('automatic separation commits no damage and restores gravity from the frozen native velocity', () => {
  const f = fixture({ mode: 'auto' }); f.opening(); const before = pose(f.match);
  f.finish(); assert.equal(f.match.clashV233.lastResult.reason, 'tie');
  assert.deepEqual(f.match.fighters.map(actor => actor.hp), [220, 220]);
  assert.deepEqual(f.match.fighters.map(actor => actor.x), [before[0][0] - 12, before[1][0] + 12]);
  assert.ok(f.match.fighters.every((actor, i) => actor.y === before[i][1] && actor.vy === before[i][2]));
  assert.equal(f.match.events.filter(event => event.type === 'hit').length, 0);
  for (let tick = 0; tick < 200; tick++) f.step();
  assert.ok(f.match.fighters.every(actor => actor.y === 0 && actor.vy === 0));
});

test('grounded heavy compatibility remains available with the aerial option enabled', () => {
  const f = fixture({ mode: 'auto' }); assert.ok(f.opening({ heavy: true }, { heavy: true }));
  assert.equal(f.match.clashV233.active.compatibilityGroupV237, undefined);
  assert.equal(f.match.events.find(event => event.type === 'clash-start-v233').compatibilityGroup, RULES.compatibilityGroup);
  assert.ok(f.match.fighters.every(actor => actor.y === 0)); f.finish();
  assert.equal(f.match.clashV233.lastResult.compatibilityGroupV237, undefined);
});

test('unextended airborne strikes retain the ordinary simultaneous heavy damage', () => {
  const f = fixture({ air: false }); assert.equal(f.opening(), null);
  assert.equal(f.match.clashV233.stats.started, 0);
  assert.deepEqual(f.match.fighters.map(actor => actor.hp), [192, 192]);
  assert.equal(f.match.events.filter(event => event.type === 'hit').length, 2);
});

test('mixed ground-air, ordinary airborne light and native descending air-hit are not the new group', () => {
  for (const controls of [[{ jump: true, heavy: true }, { heavy: true }], [{ jump: true, light: true }, { jump: true, light: true }]]) {
    const f = fixture(); assert.equal(f.opening(...controls), null); assert.equal(f.match.clashV233.stats.started, 0);
  }
  const descending = fixture(); descending.approach(); descending.step({ jump: true }, { jump: true });
  let budget = 200; while (descending.match.fighters.some(actor => actor.vy >= 0) && budget-- > 0) descending.step();
  assert.ok(budget > 0 && descending.match.fighters.every(actor => actor.y > 0));
  descending.step({ light: true }, { light: true });
  assert.ok(descending.match.fighters.every(actor => actor.attack?.kind === 'air-hit'));
  for (let tick = 0; tick < 40; tick++) descending.step();
  assert.equal(descending.match.clashV233.stats.started, 0);
  assert.ok(descending.match.fighters.every(actor => actor.stats.hits === 1));
});

test('Runner, synth and both Arachnoid palettes use their own genuine jump and heavy kit', () => {
  for (const [id, variant] of [['runner', null], ['synth-trooper', null], ['arachnoid', 'grey'], ['arachnoid', 'purple']]) {
    const f = fixture({ id, variant, mode: 'auto' }); assert.ok(f.opening(), id + ':' + variant);
    assert.equal(f.match.clashV233.active.compatibilityGroupV237, AIR.compatibilityGroup);
    assert.ok(f.match.fighters.every(actor => actor.id === id && actor.variant === variant && actor.y > 0));
    f.finish(); assert.ok(f.match.fighters.every(actor => actor.stats.hits === 0));
  }
  const grounded = fixture({ id: 'defender', mode: 'auto' }); grounded.approach(); grounded.step({ jump: true }, { jump: true });
  for (let i = 0; i < 80; i++) grounded.step();
  assert.ok(grounded.match.fighters.every(actor => actor.y === 0)); assert.equal(grounded.match.clashV233.stats.started, 0);
});

test('pause cancels both pending airborne impacts and held responses require physical release', () => {
  const f = fixture(); f.opening(); f.step({ light: true, heavy: true }, { light: true, heavy: true });
  const before = f.match.fighters.map(actor => [actor.y, actor.vy, actor.hp]);
  assert.equal(setXenoTrialsPausedV96(f.match, true), true); assert.equal(f.match.clashV233.active, null);
  assert.equal(f.match.clashV233.lastResult.reason, 'pause');
  assert.deepEqual(f.match.fighters.map(actor => [actor.y, actor.vy, actor.hp]), before);
  assert.equal(setXenoTrialsPausedV96(f.match, false), true);
  for (let i = 0; i < 180; i++) f.step({ light: true, heavy: true }, { light: true, heavy: true });
  assert.equal(f.match.events.filter(event => event.type === 'hit').length, 0);
  assert.ok(f.match.fighters.every(actor => actor.attack === null));
  for (const side of ['player', 'opponent']) releaseXenoTrialsControlsV150(f.match, side, {});
  f.step(); f.step({ heavy: true }, {}); assert.equal(f.match.fighters[0].attack?.kind, 'heavy');
});

test('a real direct-to-CPU ownership handover aborts the aerial scene without contact', () => {
  const f = fixture(); f.opening(); f.step({}, null);
  assert.equal(f.match.clashV233.active, null); assert.equal(f.match.clashV233.lastResult.reason, 'controller-change');
  assert.equal(f.match.events.filter(event => event.type === 'hit').length, 0);
});

function pendingFixture() {
  // Declared admission-only fixtures cloned from a genuine native opening.
  // Deliberate mutations below exercise refusal; none is a played victory.
  const f = fixture(); f.opening(); const match = copy(f.match);
  const impacts = match.fighters.map((actor, index) => ({ ...copy(match.clashV233.active.sides[actor.side].impact),
    from: actor, to: match.fighters[1 - index] }));
  match.clashV233.active = null; match.clashV233.lastEngagement = null; match.clashV233.stats.started = 0;
  const begin = () => maybeBeginXenoTrialsClashV233(match, impacts, { inputsBySide: { player: {}, opponent: {} } });
  return { match, impacts, begin };
}

test('native pending impact identity, spec, facing, band and airborne gate reject dishonest or incompatible contacts', () => {
  const valid = pendingFixture(); assert.equal(valid.begin(), true);
  for (const mutate of [f => { f.impacts[0].power++; }, f => { f.impacts[0].spec.damage++; },
    f => { f.impacts[0].meleeAttackIdV208++; }, f => { f.impacts[0].direction = -1; },
    f => { f.impacts[0].to = f.match.fighters[0]; }, f => { f.match.fighters[0].y = 0; },
    f => { f.match.fighters[0].y += 900; }, f => { f.match.fighters[0].x -= 900; },
    f => { f.match.fighters[0].attack.kind = 'air-hit'; }, f => { f.match.fighters[0].attack.age = 0; },
    f => { f.match.fighters[0].stun = .1; }, f => { f.match.fighters[0].guard = true; },
    f => { f.match.fighters[0].hp = 0; }, f => { f.match.fighters[0].stamina = -1; },
    f => { f.match.fighters[0].vy = NaN; }, f => { f.match.fighters[0].facing = -1; },
    f => { f.impacts[0].grappleCandidateV153 = 1; }]) {
    const f = pendingFixture(); mutate(f); assert.equal(f.begin(), false, mutate.toString());
    assert.equal(f.match.clashV233.stats.started, 0);
  }
});

test('third contacts, projectiles, acid residue and exposed reserves keep ordinary contact authority', () => {
  for (const mutate of [f => { f.impacts.push({ ...f.impacts[0] }); },
    f => { f.match.projectiles.push({ id: 800, life: 1 }); }, f => { f.match.acidDropsV152 = [{ id: 800 }]; },
    f => { f.match.acidPoolsV152 = [{ id: 800 }]; }, f => { f.match.fighters.push({ side: 'opponent' }); },
    f => { f.match.assistsV232 = { sides: { player: { deployment: { stage: 'entry' } } } }; },
    f => { f.match.tagV232 = { teams: { player: { members: [{ assistV232: {} }] } } }; }]) {
    const f = pendingFixture(); mutate(f); assert.equal(f.begin(), false, mutate.toString());
  }
});

test('a changed native airborne pose, velocity, facing or attack cancels the stored scene', () => {
  for (const mutate of [m => { m.fighters[0].x++; }, m => { m.fighters[0].y++; }, m => { m.fighters[0].vy++; },
    m => { m.fighters[0].facing *= -1; }, m => { m.fighters[0].attack.age += DT; }, m => { m.fighters[0].attack.kind = 'light'; }]) {
    const f = fixture(); f.opening(); mutate(f.match); f.step();
    assert.equal(f.match.clashV233.active, null); assert.equal(f.match.clashV233.lastResult.reason, 'interrupted');
    assert.equal(f.match.events.filter(event => event.type === 'hit').length, 0);
  }
});

test('the detached aerial view reports its group without exposing pending impacts or mutating native state', () => {
  const f = fixture(); f.opening(); const before = hash(f.match), view = getXenoTrialsClashViewV233(f.match);
  assert.equal(view.compatibilityGroup, AIR.compatibilityGroup);
  assert.deepEqual(view.compatibilityGroupsV237, [RULES.compatibilityGroup, AIR.compatibilityGroup]);
  assert.equal(view.participants.player.impact, undefined); assert.equal(Object.isFrozen(view), true);
  assert.throws(() => { view.compatibilityGroupsV237.push('fake'); }, TypeError); assert.equal(hash(f.match), before);
  const legacy = fixture({ air: false }); assert.equal(getXenoTrialsClashViewV233(legacy.match).compatibilityGroupsV237, undefined);
});

test('native automatic aerial input traces serialize identically at 30,60 and120Hz', () => {
  const results = [];
  for (const hz of [30, 60, 120]) {
    const match = createXenoTrialsMatchV96(config({ mode: 'auto' })), stride = 120 / hz;
    for (let tick = 0; tick < 320; tick += stride) {
      const walk = tick < 56, launch = tick >= 60 && tick < 64;
      stepXenoTrialsMatchV96(match, 1 / hz, walk ? { right: true } : launch ? { jump: true, heavy: true } : {},
        walk ? { left: true } : launch ? { jump: true, heavy: true } : {});
    }
    assert.equal(match.tick, 320); assert.equal(match.clashV233.stats.started, 1);
    assert.equal(match.clashV233.lastResult.compatibilityGroupV237, AIR.compatibilityGroup);
    assert.equal(match.clashV233.lastResult.reason, 'tie'); results.push(match);
  }
  assert.deepEqual(results[0], results[1]); assert.deepEqual(results[1], results[2]);
});

test('a native JSON round trip retains airborne instances and produces the same continuing engine state', () => {
  const f = fixture(); f.opening(); for (let i = 0; i < 60; i++) f.step(); const clone = copy(f.match);
  for (let i = 0; i < 125; i++) {
    const next = f.match.clashV233.active?.elapsedTicks + 1;
    const a = { light: next === 96 }, b = { light: next === 116 };
    f.step(a, b); stepXenoTrialsMatchV96(clone, DT, a, b);
  }
  assert.deepEqual(clone, f.match); assert.equal(f.match.clashV233.stats.playerWins, 1);
});

test('tag reserves retain their native state while the two active members hold an aerial scene', () => {
  const f = fixture({ mode: 'auto', tag: true }); assert.ok(f.opening());
  const reserves = Object.values(f.match.tagV232.teams).map(team => copy(team.members[1]));
  assert.ok(reserves.every(actor => actor.id === 'runner' && actor.hp > 0));
  f.finish();
  assert.deepEqual(Object.values(f.match.tagV232.teams).map(team => team.members[1]), reserves);
  assert.equal(f.match.clashV233.lastResult.compatibilityGroupV237, AIR.compatibilityGroup);
});

test('the aerial resolver CPU attempt stays fixed and independent of each human timing answer', () => {
  // Declared source-selection fixture at an actual native contact boundary.
  // It tests the existing CPU QTE policy, not an AI decision to jump/clash.
  const results = [];
  for (const humanTick of [96, 126, null]) {
    const f = pendingFixture(); f.match.opponentInputSourceV163 = 'cpu'; assert.equal(f.begin(), true);
    let budget = 181;
    while (f.match.clashV233.active && budget-- > 0) {
      const next = f.match.clashV233.active.elapsedTicks + 1;
      stepXenoTrialsMatchV96(f.match, DT, { light: next === humanTick }, null);
    }
    assert.ok(budget > 0); results.push(f.match.clashV233.lastResult);
  }
  assert.deepEqual(results.map(value => value.responses.opponent), Array(3).fill(results[0].responses.opponent));
  assert.equal(results[0].responses.opponent.tick, RULES.targetTick + RULES.cpuOffsetTicks);
  assert.deepEqual(results.map(value => value.winner), ['player', 'opponent', 'opponent']);
});

test('seven genuinely played heavy hits prepare a native aerial KO and its entire two-input replay verifies', () => {
  const f = fixture({ roundsToWin: 1, record: true });
  // Opponent two is an explicitly neutral logical stream during preparation.
  // Native movement, stamina regeneration, hits and health are never injected.
  for (let hit = 1; hit <= 7; hit++) {
    let budget = 600;
    while (getXenoTrialsBodyGapV105(...f.match.fighters) > 18 && budget-- > 0) f.step({ right: true });
    while (f.match.fighters[0].stamina < 26 && budget-- > 0) f.step();
    f.step(); f.step({ heavy: true });
    while (f.match.fighters[0].stats.hits < hit && budget-- > 0) f.step();
    while ((f.match.fighters[0].attack || f.match.fighters[1].stun > 0) && budget-- > 0) f.step();
    assert.ok(budget > 0); assert.equal(f.match.fighters[0].stats.hits, hit);
  }
  assert.equal(f.match.fighters[1].hp, 24); assert.equal(f.match.result, null);
  let budget = 200; while (f.match.fighters[0].stamina < 26 && budget-- > 0) f.step(); assert.ok(budget > 0);
  assert.ok(f.opening()); assert.equal(f.match.fighters[1].hp, 24, 'a pending heavy cannot award an early KO');
  f.finish();
  assert.equal(f.match.phase, 'match-over'); assert.equal(f.match.result.winner, 'player');
  assert.equal(f.match.result.completed, true); assert.equal(f.match.result.reason, 'ko');
  assert.equal(f.match.fighters[1].hp, 0); assert.equal(f.match.fighters[0].hp, 220);
  assert.equal(f.match.fighters[0].stats.hits, 8); assert.equal(f.match.fighters[1].stats.hits, 0);
  const hit = f.match.events.find(event => event.type === 'hit' && event.tick === f.match.tick);
  assert.equal(hit.damage, 24); assert.equal(f.match.clashV233.lastResult.winner, 'player');
  const record = f.recorder.finish(f.match); assert.ok(record); assert.equal(record.complete, true);
  assert.equal(record.config.exhibitionV232.clashV233.airHeavyV237, true);
  const playback = createXenoTrialsReplayPlayerV232(record); assert.ok(playback); assert.equal(playback.seek(record.operations), true);
  assert.equal(playback.getView().verified, true); assert.equal(playback.getDigest(), hashXenoTrialsReplayStateV232(f.match));
  assert.equal(playback.getVerdict().rewardEligible, false);
});

test('the two-input replay reproduces native aerial pause cancellation, physical release and continuing gravity exactly', () => {
  const f = fixture({ record: true }); f.opening();
  for (let tick = 0; tick < 60; tick++) f.step();
  assert.equal(setXenoTrialsPausedV96(f.match, true), true); assert.equal(f.recorder.recordPause(f.match, true), true);
  for (const side of ['player', 'opponent']) {
    if (releaseXenoTrialsControlsV150(f.match, side, {})) assert.equal(f.recorder.recordRelease(f.match, side, {}), true);
  }
  assert.equal(setXenoTrialsPausedV96(f.match, false), true); assert.equal(f.recorder.recordPause(f.match, false), true);
  for (let tick = 0; tick < 180; tick++) f.step(tick < 20 ? { left: true } : {}, tick < 20 ? { right: true } : {});
  assert.equal(f.match.clashV233.lastResult.reason, 'pause'); assert.ok(f.match.fighters.every(actor => actor.y === 0));
  const record = f.recorder.finish(f.match); assert.ok(record); assert.equal(record.complete, false);
  const playback = createXenoTrialsReplayPlayerV232(record); assert.ok(playback); assert.equal(playback.seek(record.operations), true);
  assert.equal(playback.getDigest(), hashXenoTrialsReplayStateV232(f.match)); assert.equal(playback.getView().verified, true);
});
