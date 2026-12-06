import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { XENO_TRIALS_ASSIST_PUNISH_ID_V246 as ID, XENO_TRIALS_ASSIST_PUNISH_V246 as course,
  getXenoTrialsAssistPunishSelectionV246 as select, getXenoTrialsAssistPunishConfigV246 as configFor,
  getXenoTrialsAdvancedTrainingConfigV246 as advancedConfig, createXenoTrialsAssistPunishObserverV246 as observe,
  createXenoTrialsAdvancedTrainingObserverV246 as dispatch, validXenoTrialsAssistPunishCompletionV246 as valid }
  from '../src/xeno-trials-assist-punish-training-v246.js';
import { getXenoTrialsAdvancedTrainingConfigV243 as oldConfig } from '../src/xeno-trials-low-defense-training-v243.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235 as oldCourses } from '../src/xeno-trials-advanced-training-v235.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 as gapOf } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 as attack } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 as attacks } from '../src/xeno-trials-combat-contract-v186.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, setXenoTrialsPausedV96 as pause,
  XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as reload,
  completeXenoTrialsAssistPunishTrainingV246 as persist, completeXenoTrialsAdvancedTrainingV234 as bare,
  beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { renderXenoTrialsAdvancedTrainingBoardV246 as board, readXenoTrialsAdvancedTrainingSelectionV246 as read }
  from '../src/xeno-trials-assist-punish-training-ui-v246.js';
const copy = value => JSON.parse(JSON.stringify(value)), proofs = [];

// Node host with real engine, native resources and ordinary P1/P2 controls.
// The pedagogical opponent is a declared P2 command stream, not the native AI.
function host(profile = 'heavy', options = {}) {
  const saved = fresh(), config = configFor(saved, { assistPunishProfile: profile,
    assistPunishDummy: options.local ? 'local' : 'coach' });
  const match = create({ ...config, introSeconds: 0, holdRoundTransition: true });
  let owned = true;
  const observer = observe(match, { coach: !options.local, isCurrentOwner: () => owned }); assert.ok(observer);
  const initial = match.tagV232.teams.player.members.concat(match.tagV232.teams.opponent.members)
    .map(member => ({ id: member.id, hp: member.hp, stamina: member.stamina, meter: member.superMeterV148 }));
  assert.ok(initial.every(member => member.hp === fighter(member.id).hp && member.stamina === 100 && member.meter === 0));
  const tick = (input = {}, other) => {
    const before = match.tick, active = match.phase === 'active';
    const taught = other === undefined ? observer.opponentInput(input) : other;
    step(match, dt, input, taught === undefined ? options.local ? {} : null : taught);
    observer.observe(input, active && match.tick !== before);
  };
  return { saved, config, match, observer, initial, tick, own(value) { owned = value; } };
}
function inputFor(h) {
  const view = h.observer.view(), [p, o] = h.match.fighters, gap = gapOf(p, o);
  if (view.releaseRequired) return {};
  if (view.phase === 0) return { left: o.x < p.x && gap > 0, right: o.x > p.x && gap > 0,
    light: gap <= 38 && h.match.tick % 3 === 0 };
  if (view.phase === 1) {
    const reserve = h.match.tagV232.teams.opponent.members[1], strike = reserve.attack;
    const spec = strike && attack(fighter(reserve.id), strike.kind, attacks[strike.kind]);
    return { parry: Boolean(spec && strike.age >= spec.startup - 4 * dt) };
  }
  return view.phase === 3 ? { guard: true, super: true } : {};
}
function until(h, predicate, budget = 15000, controller = inputFor) {
  for (let count = 0; count < budget && !predicate(h); count++) {
    assert.equal(h.observer.view().state, 'active', h.observer.view().retryCue);
    h.tick(controller(h));
  }
  assert.ok(predicate(h), JSON.stringify(h.observer.view())); return h;
}
function finish(profile = 'heavy') {
  const h = until(host(profile), row => row.observer.view().state === 'complete');
  const completion = h.observer.completion(); assert.ok(valid(completion, h.saved));
  return { ...h, completion };
}
function armed(profile = 'heavy') { return until(host(profile), h => h.observer.view().phase === 1 && !h.observer.view().releaseRequired); }
function parried(profile = 'heavy') { return until(host(profile), h => h.observer.view().phase === 2); }

