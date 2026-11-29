import test from 'node:test';
import assert from 'node:assert/strict';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  XENO_TRIALS_REPLAY_STORAGE_KEY_V232 as REPLAY_KEY } from '../src/xeno-trials-replay-v232.js';
import { buildExhibitionConfigV236 } from '../src/xeno-trials-exhibition-ui-v236.js';
import { buildExhibitionConfigV237, readXenoTrialsExhibitionSelectionV237, renderXenoTrialsExhibitionFormV237 } from '../src/xeno-trials-exhibition-ui-v237.js';
import { createXenoTrialsArchiveMapV234,
  loadXenoTrialsArchiveMapV234, XENO_TRIALS_ARCHIVE_MAP_STORAGE_KEY_V234 as MAP_KEY } from '../src/xeno-trials-archive-map-v234.js';

const copy = value => JSON.parse(JSON.stringify(value));
const selection = { mode: 'duel', controls: 'local', assists: false, player0: 'warrior::', opponent0: 'runner::',
  stageId: 'containment-deck', difficulty: 'normal', roundsToWin: 1, roundSeconds: 60, seed: 237, record: true };
function sourceReplay() {
  const match = createXenoTrialsMatchV96(buildExhibitionConfigV237(selection, createXenoTrialsProgressV96()));
  const recorder = createXenoTrialsReplayRecorderV232(match);
  for (let i = 0; i < 300; i++) {
    const a = i < 48 ? { right: true } : {}, b = i < 48 ? { left: true } : {};
    assert.ok(recorder.beforeStep(match, 1 / 120, a, b)); stepXenoTrialsMatchV96(match, 1 / 120, a, b); assert.ok(recorder.afterStep(match));
  }
  return recorder.finish();
}
function fixture() {
  // UI transactions use declared DOM, save-owner and storage doubles. The
  // source replay above is produced only by two native logical input streams.
  // Archive proofs below are explicit historical-save fixtures, not CPU wins.
  const state = { owner: 'ui237-a', allowed: true, commits: 0, launches: [], failEnsure: false, renders: 0, running: false };
  const profile = normalizeXenoTrialsProgressV96({ ...createXenoTrialsProgressV96(), practiceClearedV207: ['distance', 'guard'] });
  const values = new Map(), elements = new Map();
  const storage = { failed: false, writes: 0, getItem: k => values.get(k) ?? null,
    setItem(k, v) { if (this.failed) throw Error('quota'); this.writes++; values.set(k, v); },
    removeItem(k) { if (this.failed) throw Error('quota'); this.writes++; values.delete(k); } };
  const el = key => {
    if (!elements.has(key)) elements.set(key, { hidden: true, innerHTML: '', textContent: '', focus() {}, scrollIntoView() {}, querySelector() { return el('status'); } });
    return elements.get(key);
  };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, selectionStep: 'combat', root: { querySelector: () => null }, el,
    canCommit: () => state.allowed, getOwnerIdV233: () => state.owner, state: () => copy(profile),
    replayStorageV232: () => storage, ensureTournamentOwnerV233: () => !state.failEnsure,
    onCommit() { state.commits++; }, isRunning: () => state.running,
    launch(...args) { state.launches.push(args); return true; },
    renderArchivesV234() { state.renders++; }, renderExhibitionsV232() { state.renders++; }, message(value) { state.message = value; },
  });
  ui.archiveStateV234 = createXenoTrialsArchiveMapV234({ ownerId: state.owner });
  return { ui, state, profile, storage, values, el };
}
function replayFixture() {
  const f = fixture(), record = sourceReplay(), viewer = createXenoTrialsReplayPlayerV232(record);
  assert.equal(viewer.seek(137), true);
  let snapshot = { ...viewer.getState(), paused: true };
  f.ui.runtime = { getState: () => copy(snapshot) };
  f.ui.activeReplayV237 = { record, ownerId: f.state.owner };
  return { ...f, record, viewer, snapshot, setSnapshot(value) { snapshot = value; } };
}

