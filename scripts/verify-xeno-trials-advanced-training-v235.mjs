import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V234 as previous, getXenoTrialsAdvancedTrainingConfigV234 as oldConfig,
  createXenoTrialsAdvancedTrainingObserverV234 as oldObserver } from '../src/xeno-trials-advanced-training-v234.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235 as drills, XENO_TRIALS_NEW_ADVANCED_TRAINING_V235 as added,
  getXenoTrialsAdvancedTrainingSelectionV235 as selection, getXenoTrialsAdvancedTrainingConfigV235 as config,
  createXenoTrialsAdvancedTrainingObserverV235 as observer } from '../src/xeno-trials-advanced-training-v235.js';
import { renderXenoTrialsAdvancedTrainingBoardV235 as board, readXenoTrialsAdvancedTrainingSelectionV235 as read } from '../src/xeno-trials-advanced-training-ui-v235.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsGroundGrabPairV212 } from '../src/xeno-trials-grapple-v212.js';

const DT = 1 / 120, owned = { unlocked: ['warrior', 'runner', 'arachnoid', 'spitter'] };
// These completion flows start from the builder's real spawn coordinates and
// ordinary HP/meter/stamina. Only public fixed-step inputs are issued. No
// positioning, health, stamina, meter, event, objective or result injection.
function launch(id, supplied = {}, options = {}) {
  const settings = config(id, owned, supplied); assert.ok(settings);
  const match = createXenoTrialsMatchV96(settings), teacher = observer(id, match, options); assert.ok(teacher);
  const receipts = [], snapshots = [];
  function step(input = {}, other, activeTick = true, dt = DT) {
    const beforeTeacher = JSON.stringify(match), taught = teacher.opponentInput(input);
    assert.equal(JSON.stringify(match), beforeTeacher, 'teacher emits native controls without mutating the match');
    const before = match.tick;
    stepXenoTrialsMatchV96(match, dt, input, other ?? taught ?? {});
    const beforeObserve = JSON.stringify(match);
    teacher.observe(input, activeTick && match.tick !== before);
    assert.equal(JSON.stringify(match), beforeObserve, 'observer is read-only for every native state field');
    for (const row of match.events) if (!receipts.some(item => item.id === row.id)) receipts.push(structuredClone(row));
    snapshots.push({ tick: match.tick, airborne: match.fighters[1].y > 0, view: teacher.view() });
  }
  function until(predicate, control = () => ({}), budget = 2000) {
    while (!predicate() && budget-- > 0 && !match.result) step(control());
    assert.ok(predicate(), id + ': ' + JSON.stringify(teacher.view()));
  }
  const player = match.fighters[0], opponent = match.fighters[1];
  return { match, teacher, receipts, snapshots, player, opponent, step, until };
}
function parryControl(f) {
  const view = f.teacher.view();
  return view.index === 1 ? view.releaseRequired ? {} : { light: true }
    : { parry: f.opponent.attack?.kind === 'heavy' && f.opponent.attack.age >= .20 };
}
function antiAirControl(f) {
  const view = f.teacher.view();
  return view.releaseRequired ? {} : { antiAir: view.cue === 'CONTACT EN L’AIR · ANTI-AIR' && !f.player.attack };
}

test('catalogue seven retains all four original objects, configs and observers', () => {
  assert.equal(drills.length, 7); assert.equal(added.length, 3);
  for (let n = 0; n < previous.length; n++) {
    assert.equal(drills[n], previous[n]);
    assert.deepEqual(config(previous[n].id, owned), oldConfig(previous[n].id, owned));
    const match = createXenoTrialsMatchV96(config(previous[n].id, owned));
    assert.deepEqual(observer(previous[n].id, match).view(), oldObserver(previous[n].id, match).view());
  }
  for (const entry of added) {
    const settings = config(entry.id, owned); assert.equal(settings.playerId, 'warrior');
    assert.equal(settings.opponentId, 'warrior'); assert.equal(settings.rulesV119.initialHp, null);
    assert.equal(settings.exhibitionV232.mode, 'duel'); assert.equal(settings.exhibitionV232.assists, false);
    assert.equal(settings.exhibitionV232.clashV233, undefined);
    for (const field of ['activityV119','hordeV180','operationV188','coopV234','practice','training','practiceV207'])
      assert.equal(Object.hasOwn(settings, field), false);
    assert.equal(entry.credits, 0); assert.equal(entry.xp, 0);
  }
});

