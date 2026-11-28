import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { normalizeXenoTrialsExhibitionV232 } from '../src/xeno-trials-tag-v232.js';
import { XENO_TRIALS_FIGHTERS_V96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAssistProfilesV233 } from '../src/xeno-trials-assist-profiles-v233.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V234 as drills,
  getXenoTrialsAdvancedTrainingSelectionV234 as selection,
  getXenoTrialsAdvancedTrainingConfigV234 as config,
  createXenoTrialsAdvancedTrainingObserverV234 as observer } from '../src/xeno-trials-advanced-training-v234.js';
import { renderXenoTrialsAdvancedTrainingBoardV234 as board,
  readXenoTrialsAdvancedTrainingSelectionV234 as readSelection } from '../src/xeno-trials-advanced-training-ui-v234.js';

const DT = 1 / 120, owned = { unlocked: ['warrior', 'runner', 'spitter'] };
// Fixture setup changes only initial floor positions, never HP, meter, stats,
// events or damage. Every objective is earned through the public native engine.
function launch(id, supplied = {}, options = {}) {
  const settings = config(id, owned, supplied);
  assert.ok(settings);
  const match = createXenoTrialsMatchV96(settings), coach = observer(id, match, options);
  assert.ok(coach);
  const [player, enemy] = match.fighters;
  player.x = 400; enemy.x += getXenoTrialsBodyGapV105(player, enemy, 1) * -1 + 18;
  const receipts = [];
  function step(input = {}, other, activeTick = true, dt = DT) {
    const beforeInput = JSON.stringify(match), taught = coach.opponentInput(input);
    assert.equal(JSON.stringify(match), beforeInput, 'teacher issues controls without mutating the match');
    stepXenoTrialsMatchV96(match, dt, input, other ?? taught ?? {});
    const beforeObserve = JSON.stringify(match);
    coach.observe(input, activeTick);
    assert.equal(JSON.stringify(match), beforeObserve, 'observer leaves HP, meter, stats and full match unchanged');
    for (const event of match.events) if (!receipts.some(row => row.id === event.id)) receipts.push(structuredClone(event));
  }
  function until(predicate, budget = 1200, input = () => ({})) {
    while (!predicate() && budget-- > 0 && !match.result) step(input());
    assert.ok(predicate(), `native condition not reached: ${id}, ${JSON.stringify(coach.view())}`);
  }
  function earn(cost) {
    assert.equal(player.superMeterV148, 0);
    let budget = 1600;
    while (player.superMeterV148 < cost && budget-- > 0 && !match.result) {
      const gap = getXenoTrialsBodyGapV105(player, enemy, player.facing);
      step(gap > 12 ? { right: true } : !player.attack && player.stun <= 0 ? { light: true } : {});
    }
    assert.ok(player.superMeterV148 >= cost, 'meter must be earned by real player hits');
    until(() => !player.attack && player.stun <= 0, 300);
    assert.ok(player.stats.hits > 0);
    assert.equal(coach.view().index, 1);
  }
  return { match, coach, player, enemy, receipts, step, until, earn };
}

test('four pure owned exhibitions: no practice conflicts, loans, modified HP or reward tickets', () => {
  assert.equal(drills.length, 4);
  for (const entry of drills) {
    const settings = config(entry.id, owned);
    assert.ok(normalizeXenoTrialsExhibitionV232(settings));
    for (const key of ['practice', 'practiceV207', 'training', 'activityV119', 'hordeV180', 'operationV188'])
      assert.equal(Object.hasOwn(settings, key), false);
    assert.equal(settings.rulesV119.initialHp, null);
    assert.equal(entry.credits, 0); assert.equal(entry.xp, 0);
    assert.equal(config(entry.id, owned, { player0: 'queen::' }), null);
  }
  assert.equal(config('tag-return', { unlocked: ['warrior'] }), null);
  assert.equal(config('clash-timing', { unlocked: ['warrior'] }).playerId, 'warrior');
  assert.equal(config('unknown', owned), null);
  assert.equal(config('tag-return', owned, null), null);
  assert.equal(selection('projectile-assist', { unlocked: ['warrior', 'runner'] }).reason, 'owned-projectile-partner-required');
  assert.equal(config('projectile-assist', owned, { player1: 'runner::' }), null);
  assert.equal(config('clash-timing', owned, { clash: 'off' }), null);
  assert.equal(config('clash-timing', owned, { opponent0: 'runner::' }), null);
  assert.equal(config('clash-timing', owned, { player0: 'runner::' }).opponentId, 'runner');
  assert.equal(config('clash-timing', owned, { clash: 'auto' }).exhibitionV232.clashV233.mode, 'auto');
  assert.equal(XENO_TRIALS_FIGHTERS_V96.filter(fighter => getXenoTrialsAssistProfilesV233(fighter)
    .some(profile => profile.id === 'special')).length, 32);
});

