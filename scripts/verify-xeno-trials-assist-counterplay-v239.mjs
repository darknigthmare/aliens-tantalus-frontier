import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as release,
  XENO_TRIALS_STEP_V96 as dt, XENO_TRIALS_ATTACKS_V96 as attacks } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 as definition, XENO_TRIALS_FIGHTERS_V96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 as bounds } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 as attackSpec } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsRiposteReadinessV208 as readiness, isXenoTrialsRiposteTargetV208 as targets,
  validXenoTrialsRiposteAttackV208 as validAttack, getXenoTrialsRiposteV208 as move } from '../src/xeno-trials-ripostes-v208.js';
import { getXenoTrialsParryReceiptV208 as receiptOf, getXenoTrialsParryOpeningV208 as opening,
  getXenoTrialsParryViewV208 as parryView, validXenoTrialsParryEventV208 as validReceipt } from '../src/xeno-trials-defense-v208.js';
import { getXenoTrialsAssistActorsV232 as exposed } from '../src/xeno-trials-assists-v232.js';
import { XENO_TRIALS_ASSIST_COUNTERPLAY_V239 as counterplay,
  getXenoTrialsAssistCounterplayActorV239 as targetOf } from '../src/xeno-trials-assist-counterplay-v239.js';
import { createXenoTrialsReplayRecorderV232 as recorderFor, verifyXenoTrialsReplayV232 as verifyReplay,
  hashXenoTrialsReplayStateV232 as digest } from '../src/xeno-trials-replay-v232.js';

const sides = ['player', 'opponent'];
const chord = { guard: true, super: true };
const copy = value => JSON.parse(JSON.stringify(value));
function config(profile = 'light', extra = {}) {
  return { playerId: 'warrior', opponentId: 'warrior', introSeconds: 0,
    roundSeconds: 180, roundsToWin: 2, seed: 239, holdRoundTransition: true,
    exhibitionV232: { mode: 'tag', assists: true, controls: 'local',
      playerTeam: [{ id: 'warrior' }, { id: 'runner' }],
      opponentTeam: [{ id: 'warrior' }, { id: 'warrior' }],
      assistProfilesV233: { player: profile, opponent: profile } }, ...extra };
}
// Declared native fixtures: initial team identities, signed floor positions,
// full gauge and (in the KO case) reserve HP. Never inject later damage,
// opening, attack, target position or callbacks into a successful journey.
function fixture(slot = 0, profile = 'light', options = {}) {
  const cfg = config(profile, options.config);
  if (options.reserveId) cfg.exhibitionV232[`${sides[1 - slot]}Team`][1] = { id: options.reserveId };
  const match = create(cfg);
  const defender = match.fighters[slot], owner = match.fighters[1 - slot];
  owner.x = slot ? 710 : 290; defender.x = owner.x + (slot ? -1 : 1) * (options.distance ?? 210);
  owner.facing = slot ? -1 : 1; defender.facing = -owner.facing;
  owner.superMeterV148 = 100; defender.superMeterV148 = options.meter ?? 100;
  const side = sides[1 - slot], state = match.assistsV232.sides[side];
  const actor = match.tagV232.teams[side].members[1];
  if (options.reserveHp !== undefined) actor.hp = options.reserveHp;
  const invoke = (defending = {}, calling = {}) => step(match, dt,
    ...(slot ? [calling, defending] : [defending, calling]));
  const advance = (ticks, defending = {}, calling = {}) => {
    for (let i = 0; i < ticks; i++) invoke(defending, calling);
  };
  return { match, slot, defender, owner, actor, state, side, invoke, advance };
}
function parry(f, held = {}) {
  f.invoke(held, { assist: true });
  let budget = 400;
  while (!f.actor.attack && --budget > 0) f.invoke(held);
  const spec = attackSpec(definition(f.actor.id), f.actor.attack.kind, attacks[f.actor.attack.kind]);
  while (f.actor.attack?.age < spec.startup - 4 * dt && --budget > 0) f.invoke(held);
  while (!f.defender.parryV208?.openingId && --budget > 0) f.invoke({ ...held, parry: true });
  assert.ok(budget > 0, 'the real support must physically contact the native parry');
  const receipt = receiptOf(f.match, f.defender);
  assert.ok(receipt); assert.equal(opening(f.match, f.defender), f.actor);
  return receipt;
}
function finish(f) {
  let budget = 600;
  while (exposed(f.match).length && --budget > 0) f.invoke();
  assert.ok(budget > 0);
}

