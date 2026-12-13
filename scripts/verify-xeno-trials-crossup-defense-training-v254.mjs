import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize,
  completeXenoTrialsCrossupTrainingV254 as persist, completeXenoTrialsAdvancedTrainingV234 as bare,
  beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_CROSSUP_ID_V254 as ID, getXenoTrialsCrossupCatalogV254 as catalog,
  getXenoTrialsAdvancedTrainingConfigV254 as config, createXenoTrialsAdvancedTrainingObserverV254 as dispatch,
  validXenoTrialsCrossupCompletionV254 as valid } from '../src/xeno-trials-crossup-defense-training-v254.js';
import { renderXenoTrialsAdvancedTrainingBoardV254 as board, readXenoTrialsAdvancedTrainingSelectionV254 as selection }
  from '../src/xeno-trials-crossup-defense-training-ui-v254.js';
import { renderXenoTrialsAdvancedTrainingBoardV253 as previousBoard }
  from '../src/xeno-trials-guard-pressure-training-ui-v253.js';
import { getXenoTrialsAdvancedTrainingConfigV253 as previousConfig }
  from '../src/xeno-trials-guard-pressure-training-v253.js';

const collection = normalize({ ...fresh(), unlocked: fighters.map(row => row.id) });
const mirrors = catalog(collection);
function fixture(crossupFighter = 'runner::', local = false, profile = normalize(fresh())) {
  const cfg = config(ID, profile, { crossupFighter, crossupPartner: local ? 'local' : 'coach' });
  const match = create(cfg), [player, partner] = match.fighters;
  let current = true;
  const lesson = dispatch(ID, match, { isCurrentOwner: () => current });
  assert.ok(lesson);
  function tick(input = {}, second) {
    const coached = lesson.opponentInput(input);
    if (local) assert.equal(coached, undefined);
    step(match, dt, input, second ?? coached ?? {});
    lesson.observe(input, true);
    return lesson.view();
  }
  return { match, player, partner, profile, lesson, tick, leave() { current = false; } };
}

// The learner observes the HUD. A local second operator can instead use
// ordinary movement and both normal strikes. Neither can move the clock.
function play(h, { edit, local, stop, delay = 21 } = {}) {
  let afterBlock = 0;
  for (let n = 0; n < 1100; n++) {
    const view = h.lesson.view();
    if (view.state !== 'active' || stop?.(view)) return view;
    const input = view.index === 0 || view.index === 3 ? { guard: true }
      : view.index === 4 && ++afterBlock === delay ? { light: true } : {};
    h.tick(edit ? edit(input, view) : input, local?.(view));
  }
  assert.fail('The cross-up lesson did not resolve in the expected window');
}

test('fourteen cards retain all prior assignments and an independent cross-up mirror', () => {
  const profile = normalize(fresh());
  const cards = html => [...html.matchAll(/data-xt-advanced-card="([^"]+)"/g)].map(match => match[1]);
  const previous = cards(previousBoard(profile));
  assert.equal(previous.length, 13);
  assert.deepEqual(cards(board(profile)), [ID, ...previous]);
  for (const id of previous) {
    const prior = previousConfig(id, profile);
    assert.deepEqual(config(id, profile), prior);
    if (prior) assert.ok(dispatch(id, create(prior)), id);
  }
  assert.equal(mirrors.length, 30);
  assert.deepEqual(catalog(profile).map(row => row.id), ['runner']);
  const fields = { player0: 'warrior::', crossupFighter: 'runner::', crossupPartner: 'local', pressurePartner: 'coach' };
  assert.deepEqual(selection(fields), fields);
  const local = config(ID, profile, fields);
  assert.equal(local.exhibitionV232.controls, 'local');
  assert.equal(local.playerId, 'runner');
  assert.equal(local.opponentId, 'runner');
  assert.equal(config('guard-pressure', profile, fields).playerId, 'warrior');
  assert.equal(config('guard-pressure', profile, fields).exhibitionV232.controls, 'cpu');
  assert.match(board(profile, fields), /name="crossupPartner"[^]*value="local" selected>Second opérateur local/);
});

