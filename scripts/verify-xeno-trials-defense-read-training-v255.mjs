import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, XENO_TRIALS_STEP_V96 as dt } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_FIGHTERS_V96 as fighters, getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize,
  completeXenoTrialsDefenseReadTrainingV255 as certify, completeXenoTrialsAdvancedTrainingV234 as bare,
  beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { XENO_TRIALS_DEFENSE_READ_ID_V255 as ID, getXenoTrialsDefenseReadCatalogV255 as catalog,
  getXenoTrialsAdvancedTrainingConfigV255 as config, createXenoTrialsAdvancedTrainingObserverV255 as dispatch,
  validXenoTrialsDefenseReadCompletionV255 as valid } from '../src/xeno-trials-defense-read-training-v255.js';
import { renderXenoTrialsAdvancedTrainingBoardV255 as board, readXenoTrialsAdvancedTrainingSelectionV255 as selection }
  from '../src/xeno-trials-defense-read-training-ui-v255.js';
import { renderXenoTrialsAdvancedTrainingBoardV254 as previousBoard } from '../src/xeno-trials-crossup-defense-training-ui-v254.js';
import { getXenoTrialsAdvancedTrainingConfigV254 as previousConfig } from '../src/xeno-trials-crossup-defense-training-v254.js';

// Only the roster sweep grants rights. The harness never sets a position,
// posture, cooldown, clock, event, meter or hit. Both operators use inputs.
const full = normalize({ ...fresh(), unlocked: fighters.map(row => row.id) });
const mirrors = catalog(full);
function fixture({ profile = normalize(fresh()), readFighter, local = false, language = 'fr' } = {}) {
  const cfg = config(ID, profile, { readFighter, readPartner: local ? 'local' : 'coach' });
  const match = create(cfg), [player, partner] = match.fighters;
  let current = true;
  const lesson = dispatch(ID, match, { language, isCurrentOwner: () => current });
  assert.ok(lesson);
  function tick(input = {}, other) {
    const coached = lesson.opponentInput(input);
    if (local) assert.equal(coached, undefined);
    step(match, dt, input, other ?? coached ?? {});
    lesson.observe(input, true);
    return lesson.view();
  }
  return { match, player, partner, profile, lesson, tick, leave() { current = false; } };
}

function play(h, { push = false, delay = 20, edit, local, stop } = {}) {
  let apex;
  for (let i = 0; i < 1300; i++) {
    const v = h.lesson.view();
    if (v.state !== 'active' || stop?.(v)) return v;
    if (v.intercept) apex ??= v.elapsedTicks;
    const input = push && v.elapsedTicks < 40 ? { right: true }
      : v.signal === 'low' && v.elapsedTicks - v.signalTick >= 24 ? { crouch: true, light: true }
        : v.intercept && v.elapsedTicks - apex >= delay ? { antiAir: true }
          : v.index === 4 ? { guard: true, crouch: true } : {};
    h.tick(edit ? edit(input, v) : input, local?.(v));
  }
  assert.fail('Defense read did not resolve');
}

test('fifteen cards, bilingual selection, older assignments and dispatch preserved', () => {
  const p = fresh(), cards = html => Array.from(html.matchAll(/data-xt-advanced-card="([^"]+)"/g), m => m[1]);
  const prior = cards(previousBoard(p));
  assert.equal(prior.length, 14);
  assert.deepEqual(cards(board(p)), [ID, ...prior]);
  for (const id of prior) {
    const cfg = config(id, p);
    assert.deepEqual(cfg, previousConfig(id, p));
    if (cfg) assert.ok(dispatch(id, create(cfg)), id);
  }
  assert.deepEqual(catalog(p).map(row => row.value), ['warrior::', 'runner::', 'arachnoid::grey', 'arachnoid::purple']);
  const supplied = { readFighter: 'arachnoid::purple', readPartner: 'local', crossupFighter: 'runner::', player0: 'warrior::' };
  assert.deepEqual(selection(supplied), supplied);
  assert.match(board(p, supplied), /Lire la sortie · Spécimen/);
  assert.match(board(p, supplied, 'en'), /Read the escape · Specimen/);
  assert.match(board(p, supplied, 'en'), /value="local" selected>Local second operator/);
  const cfg = config(ID, p, supplied);
  assert.equal(cfg.exhibitionV232.controls, 'local');
  assert.deepEqual(cfg.exhibitionV232.playerTeam, [{ id: 'arachnoid', variant: 'purple' }]);
  assert.deepEqual(cfg.exhibitionV232.playerTeam, cfg.exhibitionV232.opponentTeam);
  assert.equal(config('crossup-defense', p, supplied).playerId, 'runner');
});

