import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { XENO_TRIALS_PROJECTILE_DEFENSE_ID_V247 as ID, XENO_TRIALS_PROJECTILE_DEFENSE_V247 as course,
  getXenoTrialsProjectileDefenseSelectionV247 as select, getXenoTrialsProjectileDefenseConfigV247 as configFor,
  getXenoTrialsAdvancedTrainingConfigV247 as advancedConfig, createXenoTrialsProjectileDefenseObserverV247 as observe,
  createXenoTrialsAdvancedTrainingObserverV247 as dispatch, validXenoTrialsProjectileDefenseCompletionV247 as valid }
  from '../src/xeno-trials-projectile-defense-training-v247.js';
import { getXenoTrialsAdvancedTrainingConfigV246 as oldConfig } from '../src/xeno-trials-assist-punish-training-v246.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235 as oldCourses } from '../src/xeno-trials-advanced-training-v235.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, setXenoTrialsPausedV96 as pause,
  XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as reload,
  unlockXenoTrialsFighterV96 as unlock, getXenoTrialsUnlockCostV96 as cost,
  completeXenoTrialsProjectileDefenseTrainingV247 as persist, completeXenoTrialsAdvancedTrainingV234 as bare,
  beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { renderXenoTrialsAdvancedTrainingBoardV247 as board, readXenoTrialsAdvancedTrainingSelectionV247 as read }
  from '../src/xeno-trials-projectile-defense-training-ui-v247.js';
const copy = value => JSON.parse(JSON.stringify(value)), proofs = [];

// Fixture: an earlier profile already had 450 credits and purchased the Spitter
// through the public 300-credit authorization API. That preparation precedes
// match creation; this workshop grants neither credits nor an authorization.
function owned() {
  const purchase = unlock({ ...fresh(), credits: 450 }, 'spitter');
  assert.equal(purchase.applied, true); assert.equal(cost('spitter'), 300); assert.equal(purchase.state.credits, 150);
  return purchase.state;
}
function host(options = {}) {
  const saved = owned(), config = configFor(saved, { projectileDefenseDummy: options.local ? 'local' : 'coach' });
  const match = create({ ...config, introSeconds: 0, holdRoundTransition: true });
  let ownedNow = true;
  const observer = observe(match, { coach: !options.local, isCurrentOwner: () => ownedNow }); assert.ok(observer);
  const initial = match.fighters.map(member => ({ id: member.id, hp: member.hp, stamina: member.stamina, meter: member.superMeterV148 }));
  const seenShots = new Set(), crossings = [];
  const tick = (input = {}, other) => {
    const before = match.tick, active = match.phase === 'active';
    const taught = observer.opponentInput(input);
    step(match, dt, input, other === undefined ? taught === undefined ? {} : taught : other);
    for (const shot of match.projectiles) seenShots.add(shot);
    observer.observe(input, active && match.tick !== before);
    const v = observer.view(); if (v.crossingTick === match.tick) crossings.push({ tick: match.tick, shot: match.projectiles[0], y: match.fighters[0].y });
  };
  return { saved, config, match, observer, initial, seenShots, crossings, tick, own(value) { ownedNow = value; } };
}
function inputFor(h) {
  const view = h.observer.view();
  return view.phase === 0 ? { guard: true }
    : view.phase === 2 && view.secondEmitted && h.match.fighters[0].y === 0 ? { jump: true } : {};
}
function until(h, predicate, budget = 15000, controller = inputFor, partner) {
  for (let count = 0; count < budget && !predicate(h); count++) {
    assert.equal(h.observer.view().state, 'active', h.observer.view().retryCue);
    h.tick(controller(h), partner?.(h));
  }
  assert.ok(predicate(h), JSON.stringify(h.observer.view())); return h;
}
function finish(options = {}) {
  const h = host(options);
  const partner = options.local ? row => {
    const v = row.observer.view(), other = row.match.fighters[1];
    return [0, 2].includes(v.phase) && !(v.phase === 0 ? v.firstProjectileId : v.secondProjectileId)
      && !other.attack && other.specialCooldown <= 0 ? { special: true } : {};
  } : undefined;
  until(h, row => row.observer.view().state === 'complete', 15000, inputFor, partner);
  h.completion = h.observer.completion(); assert.ok(h.completion); return h;
}