test('relay and return require accepted manual changes, physical release and native cooldown', () => {
  const f = launch('tag-return');
  f.step({ tag: true, light: true });
  assert.equal(f.coach.view().index, 0, 'a simultaneous attack does not finish a relay');
  f.until(() => !f.player.attack, 180); f.step(); f.step({ tag: true });
  f.until(() => f.coach.view().index === 1, 90, () => ({ tag: true }));
  for (let tick = 0; tick < 550; tick++) f.step({ tag: true });
  assert.equal(f.coach.view().index, 1, 'holding tag never completes the return');
  f.step(); f.step({ tag: true });
  f.until(() => f.coach.view().state === 'complete', 90);
  assert.equal(f.receipts.filter(event => event.type === 'tag-change-v232' && event.side === 'player').length, 2);
  assert.deepEqual(f.coach.completion(), { id: 'tag-return', marker: 'advanced-tag-return-v234', credits: 0, xp: 0 });
  assert.equal(f.coach.retry(), false, 'a completed workshop retains its completion receipt');
});

test('heavy workshop earns meter through actual hits, spends exactly35 and counts a real reserve impact', () => {
  const f = launch('heavy-assist');
  f.step({ assist: true }); assert.equal(f.coach.view().index, 0);
  assert.ok(f.receipts.some(event => event.type === 'assist-denied-v232'));
  f.step(); f.earn(35);
  f.until(() => getXenoTrialsBodyGapV105(f.player, f.enemy, 1) <= 12, 300, () => ({ right: true }));
  f.step(); f.step({ assist: true });
  f.until(() => f.coach.view().state !== 'active', 400);
  assert.equal(f.coach.view().state, 'complete');
  const call = f.receipts.find(event => event.type === 'assist-start-v232');
  assert.equal(call.meterCost, 35); assert.equal(call.profileV233, 'heavy');
  assert.equal(call.meterBefore - call.meterAfter, 35);
  assert.ok(f.match.assistsV232.sides.player.stats.hits > 0);
});

test('projectile workshop uses an owned native kit, an actual signed projectile and native contact', () => {
  const f = launch('projectile-assist');
  assert.equal(f.match.tagV232.teams.player.members[1].id, 'spitter');
  f.earn(45);
  f.until(() => getXenoTrialsBodyGapV105(f.player, f.enemy, 1) >= 155, 300, () => ({ left: true }));
  f.step(); f.step({ assist: true });
  f.until(() => f.coach.view().index >= 3, 300);
  assert.ok(f.match.projectiles.some(shot => shot.ownerAssistInstanceV233 && shot.assistOwnerInstanceV233 === 'player-0'));
  f.until(() => f.coach.view().state !== 'active', 400);
  assert.equal(f.coach.view().state, 'complete');
  assert.ok(f.receipts.some(event => event.type === 'assist-start-v232' && event.meterCost === 45));
  assert.ok(f.receipts.some(event => event.type === 'assist-contact-v232' && event.hits > 0));
});

function beginClash(supplied = {}) {
  const f = launch('clash-timing', supplied);
  f.step({ heavy: true });
  f.until(() => Boolean(f.match.clashV233.active), 100);
  assert.equal(f.coach.view().index, 1);
  return f;
}

test('teacher creates a real reciprocal heavy clash; one native timing response completes the lesson', () => {
  const f = beginClash();
  f.until(() => f.coach.view().state !== 'active', 250, () => ({ light: f.match.clashV233.active?.elapsedTicks === 95 }));
  assert.equal(f.coach.view().state, 'complete');
  assert.equal(f.match.clashV233.stats.resolved, 1);
  assert.equal(f.match.clashV233.lastResult.responses.player.status, 'accepted');
  assert.ok(f.player.stats.hits > 0, 'the winning heavy uses native damage');
});

test('automatic accessibility mode resolves the same native confrontation without bonus damage', () => {
  const f = beginClash({ clash: 'auto' }), hp = f.match.fighters.map(actor => actor.hp);
  f.until(() => f.coach.view().state !== 'active', 250);
  assert.equal(f.coach.view().state, 'complete');
  assert.deepEqual(f.match.fighters.map(actor => actor.hp), hp);
  assert.equal(f.match.clashV233.lastResult.reason, 'tie');
  assert.equal(f.match.clashV233.lastResult.responses.player.automatic, true);
});

test('early/held timing requests retry; pause produces no completion and retry requires release', () => {
  const early = beginClash();
  early.until(() => early.coach.view().state !== 'active', 250, () => ({ light: true }));
  assert.equal(early.coach.view().state, 'retry'); assert.equal(early.coach.completion(), null);
  assert.equal(early.coach.retry(), true);
  early.step({ light: true }); assert.equal(early.coach.view().releaseRequired, true);
  early.step(); assert.equal(early.coach.view().releaseRequired, false);
  const paused = beginClash(), before = paused.coach.view().index;
  setXenoTrialsPausedV96(paused.match, true); paused.coach.observe({}, false);
  for (let tick = 0; tick < 20; tick++) paused.step({ light: true }, {}, false);
  assert.equal(paused.coach.view().index, before);
  assert.equal(paused.coach.completion(), null);
  assert.equal(paused.coach.retry(), false, 'pause cannot rearm an active lesson');
});