test('invalid selections, incompatible bodies, pending tickets and altered rules cannot certify', () => {
  const p = fresh();
  for (const invalid of [null, { readPartner: 'none' }, { readFighter: 'runner::purple' },
    { readFighter: 'spitter::' }, { opponent0: 'runner::' }]) assert.equal(config(ID, p, invalid), null);
  assert.equal(config(ID, full, { readFighter: 'defender::' }), null);
  assert.match(board({ unlocked: ['defender'] }), /data-xt-advanced-start="defense-read" disabled/);
  assert.equal(config(ID, begin(p, { playerId: 'warrior' }).state), null);
  const cfg = config(ID, p);
  assert.equal(dispatch(ID, create({ ...cfg, practice: true })), null);
  const started = create(cfg);
  step(started, dt, {}, {});
  assert.equal(dispatch(ID, started), null);
  assert.equal(bare(p, ID).applied, false);
});

for (const push of [false, true]) {
  test('both postures, a low counter and release for every jumping mirror · ' + (push ? 'approach' : 'wait'), () => {
    assert.equal(new Set(mirrors.map(row => row.id)).size, 198);
    assert.equal(mirrors.length, 199);
    for (const row of mirrors) {
      const h = fixture({ profile: full, readFighter: row.value });
      const view = play(h, { push, delay: push ? 14 : 28 });
      assert.equal(view.state, 'complete', row.value + ' ' + view.retryCue);
      assert.equal(view.index, view.objectives.length);
      assert.equal(view.neutralTicks, 24);
      const proof = h.lesson.completion(), [first, second, counter] = proof.contacts;
      assert.ok(valid(proof, full));
      assert.equal(proof.variant, row.variant);
      assert.deepEqual(proof.contacts.map(hit => hit.kind), push ? ['anti-air', 'low', 'low'] : ['low', 'anti-air', 'low']);
      assert.deepEqual(proof.contacts.map(hit => hit.type), ['hit', 'hit', 'block']);
      for (const hit of [first, second]) {
        assert.ok(hit.signalTick < hit.startTick && hit.startTick < hit.hitTick);
        assert.equal(hit.targetHeight > 0, hit.kind === 'anti-air');
      }
      assert.ok(first.hitTick < second.signalTick && second.hitTick < counter.startTick);
      assert.equal(h.player.hp, fighter(row.id).hp - counter.damage);
      assert.equal(h.partner.hp, fighter(row.id).hp - first.damage - second.damage);
      assert.equal(h.match.events.filter(row => row.type === 'attack').length, 3);
    }
  });
}

function localControls(h, jumpFirst, repeat = false) {
  return v => {
    if (v.releaseRequired || h.partner.attack) return {};
    if (gap(h.player, h.partner) > 12) return { left: true };
    if (v.index === 4) return { crouch: true, light: true };
    const jump = v.index === 0 || repeat ? jumpFirst : !jumpFirst;
    return jump ? { jump: true } : { guard: true };
  };
}

test('a second operator can choose either order, repeating a posture or dropping guard denies the mark', () => {
  for (const first of [true, false]) {
    const h = fixture({ local: true });
    const result = play(h, { local: localControls(h, first) });
    assert.equal(result.state, 'complete', result.retryCue);
    assert.equal(result.coach, false);
    assert.equal(h.lesson.completion().contacts[0].kind, first ? 'anti-air' : 'low');
    const duplicate = fixture({ local: true });
    assert.match(play(duplicate, { local: localControls(duplicate, first, true) }).retryCue, /répétée/);
    assert.equal(duplicate.lesson.completion(), null);
  }
  const dropped = fixture({ local: true });
  const guard = localControls(dropped, false);
  assert.match(play(dropped, { local: v => dropped.player.attack ? {} : guard(v) }).retryCue, /tenir la garde/);
});