test('defense selections need their own native capabilities and an owned exact mirror', () => {
  for (const entry of added) {
    assert.equal(config(entry.id, { unlocked: [] }), null);
    assert.equal(config(entry.id, owned, { player0: 'queen::' }), null);
    assert.equal(config(entry.id, owned, { opponent0: 'runner::' }), null);
    assert.equal(selection(entry.id, owned, { opponent0: 'runner::' }).reason, 'matching-owned-mirror-required');
    assert.equal(config(entry.id, owned, null), null);
    assert.equal(config(entry.id, owned, { controls: 'forged' }), null);
  }
  assert.equal(config('unknown', owned), null);
  assert.equal(config('grab-escape', { unlocked: ['runner'] }), null);
  assert.equal(selection('grab-escape', owned, { player0: 'runner::' }).reason, 'native-ground-grab-required');
  assert.ok(getXenoTrialsGroundGrabPairV212(definition('warrior'), definition('warrior')));
  assert.equal(config('anti-air-intercept', { unlocked: ['defender'] }), null, 'a traversal input must not become a fictitious jump');
  assert.equal(config('parry-punish', owned, { player0: 'arachnoid::grey', opponent0: 'arachnoid::purple' }), null);
});

test('a real heavy parry then a real light in its42-tick opening completes without borrowed resources', () => {
  const f = launch('parry-punish'), hp = f.player.hp;
  assert.equal(f.player.superMeterV148, 0);
  f.until(() => f.teacher.view().state !== 'active', () => parryControl(f));
  assert.equal(f.teacher.view().state, 'complete'); assert.equal(f.player.hp, hp);
  const parry = f.receipts.find(row => row.type === 'parry-v208');
  const punish = f.receipts.find(row => row.type === 'hit' && row.attacker === 'player');
  assert.equal(parry.damage, 0); assert.ok(parry.tick < punish.tick && punish.tick < parry.tick + 42);
  assert.ok(f.player.stats.blocks > 0); assert.ok(f.player.stats.hits > 0);
  assert.equal(f.teacher.retry(), false);
  assert.deepEqual(f.teacher.completion(), { id: 'parry-punish', marker: 'advanced-parry-punish-v235', credits: 0, xp: 0 });
});

test('ordinary guard, holding parade and a late light never replace the timed punish', () => {
  const f = launch('parry-punish');
  f.until(() => f.player.stats.blocks > 0, () => ({ guard: true }));
  assert.equal(f.teacher.view().index, 0); assert.equal(f.teacher.completion(), null);
  f.step(); f.until(() => f.teacher.view().index === 1, () => parryControl(f));
  for (let n = 0; n < 50; n++) f.step({ parry: true });
  assert.equal(f.teacher.completion(), null, 'holding the successful parry cannot count as a light');
  f.step();
  assert.equal(f.teacher.view().state, 'retry'); assert.match(f.teacher.view().retryCue, /Ouverture/);
  assert.equal(f.teacher.retry(), true); f.step({ light: true });
  assert.equal(f.teacher.view().releaseRequired, true); f.step();
  assert.equal(f.teacher.view().releaseRequired, false);
});