test('airborne option preserves every unextended exhibition configuration byte', () => {
  const p = createXenoTrialsProgressV96();
  for (const clash of ['off', 'timing', 'auto']) {
    assert.deepEqual(buildExhibitionConfigV237({ ...selection, clash }, p), buildExhibitionConfigV236({ ...selection, clash }, p));
    if (clash !== 'off') assert.equal(buildExhibitionConfigV237({ ...selection, clash, airHeavy: true }, p).exhibitionV232.clashV233.airHeavyV237, true);
  }
  assert.equal(buildExhibitionConfigV237({ ...selection, clash: 'off', airHeavy: true }, p), null);
  for (const value of ['true', 1, null, []]) assert.equal(buildExhibitionConfigV237({ ...selection, clash: 'timing', airHeavy: value }, p), null);
});
test('airborne checkbox reads checked and is unavailable while confrontation is disabled', () => {
  assert.equal(readXenoTrialsExhibitionSelectionV237({ querySelector(selector) {
    return selector === '[data-xt-exhibition="airHeavy"]' ? { checked: true, value: 'false' } : null;
  } }).airHeavy, true);
  const profile = createXenoTrialsProgressV96();
  assert.match(renderXenoTrialsExhibitionFormV237(profile, { ...selection, clash: 'off', airHeavy: true }), /data-xt-exhibition="airHeavy" disabled/);
  assert.match(renderXenoTrialsExhibitionFormV237(profile, { ...selection, clash: 'auto', airHeavy: true }), /data-xt-exhibition="airHeavy" checked/);
});
test('takeover sends the exact selected native replay operation without modifying its source or campaign', () => {
  const f = replayFixture(), before = JSON.stringify(f.record), profile = copy(f.profile), digest = f.viewer.getDigest();
  assert.equal(f.ui.canTakeoverReplayV237(), true); assert.equal(f.ui.takeoverReplayV237({ type: 'click' }), true);
  const args = f.state.launches[0]; assert.deepEqual(args[0], f.record.config);
  assert.deepEqual(args[9], { replay: f.record, position: 137, ownerId: f.state.owner });
  assert.equal(JSON.stringify(f.record), before); assert.deepEqual(f.profile, profile); assert.equal(f.state.commits, 0); assert.equal(f.viewer.getDigest(), digest);
});
test('read-only owner changes and paid tickets cannot request a training takeover', () => {
  for (const mutation of [f => { f.state.owner = 'ui237-b'; }, f => { f.state.allowed = false; },
    f => { f.profile.pending = { id: 'paid-ticket' }; }, f => { f.ui.active = false; }, f => { f.ui.selectionStep = 'exhibition'; }]) {
    const f = replayFixture(); mutation(f); assert.equal(f.ui.canTakeoverReplayV237(), false); assert.equal(f.ui.takeoverReplayV237(), false); assert.equal(f.state.launches.length, 0);
  }
});
test('takeover UI excludes terminal points, unpaused playback, Clash, teams and unowned identities', () => {
  for (const mutation of [s => { s.phase = 'round-over'; }, s => { s.phase = 'match-over'; }, s => { s.paused = false; },
    s => { s.config.exhibitionV232.clashV233 = { mode: 'auto' }; }, s => { s.config.exhibitionV232.mode = 'tag'; },
    s => { s.fighters[0].hp = 0; }, s => { s.fighters[1].id = 'queen'; }, s => { delete s.replayV232; }]) {
    const f = replayFixture(), value = copy(f.snapshot); mutation(value); f.setSnapshot(value);
    assert.equal(f.ui.takeoverReplayV237(), false); assert.equal(f.state.launches.length, 0);
  }
});
test('Repeat retains the original training point and rejects a subsequently switched owner', () => {
  const f = replayFixture(), context = { replay: f.record, position: 137, ownerId: f.state.owner };
  f.ui.takeoverContextV237 = context;
  assert.equal(f.ui.repeatTakeoverV237({ type: 'click' }), true); assert.equal(f.state.launches[0][9], context);
  f.state.owner = 'other'; assert.equal(f.ui.repeatTakeoverV237(), false); assert.equal(f.state.launches.length, 1);
});
test('physical archive selection is adopted only after its owner-scoped storage accepts the transaction', () => {
  const f = fixture(), before = copy(f.profile); f.ui.selectionStep = 'archive-walk';
  assert.equal(f.ui.archiveWalkActionV237('claim', 'xam234-orientation'), true);
  assert.equal(f.ui.archiveWalkActionV237('select', 'xam234-garde'), true);
  const saved = loadXenoTrialsArchiveMapV234(f.storage, f.profile, { ownerId: f.state.owner });
  assert.equal(saved.selectedId, 'xam234-garde'); assert.deepEqual(saved.claims, ['xam234-orientation']);
  assert.deepEqual(f.profile, before); assert.equal(f.state.commits, 0); assert.equal(f.storage.writes, 2);
});
test('a failed doorway write preserves the old map, fragment and campaign data for a real retry', () => {
  const f = fixture(); f.ui.selectionStep = 'archive-walk'; f.ui.archiveWalkActionV237('claim', 'xam234-orientation');
  const before = copy(f.ui.archiveStateV234), bytes = f.values.get(MAP_KEY); f.storage.failed = true;
  assert.equal(f.ui.archiveWalkActionV237('select', 'xam234-garde'), false); assert.deepEqual(f.ui.archiveStateV234, before); assert.equal(f.values.get(MAP_KEY), bytes);
  assert.match(f.state.message, /Réessayez/); f.storage.failed = false;
  assert.equal(f.ui.archiveWalkActionV237('select', 'xam234-garde'), true); assert.equal(f.ui.archiveStateV234.selectedId, 'xam234-garde'); assert.equal(f.state.commits, 0);
});
test('archive claims refuse quota and owner changes without exposing an uncommitted fragment', () => {
  for (const mutate of [f => { f.storage.failed = true; }, f => { f.state.owner = 'ui237-b'; }, f => { f.state.failEnsure = true; },
    f => { f.state.allowed = false; }, f => { f.profile.pending = { id: 'ticket' }; }, f => { f.ui.archivePendingV234 = {}; }]) {
    const f = fixture(); f.ui.selectionStep = 'archive-walk'; const before = copy(f.ui.archiveStateV234); mutate(f);
    assert.equal(f.ui.archiveWalkActionV237('claim', 'xam234-orientation'), false); assert.deepEqual(f.ui.archiveStateV234, before); assert.equal(f.storage.writes, 0);
  }
});
test('already collected fragments do not cause a second write or any campaign grant', () => {
  const f = fixture(); f.ui.selectionStep = 'archive-walk'; assert.equal(f.ui.archiveWalkActionV237('claim', 'xam234-orientation'), true);
  const before = f.values.get(MAP_KEY); assert.equal(f.ui.archiveWalkActionV237('claim', 'xam234-orientation'), false);
  assert.equal(f.storage.writes, 1); assert.equal(f.values.get(MAP_KEY), before); assert.equal(f.state.commits, 0);
});
test('ordinary archive controls cannot drive a hidden walking session', () => {
  const f = fixture(); f.ui.selectionStep = 'archives'; assert.equal(f.ui.archiveWalkActionV237('claim', 'xam234-orientation'), false);
  f.ui.selectionStep = 'archive-walk'; assert.equal(f.ui.archiveWalkActionV237('invented', 'xam234-orientation'), false); assert.equal(f.storage.writes, 0);
});
test('only an explicit allowed library action may erase blocked replay bytes, leaving campaign and other local memories untouched', () => {
  const f = fixture(), before = copy(f.profile); f.ui.selectionStep = 'exhibition';
  f.values.set(REPLAY_KEY, 'unreadable retained archive'); f.values.set('unrelated-coop-key', 'retained co-op');
  assert.equal(f.ui.clearBlockedReplaysV237(), true); assert.equal(f.values.has(REPLAY_KEY), false);
  assert.equal(f.values.get('unrelated-coop-key'), 'retained co-op'); assert.deepEqual(f.profile, before); assert.equal(f.state.commits, 0); assert.equal(f.state.renders, 1);
});
test('failed, stale and disallowed archive clear actions never erase the currently stored bytes', () => {
  for (const mutate of [f => { f.storage.failed = true; }, f => { f.state.allowed = false; }, f => { f.state.running = true; },
    f => { f.ui.selectionStep = 'combat'; }, f => { f.profile.pending = { id: 'paid' }; }]) {
    const f = fixture(); f.ui.selectionStep = 'exhibition'; f.values.set(REPLAY_KEY, 'old retained data'); mutate(f);
    assert.equal(f.ui.clearBlockedReplaysV237(), false); assert.equal(f.values.get(REPLAY_KEY), 'old retained data'); assert.equal(f.storage.writes, 0);
  }
  const f = fixture(); f.ui.selectionStep = 'exhibition'; const record = sourceReplay();
  const current = JSON.stringify({ version: 232, replays: [record] }); f.values.set(REPLAY_KEY, current);
  assert.equal(f.ui.clearBlockedReplaysV237(), false); assert.equal(f.values.get(REPLAY_KEY), current); assert.equal(f.storage.writes, 0);
});