test('a mirror must be owned, physically compatible, fresh and outside a paid run', () => {
  const profile = fresh();
  assert.equal(config(ID, begin(profile, { playerId: 'warrior' }).state), null);
  const unsupported = { ...profile, unlocked: ['warrior'] };
  assert.equal(config(ID, unsupported), null);
  assert.match(board(unsupported), /data-xt-advanced-start="crossup-defense" disabled/);
  for (const choice of [null, { crossupFighter: 'synth-guard::' }, { crossupFighter: 'warrior::' },
    { crossupFighter: 'runner::purple' }, { opponent0: 'warrior::' }, { crossupPartner: 'unknown' }])
    assert.equal(config(ID, profile, choice), null);
  const cfg = config(ID, profile);
  assert.equal(dispatch(ID, create({ ...cfg, practice: true })), null);
  const started = create(cfg);
  step(started, dt, {}, {});
  assert.equal(dispatch(ID, started), null);
  assert.equal(bare(profile, ID).applied, false);
});

for (const row of mirrors) {
  test('two native blocks facing opposite ways and an interrupt in recovery · ' + row.id, () => {
    const h = fixture(row.value, false, collection);
    const view = play(h);
    assert.equal(view.state, 'complete', view.retryCue);
    assert.equal(view.index, view.objectives.length);
    assert.equal(view.neutralTicks, 24);
    const receipt = h.lesson.completion(), [light, heavy, reply] = receipt.contacts;
    assert.ok(valid(receipt, collection));
    assert.equal(receipt.modelId, row.id);
    assert.deepEqual(receipt.contacts.map(hit => [hit.kind, hit.type, hit.facing]), [
      ['light', 'block', -1], ['heavy', 'block', 1], ['light', 'hit', -1]
    ]);
    assert.ok(light.tick < view.releaseTick && view.releaseTick < view.takeoffTick && view.takeoffTick < view.crossTick
      && view.crossTick < view.pivotTick && view.pivotTick < view.landingTick && view.landingTick < heavy.tick
      && heavy.tick < reply.tick && reply.tick === view.counterTick);
    assert.equal(h.player.hp, fighter(row.id).hp - light.damage - heavy.damage);
    assert.equal(h.partner.hp, fighter(row.id).hp - reply.damage);
    assert.equal(h.player.stats.blocks, 2);
    assert.equal(h.player.stats.hits, 1);
    assert.ok(h.player.x > h.partner.x && h.player.facing === -1 && h.partner.facing === 1);
    assert.equal(h.match.events.filter(event => event.type === 'attack').length, 3);
  });
}

function localControls(h, view) {
  if (h.partner.attack || view.index >= 4) return {};
  const distance = gap(h.player, h.partner);
  if (!view.index) return distance > 9 ? { left: true } : { light: true };
  if (!view.takeoffTick) return distance > 6 ? { left: true } : { left: true, jump: true };
  if (!view.crossTick) return { left: true };
  if (!view.landingTick || view.elapsedTicks < view.landingTick + 29) return {};
  return distance > 18 ? { right: true } : { heavy: true };
}

test('a local operator can really change sides, but a vertical jump or a same-side heavy fails', () => {
  const h = fixture('runner::', true);
  const view = play(h, { local: v => localControls(h, v) });
  assert.equal(view.state, 'complete', view.retryCue);
  assert.ok(h.lesson.completion());
  for (const action of [{ jump: true }, { heavy: true }]) {
    const bad = fixture('runner::', true);
    const attempt = play(bad, { local: v => !v.index ? localControls(bad, v) : bad.partner.attack || v.takeoffTick ? {} : action });
    assert.equal(attempt.state, 'retry');
    assert.equal(bad.lesson.completion(), null);
  }
});

test('holding guard locks the old direction and exposes the back to a real hit', () => {
  const h = fixture();
  const view = play(h, { edit: () => ({ guard: true }) });
  assert.equal(view.state, 'retry');
  assert.match(view.retryCue, /contresens/);
  assert.ok(view.crossTick && view.landingTick);
  assert.equal(view.pivotTick, undefined);
  assert.equal(h.player.stats.blocks, 1);
  assert.ok(h.match.events.some(event => event.type === 'hit' && event.side === 'player'));
  assert.equal(h.lesson.completion(), null);
});

