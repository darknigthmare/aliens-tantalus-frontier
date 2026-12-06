import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  XENO_TRIALS_STEP_V96 as DT } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { hashXenoTrialsReplayStateV232 as digest } from '../src/xeno-trials-replay-v232.js';
import { normalizeXenoTrialsRecordingV209 } from '../src/xeno-trials-practice-v209.js';
import { createXenoTrialsLabSequencesV238 as create, normalizeXenoTrialsLabSequenceBankV238 as normalize,
  loadXenoTrialsLabSequenceBankV238 as load, saveXenoTrialsLabSequenceBankV238 as save,
  getXenoTrialsLabSequenceArchiveStatusV238 as archiveStatus,
  clearBlockedXenoTrialsLabSequenceArchiveV238 as clearBlocked,
  XENO_TRIALS_LAB_SEQUENCE_STORAGE_KEY_V238 as KEY,
  XENO_TRIALS_LAB_SEQUENCE_ACTIONS_V238 as ACTIONS } from '../src/xeno-trials-lab-sequences-v238.js';

// Capture/contact cases use actual native fixed steps, ordinary controls and
// earned HP/gauge changes. Declarative clips in admission/playlist/storage
// cases are explicit logical-input fixtures, never generated combat verdicts.
// Storage quota/owner/focus functions below are declared browser-host doubles.
const copy = value => JSON.parse(JSON.stringify(value));
const clip = (mask = 0, ticks = 24) => normalizeXenoTrialsRecordingV209({ version: 209, runs: [[ticks, mask]] });
const bank = (ownerId = 'lab-a', slots = [null, null, null]) => ({ version: 238, ownerId, slots });
function match() {
  return createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior', matchId: 'practice-sandbox',
    introSeconds: 0, roundSeconds: 180, roundsToWin: 3, seed: 238 });
}
function storage() {
  const values = new Map();
  return { values, failed: false, writes: 0,
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { if (this.failed) throw Error('quota'); this.writes++; values.set(key, value); },
    removeItem(key) { if (this.failed) throw Error('quota'); this.writes++; values.delete(key); } };
}
function fixture(options = {}) {
  const store = storage(), host = { owner: 'lab-a', focused: true }, initial = options.bank || bank();
  const controls = create({ ownerId: 'lab-a', getOwnerId: () => host.owner, canAct: () => host.focused,
    bank: initial, seed: 238, onCommitBank: value => save(store, 'lab-a', value).saved, ...options });
  assert.ok(controls);
  return { controls, store, host, match: match() };
}
function tick(f, input = {}, fallback = {}) {
  const scripted = f.controls.beforeStep(f.match, input);
  stepXenoTrialsMatchV96(f.match, DT, input, scripted === undefined ? fallback : scripted);
  return { accepted: f.controls.afterStep(f.match, input), scripted };
}
function capture(f, count, input = {}) {
  assert.equal(f.controls.startCapture(0), true);
  for (let i = 0; i < count; i++) tick(f, typeof input === 'function' ? input(i) : input);
}

test('bank admission is exact, bounded, owner-specific and detached from V209 input', () => {
  const source = bank('lab-a', [clip(1), null, clip(2)]), normalized = normalize(source, 'lab-a');
  assert.deepEqual(normalized, source); normalized.slots[0].runs[0][1] = 9;
  assert.equal(source.slots[0].runs[0][1], 1);
  for (const mutate of [
    value => { value.version = 237; }, value => { value.ownerId = 'other'; },
    value => { value.slots.push(null); }, value => { delete value.slots[1]; },
    value => { value.extra = true; }, value => { value.slots[0].duration = 99; },
    value => { value.slots[0].runs = [[961, 1]]; }, value => { value.slots[0].runs = [[24, 2 ** 14]]; },
    value => { value.slots[0].runs = [[23, 1]]; }, value => { value.slots[0].unexpected = true; },
  ]) {
    const malformed = copy(source); mutate(malformed); assert.equal(normalize(malformed, 'lab-a'), null);
  }
  assert.equal(normalize(source, 'other'), null); assert.equal(normalize(source, ''), null);
  assert.equal(ACTIONS.length, 14); assert.equal(ACTIONS[4], 'light'); assert.equal(ACTIONS[13], 'signature3');
});

