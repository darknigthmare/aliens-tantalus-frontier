import assert from 'node:assert/strict';
import test from 'node:test';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_CLASH_V233 as rules, initializeXenoTrialsClashV233,
  resetXenoTrialsClashV233, maybeBeginXenoTrialsClashV233, stepXenoTrialsClashV233,
  gateXenoTrialsClashV233, getXenoTrialsClashViewV233 } from '../src/xeno-trials-clash-v233.js';

// Explicit unit fixtures: admitted definitions, native heavy specs and geometry,
// already collected reciprocal contacts, no engine damage simulation. The
// callback records the original impact; native engine integration has its own
// tests and is not claimed by these state-machine tests.
const SIDES = ['player', 'opponent'], DT = 1 / 120;
const clone = value => JSON.parse(JSON.stringify(value));
function fixture(mode = 'timing', controller = 'direct') {
  const definition = getXenoTrialsFighterV96('warrior');
  const spec = getXenoTrialsAttackV147(definition, 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
  const fighters = SIDES.map((side, index) => ({ id: definition.id, variant: null, side,
    instanceIdV232: `${side}-0`, x: index ? 650 : 350, y: 0, vy: 0,
    facing: index ? -1 : 1, hp: definition.hp, stamina: definition.stamina - spec.cost,
    stun: 0, guard: false, previousInput: {}, rearmControls: {},
    attack: { kind: 'heavy', age: spec.startup + DT, facing: index ? -1 : 1, hit: true, id: 20 + index },
    stats: { hits: 0, damage: 0, blocks: 0, specials: 0 } }));
  fighters[1].x += 18 - getXenoTrialsBodyGapV105(fighters[0], fighters[1], 1);
  const match = { config: { exhibitionV232: { mode: 'duel', controls: controller === 'direct' ? 'local' : 'cpu',
    clashV233: { mode } } }, fighters, tick: 100, serial: 30, phase: 'active', paused: false,
    opponentInputSourceV163: controller, events: [], projectiles: [], timeRemaining: 50 };
  const impacts = fighters.map((actor, index) => ({ from: actor, to: fighters[1 - index],
    spec: clone(spec), power: definition.power, direction: actor.facing,
    meleeAttackIdV208: actor.attack.id }));
  const applied = [], gated = [], events = [];
  const native = { applyImpact: impact => applied.push(impact),
    event: (type, details) => events.push({ type, ...clone(details) }),
    gateFighter: (actor, controls) => gated.push({ side: actor.side, ...controls }) };
  const step = (player = {}, opponent = controller === 'cpu' ? null : {}, dt = DT) => {
    match.tick++; return stepXenoTrialsClashV233(match, { player, opponent }, dt, native);
  };
  const advance = (ticks, inputAt = () => [{}, controller === 'cpu' ? null : {}]) => {
    for (let count = 0; count < ticks; count++) {
      const tick = (match.clashV233?.active?.elapsedTicks || 0) + 1;
      step(...inputAt(tick));
    }
  };
  const begin = () => maybeBeginXenoTrialsClashV233(match, impacts, native);
  return { match, fighters, impacts, native, applied, gated, events, step, advance, begin };
}
const timed = (playerTick, opponentTick) => tick => [{ light: tick === playerTick }, { light: tick === opponentTick }];

test('opt-in MIRE exhibition only; absent or unsupported config remains byte-for-byte unchanged', () => {
  for (const change of [match => delete match.config.exhibitionV232,
    match => delete match.config.exhibitionV232.clashV233,
    match => { match.config.exhibitionV232.clashV233 = false; },
    match => { match.config.exhibitionV232.clashV233 = { mode: 'inactive' }; },
    match => { match.config.exhibitionV232.mode = 'campaign'; },
    ...['practice', 'practiceV164', 'practiceV207', 'practiceV208', 'practiceV232', 'training',
      'trainingV164', 'hordeV180', 'operationV188'].map(key => match => { match.config[key] = true; }),
    match => { match.config.activityV119 = { branch: 'campaign' }; },
    match => { match.hordeV180 = {}; }, match => { match.operationV188 = {}; }]) {
    const f = fixture(); change(f.match); const before = JSON.stringify(f.match);
    assert.equal(initializeXenoTrialsClashV233(f.match), null);
    assert.equal(f.begin(), false);
    assert.equal(f.step(), false);
    // The fixture step increments the engine tick; the module changes nothing.
    f.match.tick--;
    assert.equal(JSON.stringify(f.match), before);
    assert.equal(getXenoTrialsClashViewV233(f.match), null);
  }
  assert.equal(rules.canonExact, false);
  assert.equal(rules.evidence, 'original-mire-exhibition-rule');
});

test('the compatibility group admits only native reciprocal active heavy contacts', () => {
  for (const reverse of [false, true]) {
    const f = fixture(); if (reverse) f.impacts.reverse();
    assert.equal(f.begin(), true);
    assert.equal(f.match.clashV233.stats.started, 1);
    assert.equal(f.applied.length, 0);
    assert.equal(f.events[0].type, 'clash-start-v233');
    assert.equal(f.match.clashV233.active.phase, 'cue');
    assert.equal(f.begin(), false, 'one engagement cannot create several scenes');
  }
  for (const kind of ['light', 'special', 'super', 'low', 'anti-air', 'advance', 'ground-grab-v212']) {
    const f = fixture(); f.fighters.forEach(actor => { actor.attack.kind = kind; });
    const before = f.impacts.map(impact => ({ ...impact }));
    assert.equal(f.begin(), false, kind);
    assert.deepEqual(f.impacts, before, 'rejected contacts retain their ordinary native exchange');
  }
});

test('simultaneity, phase, contact, facing, health, stamina and action gates are explicit', () => {
  const changes = [
    f => { f.fighters[1].attack.age += (rules.simultaneousTicks + 1) * DT; },
    f => { f.fighters[1].attack.age = .01; },
    f => { f.fighters[1].attack.age = XENO_TRIALS_ATTACKS_V96.heavy.startup + XENO_TRIALS_ATTACKS_V96.heavy.active; },
    f => { f.fighters[1].x += 800; }, f => { f.fighters[1].y = 1; }, f => { f.fighters[1].vy = 1; },
    f => { f.fighters[1].facing = 1; }, f => { f.impacts[1].direction = 1; },
    f => { f.fighters[1].hp = 0; }, f => { f.fighters[1].stamina = -1; },
    f => { f.fighters[1].guard = true; }, f => { f.fighters[1].stun = DT; },
    f => { f.fighters[1].movesetV207 = { low: true }; },
    f => { f.fighters[1].movesetV207 = { evade: true }; },
    f => { f.fighters[1].movementV210 = {}; }, f => { f.fighters[1].groundRecoveryV211 = {}; },
    f => { f.impacts[1].meleeAttackIdV208++; }, f => { f.impacts[1].power++; },
    f => { f.impacts[1].spec.damage++; }, f => { f.impacts[1].grappleCandidateV153 = 21; },
    f => { f.impacts[1].to = f.fighters[1]; }, f => { f.match.grappleV153 = {}; },
    f => { f.match.presentation = { blocksSimulation: true }; },
    f => { f.match.paused = true; }, f => { f.match.phase = 'round-over'; }
  ];
  for (const change of changes) {
    const f = fixture(); change(f); assert.equal(f.begin(), false, change.toString());
    assert.equal(f.applied.length, 0);
  }
  const boundary = fixture();
  boundary.fighters[1].attack.age += rules.simultaneousTicks * DT;
  assert.equal(boundary.begin(), true, 'the documented six-tick boundary is inclusive');
});

test('third contacts, flying projectiles, acid residue and exposed assists deny the opening', () => {
  const changes = [f => f.impacts.push({ ...f.impacts[0] }),
    f => f.impacts.pop(), f => { f.native.thirdPartyContact = true; },
    f => { f.match.projectiles = [{ life: .5 }]; },
    f => { f.match.acidDropsV152 = [{ id: 1 }]; }, f => { f.match.acidPoolsV152 = [{ id: 2 }]; },
    f => { f.match.assistsV232 = { sides: { player: { deployment: { stage: 'entry' } } } }; },
    f => { f.match.tagV232 = { teams: { player: { members: [{ assistV232: {} }] } } }; },
    f => { f.fighters.push({ side: 'opponent' }); }];
  for (const change of changes) { const f = fixture(); change(f); assert.equal(f.begin(), false, change.toString()); }
});

test('both sides use one light timing attempt; only the winner original impact reaches the engine', () => {
  for (const winner of SIDES) {
    const f = fixture(); assert.equal(f.begin(), true);
    const hp = f.fighters.map(actor => actor.hp), stamina = f.fighters.map(actor => actor.stamina);
    const ticks = winner === 'player' ? [rules.targetTick, rules.targetTick + 20] : [rules.targetTick + 20, rules.targetTick];
    f.advance(rules.maximumTicks - 1, timed(...ticks));
    assert.equal(f.applied.length, 0, 'the original contact is pending through the result presentation');
    assert.equal(f.match.clashV233.active.phase, 'result');
    assert.deepEqual(f.fighters.map(actor => actor.hp), hp);
    assert.deepEqual(f.fighters.map(actor => actor.stamina), stamina);
    assert.equal(f.match.timeRemaining, 50);
    assert.equal(f.step(), true, 'the release step still holds normal combat');
    assert.equal(f.match.clashV233.active, null);
    assert.equal(f.match.clashV233.lastResult.winner, winner);
    assert.equal(f.applied.length, 1);
    const applied = f.applied[0], source = f.impacts[SIDES.indexOf(winner)];
    assert.deepEqual(applied.spec, source.spec);
    assert.equal(applied.power, source.power);
    assert.equal(applied.from, source.from); assert.equal(applied.to, source.to);
    assert.equal(applied.grappleCandidateV153, undefined);
    assert.ok(f.fighters.every(actor => actor.attack === null));
    assert.equal(f.step(), false);
  }
});

test('early presses, held buttons and mashing cannot buy a second response', () => {
  const f = fixture(); f.fighters[0].previousInput.light = true; assert.equal(f.begin(), true);
  f.advance(40, () => [{ light: true }, {}]);
  assert.equal(f.match.clashV233.active.sides.player.response, null, 'held-before-opening requires a release');
  f.step(); f.step({ light: true });
  const first = clone(f.match.clashV233.active.sides.player.response);
  f.advance(rules.maximumTicks - 42, timed(rules.targetTick, rules.targetTick));
  assert.deepEqual(f.match.clashV233.lastResult.responses.player, first);
  assert.equal(f.match.clashV233.lastResult.winner, 'opponent');
  const early = fixture(); early.begin();
  early.advance(rules.maximumTicks, timed(1, rules.targetTick));
  assert.equal(early.match.clashV233.lastResult.responses.player.status, 'early');
  assert.equal(early.match.clashV233.lastResult.winner, 'opponent');
});

test('double success within two ticks, symmetric errors and no response produce no damage', () => {
  for (const ticks of [[rules.targetTick, rules.targetTick], [rules.targetTick, rules.targetTick + 2],
    [rules.targetTick - 15, rules.targetTick + 15], [null, null]]) {
    const f = fixture(); f.begin(); const before = f.fighters.map(actor => actor.x);
    f.advance(rules.maximumTicks, timed(...ticks));
    assert.equal(f.match.clashV233.lastResult.winner, null);
    assert.equal(f.applied.length, 0);
    assert.equal(f.match.clashV233.lastResult.reason, ticks[0] === null ? 'no-response' : 'tie');
    assert.deepEqual(f.fighters.map(actor => actor.x), [before[0] - rules.separation, before[1] + rules.separation]);
    assert.equal(f.match.clashV233.stats.draws, 1);
  }
});

test('auto accessibility applies identical rules and outcome to both local or CPU sides', () => {
  for (const controller of ['cpu', 'direct']) {
    const f = fixture('auto', controller); assert.equal(f.begin(), true);
    f.advance(rules.maximumTicks, () => [{ light: true, heavy: true }, controller === 'cpu' ? null : { light: true }]);
    const receipt = f.match.clashV233.lastResult;
    assert.equal(receipt.winner, null); assert.equal(receipt.reason, 'tie');
    assert.deepEqual(receipt.responses.player, receipt.responses.opponent);
    assert.equal(receipt.responses.player.tick, rules.targetTick);
    assert.equal(f.applied.length, 0);
  }
});

test('CPU timing is deterministic, bounded, and independent of the human response', () => {
  const receipts = [];
  for (const humanTick of [rules.targetTick, rules.targetTick + 30, null]) {
    const f = fixture('timing', 'cpu'); f.begin();
    f.advance(rules.maximumTicks, tick => [{ light: tick === humanTick }, null]);
    receipts.push(f.match.clashV233.lastResult);
  }
  assert.deepEqual(receipts.map(receipt => receipt.responses.opponent), Array(3).fill(receipts[0].responses.opponent));
  assert.equal(receipts[0].responses.opponent.tick, rules.targetTick + rules.cpuOffsetTicks);
  assert.deepEqual(receipts.map(receipt => receipt.winner), ['player', 'opponent', 'opponent']);
});

test('pause, state interruption and controller handover cancel without committing a stored hit', () => {
  for (const change of [f => { f.match.paused = true; }, f => { f.match.phase = 'round-over'; },
    f => { f.fighters[1].hp--; }, f => { f.fighters[1].y = 1; },
    f => { f.fighters[1].attack = null; }, f => { f.fighters[1].instanceIdV232 = 'opponent-1'; }]) {
    const f = fixture(); f.begin(); f.advance(50); change(f);
    assert.equal(f.step({ light: true, heavy: true }, { light: true }), true);
    assert.equal(f.match.clashV233.active, null); assert.equal(f.applied.length, 0);
    assert.equal(f.fighters[0].rearmControls.light, true);
    assert.equal(f.fighters[0].rearmControls.heavy, true);
    assert.equal(f.match.clashV233.stats.interrupted, 1);
  }
  const direct = fixture(); direct.begin(); direct.step({}, null);
  assert.equal(direct.match.clashV233.lastResult.reason, 'controller-change');
  const gated = fixture(); gated.begin(); gated.step({ light: true });
  assert.equal(gateXenoTrialsClashV233(gated.match, undefined, gated.native), true);
  assert.equal(gated.fighters[0].rearmControls.light, true);
  assert.equal(gated.applied.length, 0);
});

test('a failed callback contract cancels safely; cooldown and round reset prevent recurring engagements', () => {
  const f = fixture(); f.begin(); delete f.native.applyImpact;
  f.advance(rules.maximumTicks, timed(rules.targetTick, rules.targetTick + 20));
  assert.equal(f.match.clashV233.lastResult.reason, 'interrupted');
  assert.equal(f.applied.length, 0);
  const receipt = clone(f.match.clashV233.lastResult);
  f.fighters.forEach((actor, index) => { actor.attack = { kind: 'heavy', age: .25, facing: actor.facing, hit: true, id: 20 + index }; });
  assert.equal(f.begin(), false);
  f.match.tick += rules.cooldownTicks;
  assert.equal(f.begin(), false, 'the same multi-contact engagement never starts twice');
  f.fighters.forEach((actor, index) => { actor.attack.id = 30 + index; f.impacts[index].meleeAttackIdV208 = actor.attack.id; });
  assert.equal(f.begin(), true);
  resetXenoTrialsClashV233(f.match);
  assert.equal(f.match.clashV233.active, null);
  assert.deepEqual(f.match.clashV233.lastResult, receipt);
  assert.equal(f.match.clashV233.stats.started, 2);
});

test('JSON snapshots retain actor identity and the public view cannot mutate pending gameplay', () => {
  const f = fixture(); f.begin(); f.advance(60);
  const before = JSON.stringify(f.match), view = getXenoTrialsClashViewV233(f.match);
  assert.equal(Object.isFrozen(view), true); assert.equal(Object.isFrozen(view.participants.player), true);
  assert.throws(() => { view.participants.player.fighterId = 'big-chap'; }, TypeError);
  assert.equal(view.participants.player.impact, undefined);
  assert.equal(JSON.stringify(f.match), before);
  const restored = clone(f.match), receipts = [];
  for (let tick = 61; tick <= rules.maximumTicks; tick++) {
    restored.tick++;
    stepXenoTrialsClashV233(restored, { player: { light: tick === rules.targetTick }, opponent: {} }, DT,
      { applyImpact: impact => receipts.push(impact) });
    f.step({ light: tick === rules.targetTick }, {});
  }
  assert.deepEqual(restored.clashV233, f.match.clashV233);
  assert.equal(receipts.length, 1);
  assert.equal(receipts[0].from, restored.fighters[0]);
  assert.equal(receipts[0].to, restored.fighters[1]);
  assert.equal(f.applied[0].from, f.fighters[0]);
});

// The following cases run actual native commands, collection, damage, meter,
// pause and round verdicts. Positions/HP and the far projectile are declared
// fixtures; no attack, contact or impact callback is replaced here.
function engineFixture(mode = 'timing', tag = false) {
  const match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior',
    introSeconds: 0, roundsToWin: 2, roundSeconds: 180, holdRoundTransition: true,
    exhibitionV232: { mode: tag ? 'tag' : 'duel', assists: tag, controls: 'local', clashV233: { mode },
      playerTeam: tag ? [{ id: 'warrior' }, { id: 'warrior' }] : [{ id: 'warrior' }],
      opponentTeam: tag ? [{ id: 'warrior' }, { id: 'warrior' }] : [{ id: 'warrior' }] } });
  match.fighters[0].x = 400; match.fighters[1].x = 650;
  match.fighters[1].x += 18 - getXenoTrialsBodyGapV105(...match.fighters);
  const step = (player = {}, opponent = {}) => stepXenoTrialsMatchV96(match, DT, player, opponent);
  const open = () => {
    let budget = 60;
    while (!match.clashV233.active && budget-- > 0) step({ heavy: true }, { heavy: true });
    assert.ok(match.clashV233.active, 'two real native heavy contacts open the scene');
  };
  const finish = (playerTick, opponentTick) => {
    let budget = rules.maximumTicks + 1;
    while (match.clashV233.active && budget-- > 0) {
      const tick = match.clashV233.active.elapsedTicks + 1;
      step({ light: tick === playerTick }, { light: tick === opponentTick });
    }
    assert.ok(budget > 0);
  };
  return { match, step, open, finish };
}

