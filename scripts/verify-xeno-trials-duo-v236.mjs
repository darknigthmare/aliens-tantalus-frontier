import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  releaseXenoTrialsControlsV150, nextXenoTrialsRoundV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsSuperV148 } from '../src/xeno-trials-supers-v148.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAssistActorsV232 } from '../src/xeno-trials-assists-v232.js';
import { XENO_TRIALS_DUO_V236 as rules, getXenoTrialsDuoReadinessV236,
  getXenoTrialsDuoViewV236 } from '../src/xeno-trials-duo-v236.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';

// Declared native fixtures: exact team identities/variants, floor positions and
// initial earned-gauge boundary values. Every action, cost, collision, HP loss,
// block, parry and interruption uses the real public fixed-step engine. A
// separate full-flow test below earns BOTH gauges and changes member twice,
// using only native inputs and no HP, resource or callback injection.
const sides = ['player', 'opponent'];
const chord = { super: true, assist: true };
function fixture(slot = 0, options = {}) {
  const side = sides[slot], enemySide = sides[1 - slot];
  const teams = { playerTeam: [{ id: 'warrior' }, { id: 'warrior' }],
    opponentTeam: [{ id: 'warrior' }, { id: 'warrior' }] };
  teams[`${side}Team`] = [{ id: options.owner || 'warrior', ...(options.ownerVariant ? { variant: options.ownerVariant } : {}) },
    { id: options.reserve || 'warrior', ...(options.reserveVariant ? { variant: options.reserveVariant } : {}) }];
  const match = createXenoTrialsMatchV96({ seed: 236, introSeconds: 0, holdRoundTransition: true,
    roundSeconds: options.roundSeconds || 180, roundsToWin: 2,
    exhibitionV232: { mode: 'tag', controls: 'local', assists: true, duoV236: true, ...teams,
      ...(options.profile ? { assistProfilesV233: { player: options.profile, opponent: options.profile } } : {}) },
    ...(options.config || {}) });
  const owner = match.fighters[slot], enemy = match.fighters[1 - slot];
  owner.x = slot ? 710 : 290; enemy.x = owner.x + (slot ? -1 : 1) * 210;
  owner.facing = slot ? -1 : 1; enemy.facing = -owner.facing;
  const reserve = match.tagV232?.teams[side].members[1];
  owner.superMeterV148 = options.ownerMeter ?? 100;
  if (reserve) reserve.superMeterV148 = options.reserveMeter ?? 100;
  const step = (own = {}, other = {}, dt = XENO_TRIALS_STEP_V96) => stepXenoTrialsMatchV96(match, dt,
    ...(slot ? [other, own] : [own, other]));
  const advance = (ticks, own = {}, other = {}) => { for (let n = 0; n < ticks; n++) step(own, other); };
  return { match, owner, enemy, reserve, side, enemySide, slot, step, advance };
}
const stateOf = f => f.match.duoV236.sides[f.side];
function finish(f, other = {}) {
  let budget = 1000;
  while (stateOf(f).active && budget-- > 0) f.step({}, other);
  assert.ok(budget > 0, 'coordination and both native actions must end');
  return stateOf(f).lastReceipt;
}

test('duo is an absent-by-default local tag-assist extension, without changing the 202 identities', () => {
  const registry = JSON.stringify(XENO_TRIALS_FIGHTERS_V96);
  assert.equal(XENO_TRIALS_FIGHTERS_V96.length, 202);
  const base = fixture().match.config.exhibitionV232;
  for (const config of [
    {}, { exhibitionV232: { ...base, duoV236: false } },
    { exhibitionV232: { ...base, controls: 'cpu' } },
    { exhibitionV232: { ...base, assists: false } },
    { exhibitionV232: { ...base, mode: 'duel' } },
    { exhibitionV232: base, activityV119: { branch: 'campaign', id: 'campaign-hive' } },
    { exhibitionV232: base, practiceV207: true },
    { exhibitionV232: { ...base, duoV236: { enabled: true } } },
  ]) {
    const match = createXenoTrialsMatchV96({ introSeconds: 0, ...config });
    assert.equal(getXenoTrialsDuoViewV236(match), null);
    assert.equal(Object.hasOwn(match, 'duoV236'), false);
    assert.equal(Object.hasOwn(match.config.exhibitionV232 || {}, 'duoV236'), false);
  }
  assert.equal(JSON.stringify(XENO_TRIALS_FIGHTERS_V96), registry);
  assert.equal(rules.canonExact, false);
});

