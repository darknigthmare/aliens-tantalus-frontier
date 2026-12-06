import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_FIGHTERS_V96 as FIGHTERS } from '../src/xeno-trials-data-v96.js';
import { buildExhibitionConfigV232 } from '../src/xeno-trials-exhibition-ui-v232.js';
import { buildExhibitionConfigV233, renderXenoTrialsExhibitionFormV233,
  readXenoTrialsExhibitionSelectionV233 } from '../src/xeno-trials-exhibition-ui-v233.js';
import { getXenoTrialsAssistProfilesV233 } from '../src/xeno-trials-assist-profiles-v233.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232, verifyXenoTrialsReplayV232 } from '../src/xeno-trials-replay-v232.js';
import { drawXenoTrialsClashV233 } from '../src/xeno-trials-exhibition-presentation-v233.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { SaveSystem } from '../src/save.js';
import { createXenoTrialsTournamentSessionV233, beginXenoTrialsTournamentBoutV233,
  saveXenoTrialsTournamentSessionV233, loadXenoTrialsTournamentSessionV233 } from '../src/xeno-trials-tournament-v233.js';

const base = { mode: 'tag', controls: 'local', assists: true, player0: 'warrior::', player1: 'runner::',
  opponent0: 'runner::', opponent1: 'warrior::', stageId: 'containment-deck', difficulty: 'normal',
  roundsToWin: 2, roundSeconds: 99, seed: 233 };

test('unextended preparations retain the exact V232 engine configuration', () => {
  const profile = createXenoTrialsProgressV96();
  for (const mode of ['duel', 'tag']) for (const controls of ['cpu', 'local']) {
    const selection = { ...base, mode, controls, assists: mode === 'tag' };
    assert.deepEqual(buildExhibitionConfigV233(selection, profile), buildExhibitionConfigV232(selection, profile));
  }
});

test('support choices belong to the reserve native kit and never confer an unowned identity', () => {
  const profile = createXenoTrialsProgressV96(), before = JSON.stringify(profile);
  assert.equal(buildExhibitionConfigV233({ ...base, assistPlayer: 'special' }, profile), null);
  assert.equal(buildExhibitionConfigV233({ ...base, assistPlayer: 'invented' }, profile), null);
  const ranged = FIGHTERS.find(fighter => !fighter.variants.length && getXenoTrialsAssistProfilesV233(fighter).some(p => p.id === 'special'));
  assert.ok(ranged);
  const selection = { ...base, player1: ranged.id + '::', assistPlayer: 'special', assistOpponent: 'heavy' };
  assert.equal(buildExhibitionConfigV233(selection, profile), null);
  const fixture = { ...profile, unlocked: [...profile.unlocked, ranged.id] };
  const config = buildExhibitionConfigV233(selection, fixture);
  assert.deepEqual(config.exhibitionV232.assistProfilesV233, { player: 'special', opponent: 'heavy' });
  assert.equal(JSON.stringify(profile), before);
});

test('new optional protocols are canonical and recordable through native calls', () => {
  const profile = createXenoTrialsProgressV96();
  for (const controls of ['local', 'cpu']) for (const clash of ['off', 'timing', 'auto']) {
    const config = buildExhibitionConfigV233({ ...base, controls, clash, assistPlayer: 'heavy' }, profile);
    const match = createXenoTrialsMatchV96(config), recorder = createXenoTrialsReplayRecorderV232(match);
    assert.ok(recorder); assert.deepEqual(match.config.exhibitionV232, config.exhibitionV232);
    for (let i = 0; i < 12; i++) {
      const opponent = controls === 'local' ? {} : null;
      recorder.beforeStep(match, 1 / 120, {}, opponent);
      stepXenoTrialsMatchV96(match, 1 / 120, {}, opponent); recorder.afterStep(match);
    }
    const record = recorder.finish(match); assert.ok(record);
    assert.equal(verifyXenoTrialsReplayV232(record).valid, true);
    assert.equal(match.clashV233 !== undefined, clash !== 'off');
  }
  assert.equal(buildExhibitionConfigV233({ ...base, clash: 'unknown' }, profile), null);
});