test('a native capture samples only accepted fixed steps and saves the exact canonical input runs', () => {
  const f = fixture(); capture(f, 96, i => i < 48 ? { right: true } : { guard: true });
  assert.equal(f.controls.stopCapture(), true);
  assert.equal(f.controls.view().readyTicks, 96); assert.equal(f.controls.view().readySource, 'capture');
  assert.equal(f.controls.getBank().slots[0], null, 'a ready clip is not an adopted save');
  assert.equal(f.controls.commitCapture(), true);
  assert.deepEqual(load(f.store, 'lab-a').bank.slots[0].runs, [[48, 2], [48, 8]]);
  assert.equal(f.controls.view().state, 'idle'); assert.equal(f.store.writes, 1);
  assert.ok(f.match.fighters[0].x > 330, 'ordinary native movement really occurred');
});

test('native pause and focus/menu time add no phantom capture samples', () => {
  const f = fixture(); capture(f, 12, { right: true });
  setXenoTrialsPausedV96(f.match, true); const tickBefore = f.match.tick;
  for (let i = 0; i < 20; i++) assert.equal(tick(f, { light: true }).accepted, false);
  assert.equal(f.match.tick, tickBefore); assert.equal(f.controls.view().captureTicks, 12);
  f.host.focused = false; f.controls.suspend();
  assert.equal(f.controls.beforeStep(f.match, { heavy: true }), undefined);
  assert.equal(f.controls.afterStep(f.match, { heavy: true }), false);
  f.host.focused = true; setXenoTrialsPausedV96(f.match, false);
  for (let i = 0; i < 12; i++) tick(f);
  assert.equal(f.controls.stopCapture(), true); assert.equal(f.controls.view().readyTicks, 24);
});

test('repeated reads of the same pending step cannot double-sample or change a match', () => {
  const f = fixture(); assert.ok(f.controls.startCapture(0)); const before = digest(f.match);
  assert.equal(f.controls.beforeStep(f.match, { jump: true }), undefined);
  assert.equal(f.controls.beforeStep(f.match, { jump: true }), undefined);
  assert.equal(digest(f.match), before);
  stepXenoTrialsMatchV96(f.match, DT, { jump: true }, {});
  assert.equal(f.controls.afterStep(f.match, { jump: true }), true);
  assert.equal(f.controls.afterStep(f.match, { jump: true }), false);
  assert.equal(f.controls.view().captureTicks, 1);
});

test('an omitted or relabelled native step invalidates a discontinuous capture', () => {
  for (const differentInput of [false, true]) {
    const f = fixture(); assert.ok(f.controls.startCapture(0));
    f.controls.beforeStep(f.match, { right: true });
    stepXenoTrialsMatchV96(f.match, DT, { right: true }, {});
    if (!differentInput) stepXenoTrialsMatchV96(f.match, DT, {}, {});
    assert.equal(f.controls.afterStep(f.match, differentInput ? {} : { right: true }), false);
    assert.equal(f.controls.view().state, 'idle'); assert.equal(f.controls.view().error, 'step-unmatched');
    assert.equal(f.controls.commitCapture(), false); assert.equal(f.store.writes, 0);
  }
});

test('too-short capture is rejected and the eight-second bound finishes exactly once', () => {
  const short = fixture(); capture(short, 23); assert.equal(short.controls.stopCapture(), false);
  assert.equal(short.controls.view().error, 'capture-too-short'); assert.equal(short.store.writes, 0);
  const full = fixture(); capture(full, 960);
  assert.equal(full.controls.view().state, 'ready'); assert.equal(full.controls.view().readyTicks, 960);
  for (let i = 0; i < 10; i++) tick(full);
  assert.equal(full.controls.view().readyTicks, 960);
  assert.equal(full.controls.commitCapture(), true); assert.equal(load(full.store, 'lab-a').bank.slots[0].duration, 960);
});

