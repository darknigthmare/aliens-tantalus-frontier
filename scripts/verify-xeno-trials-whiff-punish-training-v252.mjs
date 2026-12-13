import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize,
  completeXenoTrialsWhiffTrainingV252 as persist, completeXenoTrialsAdvancedTrainingV234 as bare,
  beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_WHIFF_ID_V252 as ID, getXenoTrialsAdvancedTrainingConfigV252 as config,
  createXenoTrialsAdvancedTrainingObserverV252 as dispatch, validXenoTrialsWhiffCompletionV252 as valid }
  from '../src/xeno-trials-whiff-punish-training-v252.js';
import { renderXenoTrialsAdvancedTrainingBoardV252 as board, readXenoTrialsAdvancedTrainingSelectionV252 as selection }
  from '../src/xeno-trials-whiff-punish-training-ui-v252.js';
import { renderXenoTrialsAdvancedTrainingBoardV247 as previousBoard }
  from '../src/xeno-trials-projectile-defense-training-ui-v247.js';
import { getXenoTrialsAdvancedTrainingConfigV247 as previousConfig }
  from '../src/xeno-trials-projectile-defense-training-v247.js';

// Real fixed steps, ordinary starting resources and no injection into the match.
// Two-operator runs replace the coach with a second sequence of logical inputs.
function fixture(player0 = 'warrior::', local = false) {
  const profile = normalize(fresh());
  const cfg = config(ID, profile, { player0, whiffPartner: local ? 'local' : 'coach' });
  const match = create(cfg), [player, partner] = match.fighters;
  let current = true;
  const lesson = dispatch(ID, match, { isCurrentOwner: () => current });
  assert.ok(lesson);
  function tick(input = {}, second) {
    const taught = lesson.opponentInput(input);
    if (local) assert.equal(taught, undefined);
    step(match, dt, input, second ?? taught ?? {});
    lesson.observe(input, true);
    return lesson.view();
  }
  return { match, player, partner, profile, lesson, tick, leave() { current = false; } };
}
function simulate(h, action, second, stop = () => false) {
  let start;
  for (let n = 0; n < 700; n++) {
    const info = h.lesson.view();
    if (info.state !== 'active' || stop(info)) return info;
    if (info.heavyStarted) start ??= h.match.tick;
    const input = h.match.tick === start + 9 ? { evade: true }
      : info.index === 2 && h.match.tick >= info.whiffTick + 5 ? { right: true, evade: true }
        : info.index === 3 && h.match.tick === info.returnTick + 8 ? { light: true } : {};
    h.tick(action ? action(input, info) : input, second?.(info));
  }
  assert.fail('Workshop did not resolve in the expected combat window');
}

test('all eleven previous cards and selections survive the live board and dispatcher', () => {
  const profile = normalize(fresh());
  const ids = markup => [...markup.matchAll(/data-xt-advanced-card="([^"]+)"/g)].map(match => match[1]);
  const prior = ids(previousBoard(profile));
  assert.equal(prior.length, 11);
  assert.deepEqual(ids(board(profile)), [ID, ...prior]);
  for (const id of prior) {
    const old = previousConfig(id, profile);
    assert.deepEqual(config(id, profile), old);
    if (old) assert.ok(dispatch(id, create(old)), id);
  }
  const supplied = { player0: 'arachnoid::purple', whiffPartner: 'local', projectileDefenseDummy: 'coach' };
  assert.deepEqual(selection(supplied), supplied);
  assert.match(board(profile, supplied), /value="local" selected>Second opérateur local/);
  assert.equal(config(ID, profile, supplied).exhibitionV232.controls, 'local');
});

test('the mirror requires the same owned starter and rejects incompatible sessions', () => {
  const profile = fresh(), pending = begin(profile, { playerId: 'warrior' }).state;
  assert.equal(config(ID, pending), null);
  assert.equal(config(ID, { ...profile, unlocked: [] }), null);
  for (const supplied of [null, { player0: 'spitter::' }, { player0: 'arachnoid::green' },
    { opponent0: 'runner::' }, { whiffPartner: 'unknown' }]) assert.equal(config(ID, profile, supplied), null);
  const cfg = config(ID, profile);
  assert.equal(dispatch(ID, create({ ...cfg, practice: true })), null);
  const match = create(cfg);
  step(match, dt, {}, {});
  assert.equal(dispatch(ID, match), null);
  assert.equal(bare(profile, ID).applied, false);
});