test('native heavy contact opens auto, holds combat time and reserves, and draws without damage or meter', () => {
  const f = engineFixture('auto', true); f.open();
  const hp = f.match.fighters.map(actor => actor.hp), meter = f.match.fighters.map(actor => actor.superMeterV148);
  const time = f.match.timeRemaining;
  const bench = f.match.tagV232.teams.player.members[1];
  bench.stun = .75; // Explicit frozen reserve-state probe.
  const benchBefore = JSON.stringify(bench);
  f.finish(null, null);
  assert.deepEqual(f.match.fighters.map(actor => actor.hp), hp);
  assert.deepEqual(f.match.fighters.map(actor => actor.superMeterV148), meter);
  assert.equal(f.match.timeRemaining, time);
  assert.equal(JSON.stringify(bench), benchBefore);
  assert.equal(f.match.clashV233.lastResult.reason, 'tie');
  assert.equal(f.match.events.filter(event => event.type === 'hit').length, 0);
  assert.equal(f.match.phase, 'active');
});

test('native timing commits exactly one original heavy hit and the ordinary engine owns a resulting KO', () => {
  for (const winner of SIDES) {
    const f = engineFixture(), loser = SIDES.find(side => side !== winner);
    f.match.fighters[SIDES.indexOf(loser)].hp = 1; // Explicit lethal-contact fixture.
    f.open();
    assert.equal(f.match.phase, 'active');
    assert.equal(f.match.fighters[SIDES.indexOf(loser)].hp, 1, 'KO is not awarded by opening the presentation');
    const times = winner === 'player' ? [rules.targetTick, rules.targetTick + 20] : [rules.targetTick + 20, rules.targetTick];
    f.finish(...times);
    const hits = f.match.events.filter(event => event.type === 'hit');
    assert.equal(hits.length, 1); assert.equal(hits[0].attacker, winner);
    assert.equal(hits[0].side, loser); assert.equal(hits[0].damage, 1);
    assert.equal(f.match.fighters[SIDES.indexOf(winner)].stats.hits, 1);
    assert.equal(f.match.fighters[SIDES.indexOf(loser)].stats.hits, 0);
    assert.equal(f.match.roundWinner, winner); assert.equal(f.match.roundReason, 'ko');
    assert.equal(f.match.phase, 'round-over');
    assert.equal(f.match.clashV233.lastResult.winner, winner);
    assert.equal(f.match.grappleV153, undefined);
  }
});

