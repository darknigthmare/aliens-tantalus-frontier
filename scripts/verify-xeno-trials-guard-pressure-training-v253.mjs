import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize,
  completeXenoTrialsPressureTrainingV253 as persist, completeXenoTrialsAdvancedTrainingV234 as bare,
  beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_PRESSURE_ID_V253 as ID, getXenoTrialsAdvancedTrainingConfigV253 as config,
  createXenoTrialsAdvancedTrainingObserverV253 as dispatch, validXenoTrialsPressureCompletionV253 as valid }
  from '../src/xeno-trials-guard-pressure-training-v253.js';
import { renderXenoTrialsAdvancedTrainingBoardV253 as board, readXenoTrialsAdvancedTrainingSelectionV253 as selection }
  from '../src/xeno-trials-guard-pressure-training-ui-v253.js';
import { renderXenoTrialsAdvancedTrainingBoardV252 as previousBoard }
  from '../src/xeno-trials-whiff-punish-training-ui-v252.js';
import { getXenoTrialsAdvancedTrainingConfigV252 as previousConfig }
  from '../src/xeno-trials-whiff-punish-training-v252.js';

const strikes = ['light', 'heavy', 'heavy', 'light', 'heavy'];
function fixture(player0 = 'warrior::', local = false) {
  const profile = normalize(fresh());
  const match = create(config(ID, profile, { player0, pressurePartner: local ? 'local' : 'coach' }));
  const [player, partner] = match.fighters;
  let current = true;
  const lesson = dispatch(ID, match, { isCurrentOwner: () => current });
  function tick(input = {}, second) {
    const taught = lesson.opponentInput(input);
    if (local) assert.equal(taught, undefined);
    step(match, dt, input, second ?? taught ?? {});
    lesson.observe(input, true);
    return lesson.view();
  }
  return { match, player, partner, profile, lesson, tick, leave() { current = false; } };
}

// Read only the visible prompts and both operators' native fighter states.
// No scripted changes of stamina, guard, health or simulation time.
function play(h, { edit, local, stop, reaction = 29 } = {}) {
  let delay = 0;
  for (let n = 0; n < 1600; n++) {
    const info = h.lesson.view();
    if (info.state !== 'active' || stop?.(info)) return info;
    let input = {};
    if (info.cue.includes('MAINTENANT') && ++delay > reaction) {
      delay = 0;
      const kind = info.cue.endsWith('LOURDE') ? 'heavy' : 'light';
      assert.equal(kind, strikes[info.index]);
      input[kind] = true;
    } else if (info.index === 6) input = { guard: true, crouch: true };
    h.tick(edit ? edit(input, info) : input, local?.(info));
  }
  assert.fail('The pressure lesson did not finish in the expected window');
}

test('the live board preserves all twelve V252 workshops and keeps both partner choices independent', () => {
  const profile = normalize(fresh());
  const cards = html => [...html.matchAll(/data-xt-advanced-card="([^"]+)"/g)].map(match => match[1]);
  const previous = cards(previousBoard(profile));
  assert.equal(previous.length, 12);
  assert.deepEqual(cards(board(profile)), [ID, ...previous]);
  for (const id of previous) {
    const old = previousConfig(id, profile);
    assert.deepEqual(config(id, profile), old);
    if (old) assert.ok(dispatch(id, create(old)), id);
  }
  const supplied = { player0: 'runner::', whiffPartner: 'coach', pressurePartner: 'local' };
  assert.deepEqual(selection(supplied), supplied);
  assert.equal(config(ID, profile, supplied).exhibitionV232.controls, 'local');
  assert.equal(config('whiff-punish', profile, supplied).exhibitionV232.controls, 'cpu');
  assert.match(board(profile, supplied), /name="pressurePartner"[^]*value="local" selected>Second opérateur local/);
});

test('only a fresh duel of the same owned starter can produce a pressure certificate', () => {
  const profile = fresh();
  assert.equal(config(ID, begin(profile, { playerId: 'warrior' }).state), null);
  assert.equal(config(ID, { ...profile, unlocked: [] }), null);
  for (const supplied of [null, { player0: 'spitter::' }, { player0: 'arachnoid::green' },
    { opponent0: 'runner::' }, { pressurePartner: 'unknown' }]) assert.equal(config(ID, profile, supplied), null);
  const cfg = config(ID, profile);
  assert.equal(dispatch(ID, create({ ...cfg, practice: true })), null);
  const match = create(cfg);
  step(match, dt, {}, {});
  assert.equal(dispatch(ID, match), null);
  assert.equal(bare(profile, ID).applied, false);
});