for (const profile of ['light', 'heavy']) for (const slot of [0, 1]) {
  test(`V239 ${profile} support parry on ${sides[slot]} spends one earned-rule counter on its exact exposed body`, () => {
    const f = fixture(slot, profile), ownerHp = f.owner.hp, defenderHp = f.defender.hp, hp = f.actor.hp;
    const receipt = parry(f), ready = readiness(f.match, f.defender, definition(f.defender.id));
    assert.equal(ready.ready, true); assert.equal(ready.attacker, f.actor);
    assert.equal(ready.receipt, receipt); assert.equal(parryView(f.match, f.defender).openingTicks, 42);
    assert.equal(f.actor.attack, null); assert.equal(f.state.deployment.stage, 'parried-v239');
    f.invoke(chord);
    const attack = f.defender.attack;
    assert.equal(attack.kind, 'super-riposte'); assert.equal(attack.riposteV208.target, f.actor.assistV232.instanceId);
    assert.equal(validAttack(attack, f.defender, f.match, move(definition(f.defender.id))), true);
    assert.equal(f.defender.superMeterV148, 0); assert.equal(f.defender.parryV208.openingId, 0);
    assert.equal(targets(attack, f.owner), false); assert.equal(targets(attack, f.actor), true);
    finish(f); f.advance(100, chord);
    const damage = Math.round(move(definition(f.defender.id)).spec.damage * definition(f.defender.id).power);
    assert.equal(f.actor.hp, hp - damage); assert.equal(f.owner.hp, ownerHp); assert.equal(f.defender.hp, defenderHp);
    assert.equal(f.defender.stats.hits, 1); assert.equal(f.defender.stats.supersV148, 1);
    assert.equal(f.owner.stats.hits, 0); assert.equal(f.state.stats.receivedDamage, damage);
    assert.equal(f.state.lastReceipt.reason, 'interrupted'); assert.equal(f.state.stats.parriesReceived, 1);
    assert.equal(f.state.stats.meterSpent, profile === 'heavy' ? 35 : 25);
    assert.ok(f.match.events.some(event => event.type === 'hit' && event.targetAssistInstanceV232 === attack.riposteV208.target));
  });
}

test('V239 a parried support remains vulnerable for exactly 42 native steps, then withdraws without a phantom target', () => {
  const f = fixture(), receipt = parry(f), x = f.actor.x, hp = f.actor.hp;
  f.advance(41);
  assert.equal(f.actor.x, x); assert.equal(parryView(f.match, f.defender).openingTicks, 1);
  assert.equal(receiptOf(f.match, f.defender), receipt);
  f.invoke();
  assert.equal(f.state.deployment.stage, 'exit'); assert.equal(f.defender.parryV208.openingId, 0);
  assert.equal(receiptOf(f.match, f.defender), null);
  finish(f); f.invoke(chord);
  assert.equal(f.defender.superMeterV148, 100); assert.equal(f.defender.attack, null);
  assert.equal(f.actor.hp, hp); assert.equal(f.state.lastReceipt.reason, 'parried');
});

test('V239 a counter launched too late can genuinely miss and never redirects to the active teammate', () => {
  const f = fixture(); parry(f); f.advance(40);
  const ownerHp = f.owner.hp, reserveHp = f.actor.hp;
  f.invoke(chord); assert.equal(f.defender.attack?.kind, 'super-riposte');
  const attack = copy(f.defender.attack); f.advance(180);
  assert.equal(f.defender.superMeterV148, 0); assert.equal(f.defender.stats.hits, 0);
  assert.equal(f.owner.hp, ownerHp); assert.equal(f.actor.hp, reserveHp);
  assert.equal(targets(attack, f.owner), false); assert.equal(targets(attack, f.actor), false);
});

