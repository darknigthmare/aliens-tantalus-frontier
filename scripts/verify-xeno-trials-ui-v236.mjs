import test from 'node:test';
import assert from 'node:assert/strict';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232 } from '../src/xeno-trials-replay-v232.js';
import { buildXenoTrialsCoopConfigV235 } from '../src/xeno-trials-coop-ui-v235.js';
import { loadXenoTrialsCoopCheckpointV236, XENO_TRIALS_COOP_CHECKPOINT_STORAGE_KEY_V236 as KEY } from '../src/xeno-trials-coop-checkpoint-v236.js';
import { buildExhibitionConfigV233 } from '../src/xeno-trials-exhibition-ui-v233.js';
import { buildExhibitionConfigV236, renderXenoTrialsExhibitionFormV236 } from '../src/xeno-trials-exhibition-ui-v236.js';
import { renderXenoTrialsCoopFormV236 } from '../src/xeno-trials-coop-ui-v236.js';

const copy = value => JSON.parse(JSON.stringify(value));
function checkpointRecord(profile, seed = 236) {
  const config = buildXenoTrialsCoopConfigV235({ player: 'warrior::', partner: 'runner::', protocolId: 'xth180-incoming-1', seed }, profile);
  assert.ok(config);
  const match = createXenoTrialsMatchV96(config), recorder = createXenoTrialsReplayRecorderV232(match);
  for (let i = 0; i < 48; i++) {
    const a = i < 12 ? { right: true } : {}, b = i < 12 ? { left: true } : {};
    recorder.beforeStep(match, 1 / 120, a, b); stepXenoTrialsMatchV96(match, 1 / 120, a, b); recorder.afterStep(match);
  }
  assert.equal(setXenoTrialsPausedV96(match, true), true); recorder.recordPause(match, true);
  return recorder.capture();
}
function fixture() {
  // Declared DOM/storage/owner doubles for UI transaction tests. The checkpoint
  // itself is earned by two logical input streams in the native engine above.
  const state = { owner: 'ui236-a', allowed: true, commits: 0, launches: [], calls: [], focused: null };
  const profile = createXenoTrialsProgressV96(), values = new Map(), elements = new Map();
  const storage = { failed: false, getItem: k => values.get(k) ?? null,
    setItem(k, v) { if (this.failed) throw Error('quota'); values.set(k, v); } };
  function el(key) {
    if (!elements.has(key)) elements.set(key, { hidden: true, textContent: '', innerHTML: '', scrollTop: 0,
      setAttribute(k, v) { this[k] = v; }, focus() { state.focused = key; }, querySelector() { return el('status'); } });
    return elements.get(key);
  }
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, generation: 3, coopOwnerV236: state.owner, selectionStep: 'coop',
    el, root: {}, canCommit: () => state.allowed, getOwnerIdV233: () => state.owner,
    state: () => copy(profile), getProgress: () => profile, isRunning: () => false,
    replayStorageV232: () => storage, renderCoopV236() { state.calls.push('render'); },
    onCommit() { state.commits++; }, launch(...args) { state.launches.push(args); return true; },
  });
  return { ui, state, profile, storage, values, el };
}
const teamSelection = { mode: 'tag', controls: 'local', assists: true, player0: 'warrior::', player1: 'runner::',
  opponent0: 'runner::', opponent1: 'warrior::', seed: 236, roundsToWin: 1, roundSeconds: 60,
  stageId: 'containment-deck', difficulty: 'normal' };