test('a recorded physical approach and heavy plays back as an earned native opponent contact', () => {
  const source = fixture(), targetHp = source.match.fighters[1].hp; assert.ok(source.controls.startCapture(0));
  let budget = 500;
  while (getXenoTrialsBodyGapV105(source.match.fighters[0], source.match.fighters[1], 1) > 10 && budget-- > 0)
    tick(source, { right: true });
  assert.ok(budget > 0); tick(source); tick(source, { heavy: true });
  for (let i = 0; i < 100; i++) tick(source);
  assert.ok(source.match.fighters[1].hp < targetHp);
  assert.ok(source.match.fighters[0].superMeterV148 > 0, 'the recording earns its own native meter');
  assert.ok(source.controls.stopCapture()); assert.ok(source.controls.commitCapture());
  const f = fixture({ bank: source.controls.getBank() }); assert.ok(f.controls.startPlayback({ mode: 'slot', slot: 0 }));
  const hp = f.match.fighters[0].hp, total = f.controls.getBank().slots[0].duration + 1;
  for (let i = 0; i < total; i++) tick(f);
  assert.ok(f.match.fighters[0].hp < hp);
  assert.ok(f.match.fighters[1].superMeterV148 > 0);
  assert.ok(f.match.events.some(row => row.type === 'attack' && row.side === 'opponent' && row.kind === 'heavy'));
  assert.ok(f.match.events.some(row => row.type === 'hit' && row.attacker === 'opponent'));
  assert.equal(f.controls.view().loops, 1);
});

test('a capture finalized by a real native terminal KO stays ready and can still be saved', () => {
  const f = fixture();
  f.match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior', matchId: 'practice-sandbox',
    introSeconds: 0, roundSeconds: 180, roundsToWin: 1, seed: 238, rulesV119: { initialHp: 1 } });
  assert.ok(f.controls.startCapture(1)); let budget = 500;
  while (getXenoTrialsBodyGapV105(f.match.fighters[0], f.match.fighters[1], 1) > 10 && budget-- > 0)
    tick(f, { right: true });
  assert.ok(budget > 0); tick(f); tick(f, { heavy: true });
  while (f.match.phase !== 'match-over' && budget-- > 0) tick(f);
  assert.ok(budget > 0); assert.equal(f.match.result.winner, 'player');
  assert.equal(f.controls.view().state, 'ready'); assert.ok(f.controls.view().readyTicks >= 24);
  assert.ok(f.controls.commitCapture()); assert.ok(load(f.store, 'lab-a').bank.slots[1]);
  assert.equal(f.controls.view().rewardEligible, false);
});

test('each loop has one actual neutral step and held attacks cannot skip the native rearm gate', () => {
  const f = fixture({ bank: bank('lab-a', [clip(16), null, null]) });
  assert.ok(f.controls.startPlayback({ mode: 'slot', slot: 0 }));
  const outputs = [];
  for (let i = 0; i < 51; i++) outputs.push(tick(f).scripted);
  assert.deepEqual(outputs[0], {}); assert.deepEqual(outputs[25], {}); assert.deepEqual(outputs[50], {});
  for (const index of [1, 24, 26, 49]) assert.equal(outputs[index].light, true);
  assert.equal(f.controls.view().loops, 2);
  const attacks = f.match.events.filter(row => row.type === 'attack' && row.side === 'opponent');
  assert.ok(attacks.length <= 2, 'the coordinator cannot invent a new held-edge attack every tick');
});

test('ordered playback skips empty slots and mirrors horizontal commands only', () => {
  const f = fixture({ bank: bank('lab-a', [clip(1), null, clip(2 + 4 + 8)]) });
  assert.ok(f.controls.startPlayback({ mode: 'ordered' }));
  const outputs = [];
  for (let i = 0; i < 51; i++) outputs.push(tick(f).scripted);
  assert.equal(outputs[1].right, true); assert.equal(outputs[1].left, false);
  assert.equal(outputs[26].left, true); assert.equal(outputs[26].right, false);
  assert.equal(outputs[26].jump, true); assert.equal(outputs[26].guard, true);
  assert.equal(f.controls.view().playingSlot, 0);
});

test('random playback is repeatable with its own seed and does not consume the engine RNG', () => {
  const value = bank('lab-a', [clip(8), clip(4), clip(256)]);
  const a = fixture({ bank: value, seed: 238 }), b = fixture({ bank: value, seed: 238 });
  assert.ok(a.controls.startPlayback({ mode: 'random' })); assert.ok(b.controls.startPlayback({ mode: 'random' }));
  const chosen = new Set();
  for (let i = 0; i < 750; i++) {
    const before = digest(a.match), input = a.controls.beforeStep(a.match, {});
    assert.equal(digest(a.match), before, 'choosing a slot does not write the match RNG or another simulation field');
    const other = b.controls.beforeStep(b.match, {}); assert.deepEqual(other, input);
    chosen.add(a.controls.view().playingSlot);
    stepXenoTrialsMatchV96(a.match, DT, {}, input); stepXenoTrialsMatchV96(b.match, DT, {}, other);
    assert.ok(a.controls.afterStep(a.match, {})); assert.ok(b.controls.afterStep(b.match, {}));
  }
  assert.ok(chosen.size >= 2); assert.equal(digest(a.match), digest(b.match));
  assert.ok(a.controls.reset()); assert.ok(a.controls.startPlayback({ mode: 'random' }));
  assert.deepEqual(a.controls.beforeStep(a.match, {}), {});
});