test('V239 an old held Guard+Super chord cannot consume a fresh support opening', () => {
  const f = fixture(); parry(f, chord); f.advance(3, chord);
  assert.equal(f.defender.attack, null); assert.equal(f.defender.superMeterV148, 100);
  f.invoke({ guard: true }); f.invoke(chord);
  assert.equal(f.defender.attack?.kind, 'super-riposte'); assert.equal(f.defender.superMeterV148, 0);
});

for (const [label, options, reason] of [
  ['insufficient meter', { meter: 99 }, 'meter'],
  ['specials disabled', { config: { rulesV119: { noSpecial: true } } }, 'rules']
]) test(`V239 ${label} preserves the opening but cannot spend a counter`, () => {
  const f = fixture(0, 'light', options); parry(f);
  const meter = f.defender.superMeterV148, hp = f.actor.hp;
  assert.equal(readiness(f.match, f.defender, definition(f.defender.id)).reason, reason);
  f.invoke(chord); assert.equal(f.defender.attack, null); assert.equal(f.defender.superMeterV148, meter);
  finish(f); assert.equal(f.actor.hp, hp);
});

test('V239 native pause cancels the deployment and opening; a held chord cannot revive either on resume', () => {
  const f = fixture(); parry(f); const tick = f.match.tick;
  pause(f.match, true); assert.equal(f.defender.parryV208.openingId, 0);
  f.advance(100, chord); assert.equal(f.match.tick, tick); assert.equal(exposed(f.match).length, 0);
  pause(f.match, false); f.advance(50, chord);
  release(f.match, sides[f.slot], {}); f.invoke(); f.invoke(chord);
  assert.equal(f.defender.attack, null); assert.equal(f.defender.superMeterV148, 100);
});

test('V239 real reserve KO retains the active member and does not grant a second contact or automatic tag', () => {
  const f = fixture(0, 'light', { reserveHp: 1 }); parry(f); const owner = f.owner;
  f.invoke(chord); f.advance(150);
  assert.equal(f.actor.hp, 0); assert.equal(f.match.fighters[1], owner);
  assert.equal(f.state.lastReceipt.reason, 'reserve-ko'); assert.equal(f.state.stats.knockouts, 1);
  assert.equal(f.defender.stats.hits, 1); assert.equal(f.defender.stats.damage, 1);
  assert.equal(f.owner.hp, definition(f.owner.id).hp);
});

test('V239 receipt identity rejects forged deployment, member, defender, attack, time and extra fields', () => {
  const f = fixture(), receipt = parry(f);
  for (const patch of [{ attackerAssistInstanceV232: 'assist-opponent-2' }, { attackerInstanceV232: 'opponent-0' },
    { targetInstanceV232: 'player-1' }, { attackIdV208: 1 }, { tick: receipt.tick - 1 }, { damage: 1 }, { foreign: true }]) {
    assert.equal(validReceipt(f.match, { ...receipt, ...patch }), false, JSON.stringify(patch));
    assert.equal(targetOf(f.match, { ...receipt, ...patch }), null);
  }
  const clone = copy(f.match); clone.assistsV232.sides.opponent.deployment.instanceId = 'assist-opponent-2';
  assert.equal(targetOf(clone, receipt), null);
});

test('V239 a guarded support hit cannot manufacture a counter opening', () => {
  const guarded = fixture(); guarded.invoke({ guard: true }, { assist: true }); guarded.advance(150, { guard: true });
  assert.equal(guarded.defender.parryV208?.openingId || 0, 0);
  assert.equal(guarded.match.events.some(row => row.type === 'assist-counter-window-v239'), false);
  assert.equal(counterplay.canonExact, false); assert.equal(XENO_TRIALS_FIGHTERS_V96.length, 202);
});