test('two genuine jumps and two distinct native anti-air contacts are required', () => {
  const f = launch('anti-air-intercept'), hp = f.player.hp;
  f.until(() => f.teacher.view().index === 2, () => antiAirControl(f));
  assert.equal(f.teacher.completion(), null); assert.ok(f.opponent.y > 0);
  assert.equal(f.teacher.view().releaseRequired, true);
  assert.equal(f.teacher.view().cue, 'RELÂCHEZ LES COMMANDES');
  f.step(); assert.equal(f.teacher.view().cue, 'ATTENDEZ LE PROCHAIN SAUT');
  f.until(() => f.teacher.view().state !== 'active', () => antiAirControl(f));
  assert.equal(f.teacher.view().state, 'complete'); assert.equal(f.player.hp, hp);
  const attacks = f.receipts.filter(row => row.type === 'attack' && row.side === 'player' && row.kind === 'anti-air');
  const hits = f.receipts.filter(row => row.type === 'hit' && row.attacker === 'player');
  assert.equal(attacks.length, 2); assert.equal(hits.length, 2); assert.notEqual(attacks[0].id, attacks[1].id);
  const flights = f.snapshots.filter((row, n, rows) => row.airborne && !rows[n - 1]?.airborne);
  assert.equal(flights.length, 2); assert.ok(hits[0].tick < flights[1].tick && flights[1].tick <= hits[1].tick);
});

test('a held anti-air through the second jump cannot earn a second interception', () => {
  const f = launch('anti-air-intercept');
  f.until(() => f.teacher.view().index === 2, () => antiAirControl(f));
  const hitCount = f.player.stats.hits;
  for (let n = 0; n < 230; n++) f.step({ antiAir: true });
  assert.equal(f.teacher.view().index, 2); assert.equal(f.teacher.completion(), null);
  assert.equal(f.player.stats.hits, hitCount);
  f.step(); f.until(() => f.teacher.view().state !== 'active', () => antiAirControl(f));
  assert.equal(f.teacher.view().state, 'complete');
});

test('missing the airborne target requests a restart rather than treating a ground hit as an anti-air', () => {
  const f = launch('anti-air-intercept');
  f.until(() => f.teacher.view().state !== 'active');
  assert.equal(f.teacher.view().state, 'retry'); assert.equal(f.teacher.completion(), null);
  assert.equal(f.player.stats.hits, 0); assert.match(f.teacher.view().retryCue, /Interception/);
});

test('native floor hold, held guard escape and released recovery finish three separate objectives', () => {
  const f = launch('grab-escape'), hp = f.player.hp;
  f.until(() => f.teacher.view().index === 1);
  const hold = f.match.grappleV153; assert.equal(hold.attacker, 'opponent'); assert.equal(hold.target, 'player');
  assert.equal(hold.grabIdV212, 'warrior::grab');
  f.until(() => f.teacher.view().index === 2, () => ({ guard: true }));
  assert.equal(f.match.grappleV153, undefined); assert.ok(f.player.stats.grappleEscapesV153 > 0);
  assert.equal(f.teacher.completion(), null); assert.ok(f.player.hp < hp, 'the real hold retains its native contact damage');
  for (let n = 0; n < 40; n++) f.step({ guard: true });
  assert.equal(f.teacher.view().index, 2, 'continuing to hold guard does not validate return to neutral');
  f.until(() => f.teacher.view().state !== 'active');
  assert.equal(f.teacher.view().state, 'complete'); assert.equal(f.player.guard, false); assert.equal(f.player.stun, 0);
  assert.ok(f.receipts.some(row => row.type === 'grapple-end-v153' && row.reason === 'escaped' && row.grappleId === hold.id));
});

test('a timed-out hold is a failed lesson and holding guard before contact cannot fake a capture', () => {
  const block = launch('grab-escape');
  for (let n = 0; n < 450; n++) block.step({ guard: true });
  assert.equal(block.teacher.view().index, 0); assert.equal(block.match.grappleV153, undefined);
  assert.equal(block.teacher.completion(), null);
  const timeout = launch('grab-escape'); timeout.until(() => timeout.teacher.view().state !== 'active');
  assert.equal(timeout.teacher.view().state, 'retry'); assert.equal(timeout.teacher.completion(), null);
  assert.ok(timeout.receipts.some(row => row.type === 'grapple-end-v153' && row.reason === 'timeout'));
});