test('suspend adds an accepted release before resuming the same clip position', () => {
  const f = fixture({ bank: bank('lab-a', [clip(2), null, null]) });
  assert.ok(f.controls.startPlayback({ mode: 'slot', slot: 0 }));
  for (let i = 0; i < 9; i++) tick(f);
  const cursor = f.controls.view().playbackTick;
  f.controls.suspend(); setXenoTrialsPausedV96(f.match, true);
  for (let i = 0; i < 4; i++) tick(f);
  assert.equal(f.controls.view().playbackTick, cursor);
  setXenoTrialsPausedV96(f.match, false);
  assert.deepEqual(tick(f).scripted, {}); assert.equal(f.controls.view().playbackTick, cursor);
  assert.equal(tick(f).scripted.left, true); assert.equal(f.controls.view().playbackTick, cursor + 1);
});

test('native single-frame steps advance a loaded loop while paused menu time does not', () => {
  const f = fixture({ bank: bank('lab-a', [clip(8), null, null]) });
  setXenoTrialsPausedV96(f.match, true); assert.ok(f.controls.startPlayback({ mode: 'slot' }));
  for (let i = 0; i < 10; i++) tick(f);
  assert.equal(f.controls.view().playbackTick, 0);
  for (let i = 0; i < 4; i++) {
    setXenoTrialsPausedV96(f.match, false); assert.ok(tick(f).accepted); setXenoTrialsPausedV96(f.match, true);
  }
  assert.equal(f.match.tick, 4); assert.equal(f.controls.view().playbackTick, 3);
});

test('historical recording import is explicit and never replaces or mutates the V209 source', () => {
  const legacy = clip(8), original = JSON.stringify(legacy), f = fixture({ legacyRecording: legacy });
  f.store.values.set('campaign-profile', JSON.stringify({ practiceRecordingV209: legacy }));
  const oldBytes = f.store.values.get('campaign-profile');
  assert.equal(f.controls.view().legacyAvailable, true); assert.deepEqual(f.controls.getBank().slots, [null, null, null]);
  assert.ok(f.controls.importLegacy(2)); assert.equal(f.controls.view().readySource, 'legacy');
  assert.equal(f.controls.getBank().slots[2], null);
  assert.ok(f.controls.commitCapture()); assert.deepEqual(load(f.store, 'lab-a').bank.slots[2], legacy);
  assert.equal(JSON.stringify(legacy), original); assert.equal(f.store.values.get('campaign-profile'), oldBytes);
});

test('quota refusal retains both the old bank and the ready native clip for a real retry', () => {
  const f = fixture({ bank: bank('lab-a', [clip(8), null, null]) });
  assert.ok(save(f.store, 'lab-a', f.controls.getBank()).saved); const old = f.store.values.get(KEY);
  capture(f, 24, { light: true }); assert.ok(f.controls.stopCapture()); f.store.failed = true;
  assert.equal(f.controls.commitCapture(), false); assert.equal(f.controls.view().state, 'ready');
  assert.equal(f.store.values.get(KEY), old); assert.equal(f.controls.getBank().slots[0].runs[0][1], 8);
  f.store.failed = false; assert.ok(f.controls.commitCapture());
  assert.equal(load(f.store, 'lab-a').bank.slots[0].runs[0][1], 16); assert.equal(f.controls.view().state, 'idle');
});

test('malformed or oversize archives remain byte-for-byte untouched by captures and saves', () => {
  for (const raw of ['not-json', '{"version":237,"banks":[]}', 'x'.repeat(196609),
    JSON.stringify({ version: 238, banks: [bank('lab-a'), bank('lab-a')] })]) {
    const f = fixture(); f.store.values.set(KEY, raw); assert.equal(load(f.store, 'lab-a').reason, 'archive-invalid');
    capture(f, 24); assert.ok(f.controls.stopCapture()); assert.equal(f.controls.commitCapture(), false);
    assert.equal(f.controls.view().state, 'ready'); assert.equal(f.store.values.get(KEY), raw); assert.equal(f.store.writes, 0);
  }
});