test('three starters keep the new course locked and receive no authorization, resource or completion', () => {
  const state = fresh(), before = copy(state);
  assert.equal(select(state).reason, 'owned-warrior-spitter-required'); assert.equal(configFor(state), null);
  assert.equal(advancedConfig(ID, state), null); assert.equal(persist(state, { id: ID }).applied, false);
  assert.deepEqual(state, before); assert.deepEqual(state.unlocked, ['warrior', 'runner', 'arachnoid']);
  assert.match(board(state), /data-xt-advanced-card="projectile-defense" data-xt-advanced-state="locked"/);
  assert.match(board(state), /autorisations permanentes/); assert.equal((board(state).match(/data-xt-advanced-card=/g) || []).length, 11);
});
test('owned selection builds the ordinary exact pair and rejects unsupported identities or a fake CPU option', () => {
  const saved = owned(), before = copy(saved), choice = select(saved), config = configFor(saved);
  assert.equal(choice.available, true); assert.equal(config.playerId, 'warrior'); assert.equal(config.opponentId, 'spitter');
  assert.equal(config.exhibitionV232.assists, false); assert.equal(config.exhibitionV232.mode, 'duel');
  assert.equal(config.rulesV119.initialHp, null); assert.equal(config.practiceV207, undefined); assert.equal(config.training, undefined);
  assert.equal(configFor(saved, { projectileDefenseDummy: 'cpu' }), null);
  assert.equal(configFor(saved, { player0: 'runner' }), null); assert.equal(configFor(saved, { opponent0: 'warrior' }), null);
  assert.equal(configFor(saved, null), null); assert.deepEqual(saved, before);
});
test('ordinary constructor strips an HP override; admission refuses practice and an already advanced match', () => {
  const config = configFor(owned());
  const normal = create({ ...config, rulesV119: { ...config.rulesV119, initialHp: 40 } });
  assert.equal(normal.config.rulesV119.initialHp, null); assert.equal(normal.fighters[0].hp, 220); assert.ok(observe(normal));
  assert.equal(observe(create({ ...config, practice: true })), null);
  const match = create({ ...config, introSeconds: 0 }); step(match, dt, {}, {}); assert.equal(observe(match), null);
});
test('the ten existing workshops keep their configuration and native dispatcher', () => {
  const saved = owned(), ids = [...oldCourses.map(row => row.id), 'model-mastery', 'low-guard-punish', 'assist-punish'];
  assert.equal(ids.length, 10);
  for (const id of ids) {
    assert.deepEqual(advancedConfig(id, saved), oldConfig(id, saved), id);
    const config = advancedConfig(id, saved);
    if (config) assert.ok(dispatch(id, create({ ...config, introSeconds: 0 })), id);
  }
});
test('genuine first L block, release, distinct second L crossed under a real jump and 24 neutral ticks issue only a mark', () => {
  const h = finish(), c = h.completion, before = copy(h.saved);
  assert.deepEqual(h.initial, [{ id: 'warrior', hp: 220, stamina: 100, meter: 0 }, { id: 'spitter', hp: 185, stamina: 100, meter: 0 }]);
  assert.equal(valid(c, h.saved), true); assert.equal(h.seenShots.size, 2); assert.equal(h.crossings.length, 1);
  const shots = [...h.seenShots]; assert.notEqual(shots[0], shots[1]);
  assert.equal(shots[0].id, c.firstProjectileId); assert.equal(shots[1].id, c.secondProjectileId); assert.equal(shots[1].life <= 0, true);
  assert.equal(h.crossings[0].shot, shots[1]); assert.equal(h.crossings[0].tick, c.crossingTick);
  assert.ok(c.crossingHurtBottom > c.crossingShotY); assert.ok(c.crossingShotX < c.crossingHurtLeft - 9);
  assert.equal(c.chipDamage, 3); assert.equal(c.finalHp, 217); assert.equal(h.match.fighters[0].stats.blocks, 1);
  assert.equal(c.guardCost, 28.7); assert.ok(Math.abs(c.guardStaminaBefore - c.guardStaminaAfter - 28.7 - 5 / 120) < .000001);
  assert.equal(h.match.fighters[1].stats.specials, 2); assert.equal(h.match.fighters[1].hp, 185);
  assert.equal(h.match.events.filter(row => row.type === 'hit').length, 0); assert.equal(h.match.projectiles.length, 0);
  assert.ok(c.blockTick < c.releasedTick && c.releasedTick < c.secondAttackTick && c.jumpTick < c.crossingTick);
  assert.ok(c.neutralTick >= c.endTick + 23); assert.equal(h.match.acidDropsV152, undefined); assert.equal(h.match.acidPoolsV152, undefined);
  const paid = persist(h.saved, c); assert.equal(paid.applied, true);
  assert.deepEqual(paid.state, { ...before, advancedTrainingClearedV234: [ID] }); assert.deepEqual(reload(copy(paid.state)), paid.state);
  assert.equal(persist(paid.state, c).reason, 'already-complete');
  proofs.push({ revision: 247, initial: h.initial, completion: c, playerStats: h.match.fighters[0].stats,
    opponentStats: h.match.fighters[1].stats, economy: { credits: paid.state.credits, xp: paid.state.xp, ledger: paid.state.ledger } });
});
test('a real local P2 stream completes the same course and the observer emits no opposing controls', () => {
  const h = finish({ local: true }); assert.equal(h.config.exhibitionV232.controls, 'local'); assert.equal(h.observer.view().coach, false);
  assert.equal(h.observer.opponentInput(), undefined); assert.equal(valid(h.completion, h.saved), true);
});
test('elapsed time with a silent local partner cannot count a projectile block or jump', () => {
  const h = host({ local: true }); for (let n = 0; n < 800; n++) h.tick({ guard: true }, {});
  assert.equal(h.observer.view().phase, 0); assert.equal(h.seenShots.size, 0); assert.equal(h.observer.completion(), null);
});
test('the coach spends real stamina on both L emissions and no meter is fabricated', () => {
  const h = host(); until(h, row => row.observer.view().firstProjectileId !== null);
  assert.equal(h.match.fighters[1].stamina, 62); assert.equal(h.match.fighters[1].specialCooldown, 1.6);
  assert.equal(h.match.fighters[1].superMeterV148, 0); assert.equal(h.match.fighters[0].superMeterV148, 0);
});
test('a held guard cannot skip release or make the coach fire a second L', () => {
  const h = host(); until(h, row => row.observer.view().phase === 1);
  for (let n = 0; n < 200; n++) h.tick({ guard: true });
  assert.equal(h.observer.view().phase, 1); assert.equal(h.match.fighters[1].stats.specials, 1);
  h.tick({}); assert.equal(h.observer.view().phase, 2); assert.equal(h.observer.completion(), null);
});
test('an unguarded first projectile is a real damaging failure, not a workshop completion', () => {
  const h = host(); for (let n = 0; n < 300 && h.observer.view().state === 'active'; n++) h.tick({});
  assert.equal(h.observer.view().state, 'retry'); assert.equal(h.match.fighters[0].hp, 188); assert.equal(h.observer.completion(), null);
});
test('failing to jump the second object causes native damage and cannot certify a timer or distant whiff', () => {
  const h = host(); until(h, row => row.observer.view().phase === 2);
  for (let n = 0; n < 600 && h.observer.view().state === 'active'; n++) h.tick({});
  assert.equal(h.observer.view().state, 'retry'); assert.equal(h.match.fighters[0].hp, 185);
  assert.equal(h.observer.view().crossingTick, null); assert.equal(h.observer.completion(), null);
});
test('a jump before the second emission cannot certify a later grounded pass', () => {
  const h = host(); until(h, row => row.observer.view().phase === 2); h.tick({ jump: true });
  for (let n = 0; n < 800 && h.observer.view().state === 'active'; n++) h.tick({});
  assert.equal(h.observer.view().state, 'retry'); assert.equal(h.observer.completion(), null);
});
test('walking away after the second attack is not the observed airborne crossing', () => {
  const h = host(); until(h, row => row.observer.view().secondProjectileId !== null); h.tick({ left: true });
  assert.equal(h.observer.view().state, 'retry'); assert.equal(h.observer.completion(), null);
});
test('native pause during flight invalidates its witness; a safe pre-emission pause merely freezes the clock', () => {
  const h = host(); until(h, row => row.observer.view().secondEmitted); const tick = h.match.tick;
  pause(h.match, true); h.observer.observe({}, false); assert.equal(h.observer.view().state, 'retry');
  assert.equal(h.match.tick, tick); assert.equal(h.observer.completion(), null);
  const next = host(); pause(next.match, true); next.observer.observe({}, false);
  assert.equal(next.observer.view().state, 'active'); assert.equal(next.match.tick, 0); pause(next.match, false);
  until(next, row => row.observer.view().state === 'complete'); assert.ok(next.observer.completion());
});
test('lost ownership, detachment or stop revoke an issued live receipt permanently', () => {
  for (const action of ['owner', 'stop']) {
    const h = finish(); assert.equal(valid(h.completion, h.saved), true);
    if (action === 'owner') h.own(false); else h.observer.stop();
    assert.equal(valid(h.completion, h.saved), false); h.own(true); assert.equal(valid(h.completion, h.saved), false);
    assert.equal(persist(h.saved, h.completion).applied, false); assert.equal(h.observer.view().state, 'stopped');
  }
});
test('forged, copied and old bare-ID completions cannot issue the new mark', () => {
  const h = finish(); assert.equal(valid(copy(h.completion), h.saved), false); assert.equal(persist(h.saved, copy(h.completion)).applied, false);
  assert.equal(persist(h.saved, { id: ID }).applied, false); assert.equal(persist(h.saved, ID).applied, false);
  assert.equal(bare(h.saved, ID).applied, false); assert.equal(persist(fresh(), h.completion).applied, false);
});
test('an owned receipt cannot settle over a campaign ticket or advance an economic ledger', () => {
  const h = finish(), pending = begin(h.saved, { playerId: 'warrior' }).state;
  assert.equal(persist(pending, h.completion).applied, false); assert.deepEqual(h.saved.ledger, []); assert.equal(h.saved.credits, 150);
});
test('stale/inactive observe calls preserve a completed proof and completion is idempotent', () => {
  const h = finish(), view = copy(h.observer.view()); for (let n = 0; n < 50; n++) h.observer.observe({}, false);
  assert.deepEqual(h.observer.view(), view); assert.equal(h.observer.completion(), h.completion);
});
test('missing pre-step capture fails closed and elapsed timeout cannot create a mark', () => {
  const h = host(); step(h.match, dt, {}, {}); h.observer.observe({}, true); assert.equal(h.observer.view().state, 'retry');
  const silent = host({ local: true }); for (let n = 0; n <= course.timeoutTicks; n++) silent.tick({}, {});
  assert.equal(silent.observer.view().state, 'retry'); assert.equal(silent.observer.completion(), null);
});
test('retry does not rewind resources and a new ordinary exhibition has fresh full native resources', () => {
  const h = host(); for (let n = 0; n < 300 && h.observer.view().state === 'active'; n++) h.tick({});
  const failed = copy(h.match); assert.equal(h.observer.retry(), false); assert.deepEqual(h.match, failed);
  assert.deepEqual(host().initial, [{ id: 'warrior', hp: 220, stamina: 100, meter: 0 }, { id: 'spitter', hp: 185, stamina: 100, meter: 0 }]);
});
test('the eleventh MIRE card has local/coach choices and restores a persisted completion without granting anything', () => {
  const h = finish(), paid = persist(h.saved, h.completion).state, fields = read({ projectileDefenseDummy: 'local' });
  assert.equal(fields.projectileDefenseDummy, 'local'); assert.match(board(paid, fields), /data-xt-advanced-card="projectile-defense" data-xt-advanced-state="complete"/);
  assert.match(board(paid, fields), /REPRENDRE LE RELEVÉ/); assert.match(board(h.saved), /opérateur pédagogique/);
  assert.equal(course.credits, 0); assert.equal(course.xp, 0); assert.equal(course.canonExact, false);
});
after(() => {
  if (process.env.XENO_TRIALS_PROJECTILE_RECEIPT) writeFileSync(process.env.XENO_TRIALS_PROJECTILE_RECEIPT,
    JSON.stringify({ revision: 247, kind: 'ordinary-native-coach-command-course', genuineCpuClaim: false,
      browserOrPhysicalDeviceClaim: false, rightsFixture: 'pre-existing-450-credit-profile-public-Spitter-purchase-300-before-match',
      postStartHpMeterPositionTickOutcomeInjections: false, proofs }, null, 2) + '\n');
});