test('preparation offers only native reserve profiles and keeps original instructions in the submenu', () => {
  const profile = createXenoTrialsProgressV96();
  const html = renderXenoTrialsExhibitionFormV233(profile, { ...base, assistPlayer: 'heavy', clash: 'timing' });
  assert.match(html, /data-xt-exhibition="assistPlayer"/);
  assert.match(html, /value="heavy" selected/); assert.match(html, /35 unités/);
  assert.match(html, /value="timing" selected/); assert.ok(!html.includes('value="special"'));
  const fields = Object.fromEntries(Object.entries({ ...base, assistPlayer: 'heavy', clash: 'auto' }).map(([key, value]) =>
    [key, { value, checked: value === true }]));
  const form = { querySelector: selector => fields[selector.match(/="([^"]+)"/)[1]] };
  assert.deepEqual(readXenoTrialsExhibitionSelectionV233(form), { ...base, assistPlayer: 'heavy', clash: 'auto' });
});

test('confrontation instrument draws only while active and never edits its native view', () => {
  const calls = [], ctx = new Proxy({}, { get: (object, key) => key in object ? object[key] : (...args) => calls.push([key, ...args]),
    set: (object, key, value) => (object[key] = value, true) });
  assert.equal(drawXenoTrialsClashV233(ctx, { active: false }), null); assert.equal(calls.length, 0);
  const view = { active: true, phase: 'response', mode: 'timing', elapsedTicks: 96, cueTicks: 36,
    responseTicks: 120, targetTick: 96, responses: { player: { status: 'accepted' }, opponent: null } };
  const before = JSON.stringify(view), receipt = drawXenoTrialsClashV233(ctx, view);
  assert.equal(JSON.stringify(view), before); assert.equal(receipt.channels.length, 2);
  assert.ok(calls.some(([method]) => method === 'fillText'));
});

function tournamentUiFixture() {
  const profile = createXenoTrialsProgressV96(), ownerId = 'campaign:ui-test';
  const data = new Map(), storage = { fail: false, getItem: key => data.get(key) ?? null,
    setItem(key, value) { if (this.fail) throw Error('quota'); data.set(key, value); } };
  const session = createXenoTrialsTournamentSessionV233({ playerId: 'warrior', playerVariant: null,
    stageIds: ['containment-deck'], seed: 233, difficulty: 'easy', roundsToWin: 1, roundSeconds: 30, record: true }, profile, { ownerId });
  const run = beginXenoTrialsTournamentBoutV233(session, profile, { ownerId });
  assert.equal(saveXenoTrialsTournamentSessionV233(storage, run.session, profile, { ownerId }).saved, true);
  const match = createXenoTrialsMatchV96(run.config);
  // Declared KO-only fixture isolates UI persistence, not contact/CPU gameplay;
  // real three-bout wins are covered by the native tournament suite.
  match.fighters[1].hp = 0; stepXenoTrialsMatchV96(match, 1 / 120, {}, {}); assert.ok(match.result);
  const elements = new Map(), controls = [{ disabled: false }];
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, getProgress: () => profile, getOwnerIdV233: () => ownerId, canCommit: () => true,
    replayStorageV232: () => storage, isRunning: () => false, selectionStep: 'tournament',
    render() {}, message(text) { this.notice = text; },
    el(key) { if (!elements.has(key)) elements.set(key, { hidden: true, textContent: '', innerHTML: '',
      append(text) { this.textContent += text; }, querySelectorAll: () => controls }); return elements.get(key); }
  });
  return { ui, storage, profile, run, result: match.result, ownerId, controls };
}