for (const player0 of ['warrior::', 'runner::', 'arachnoid::grey', 'arachnoid::purple']) {
  test('native five-hit guard break, recovery and low block · ' + player0, () => {
    const h = fixture(player0);
    const info = play(h);
    assert.equal(info.state, 'complete', info.retryCue);
    assert.equal(info.index, info.objectives.length);
    assert.equal(info.neutralTicks, 24);
    const receipt = h.lesson.completion();
    assert.deepEqual(receipt.contacts.map(row => row.kind), [...strikes, 'low']);
    assert.deepEqual(receipt.contacts.map(row => row.type), ['block', 'block', 'block', 'block', 'guard-break', 'block']);
    assert.equal(new Set(receipt.contacts.map(row => row.attackId)).size, 6);
    assert.ok(receipt.releaseTick > receipt.contacts[4].tick && receipt.releaseTick < receipt.contacts[5].tick);
    assert.equal(h.partner.stats.blocks, 4);
    assert.equal(h.player.stats.blocks, 1);
    assert.equal(h.player.hp, fighter(h.player.id).hp - receipt.contacts[5].damage);
    assert.equal(valid(receipt, h.profile), true);
    assert.equal(valid(structuredClone(receipt), h.profile), false);
    assert.equal(valid(receipt, { ...h.profile, unlocked: [] }), false);
    const before = { ...h.profile, advancedTrainingClearedV234: ['whiff-punish'] };
    const saved = persist(before, receipt);
    assert.equal(saved.applied, true);
    assert.deepEqual(normalize(JSON.parse(JSON.stringify(saved.state))), { ...before, advancedTrainingClearedV234: ['whiff-punish', ID] });
    assert.equal(persist(saved.state, receipt).reason, 'already-complete');
    assert.equal(persist(begin(h.profile, { playerId: 'warrior' }).state, receipt).applied, false);
    assert.deepEqual(before.advancedTrainingClearedV234, ['whiff-punish']);
    h.leave();
    assert.equal(valid(receipt, h.profile), false);
    assert.equal(h.lesson.completion(), null);
  });
}

test('a local operator can defend then retaliate on the ground using ordinary inputs', () => {
  const h = fixture('runner::', true);
  const info = play(h, { local: view => {
    if (view.index < 5) return view.index === 0 && gap(h.player, h.partner) > 12 ? { left: true } : { guard: true };
    if (view.index !== 6 || h.partner.stun || h.partner.attack) return {};
    if (gap(h.player, h.partner) > 36) return { left: true };
    return h.partner.stamina >= 21 ? { crouch: true, light: true } : {};
  } });
  assert.equal(info.state, 'complete', info.retryCue);
  assert.ok(h.lesson.completion());
  const early = fixture('warrior::', true);
  assert.equal(early.tick({}, { heavy: true }).state, 'retry');
  assert.equal(early.lesson.completion(), null);
});

test('ordering, timing, neutral release and the actual low block all matter', () => {
  for (const edit of [
    (input, view) => view.index === 0 && input.light ? { heavy: true } : input,
    (input, view) => view.index === 3 && input.light ? { heavy: true } : input,
    (input, view) => view.index === 5 ? { guard: true } : input,
    (input, view) => view.index === 6 ? { guard: true } : input,
    (input, view) => view.index === 6 ? { crouch: true } : input,
    (input, view) => view.index === 6 ? { light: true } : input
  ]) {
    const h = fixture();
    const info = play(h, { edit });
    assert.equal(info.state, 'retry');
    assert.ok(info.retryCue);
    assert.equal(h.lesson.completion(), null);
  }
  const late = fixture();
  assert.equal(play(late, { reaction: 120 }).state, 'retry');
  const retry = fixture();
  assert.equal(retry.match.tick, 0);
  assert.equal(retry.lesson.view().strikes, 0);
  assert.equal(play(retry, { reaction: 60 }).state, 'complete');
});

test('safe recovery pauses preserve progress, interrupted attacks and lost steps require a new attempt', () => {
  const h = fixture();
  play(h, { stop: info => info.index === 2 });
  pause(h.match, true);
  assert.equal(h.lesson.view().state, 'active');
  assert.equal(h.lesson.view().strikes, 2);
  pause(h.match, false);
  h.tick({}, {}); // Teacher input release at the first resumed tick.
  assert.equal(play(h).state, 'complete');
  const receipt = h.lesson.completion();
  h.lesson.stop();
  assert.equal(persist(h.profile, receipt).applied, false);
  const interrupted = fixture();
  play(interrupted, { stop: info => info.cue === 'CONTACT EN COURS' });
  pause(interrupted.match, true);
  assert.equal(interrupted.lesson.view().state, 'retry');
  assert.equal(interrupted.lesson.completion(), null);
  const skipped = fixture();
  step(skipped.match, dt, {}, {});
  assert.equal(skipped.tick().state, 'retry');
});

test('UI can retry a failed save for the original operator without paying or writing twice', () => {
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
  owner = 'other';
  assert.equal(ui.persistAdvancedV234(view), false);
  assert.equal(writes, 1);
  owner = 'original';
  assert.equal(ui.persistAdvancedV234(view), true);
  assert.equal(ui.persistAdvancedV234(view), true);
  assert.equal(writes, 2);
  assert.deepEqual(profile, { ...h.profile, advancedTrainingClearedV234: [ID] });
  assert.match(board(profile), /data-xt-advanced-card="guard-pressure" data-xt-advanced-state="complete"/);
});