test('wrong read, early attack, missed jump and standing guard yield specific feedback and no proof', () => {
  for (const [edit, expected] of [
    [() => ({ light: true }), /Trop tôt/],
    [(input, v) => v.signal === 'low' ? { heavy: true } : input, /Frappez en basse/],
    [(input, v) => v.signal === 'anti-air' ? { light: true } : input, /anti-air/],
    [(input, v) => v.signal === 'anti-air' ? {} : input, /Saut terminé/],
    [(input, v) => v.index === 4 ? { guard: true } : input, /Riposte passée/],
    [() => ({}), /Trop tard/]
  ]) {
    const h = fixture();
    const view = play(h, { edit });
    assert.equal(view.state, 'retry');
    assert.match(view.retryCue, expected);
    assert.equal(h.lesson.completion(), null);
  }
  const h = fixture({ language: 'en' });
  assert.equal(h.lesson.view().title, 'Read the escape');
  assert.match(play(h, { edit: () => ({ light: true }) }).retryCue, /Too early/);
  assert.equal(play(fixture()).state, 'complete');
});

test('pause between exchanges is safe, interrupted contacts and skipped ticks invalidate the attempt', () => {
  const h = fixture();
  play(h, { stop: v => v.index === 1 });
  pause(h.match, true);
  assert.equal(h.lesson.view().state, 'active');
  pause(h.match, false);
  assert.equal(play(h).state, 'complete');
  const interrupted = fixture();
  play(interrupted, { stop: () => interrupted.player.attack });
  pause(interrupted.match, true);
  assert.equal(interrupted.lesson.view().state, 'retry');
  assert.equal(interrupted.lesson.completion(), null);
  const lost = fixture();
  step(lost.match, dt, {}, {});
  assert.equal(lost.tick().state, 'retry');
});

test('a live proof preserves previous marks and all unrelated data, and may be retried after storage failure', () => {
  const h = fixture({ readFighter: 'runner::' }), result = play(h), proof = h.lesson.completion();
  assert.equal(valid(structuredClone(proof), h.profile), false);
  assert.equal(valid(proof, { ...h.profile, unlocked: ['warrior'] }), false);
  assert.equal(certify(begin(h.profile, { playerId: 'warrior' }).state, proof).applied, false);
  const before = { ...h.profile, advancedTrainingClearedV234: ['whiff-punish', 'crossup-defense'] };
  let profile = before, writes = 0, owner = 'first';
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, activeAdvancedV234: ID, activeAdvancedOwnerV234: owner,
    getProgress: () => profile, getOwnerIdV233: () => owner, canCommit: () => true,
    runtime: { getAdvancedTrainingCompletionV234: h.lesson.completion },
    onCommit(next) { if (++writes === 1) throw Error('quota'); profile = normalize(JSON.parse(JSON.stringify(next))); },
    message(text) { this.notice = text; }, render() {}
  });
  assert.equal(ui.persistAdvancedV234(result), false);
  assert.match(ui.notice, /quota/);
  assert.equal(profile, before);
  assert.equal(ui.persistAdvancedV234(result), true);
  assert.equal(ui.persistAdvancedV234(result), true);
  assert.equal(writes, 2);
  assert.deepEqual(profile, { ...before, advancedTrainingClearedV234: ['whiff-punish', 'crossup-defense', ID] });
  assert.match(board(profile), /data-xt-advanced-card="defense-read" data-xt-advanced-state="complete"/);
  owner = 'other';
  assert.equal(ui.persistAdvancedV234(result), false);
  h.leave();
  assert.equal(valid(proof, h.profile), false);
  assert.equal(h.lesson.completion(), null);
});