test('V239 a normal active-member parry retains its original side target and contract', () => {
  const active = fixture(0, 'light', { distance: 150 });
  active.invoke({}, { light: true }); active.advance(7); active.invoke({ parry: true }); active.advance(8, { parry: true });
  const receipt = receiptOf(active.match, active.defender);
  assert.ok(receipt); assert.equal(receipt.attackerAssistInstanceV232, undefined);
  assert.equal(opening(active.match, active.defender), active.owner);
  active.invoke(chord); assert.equal(active.defender.attack?.riposteV208.target, 'opponent');
  assert.equal(active.match.events.some(row => row.type === 'assist-counter-window-v239'), false);
});

test('V239 a native projectile support still cannot be parried into a melee counter opening', () => {
  const f = fixture(0, 'special', { reserveId: 'xenoborg' }), hp = f.defender.hp;
  f.invoke({}, { assist: true });
  for (let tick = 0; tick < 400; tick++) f.invoke({ parry: tick % 40 < 8 });
  assert.ok(f.defender.hp < hp, 'the real projectile must contact the defender');
  assert.equal(f.state.stats.parriesReceived, 0); assert.equal(f.defender.parryV208.openingId, 0);
  assert.equal(f.match.events.some(row => row.type === 'assist-counter-window-v239'), false);
});

test('V239 a fully native replay earns both gauges, walks to the support, parries and reproduces exact counter damage', () => {
  // No position/HP/meter fixture in this journey: every state after canonical
  // creation comes from the public engine and recorded physical commands.
  const cfg = config(); cfg.opponentId = 'arachnoid';
  cfg.exhibitionV232.opponentTeam[0] = { id: 'arachnoid', variant: 'grey' };
  const match = create(cfg), recorder = recorderFor(match); assert.ok(recorder);
  const [player, owner] = match.fighters;
  const actor = match.tagV232.teams.opponent.members[1];
  const invoke = (p = {}, o = {}) => {
    assert.equal(recorder.beforeStep(match, dt, p, o), true);
    step(match, dt, p, o); assert.equal(recorder.afterStep(match), true);
  };
  let budget = 20000;
  const until = (predicate, p = {}, o = {}) => {
    while (!predicate() && --budget > 0) invoke(p, o);
    assert.ok(budget > 0, 'physical journey must complete within its native budget');
  };
  until(() => bounds(owner).left - bounds(player).right <= 25, { right: true });
  while (player.superMeterV148 < 100) {
    until(() => !player.attack);
    until(() => bounds(owner).left - bounds(player).right <= 25, { right: true });
    invoke({ light: true }); for (let tick = 0; tick < 70; tick++) invoke();
  }
  until(() => !player.attack);
  assert.equal(player.stats.damage, 168); assert.equal(player.stats.hits, 12);
  assert.equal(owner.hp, 47); assert.equal(owner.superMeterV148, 67.2);
  until(() => owner.x - player.x >= 210, { left: true });
  until(() => owner.x - player.x <= 212, { right: true });
  for (let tick = 0; tick < 120; tick++) invoke();
  invoke({}, { assist: true }); until(() => Boolean(actor.attack));
  const spec = attackSpec(definition(actor.id), 'light', attacks.light);
  until(() => actor.attack.age >= spec.startup - 4 * dt);
  until(() => Boolean(player.parryV208?.openingId), { parry: true });
  assert.equal(readiness(match, player, definition(player.id)).ready, true);
  invoke(chord); for (let tick = 0; tick < 120; tick++) invoke();
  assert.equal(actor.hp, 178); assert.equal(owner.hp, 47); assert.equal(player.superMeterV148, 0);
  assert.equal(match.assistsV232.sides.opponent.stats.receivedDamage, 42);
  const replay = recorder.finish(); assert.ok(replay);
  const verified = verifyReplay(replay);
  assert.equal(verified.valid, true); assert.equal(replay.finalHash, digest(match));
});