test('native incompatible light exchange and third projectile keep their ordinary resolution', () => {
  const light = engineFixture();
  for (let tick = 0; tick < 20; tick++) light.step({ light: true }, { light: true });
  assert.equal(light.match.clashV233.stats.started, 0);
  assert.equal(light.match.events.filter(event => event.type === 'hit').length, 2);
  const projectile = engineFixture();
  projectile.match.projectiles.push({ id: 900, owner: 'player', x: -700, y: 40,
    direction: -1, vx: 0, life: 5, spec: XENO_TRIALS_ATTACKS_V96.light, power: 1 });
  for (let tick = 0; tick < 40; tick++) projectile.step({ heavy: true }, { heavy: true });
  assert.equal(projectile.match.clashV233.stats.started, 0);
  assert.equal(projectile.match.events.filter(event => event.type === 'hit').length, 2);
});

test('native assist at the opening denies a clash, and pause cannot replay the pending contact', () => {
  const assist = engineFixture('timing', true);
  assist.match.fighters[0].superMeterV148 = 100;
  assist.step({ assist: true }, {});
  assert.ok(assist.match.assistsV232.sides.player.deployment);
  for (let tick = 0; tick < 40; tick++) assist.step({ heavy: true }, { heavy: true });
  assert.equal(assist.match.clashV233.stats.started, 0);
  const paused = engineFixture(); paused.open(); paused.step({ light: true });
  assert.equal(setXenoTrialsPausedV96(paused.match, true), true);
  assert.equal(paused.match.clashV233.active, null);
  assert.equal(paused.match.clashV233.lastResult.reason, 'pause');
  setXenoTrialsPausedV96(paused.match, false);
  for (let tick = 0; tick < 40; tick++) paused.step({ light: true });
  assert.equal(paused.match.events.filter(event => event.type === 'hit').length, 0);
  assert.equal(paused.match.fighters[0].attack, null);
  paused.step(); paused.step({ light: true });
  assert.equal(paused.match.fighters[0].attack?.kind, 'light');
});