test('multiple engine ticks per observation retain accepted receipts; stale observers cannot inherit progress', () => {
  const f = launch('tag-return');
  f.step({ tag: true }, {}, true, 1 / 30);
  f.until(() => f.coach.view().index === 1, 60);
  const newObserver = observer('tag-return', f.match);
  newObserver.observe({}, true);
  assert.equal(newObserver.view().index, 0);
  assert.equal(observer('heavy-assist', f.match), null);
  const local = launch('clash-timing', {}, { coach: false });
  assert.equal(local.coach.opponentInput({ heavy: true }), undefined);
});

test('inactive wall time never progresses objectives; a real simulation timeout requests retry', () => {
  const f = launch('tag-return');
  setXenoTrialsPausedV96(f.match, true);
  for (let n = 0; n < 20; n++) f.step({}, {}, false, .25);
  assert.equal(f.coach.view().elapsedTicks, 0);
  assert.equal(f.coach.view().index, 0);
  setXenoTrialsPausedV96(f.match, false);
  for (let n = 0; n < 485 && f.coach.view().state === 'active'; n++) f.step({}, {}, true, .25);
  assert.equal(f.coach.view().state, 'retry');
  assert.match(f.coach.view().retryCue, /Temps/);
  assert.equal(f.coach.completion(), null);
  assert.equal(f.player.stats.hits, 0);
});

test('each of the32 native projectile kits is selectable only when its exact fighter is owned', () => {
  const candidates = XENO_TRIALS_FIGHTERS_V96.filter(fighter => getXenoTrialsAssistProfilesV233(fighter)
    .some(profile => profile.id === 'special'));
  for (const fighter of candidates) {
    const state = { unlocked: ['warrior', fighter.id] }, prepared = selection('projectile-assist', state);
    assert.equal(prepared.available, true, fighter.id);
    const settings = config('projectile-assist', state);
    assert.equal(settings.exhibitionV232.playerTeam[1].id, fighter.id);
    assert.equal(settings.exhibitionV232.assistProfilesV233.player, 'special');
    assert.equal(config('projectile-assist', { unlocked: ['warrior', 'runner'] }, { player1: prepared.selection.player1 }), null);
  }
});

test('pure workshop board renders four objective cards, owned options, saved completion and an explained projectile lock', () => {
  const profile = Object.freeze({ unlocked: Object.freeze(['warrior', 'runner']),
    advancedTrainingClearedV234: Object.freeze(['heavy-assist']), credits: 150, xp: 0 });
  const before = JSON.stringify(profile), html = board(profile);
  assert.equal(JSON.stringify(profile), before);
  assert.equal((html.match(/data-xt-advanced-card=/g) || []).length, 4);
  assert.equal((html.match(/data-xt-advanced-selection=/g) || []).length, 3);
  assert.match(html, /data-xt-advanced-home/);
  assert.match(html, /data-xt-advanced-card="heavy-assist" data-xt-advanced-state="complete"/);
  assert.match(html, /data-xt-advanced-start="heavy-assist">REPRENDRE/);
  assert.match(html, /data-xt-advanced-card="projectile-assist" data-xt-advanced-state="locked"/);
  assert.match(html, /data-xt-advanced-start="projectile-assist" disabled/);
  assert.match(html, /Aucun partenaire possédé ne dispose d’un kit de projection/);
  assert.match(html, /aucun spécimen ni équipement n’est prêté/);
  assert.equal((html.match(/<li>/g) || []).length, drills.reduce((sum, entry) => sum + entry.objectives.length, 0));
  assert.doesNotMatch(html, /<option value="(?:spitter|queen)::/);
  assert.doesNotMatch(html, /data-xt-advanced-selection="opponent/);
});

test('owned UI selections round-trip into all four configs, including the automatic mirror confrontation', () => {
  const selected = { player0: 'warrior::', player1: 'spitter::', clash: 'auto', opponent0: 'queen::', activityV119: 'forged' };
  const container = { querySelector(selector) {
    const field = selector.match(/data-xt-advanced-selection="([^"]+)"/)?.[1];
    return field && Object.hasOwn(selected, field) ? { value: selected[field] } : null;
  } };
  const choices = readSelection(container);
  assert.deepEqual(choices, { player0: 'warrior::', player1: 'spitter::', clash: 'auto' });
  assert.deepEqual(readSelection(selected), choices);
  for (const entry of drills) assert.ok(config(entry.id, owned, choices), entry.id);
  const clash = config('clash-timing', owned, choices);
  assert.equal(clash.opponentId, clash.playerId);
  assert.equal(clash.exhibitionV232.clashV233.mode, 'auto');
  const html = board(owned, choices);
  assert.match(html, /<option value="spitter::" selected>/);
  assert.match(html, /<option value="auto" selected>/);
  assert.doesNotMatch(html, /data-xt-advanced-start="[^"]+" disabled/);
  const invalid = board(owned, { player0: '"><script>alert(1)</script>', player1: 'queen::', clash: 'forged' });
  assert.doesNotMatch(invalid, /<script>|queen::/);
  assert.match(invalid, /<option value="timing" selected>/);
});