test('bounded owners keep their own clips and a fifth owner cannot evict any bank', () => {
  const store = storage();
  for (const owner of ['lab-a', 'lab-b', 'lab-c', 'lab-d'])
    assert.ok(save(store, owner, bank(owner, [clip(8), null, null])).saved);
  const old = store.values.get(KEY);
  assert.equal(save(store, 'lab-e', bank('lab-e', [clip(4), null, null])).reason, 'archive-full'); assert.equal(store.values.get(KEY), old);
  assert.deepEqual(load(store, 'lab-b').bank.slots[0], clip(8));
  assert.equal(load(store, 'lab-e').reason, 'bank-missing');
  assert.equal(save(store, 'other', bank('lab-a')).reason, 'bank-invalid'); assert.equal(store.values.get(KEY), old);
});

test('clearing the last owned cell frees capacity without evicting any other profile', () => {
  const store = storage();
  for (const owner of ['lab-a', 'lab-b', 'lab-c', 'lab-d'])
    assert.ok(save(store, owner, bank(owner, [clip(8), null, null])).saved);
  const otherBank = load(store, 'lab-b').bank;
  const controls = create({ ownerId: 'lab-a', bank: load(store, 'lab-a').bank,
    onCommitBank: value => save(store, 'lab-a', value).saved });
  assert.ok(controls.clearSlot(0)); assert.equal(load(store, 'lab-a').reason, 'bank-missing');
  assert.deepEqual(load(store, 'lab-b').bank, otherBank); assert.equal(archiveStatus(store).owners, 3);
  assert.ok(save(store, 'lab-e', bank('lab-e', [clip(4), null, null])).saved);
  assert.equal(archiveStatus(store).owners, 4);
});

test('archive status distinguishes empty, valid, blocked and unavailable memories without writing', () => {
  const store = storage(); assert.deepEqual(archiveStatus(store), {
    version: 238, status: 'empty', reason: null, owners: 0, canClear: false,
  });
  assert.ok(save(store, 'lab-a', bank('lab-a', [clip(8), null, null])).saved);
  const writes = store.writes;
  assert.equal(archiveStatus(store).status, 'ready'); assert.equal(archiveStatus(store).owners, 1);
  assert.equal(store.writes, writes);
  store.values.set(KEY, 'corrupt archive'); const blocked = archiveStatus(store);
  assert.equal(blocked.status, 'blocked'); assert.equal(blocked.canClear, true); assert.equal(blocked.owners, null);
  const unavailable = archiveStatus({ getItem() { throw Error('blocked storage'); } });
  assert.equal(unavailable.status, 'unavailable'); assert.equal(unavailable.canClear, false);
});

test('only an explicit blocked-archive deletion clears the one local sequence key', () => {
  const store = storage(); store.values.set(KEY, 'unreadable bank');
  store.values.set('campaign-profile', 'campaign bytes'); store.values.set('practiceRecordingV209', 'legacy bytes');
  store.values.set('atf:xeno-trials:replays:v232', 'replay bytes');
  assert.deepEqual(clearBlocked(store), { cleared: true, reason: null });
  assert.equal(store.values.has(KEY), false); assert.equal(store.values.get('campaign-profile'), 'campaign bytes');
  assert.equal(store.values.get('practiceRecordingV209'), 'legacy bytes');
  assert.equal(store.values.get('atf:xeno-trials:replays:v232'), 'replay bytes');
  assert.equal(store.writes, 1); assert.equal(archiveStatus(store).status, 'empty');
  assert.ok(save(store, 'lab-a', bank('lab-a', [clip(8), null, null])).saved);
});

test('failed, stale, empty and valid deletion requests preserve every current sequence byte', () => {
  const store = storage(); store.values.set(KEY, 'blocked earlier'); assert.equal(archiveStatus(store).canClear, true);
  assert.ok(save(storage(), 'lab-a', bank()).saved);
  const current = JSON.stringify({ version: 238, banks: [bank('lab-a', [clip(8), null, null])] });
  store.values.set(KEY, current);
  assert.equal(clearBlocked(store).reason, 'archive-not-blocked'); assert.equal(store.values.get(KEY), current);
  store.values.set(KEY, 'corrupt current'); store.failed = true;
  assert.equal(clearBlocked(store).reason, 'storage-unavailable'); assert.equal(store.values.get(KEY), 'corrupt current');
  const empty = storage(); assert.equal(clearBlocked(empty).reason, 'archive-not-blocked'); assert.equal(empty.writes, 0);
  assert.equal(clearBlocked({ getItem() { throw Error('denied'); } }).reason, 'storage-unavailable');
});