test('one additional workshop delegates the previous nine configurations without changing their curriculum', () => {
  assert.equal(ID, 'assist-punish'); assert.equal(course.objectives.length, 5); assert.ok(Object.isFrozen(course));
  for (const id of [...oldCourses.map(row => row.id), 'model-mastery', 'low-guard-punish'])
    assert.deepEqual(advancedConfig(id, fresh()), oldConfig(id, fresh()));
  assert.equal(advancedConfig('unknown', fresh()), null);
  assert.equal((board(fresh()).match(/data-xt-advanced-start=/g) || []).length, 10);
});
test('owned exact Warrior/Runner teams and melee profile are validated before ordinary exhibition construction', () => {
  const cfg = configFor(fresh()); assert.ok(cfg); assert.equal(cfg.exhibitionV232.mode, 'tag');
  assert.equal(cfg.exhibitionV232.controls, 'cpu'); assert.equal(cfg.exhibitionV232.assists, true);
  assert.equal(cfg.rulesV119.initialHp, null); assert.equal(cfg.rulesV119.noSpecial, false); assert.equal(cfg.activityV119, undefined);
  for (const patch of [{ player0: 'queen' }, { player1: 'arachnoid::' }, { opponent0: 'runner::' },
    { assistPunishProfile: 'special' }, { assistPunishDummy: 'robot' }]) assert.equal(select(fresh(), patch).available, false);
  assert.equal(configFor({ ...fresh(), unlocked: ['warrior'] }), null);
  for (const bad of [null, [], 'heavy']) assert.equal(select(fresh(), bad).available, false);
});
test('observer admission rejects post-constructor fixtures, forbidden rules, other teams and unknown workshop IDs', () => {
  for (const mutate of [m => m.fighters[0].superMeterV148 = 100, m => m.fighters[1].hp--,
    m => m.fighters[0].stamina--, m => m.tick++, m => m.config.rulesV119.noSpecial = true,
    m => m.config.activityV119 = { branch: 'campaign', id: 'forged' }, m => m.tagV232.teams.player.activeIndex = 1]) {
    const match = create({ ...configFor(fresh()), introSeconds: 0 }); mutate(match);
    assert.equal(observe(match), null); // Declared rejection fixtures, never successful journeys.
  }
  assert.equal(dispatch('unknown', create({ ...configFor(fresh()), introSeconds: 0 })), null);
});
for (const profile of ['light', 'heavy']) test(profile + ': full native zero-meter course pays exact costs, targets only the exposed reserve and persists once', () => {
  const h = finish(profile), c = h.completion, before = copy(reload(h.saved)), other = h.match.fighters[1];
  assert.equal(c.assistMeterCost, profile === 'light' ? 25 : 35); assert.equal(c.counterMeterCost, 100);
  assert.equal(c.earnedHitMeter, 100.8); assert.equal(c.hitDamage, 42);
  assert.equal(other.hp, 52); assert.equal(h.match.fighters[0].hp, 220); assert.equal(h.match.result, null);
  assert.equal(h.match.assistsV232.sides.opponent.stats.meterSpent, c.assistMeterCost);
  assert.equal(h.match.fighters[0].stats.supersV148, 1); assert.ok(h.match.fighters[0].specialCooldown < 3);
  assert.ok(h.match.fighters[0].stamina >= 0 && h.match.fighters[0].stamina < 100);
  assert.equal(c.counterTick - c.parryTick < 42, true); assert.ok(c.neutralTick >= c.endTick + 23);
  const paid = persist(h.saved, c); assert.equal(paid.applied, true);
  assert.deepEqual(paid.state, { ...before, advancedTrainingClearedV234: [ID] });
  assert.deepEqual(reload(copy(paid.state)), paid.state); assert.equal(persist(paid.state, c).reason, 'already-complete');
  proofs.push({ profile, initial: h.initial, ticks: h.match.tick, completion: c,
    memberHp: h.match.tagV232.teams.opponent.members.map(member => member.hp), playerStats: h.match.fighters[0].stats,
    assistStats: h.match.assistsV232.sides.opponent.stats, economy: { credits: paid.state.credits, xp: paid.state.xp, ledger: paid.state.ledger } });
});
test('whiffs and elapsed time cannot fund the course or produce a completion', () => {
  const h = host(); for (let n = 0; n < 800; n++) h.tick({ light: n % 3 === 0 });
  assert.equal(h.match.fighters[0].superMeterV148, 0); assert.equal(h.observer.view().phase, 0);
  assert.equal(h.observer.completion(), null); assert.equal(persist(fresh(), { id: ID }).applied, false);
});
test('the coach waits for release and natural recovery, then spends its own contact-earned assist gauge', () => {
  const h = armed(); assert.equal(h.match.fighters[0].superMeterV148, 100);
  assert.equal(h.match.fighters[1].superMeterV148, 67.2); assert.equal(h.observer.view().coach, true);
  until(h, row => Boolean(row.match.assistsV232.sides.opponent.deployment));
  assert.ok(h.match.fighters[0].stamina >= 48); assert.equal(h.match.fighters[1].superMeterV148, 32.2);
});
test('local partner configuration emits no teacher controls and requires a real second-operator request', () => {
  const h = host('light', { local: true }); assert.equal(h.config.exhibitionV232.controls, 'local');
  assert.equal(h.observer.opponentInput({}), undefined);
  until(h, row => row.observer.view().phase === 1 && !row.observer.view().releaseRequired);
  for (let n = 0; n < 420; n++) h.tick({}, {});
  assert.equal(h.match.assistsV232.sides.opponent.deployment, null);
  h.tick({}, { assist: true }); assert.ok(h.match.assistsV232.sides.opponent.deployment);
  until(h, row => row.observer.view().state === 'complete'); assert.ok(h.observer.completion());
});
test('a held counter chord cannot skip the native post-parry release', () => {
  const h = parried(); for (let n = 0; n < 3; n++) h.tick({ guard: true, super: true });
  assert.equal(h.observer.view().phase, 2); assert.equal(h.observer.completion(), null);
  // Engine may accept a newly pressed chord; the observer still refuses a mark
  // until its explicit release/order proof has been fulfilled.
  assert.equal(persist(fresh(), { id: ID }).applied, false);
});
test('native parry cooldown and counter stamina are paid by the engine, not the observer', () => {
  const h = parried(), p = h.match.fighters[0], receipt = h.match.events.find(row => row.type === 'parry-v208' && row.side === 'player');
  assert.ok(p.parryV208.readyTick > h.match.tick); const blocks = p.stats.blocks;
  h.tick({ parry: true }); assert.equal(p.stats.blocks, blocks); assert.equal(h.observer.view().phase, 2);
  h.tick({}); assert.equal(h.observer.view().phase, 3);
  const stamina = p.stamina; h.tick({ guard: true, super: true });
  assert.equal(p.attack.kind, 'super-riposte'); assert.equal(p.attack.riposteV208.parryId, receipt.id);
  assert.ok(stamina - p.stamina >= 34 && stamina - p.stamina < 35); assert.equal(p.superMeterV148, 0);
  assert.equal(p.specialCooldown, 3); assert.ok(p.parryV208.readyTick >= h.match.tick);
});
test('letting the actual support window expire cannot reveal a phantom active-member target', () => {
  const h = parried(), hp = h.match.fighters[1].hp;
  for (let n = 0; n < 50 && h.observer.view().state === 'active'; n++) h.tick({});
  assert.equal(h.observer.view().state, 'retry'); assert.equal(h.match.fighters[1].hp, hp);
  assert.equal(h.observer.completion(), null); assert.equal(h.observer.retry(), false);
});
test('native pause during deployment cancels the lesson witness rather than carrying a stale counter forward', () => {
  const h = parried(), tick = h.match.tick; pause(h.match, true); h.observer.observe({}, false);
  assert.equal(h.observer.view().state, 'retry'); assert.equal(h.match.tick, tick);
  pause(h.match, false); h.tick({ guard: true, super: true }); assert.equal(h.observer.completion(), null);
});
test('owner changes revoke an in-progress course and a previously issued live completion', () => {
  const h = finish(); assert.ok(valid(h.completion, fresh())); h.own(false);
  assert.equal(valid(h.completion, fresh()), false); assert.equal(h.observer.view().state, 'stopped');
  assert.equal(persist(fresh(), h.completion).applied, false);
});
test('stopping an observer revokes its receipt; copied, forged and legacy bare IDs never issue a mark', () => {
  const h = finish(); assert.equal(valid(copy(h.completion), fresh()), false);
  assert.equal(persist(fresh(), copy(h.completion)).applied, false); assert.equal(bare(fresh(), ID).applied, false);
  assert.equal(persist(fresh(), ID).applied, false); h.observer.stop(); assert.equal(valid(h.completion, fresh()), false);
});
test('a live receipt cannot settle over a campaign ticket; owned admission respects canonical starter restoration', () => {
  const h = finish(), pending = begin(fresh(), { playerId: 'warrior' }).state;
  assert.equal(persist(pending, h.completion).applied, false);
  assert.equal(valid(h.completion, { ...fresh(), unlocked: ['warrior'] }), false);
  assert.equal(persist({ ...fresh(), unlocked: ['warrior'] }, h.completion).applied, true);
  assert.equal(persist(fresh(), h.completion).applied, true);
});
test('stale or inactive observations cannot repeat native progress or produce extra marks', () => {
  const h = finish(), value = copy(h.observer.view()), c = h.observer.completion();
  for (let n = 0; n < 100; n++) h.observer.observe({}, false);
  assert.deepEqual(h.observer.view(), value); assert.equal(h.observer.completion(), c);
  const paid = persist(fresh(), c); assert.equal(persist(paid.state, c).reason, 'already-complete');
});
test('retry does not refill a failed match; the next course uses a new ordinary constructor', () => {
  const h = parried(); for (let n = 0; n < 50 && h.observer.view().state === 'active'; n++) h.tick({});
  const before = copy(h.match); assert.equal(h.observer.retry(), false); assert.deepEqual(h.match, before);
  const next = host(); assert.ok(next.initial.every(member => member.hp === fighter(member.id).hp && member.meter === 0));
  assert.equal(next.observer.view().phase, 0);
});
test('the tenth card has exact controls, owned-only unavailability and a replay CTA after the real persisted mark', () => {
  const fields = read({ assistPunishDummy: 'local', assistPunishProfile: 'light' });
  assert.equal(fields.assistPunishDummy, 'local'); assert.equal(fields.assistPunishProfile, 'light');
  const markup = board(fresh(), fields); assert.match(markup, /data-xt-advanced-card="assist-punish"/);
  assert.match(markup, /data-xt-advanced-selection="assistPunishProfile"/); assert.match(markup, /25 unités/);
  assert.match(board({ ...fresh(), unlocked: ['warrior'] }), /data-xt-advanced-state="locked"/);
  const h = finish(), state = persist(fresh(), h.completion).state;
  assert.match(board(state), /REPRENDRE LE RELEVÉ/); assert.equal(course.credits, 0); assert.equal(course.xp, 0);
});
after(() => {
  if (process.env.XENO_TRIALS_ASSIST_RECEIPT) writeFileSync(process.env.XENO_TRIALS_ASSIST_RECEIPT,
    JSON.stringify({ revision: 246, kind: 'ordinary-native-coach-command-course', genuineCpuClaim: false,
      browserOrPhysicalDeviceClaim: false, postStartHpMeterPositionTickOutcomeInjections: false, proofs }, null, 2) + '\n');
});