test('both signed owners align two actual native contact windows and pay their own gauges once', () => {
  for (const slot of [0, 1]) {
    const f = fixture(slot), hp = f.enemy.hp;
    const ownerSpec = getXenoTrialsSuperV148(getXenoTrialsFighterV96(f.owner.id)).spec;
    const reserveSpec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(f.reserve.id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
    f.step(chord);
    const planned = { ...stateOf(f).active };
    assert.equal(f.owner.superMeterV148, 100, 'the delayed owner has not launched or paid yet');
    assert.equal(f.reserve.superMeterV148, 65);
    const receipt = finish(f);
    assert.equal(receipt.reason, 'complete');
    assert.equal(stateOf(f).stats.accepted, 1);
    assert.equal(stateOf(f).stats.ownerMeterSpent, 100);
    assert.equal(stateOf(f).stats.reserveMeterSpent, 35);
    assert.equal(stateOf(f).stats.activeSupers, 1);
    assert.equal(stateOf(f).stats.reserveAttacks, 1);
    assert.equal(f.owner.stats.supersV148, 1);
    assert.equal(f.owner.superMeterV148, 0, 'the native super cannot fund itself');
    assert.equal(f.owner.stats.damage, Math.round(ownerSpec.damage * getXenoTrialsFighterV96(f.owner.id).power));
    assert.equal(f.reserve.stats.damage, Math.round(reserveSpec.damage * getXenoTrialsFighterV96(f.reserve.id).power));
    assert.equal(f.enemy.hp, hp - f.owner.stats.damage - f.reserve.stats.damage);
    assert.equal(receipt.hits, 2); assert.equal(receipt.damage, hp - f.enemy.hp);
    const contacts = f.match.events.filter(row => row.type === 'hit');
    assert.equal(contacts.length, 2);
    assert.deepEqual(contacts.map(row => row.tick), [planned.expectedContactTick, planned.expectedContactTick]);
    assert.deepEqual(new Set(contacts.map(row => row.attackerInstanceV232)), new Set([f.owner.instanceIdV232, f.reserve.instanceIdV232]));
    assert.notEqual(receipt.activeAttackId, receipt.reserveAttackId);
    assert.equal(receipt.ownerInstanceId, f.owner.instanceIdV232);
    assert.equal(receipt.reserveInstanceId, f.reserve.instanceIdV232);
    assert.deepEqual(getXenoTrialsAssistActorsV232(f.match), []);
  }
});

test('gauge/stamina/KO/scene/neutral admission rejects without costs or fallback attacks', () => {
  const cases = [
    [f => { f.owner.superMeterV148 = 99.99; }, 'owner-meter'],
    [f => { f.reserve.superMeterV148 = 34.99; }, 'reserve-meter'],
    [f => { f.owner.stamina = 1; }, 'owner-stamina'],
    [f => { f.reserve.stamina = 1; }, 'reserve-stamina'],
    [f => { f.reserve.hp = 0; }, 'reserve-reserve-ko'],
    [f => { f.owner.y = 30; f.owner.vy = 40; }, 'owner-busy'],
    [f => { f.owner.guard = true; }, 'owner-busy'],
    [f => { f.owner.specialCooldown = 1; }, 'owner-cooldown'],
    [f => { f.match.tagV232.teams[f.side].cooldown = 3; }, 'reserve-team-busy'],
    [f => { f.match.grappleV153 = {}; }, 'scene-busy'],
    [f => { f.match.clashV233 = { active: {} }; }, 'scene-busy'],
  ];
  for (const [mutate, reason] of cases) {
    const f = fixture(); mutate(f);
    assert.equal(getXenoTrialsDuoReadinessV236(f.match, f.side).reason, reason);
    // The two synthetic scene markers are admission-only fixtures, not valid
    // native grapples/clashes, and are deliberately not passed to engine.step.
    if (reason === 'scene-busy') continue;
    const meters = [f.owner.superMeterV148, f.reserve.superMeterV148];
    f.step(chord);
    assert.equal(stateOf(f).stats.accepted, 0);
    assert.equal(f.owner.stats.supersV148 || 0, 0);
    assert.equal(f.match.assistsV232.sides[f.side].stats.accepted, 0);
    assert.deepEqual([f.owner.superMeterV148, f.reserve.superMeterV148], meters);
  }
});

test('Runner quarter-second startup uses the actual native floating-age tick and aligns the reserve window', () => {
  const f = fixture(0, { owner: 'runner' }); f.step(chord);
  const planned = { ...stateOf(f).active };
  const ownerSpec = getXenoTrialsSuperV148(getXenoTrialsFighterV96(f.owner.id)).spec;
  const reserveSpec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(f.reserve.id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
  assert.equal(ownerSpec.startup, .25);
  let ownerWindow = null, reserveWindow = null, budget = 100;
  while ((!ownerWindow || !reserveWindow) && budget-- > 0) {
    f.step();
    if (!ownerWindow && f.owner.attack?.age >= ownerSpec.startup) ownerWindow = f.match.tick;
    if (!reserveWindow && f.reserve.attack?.age >= reserveSpec.startup) reserveWindow = f.match.tick;
  }
  assert.ok(budget > 0);
  assert.equal(ownerWindow, planned.expectedContactTick);
  assert.equal(reserveWindow, planned.expectedContactTick);
  assert.equal(ownerWindow - planned.ownerLaunchTick + 1, 31);
});

test('invalid chords are consumed, require both physical releases, and never become an independent super', () => {
  const f = fixture(0, { reserveMeter: 0 });
  f.step(chord); f.advance(200, chord);
  assert.equal(stateOf(f).stats.requests, 1); assert.equal(stateOf(f).stats.rejected, 1);
  assert.equal(f.owner.superMeterV148, 100);
  assert.equal(f.owner.stats.supersV148 || 0, 0);
  f.advance(30, { super: true });
  assert.equal(f.owner.stats.supersV148 || 0, 0);
  f.step(); f.step({ super: true });
  assert.equal(f.owner.stats.supersV148, 1, 'ordinary super remains available after a complete physical release');
});

test('concurrent movement is a refused chord without meter payment or standalone assist', () => {
  for (const action of ['right', 'guard', 'tag', 'light', 'parry', 'signature2']) {
    const f = fixture(); f.step({ ...chord, [action]: true });
    assert.equal(stateOf(f).stats.accepted, 0);
    assert.equal(f.owner.superMeterV148, 100); assert.equal(f.reserve.superMeterV148, 100);
    assert.equal(f.match.assistsV232.sides.player.stats.accepted, 0);
    assert.ok(f.match.events.some(row => row.type === 'duo-denied-v236' && row.reason === 'concurrent-input'));
  }
});

test('native reserve counterhit interrupts the coordination and preserves its lost HP on both sides', () => {
  for (const slot of [0, 1]) {
    const f = fixture(slot), hp = f.reserve.hp, enemyHp = f.enemy.hp;
    f.step(chord, { light: true });
    const receipt = finish(f, { light: true });
    assert.equal(receipt.reason, 'reserve-interrupted');
    assert.equal(receipt.endedTick, 11);
    assert.equal(receipt.hits, 0); assert.equal(receipt.damage, 0);
    assert.equal(receipt.ownerMeterSpent, 100); assert.equal(receipt.reserveMeterSpent, 35);
    assert.equal(f.enemy.hp, enemyHp); assert.ok(f.reserve.hp < hp);
    assert.equal(receipt.receivedDamage, hp - f.reserve.hp);
    assert.equal(f.owner.attack, null); assert.equal(f.reserve.attack, null);
    assert.equal(f.reserve.assistV232, undefined);
    const contact = f.match.events.find(row => row.type === 'hit');
    assert.equal(contact.targetInstanceV232, f.reserve.instanceIdV232);
    assert.equal(contact.attackerInstanceV232, f.enemy.instanceIdV232);
    assert.equal(stateOf(f).stats.interrupted, 1);
  }
});

test('low guard resolves two native chips and pays real guarding endurance', () => {
  const f = fixture(), hp = f.enemy.hp, stamina = f.enemy.stamina;
  f.step(chord, { guard: true, crouch: true }); finish(f, { guard: true, crouch: true });
  assert.equal(f.enemy.stats.blocks, 2);
  assert.equal(f.enemy.hp, hp - 7);
  assert.ok(f.enemy.stamina < stamina - 20);
  assert.equal(stateOf(f).lastReceipt.damage, 7);
  assert.equal(f.match.events.filter(row => row.type === 'block').length, 2);
});

test('a real native parry catches one signed super while the second independent hit still has counterplay', () => {
  const f = fixture(0, { owner: 'xenoborg' }), hp = f.enemy.hp;
  f.step(chord);
  while (f.match.tick < 36) f.step();
  f.step({}, { parry: true }); finish(f, { parry: true });
  const receipt = stateOf(f).lastReceipt;
  const parry = f.match.events.find(row => row.type === 'parry-v208');
  assert.ok(parry); assert.equal(parry.attackIdV208, receipt.activeAttackId);
  assert.equal(f.owner.stats.damage, 0);
  assert.equal(f.reserve.stats.damage, hp - f.enemy.hp);
  assert.equal(hp - f.enemy.hp, 28);
  assert.equal(f.owner.superMeterV148, 0);
});

test('the reserve uses its admitted native projectile, never lends it to another identity', () => {
  for (const slot of [0, 1]) {
    const f = fixture(slot, { reserve: 'spitter', profile: 'special' });
    assert.equal(getXenoTrialsDuoReadinessV236(f.match, f.side).reserveMeterCost, 45);
    f.step(chord); finish(f);
    const receipt = stateOf(f).lastReceipt;
    assert.equal(receipt.reason, 'complete'); assert.equal(receipt.reserveMeterSpent, 45);
    assert.equal(f.owner.stats.specials, 0); assert.equal(f.reserve.stats.specials, 1);
    assert.equal(f.reserve.stats.damage, 32);
    assert.ok(f.match.events.some(row => row.type === 'assist-attack-v232' && row.kind === 'special'
      && row.memberInstanceId === f.reserve.instanceIdV232));
    assert.equal(f.match.projectiles.some(row => row.ownerAssistInstanceV233 === receipt.reserveDeploymentId), false);
  }
  const denied = fixture(0, { reserve: 'warrior', profile: 'special' });
  denied.step(chord); assert.equal(stateOf(denied).stats.accepted, 0);
  assert.equal(denied.match.projectiles.length, 0);
  assert.equal(denied.owner.superMeterV148, 100); assert.equal(denied.reserve.superMeterV148, 100);
});

test('a distant target causes two real whiffs with no teleport, fabricated hit or gauge refund', () => {
  for (const slot of [0, 1]) {
    const f = fixture(slot); f.enemy.x += f.owner.facing * 700;
    const positions = [f.owner.x, f.enemy.x], hp = f.enemy.hp;
    f.step(chord); const receipt = finish(f);
    assert.equal(receipt.reason, 'complete'); assert.equal(receipt.damage, 0); assert.equal(receipt.hits, 0);
    assert.equal(stateOf(f).stats.whiffs, 1);
    assert.equal(f.owner.superMeterV148, 0); assert.equal(f.reserve.superMeterV148, 65);
    assert.deepEqual([f.owner.x, f.enemy.x], positions);
    assert.equal(f.enemy.hp, hp);
  }
});

test('pause cancels an unlaunched coordination, keeps actual costs, and requires a full physical rearm', () => {
  const f = fixture(); f.step(chord);
  assert.equal(stateOf(f).active.activeAttackId, null);
  assert.equal(setXenoTrialsPausedV96(f.match, true), true);
  assert.equal(stateOf(f).lastReceipt.reason, 'pause');
  assert.equal(stateOf(f).lastReceipt.ownerMeterSpent, 0);
  assert.equal(f.owner.superMeterV148, 100); assert.equal(f.reserve.superMeterV148, 65);
  const tick = f.match.tick, cooldown = stateOf(f).cooldown;
  f.advance(100, chord);
  assert.equal(f.match.tick, tick); assert.equal(stateOf(f).cooldown, cooldown);
  setXenoTrialsPausedV96(f.match, false); f.advance(30, chord);
  assert.equal(stateOf(f).stats.requests, 1);
  releaseXenoTrialsControlsV150(f.match, f.side, { super: true });
  assert.equal(stateOf(f).rearm, true);
  releaseXenoTrialsControlsV150(f.match, f.side, {});
  assert.equal(stateOf(f).rearm, false);
  f.step(chord);
  assert.equal(stateOf(f).stats.requests, 2);
  assert.equal(stateOf(f).stats.accepted, 1, 'cooldown does not admit a repeat');
});

test('holding a chord through the native intro cannot buffer a coordinated opening attack', () => {
  const f = fixture(0, { config: { introSeconds: .1 } });
  f.advance(30, chord);
  assert.equal(f.match.phase, 'active');
  assert.equal(stateOf(f).stats.requests, 0); assert.equal(stateOf(f).rearm, true);
  assert.equal(f.owner.stats.supersV148 || 0, 0);
  assert.equal(f.match.assistsV232.sides.player.stats.accepted, 0);
  f.step(); f.step(chord);
  assert.equal(stateOf(f).stats.accepted, 1);
});

test('the next round clears transient state and cooldown while preserving prior costs and held gates', () => {
  const f = fixture(0, { roundSeconds: 15 });
  f.step(chord);
  while (f.match.phase === 'active') f.step(chord);
  assert.equal(f.match.phase, 'round-over');
  const stats = { ...stateOf(f).stats };
  assert.equal(nextXenoTrialsRoundV96(f.match), true);
  assert.equal(stateOf(f).active, null); assert.equal(stateOf(f).cooldown, 0);
  assert.deepEqual(stateOf(f).stats, stats); assert.equal(stateOf(f).rearm, true);
  f.step(chord); assert.equal(stateOf(f).stats.accepted, 1);
});

test('ordinary assists retain their normal active-gauge price inside an opted-in exhibition', () => {
  const f = fixture(0, { profile: 'heavy' }); f.step({ assist: true });
  assert.equal(f.owner.superMeterV148, 65); assert.equal(f.reserve.superMeterV148, 100);
  assert.equal(stateOf(f).stats.requests, 0);
  assert.equal(f.match.assistsV232.sides.player.deployment.duoV236, undefined);
});

test('exact Arachnid grey/purple variants and signed member instances survive coordination', () => {
  for (const variant of ['grey', 'purple']) {
    const f = fixture(0, { owner: 'arachnoid', reserve: 'arachnoid', ownerVariant: variant, reserveVariant: variant });
    f.step(chord); finish(f);
    assert.equal(f.owner.variant, variant); assert.equal(f.reserve.variant, variant);
    assert.equal(stateOf(f).stats.activeSupers, 1); assert.equal(stateOf(f).stats.reserveAttacks, 1);
    assert.equal(stateOf(f).lastReceipt.ownerInstanceId, 'player-0');
    assert.equal(stateOf(f).lastReceipt.reserveInstanceId, 'player-1');
  }
});

test('simultaneous local teams retain separate gauges, native exposed bodies and opponent-only contacts', () => {
  const f = fixture(); f.enemy.superMeterV148 = 100;
  const enemyReserve = f.match.tagV232.teams.opponent.members[1]; enemyReserve.superMeterV148 = 100;
  f.step(chord, chord); f.advance(250);
  for (const side of sides) {
    const state = f.match.duoV236.sides[side];
    assert.equal(state.stats.accepted, 1); assert.equal(state.stats.activeSupers, 1);
    assert.equal(state.stats.ownerMeterSpent, 100); assert.equal(state.stats.reserveMeterSpent, 35);
    assert.ok(state.lastReceipt); assert.equal(state.active, null);
    assert.equal(state.lastReceipt.ownerInstanceId.startsWith(side), true);
    assert.equal(state.lastReceipt.reserveInstanceId.startsWith(side), true);
  }
  const hits = f.match.events.filter(row => row.type === 'hit');
  assert.ok(hits.length);
  for (const hit of hits) assert.notEqual(hit.attackerInstanceV232.split('-')[0], hit.targetInstanceV232.split('-')[0]);
});

test('30/60/120 Hz callers produce byte-identical coordinated native snapshots', () => {
  const snapshots = [];
  for (const hz of [30, 60, 120]) {
    const f = fixture(); f.step(chord);
    for (let frame = 0; frame < hz * 2; frame++) f.step({}, {}, 1 / hz);
    snapshots.push(JSON.stringify(f.match));
  }
  assert.equal(snapshots[0], snapshots[1]); assert.equal(snapshots[1], snapshots[2]);
});

function earnedTeamReplay() {
  const match = createXenoTrialsMatchV96({ seed: 236, introSeconds: 0, roundSeconds: 180,
    exhibitionV232: { mode: 'tag', controls: 'local', assists: true, duoV236: true,
      playerTeam: [{ id: 'queen' }, { id: 'queen' }], opponentTeam: [{ id: 'queen' }, { id: 'queen' }] } });
  const recorder = createXenoTrialsReplayRecorderV232(match); assert.ok(recorder);
  const step = (controls = {}) => {
    assert.equal(recorder.beforeStep(match, XENO_TRIALS_STEP_V96, controls, {}), true);
    stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, controls, {});
    assert.equal(recorder.afterStep(match), true);
  };
  const advance = ticks => { for (let n = 0; n < ticks; n++) step(); };
  assert.deepEqual(match.tagV232.teams.player.members.map(actor => actor.superMeterV148), [0, 0]);
  function hit() {
    const owner = match.fighters[0], enemy = match.fighters[1];
    let budget = 1200;
    while ((owner.stamina < 30 || owner.attack || owner.stun > 0) && budget-- > 0) step();
    while (getXenoTrialsBodyGapV105(owner, enemy, owner.facing) > 65 && budget-- > 0)
      step({ right: owner.x < enemy.x, left: owner.x > enemy.x });
    assert.ok(budget > 0);
    const before = owner.stats.damage; step({ heavy: true }); advance(100);
    assert.equal(owner.stats.damage - before, 32);
  }
  for (let n = 0; n < 6; n++) hit();
  step({ tag: true }); advance(65); assert.equal(match.tagV232.teams.player.activeIndex, 1);
  for (let n = 0; n < 2; n++) hit();
  advance(500); step({ tag: true }); advance(550);
  assert.equal(match.tagV232.teams.player.activeIndex, 0);
  assert.deepEqual(match.tagV232.teams.player.members.map(actor => actor.superMeterV148), [100, 38.4]);
  assert.equal(getXenoTrialsDuoReadinessV236(match, 'player').ready, true);
  return { match, recorder, step, advance };
}
function verifyRecordedMatch(match, recorder) {
  const replay = recorder.finish(match); assert.ok(replay);
  assert.equal(replay.config.exhibitionV232.duoV236, true);
  assert.equal(replay.runs.some(row => typeof row[0] === 'number' && row[3] === 0), true,
    'the second human stays a real logical neutral stream, never CPU null');
  const player = createXenoTrialsReplayPlayerV232(replay); assert.ok(player);
  assert.equal(player.seek(replay.operations), true);
  assert.equal(player.getView().verified, true); assert.equal(player.getView().rewardEligible, false);
  assert.equal(player.getDigest(), hashXenoTrialsReplayStateV232(match));
  const state = player.getState(); delete state.replayV232;
  assert.deepEqual(state, JSON.parse(JSON.stringify(match)));
}
test('a native exhibition earns both gauges, changes member twice and replays a paid coordinated attack exactly', () => {
  const { match, recorder, step, advance } = earnedTeamReplay();
  step(chord); advance(250);
  const receipt = match.duoV236.sides.player.lastReceipt;
  assert.ok(receipt.activeAttackId); assert.ok(receipt.reserveAttackId);
  assert.equal(receipt.ownerMeterSpent, 100); assert.equal(receipt.reserveMeterSpent, 35);
  assert.equal(receipt.damage, 54, 'actual remaining HP bounds damage; overkill cannot fabricate a second hit');
  assert.deepEqual(match.tagV232.teams.player.members.map(actor => actor.superMeterV148), [0, 3.4]);
  assert.equal(match.tagV232.teams.player.changes, 2);
  verifyRecordedMatch(match, recorder);
});

test('a second earned-gauge capture replays native pause cancellation and both-owner physical releases exactly', () => {
  const { match, recorder, step, advance } = earnedTeamReplay();
  step(chord);
  assert.equal(setXenoTrialsPausedV96(match, true), true);
  assert.equal(recorder.recordPause(match, true), true);
  const receipt = match.duoV236.sides.player.lastReceipt;
  assert.equal(receipt.reason, 'pause');
  assert.equal(receipt.ownerMeterSpent, 100); assert.equal(receipt.reserveMeterSpent, 35);
  for (const side of sides) {
    assert.equal(releaseXenoTrialsControlsV150(match, side, {}), true);
    assert.equal(recorder.recordRelease(match, side, {}), true);
  }
  assert.equal(setXenoTrialsPausedV96(match, false), true);
  assert.equal(recorder.recordPause(match, false), true);
  advance(30);
  assert.equal(match.duoV236.sides.player.stats.accepted, 1);
  assert.equal(match.duoV236.sides.player.active, null);
  verifyRecordedMatch(match, recorder);
});

const legacyHashes = {
  duel: 'bf8aae6e0dcd342ddb1a72cae912a7d5f2bd5bffc92f6974ae545a7ec7b04db6',
  tag: '2d472f859c4dc97bdd66bf4e8cba3ae1ccbc56093598c0680357a678f2ddff61',
  assists: '2528595f3fa17b10e59cd1624a3c035b450da00913f05e94f8dfda8f7ec39010',
  clash: '18f8470b4913d59ec8ecb2b59f1eaf72d7733af9fd9fceb7db4fa123498f3956',
};
for (const [kind, hash] of Object.entries(legacyHashes)) test(`V235 ${kind} fixture remains byte-identical when duo is absent`, () => {
  // SHA-256 receipts captured at clean 9370c0f6 BEFORE adding V236.
  const config = { playerId: 'warrior', opponentId: 'runner', seed: 236, roundSeconds: 180, introSeconds: 0,
    ...(kind !== 'duel' ? { exhibitionV232: { mode: 'tag', controls: 'local', assists: kind === 'assists' || kind === 'clash',
      playerTeam: [{ id: 'warrior' }, { id: 'spitter' }], opponentTeam: [{ id: 'runner' }, { id: 'xenoborg' }],
      ...(kind === 'clash' ? { assistProfilesV233: { player: 'heavy', opponent: 'special' }, clashV233: { mode: 'timing' } } : {}) } } : {}) };
  const match = createXenoTrialsMatchV96(config);
  for (let tick = 0; tick < 480; tick++) stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96,
    { right: tick < 65, light: tick % 73 === 0, super: tick % 137 === 0, assist: tick % 131 === 0 },
    { left: tick < 60, heavy: tick % 103 === 0, tag: tick === 240, assist: tick % 127 === 0 });
  assert.equal(createHash('sha256').update(JSON.stringify(match)).digest('hex'), hash);
});