test('changing owner revokes capture, playback and later persistence without crossing profiles', () => {
  const f = fixture({ legacyRecording: clip(8) }); capture(f, 24); assert.ok(f.controls.stopCapture());
  f.host.owner = 'lab-b'; assert.equal(f.controls.commitCapture(), false); assert.equal(f.controls.view().enabled, false);
  assert.equal(f.controls.getBank(), null); assert.deepEqual(f.controls.view().slots, []); assert.equal(f.store.writes, 0);
  f.host.owner = 'lab-a'; assert.equal(f.controls.importLegacy(0), false, 'a revoked runtime cannot resume after a profile round trip');
  const p = fixture({ bank: bank('lab-a', [clip(8), null, null]) }); assert.ok(p.controls.startPlayback());
  tick(p); p.host.owner = 'other'; assert.equal(p.controls.beforeStep(p.match, {}), undefined);
  assert.equal(p.controls.afterStep(p.match, {}), false); assert.equal(p.controls.view().state, 'unavailable');
});

test('clear is explicit, quota-safe, owner-scoped and cannot discard a ready capture', () => {
  const f = fixture({ bank: bank('lab-a', [clip(8), null, clip(4)]) });
  assert.ok(save(f.store, 'lab-a', f.controls.getBank()).saved);
  f.store.failed = true; const old = f.store.values.get(KEY);
  assert.equal(f.controls.clearSlot(0), false); assert.equal(f.store.values.get(KEY), old);
  f.store.failed = false; assert.ok(f.controls.clearSlot(0));
  assert.equal(load(f.store, 'lab-a').bank.slots[0], null); assert.ok(load(f.store, 'lab-a').bank.slots[2]);
  capture(f, 24); assert.ok(f.controls.stopCapture()); assert.equal(f.controls.clearSlot(2), false);
  assert.ok(f.controls.getBank().slots[2]);
});

test('reload resets transient positions, modes and RNG but retains all saved input banks', () => {
  const f = fixture({ bank: bank('lab-a', [clip(8), null, clip(4)]) });
  assert.ok(save(f.store, 'lab-a', f.controls.getBank()).saved);
  assert.ok(f.controls.startPlayback({ mode: 'random' }));
  for (let i = 0; i < 65; i++) tick(f);
  assert.ok(f.controls.view().loops > 0); f.controls.stop();
  const next = create({ ownerId: 'lab-a', bank: load(f.store, 'lab-a').bank });
  assert.equal(next.view().state, 'idle'); assert.equal(next.view().playbackTick, 0); assert.equal(next.view().loops, 0);
  assert.deepEqual(next.getBank(), load(f.store, 'lab-a').bank);
});

test('detached views, stopped sessions, malformed commands and throwing storage fail closed', () => {
  const f = fixture({ bank: bank('lab-a', [clip(8), null, null]) });
  const observed = f.controls.view(); observed.slots[0].ticks = 999; assert.equal(f.controls.view().slots[0].ticks, 24);
  for (const bad of [-1, 3, '0', null, false, NaN]) assert.equal(f.controls.startCapture(bad), false);
  for (const bad of [null, false, { mode: null }, { mode: 'random', slot: 3 }, { mode: 'cpu' }, { extra: true }])
    assert.equal(f.controls.startPlayback(bad), false);
  f.controls.stop(); const before = digest(f.match);
  assert.equal(f.controls.startCapture(0), false); assert.equal(f.controls.startPlayback(), false);
  assert.equal(f.controls.beforeStep(f.match), undefined); assert.equal(f.controls.afterStep(f.match), false);
  assert.equal(f.controls.view().state, 'stopped'); assert.equal(digest(f.match), before); assert.equal(f.store.writes, 0);
  const failed = { getItem() { throw Error('blocked'); } };
  assert.equal(load(failed, 'lab-a').reason, 'storage-unavailable');
  assert.equal(save(failed, 'lab-a', bank()).reason, 'storage-unavailable');
  assert.equal(create({ ownerId: 'bad owner' }), null); assert.equal(create({ ownerId: 'lab-a', seed: false }), null);
});