test('duo opt-in keeps unextended exhibition bytes and admits only a local assisted tag match', () => {
  const profile = createXenoTrialsProgressV96();
  assert.deepEqual(buildExhibitionConfigV236(teamSelection, profile), buildExhibitionConfigV233(teamSelection, profile));
  const config = buildExhibitionConfigV236({ ...teamSelection, duo: true }, profile);
  assert.equal(config?.exhibitionV232.duoV236, true);
  for (const mutation of [{ mode: 'duel' }, { controls: 'cpu' }, { assists: false }, { duo: 'true' }, { duo: 1 }])
    assert.equal(buildExhibitionConfigV236({ ...teamSelection, duo: true, ...mutation }, profile), null);
});
test('duo form explains both members and disables the choice outside local assisted tag', () => {
  const profile = createXenoTrialsProgressV96();
  const html = renderXenoTrialsExhibitionFormV236(profile, { ...teamSelection, duo: true });
  assert.match(html, /data-xt-exhibition="duo" checked>/); assert.match(html, /deux membres paient leur propre jauge/);
  for (const mutation of [{ mode: 'duel' }, { controls: 'cpu' }, { assists: false }])
    assert.match(renderXenoTrialsExhibitionFormV236(profile, { ...teamSelection, duo: true, ...mutation }), /data-xt-exhibition="duo" disabled>/);
});
test('pause save stores a verified local co-op memory without a campaign transaction', () => {
  const f = fixture(), before = copy(f.profile), record = checkpointRecord(f.profile);
  assert.equal(f.ui.persistCoopV236(record, f.state.owner, 3), true);
  assert.ok(loadXenoTrialsCoopCheckpointV236(f.storage, f.state.owner, f.profile).checkpoint);
  assert.equal(f.state.commits, 0); assert.deepEqual(f.profile, before);
  assert.match(f.el('coop-save-status').textContent, /LIAISON CONSERVÉE/);
});
test('stale owner, generation, permission and pending-ticket callbacks cannot replace a co-op memory', () => {
  for (const mutate of [f => { f.state.owner = 'ui236-b'; }, f => { f.ui.generation++; },
    f => { f.state.allowed = false; }, f => { f.profile.pending = { id: 'paid-ticket' }; }, f => { f.ui.active = false; }]) {
    const f = fixture(), record = checkpointRecord(f.profile); mutate(f);
    assert.equal(f.ui.persistCoopV236(record, 'ui236-a', 3), false); assert.equal(f.values.size, 0); assert.equal(f.state.commits, 0);
  }
});
test('quota failure preserves the previous checkpoint and offers retry', () => {
  const f = fixture(), record = checkpointRecord(f.profile); assert.equal(f.ui.persistCoopV236(record, f.state.owner, 3), true);
  const before = f.values.get(KEY); f.storage.failed = true;
  assert.equal(f.ui.persistCoopV236(record, f.state.owner, 3), false); assert.equal(f.values.get(KEY), before);
  assert.match(f.el('coop-save-status').textContent, /Réessayez/); assert.equal(f.state.commits, 0);
});
test('resume launches the stored config and envelope only from the current free co-op panel', () => {
  const f = fixture(), record = checkpointRecord(f.profile); f.ui.persistCoopV236(record, f.state.owner, 3);
  assert.equal(f.ui.resumeCoopV236({ type: 'click' }), true);
  const args = f.state.launches[0]; assert.deepEqual(args[0], record.config); assert.equal(args[8].ownerId, f.state.owner);
  f.ui.selectionStep = 'exhibition'; assert.equal(f.ui.resumeCoopV236(), false); assert.equal(f.state.launches.length, 1);
  f.ui.selectionStep = 'coop'; f.state.owner = 'another-owner'; assert.equal(f.ui.resumeCoopV236(), false); assert.equal(f.state.launches.length, 1);
});
test('forget failure retains memory and explicit successful removal touches no campaign data', () => {
  const f = fixture(), before = copy(f.profile), record = checkpointRecord(f.profile); f.ui.persistCoopV236(record, f.state.owner, 3);
  f.storage.failed = true; assert.equal(f.ui.forgetCoopV236(), false); assert.ok(loadXenoTrialsCoopCheckpointV236(f.storage, f.state.owner, f.profile).checkpoint);
  f.storage.failed = false; assert.equal(f.ui.forgetCoopV236(), true);
  assert.equal(loadXenoTrialsCoopCheckpointV236(f.storage, f.state.owner, f.profile).checkpoint, null);
  assert.deepEqual(f.profile, before); assert.equal(f.state.commits, 0);
});
test('co-op preparation labels unavailable source memory without an enabled Resume', () => {
  const profile = createXenoTrialsProgressV96();
  const html = renderXenoTrialsCoopFormV236(profile, {}, { reason: 'checkpoint-source' });
  assert.match(html, /autre version de MIRE/); assert.match(html, /data-xt-coop-resume disabled/);
  assert.match(html, /data-xt-coop-forget>/); assert.doesNotMatch(html, /Une sortie recommence/);
});
test('finishing a new session preserves old-source or subsequently replaced memory and removes only its own saved ID', () => {
  const f = fixture(), record = checkpointRecord(f.profile); f.ui.persistCoopV236(record, f.state.owner, 3);
  const archive = JSON.parse(f.values.get(KEY)); archive.checkpoints[0].replay.sourceHash = '0'.repeat(64);
  f.values.set(KEY, JSON.stringify(archive)); const oldBytes = f.values.get(KEY);
  assert.equal(f.ui.clearFinishedCoopV236(f.state.owner, record.id), false); assert.equal(f.values.get(KEY), oldBytes);
  f.values.delete(KEY); f.ui.persistCoopV236(record, f.state.owner, 3);
  const newer = checkpointRecord(f.profile, 237); f.ui.persistCoopV236(newer, f.state.owner, 3);
  assert.equal(f.ui.clearFinishedCoopV236(f.state.owner, record.id), false);
  assert.equal(loadXenoTrialsCoopCheckpointV236(f.storage, f.state.owner, f.profile).checkpoint.replay.id, newer.id);
  assert.equal(f.ui.clearFinishedCoopV236(f.state.owner, newer.id), true);
  assert.equal(loadXenoTrialsCoopCheckpointV236(f.storage, f.state.owner, f.profile).checkpoint, null);
});
test('laboratory submenu owns its modal label and returns focus to its pause entry', () => {
  const f = fixture(); f.ui.runtime = { getState: () => ({ labV236: { paused: true } }) };
  assert.equal(f.ui.setLabControlsV236(true), true);
  assert.equal(f.el('pause-main').hidden, true); assert.equal(f.el('controls').hidden, true); assert.equal(f.el('lab-controls').hidden, false);
  assert.equal(f.el('pause-overlay')['aria-labelledby'], 'xt-lab-title-v236'); assert.equal(f.state.focused, 'lab-back');
  f.ui.selectionStep = 'combat'; assert.equal(f.ui.canEditLabV236(), true); f.state.allowed = false; assert.equal(f.ui.canEditLabV236(), false);
  assert.equal(f.ui.setLabControlsV236(false), true); assert.equal(f.state.focused, 'lab-open'); assert.equal(f.el('lab-controls').hidden, true);
});
test('laboratory cannot open for an ordinary duel or unpaused session', () => {
  for (const snapshot of [{}, { labV236: { paused: false } }]) {
    const f = fixture(); f.ui.runtime = { getState: () => snapshot };
    assert.equal(f.ui.setLabControlsV236(true), false); assert.equal(f.state.focused, null);
  }
});