test('early or wrong attacks, a missed guard and a late counter fail, a clean restart succeeds', () => {
  for (const edit of [
    () => ({}), () => ({ jump: true }), () => ({ parry: true }),
    (input, view) => view.index === 2 ? { light: true } : input,
    (input, view) => view.index === 3 ? {} : input,
    (input, view) => view.index === 4 ? { heavy: true } : input,
    (input, view) => view.index === 4 ? {} : input
  ]) {
    const h = fixture(), view = play(h, { edit });
    assert.equal(view.state, 'retry');
    assert.ok(view.retryCue);
    assert.equal(h.lesson.completion(), null);
  }
  const restart = fixture();
  assert.equal(restart.match.tick, 0);
  assert.equal(restart.lesson.view().crossTick, undefined);
  assert.equal(play(restart, { delay: 34 }).state, 'complete');
});

test('safe pause during flight preserves the pivot while a suspended strike or dropped step invalidates the attempt', () => {
  const h = fixture();
  play(h, { stop: view => view.takeoffTick });
  pause(h.match, true);
  assert.equal(h.lesson.view().state, 'active');
  pause(h.match, false);
  h.tick({}, {});
  assert.equal(play(h).state, 'complete');
  const interrupted = fixture();
  play(interrupted, { stop: view => view.index === 4 });
  pause(interrupted.match, true);
  assert.equal(interrupted.lesson.view().state, 'retry');
  assert.equal(interrupted.lesson.completion(), null);
  const skipped = fixture();
  step(skipped.match, dt, {}, {});
  assert.equal(skipped.tick().state, 'retry');
});

test('only a live owned proof can extend the local ledger without touching the economy', () => {
  const h = fixture();
  play(h);
  const receipt = h.lesson.completion();
  assert.equal(valid(structuredClone(receipt), h.profile), false);
  assert.equal(valid(receipt, { ...h.profile, unlocked: ['warrior'] }), false);
  assert.equal(persist(begin(h.profile, { playerId: 'warrior' }).state, receipt).applied, false);
  const before = { ...h.profile, advancedTrainingClearedV234: ['whiff-punish', 'guard-pressure'] };
  const saved = persist(before, receipt);
  assert.equal(saved.applied, true);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(saved.state))), {
    ...before, advancedTrainingClearedV234: ['whiff-punish', 'guard-pressure', ID]
  });
  assert.equal(persist(saved.state, receipt).reason, 'already-complete');
  assert.deepEqual(before.advancedTrainingClearedV234, ['whiff-punish', 'guard-pressure']);
  h.leave();
  assert.equal(valid(receipt, h.profile), false);
  assert.equal(h.lesson.completion(), null);
});

test('UI retries the same live proof after a write failure and refuses a stale owner', () => {
  const h = fixture(), view = play(h);
  let profile = h.profile, owner = 'original', writes = 0;
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, activeAdvancedV234: ID, activeAdvancedOwnerV234: owner,
    getProgress: () => profile, getOwnerIdV233: () => owner, canCommit: () => true,
    runtime: { getAdvancedTrainingCompletionV234: h.lesson.completion },
    onCommit(next) { if (++writes === 1) throw Error('quota'); profile = normalize(next); },
    message(text) { this.notice = text; }, render() {}
  });
  assert.equal(ui.persistAdvancedV234(view), false);
  assert.match(ui.notice, /quota/);
  assert.equal(profile.advancedTrainingClearedV234, undefined);
  assert.equal(ui.persistAdvancedV234(view), true);
  assert.equal(ui.persistAdvancedV234(view), true);
  assert.equal(writes, 2);
  assert.deepEqual(profile, { ...h.profile, advancedTrainingClearedV234: [ID] });
  assert.match(board(profile), /data-xt-advanced-card="crossup-defense" data-xt-advanced-state="complete"/);
  owner = 'other';
  assert.equal(ui.persistAdvancedV234(view), false);
  assert.equal(writes, 2);
});