for (const player0 of ['warrior::', 'runner::', 'arachnoid::grey', 'arachnoid::purple']) {
  test('the mirror misses and is struck in native recovery · ' + player0, () => {
    const h = fixture(player0), before = structuredClone(h.profile);
    const view = simulate(h);
    assert.equal(view.state, 'complete', view.retryCue);
    const receipt = h.lesson.completion(), stats = fighter(h.player.id);
    assert.ok(receipt.startTick < receipt.retreatTick && receipt.retreatTick < receipt.releaseTick
      && receipt.releaseTick < receipt.whiffTick && receipt.whiffTick < receipt.returnTick
      && receipt.returnTick < receipt.strikeTick && receipt.strikeTick < receipt.contactTick);
    assert.equal(h.partner.hp, stats.hp - receipt.damage);
    assert.equal(h.player.hp, stats.hp);
    assert.equal(h.player.stats.hits, 1);
    assert.equal(h.partner.stats.hits, 0);
    assert.equal(h.match.events.filter(row => row.type === 'evade-v207').length, 2);
    assert.equal(h.match.events.find(row => row.type === 'attack' && row.side === 'player').kind, 'advance');
    assert.equal(view.neutralTicks, 24);
    assert.equal(valid(structuredClone(receipt), h.profile), false);
    assert.equal(valid(receipt, { ...h.profile, unlocked: [] }), false);
    const saved = persist(h.profile, receipt);
    assert.equal(saved.applied, true);
    assert.deepEqual(normalize(JSON.parse(JSON.stringify(saved.state))), { ...before, advancedTrainingClearedV234: [ID] });
    assert.equal(persist(saved.state, receipt).reason, 'already-complete');
    assert.equal(persist(begin(h.profile, { playerId: 'warrior' }).state, receipt).applied, false);
    assert.deepEqual(h.profile, before);
    h.leave();
    assert.equal(valid(receipt, h.profile), false);
    assert.equal(h.lesson.completion(), null);
  });
}

test('a second local operator can initiate the exercise, but cannot miss deliberately from outside reach', () => {
  const h = fixture('runner::', true);
  const view = simulate(h, undefined, info => info.heavyStarted ? {} : gap(h.partner, h.player) > 55 ? { left: true } : { heavy: true });
  assert.equal(view.state, 'complete', view.retryCue);
  assert.ok(h.lesson.completion());
  const distant = fixture('runner::', true);
  assert.equal(distant.tick({}, { heavy: true }).state, 'retry');
  assert.equal(distant.lesson.completion(), null);
});

test('guarding, dodging before the cue, missing the return or striking too late cannot certify the lesson', () => {
  for (const strategy of [() => ({ guard: true }), () => ({ evade: true }), () => ({}),
    input => input.light ? {} : input, (input, view) => view.index === 2 ? {} : input,
    (input, view) => view.index === 2 ? { light: true } : input]) {
    const h = fixture();
    const view = simulate(h, strategy);
    assert.equal(view.state, 'retry');
    assert.ok(view.retryCue);
    assert.equal(h.lesson.completion(), null);
    assert.equal(h.lesson.retry(), false);
  }
  const restart = fixture();
  assert.equal(restart.match.tick, 0);
  assert.equal(restart.lesson.view().index, 0);
  assert.equal(simulate(restart).state, 'complete');
});

test('a pause or missed simulation step during the exchange cannot carry evidence across a retry', () => {
  const h = fixture();
  simulate(h, undefined, undefined, info => info.index === 1);
  pause(h.match, true);
  assert.equal(h.lesson.view().state, 'retry');
  pause(h.match, false);
  assert.equal(h.lesson.completion(), null);
  const skipped = fixture();
  step(skipped.match, dt, {}, {});
  assert.equal(skipped.tick().state, 'retry');
  const complete = fixture();
  simulate(complete);
  const receipt = complete.lesson.completion();
  complete.lesson.stop();
  assert.equal(persist(complete.profile, receipt).applied, false);
});