test('the opening tick holds the clock before a time-limit verdict can consume its pending contacts', () => {
  const f = engineFixture('auto');
  for (let tick = 0; tick < 27; tick++) f.step({ heavy: true }, { heavy: true });
  assert.equal(f.match.clashV233.active, null);
  f.match.timeRemaining = DT; // Explicit expiry-boundary fixture, before contact.
  f.step({ heavy: true }, { heavy: true });
  assert.ok(f.match.clashV233.active);
  assert.equal(f.match.phase, 'active');
  assert.equal(f.match.timeRemaining, DT);
  f.finish(null, null);
  assert.equal(f.match.phase, 'active');
  assert.equal(f.match.timeRemaining, DT);
  assert.equal(f.match.clashV233.lastResult.reason, 'tie');
  f.step();
  assert.equal(f.match.phase, 'round-over');
  assert.equal(f.match.roundReason, 'time');
});

test('tag and parry absolute deadlines retain their remaining combat time throughout a clash', () => {
  const f = engineFixture('auto', true), team = f.match.tagV232.teams.player;
  team.cooldownUntilTick = 500;
  f.match.fighters[0].parryV208 = { held: false, rearm: false, started: 0, readyTick: 500, openingId: 0 };
  f.open();
  const tagRemaining = team.cooldownUntilTick - f.match.tick;
  const parryRemaining = f.match.fighters[0].parryV208.readyTick - f.match.tick;
  f.finish(null, null);
  assert.equal(team.cooldownUntilTick - f.match.tick, tagRemaining);
  assert.equal(f.match.fighters[0].parryV208.readyTick - f.match.tick, parryRemaining);
});