test('a terminal tournament UI write failure keeps a visible retry and cannot discard or duplicate the result', () => {
  const { ui, storage, profile, run, result, ownerId, controls } = tournamentUiFixture();
  const before = JSON.stringify(profile); storage.fail = true;
  assert.equal(ui.finishTournamentV233({ run, ownerId }, result), true);
  assert.ok(ui.unsavedTournamentV233); assert.equal(ui.el('tournament-retry').hidden, false);
  ui.renderTournamentsV233(); assert.match(ui.el('tournament-panel').innerHTML, /data-xt-tournament-retry/);
  assert.equal(controls[0].disabled, true);
  assert.equal(ui.changeTournamentV233(run.session.id, 'delete'), false);
  assert.equal(ui.retryTournamentSaveV233(), false); assert.ok(ui.unsavedTournamentV233);
  storage.fail = false; assert.equal(ui.retryTournamentSaveV233(), true);
  assert.equal(ui.unsavedTournamentV233, null);
  const saved = loadXenoTrialsTournamentSessionV233(storage, run.session.id, profile, { ownerId });
  assert.equal(saved.results.length, 1); assert.equal(ui.retryTournamentSaveV233(), false);
  assert.equal(JSON.stringify(profile), before);
});

test('a profile owner change cannot publish an in-memory tournament result to the replacement owner', () => {
  const { ui, storage, run, result, ownerId } = tournamentUiFixture();
  storage.fail = true; ui.finishTournamentV233({ run, ownerId }, result);
  storage.fail = false; ui.getOwnerIdV233 = () => 'campaign:replacement';
  assert.equal(ui.retryTournamentSaveV233(), false);
  assert.equal(ui.finishTournamentV233({ run, ownerId }, result), false);
  assert.ok(ui.unsavedTournamentV233);
});

const tournamentFields = { player: 'warrior::', stage0: 'containment-deck', stage1: '', stage2: '',
  seed: '233', difficulty: 'easy', roundsToWin: '1', roundSeconds: '30', record: true };

test('creating a tournament anchors an empty real campaign timeline before its separate bracket and survives reload', () => {
  const { ui, storage } = tournamentUiFixture(), save = new SaveSystem(storage);
  save.load(1); assert.equal(save.readSlotV78(1).status, 'empty');
  const before = JSON.stringify(normalizeXenoTrialsProgressV96(save.data.xenoTrialsV96)), timeline = save.data.createdAt;
  ui.getProgress = () => save.data.xenoTrialsV96;
  ui.getOwnerIdV233 = () => `${save.profile}:${save.data.createdAt}`;
  let anchors = 0;
  ui.ensureTournamentOwnerV233 = () => {
    if (save.readSlotV78(save.profile).status === 'empty') { save.commit(); anchors++; }
    return true;
  };
  assert.equal(ui.createTournamentV233(tournamentFields), true);
  assert.equal(anchors, 1); assert.equal(save.readSlotV78(1).status, 'ready');
  assert.equal(JSON.stringify(normalizeXenoTrialsProgressV96(save.data.xenoTrialsV96)), before);
  const reloaded = new SaveSystem(storage); reloaded.load(1);
  assert.equal(reloaded.data.createdAt, timeline);
  assert.equal(JSON.stringify(normalizeXenoTrialsProgressV96(reloaded.data.xenoTrialsV96)), before);
  ui.getProgress = () => reloaded.data.xenoTrialsV96;
  ui.getOwnerIdV233 = () => `${reloaded.profile}:${reloaded.data.createdAt}`;
  ui.renderTournamentsV233();
  assert.match(ui.el('tournament-panel').innerHTML, /data-xt-tournament-start=/);
  assert.equal(ui.createTournamentV233({ ...tournamentFields, seed: '234' }), true);
  assert.equal(anchors, 1);
});

test('an unsuccessful owner anchor cannot leave a bracket attached to an ephemeral campaign', () => {
  const { ui, storage } = tournamentUiFixture();
  ui.ensureTournamentOwnerV233 = () => { throw Error('campaign storage unavailable'); };
  const before = storage.getItem('atf:xeno-trials:tournaments:v233');
  assert.equal(ui.createTournamentV233(tournamentFields), false);
  assert.equal(storage.getItem('atf:xeno-trials:tournaments:v233'), before);
  ui.ensureTournamentOwnerV233 = () => false;
  assert.equal(ui.createTournamentV233(tournamentFields), false);
  assert.equal(storage.getItem('atf:xeno-trials:tournaments:v233'), before);
});