test('pause, inactive steps and stale observers cannot inherit defense completion', () => {
  for (const id of added.map(row => row.id)) {
    const f = launch(id); setXenoTrialsPausedV96(f.match, true);
    const before = f.teacher.view();
    for (let n = 0; n < 30; n++) f.step({ parry: true, antiAir: true, guard: true }, {}, false, .25);
    assert.deepEqual(f.teacher.view(), before); assert.equal(f.teacher.completion(), null);
    assert.equal(f.teacher.retry(), false); setXenoTrialsPausedV96(f.match, false);
    assert.equal(observer(id, f.match, { coach: false }).opponentInput(), undefined);
  }
  const f = launch('parry-punish'); f.until(() => f.teacher.view().index === 1, () => parryControl(f));
  const stale = observer('parry-punish', f.match); stale.observe({}, true);
  assert.equal(stale.view().index, 0); assert.equal(stale.completion(), null);
});

test('observer rejects ordinary non-lesson formats, alternate HP, unrelated mirrors and forbidden rules', () => {
  for (const id of added.map(row => row.id)) {
    const normal = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior' });
    assert.equal(observer(id, normal), null);
    for (const change of [{ rulesV119: { initialHp: 1 } }, { rulesV119: { noSpecial: true } }])
      assert.equal(observer(id, createXenoTrialsMatchV96({ ...config(id, owned), ...change })), null);
    const mismatch = config(id, owned); mismatch.opponentId = 'runner'; mismatch.exhibitionV232.opponentTeam[0].id = 'runner';
    assert.equal(observer(id, createXenoTrialsMatchV96(mismatch)), null);
    const clash = config('clash-timing', owned); assert.equal(observer(id, createXenoTrialsMatchV96(clash)), null);
    const tag = config('tag-return', owned); assert.equal(observer(id, createXenoTrialsMatchV96(tag)), null);
  }
});

test('the seven-card board retains owned selections, old completion and explained native capability locks', () => {
  const profile = { unlocked: ['warrior', 'runner'], advancedTrainingClearedV234: ['tag-return', 'grab-escape'] };
  const original = JSON.stringify(profile), html = board(profile);
  assert.equal(JSON.stringify(profile), original); assert.equal((html.match(/data-xt-advanced-card=/g) || []).length, 7);
  assert.equal((html.match(/data-xt-advanced-selection=/g) || []).length, 3);
  assert.match(html, /data-xt-advanced-card="grab-escape" data-xt-advanced-state="complete"/);
  assert.match(html, /data-xt-advanced-card="parry-punish" data-xt-advanced-state="available"/);
  const locked = board({ ...profile, advancedTrainingClearedV234: ['tag-return'] }, { player0: 'runner::', player1: 'warrior::' });
  assert.match(locked, /data-xt-advanced-card="grab-escape" data-xt-advanced-state="locked"/);
  assert.match(locked, /ne possède pas une prise au sol compatible/);
  assert.doesNotMatch(html, /<option value="queen::/);
  assert.deepEqual(read({ player0: 'warrior::', player1: 'runner::', clash: 'auto', opponent0: 'queen::' }),
    { player0: 'warrior::', player1: 'runner::', clash: 'auto' });
});


test('real inactive teaching time is bounded without a forged clock or outcome', () => {
  const f = launch('anti-air-intercept', {}, { coach: false });
  for (let n = 0; n < 485 && f.teacher.view().state === 'active'; n++) f.step({}, {}, true, .25);
  assert.equal(f.teacher.view().state, 'retry'); assert.match(f.teacher.view().retryCue, /Temps/);
  assert.equal(f.teacher.view().index, 0); assert.equal(f.teacher.completion(), null);
  assert.equal(f.match.result, null); assert.equal(f.player.stats.hits, 0);
});
