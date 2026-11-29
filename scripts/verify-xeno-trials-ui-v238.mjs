import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { createXenoTrialsArchiveMapV234 } from '../src/xeno-trials-archive-map-v234.js';
import { loadXenoTrialsLabSequenceBankV238, XENO_TRIALS_LAB_SEQUENCE_STORAGE_KEY_V238 as KEY } from '../src/xeno-trials-lab-sequences-v238.js';

const copy = value => JSON.parse(JSON.stringify(value));
const OWNER = 'ui238-profile-a';

// Declared host fixtures: DOM/listeners, RAF time, Canvas draw spies and image
// decoding dimensions, quota refusals and explicitly corrupt/repaired archive
// bytes. UI.launch constructs the real runtime, controller and
// native simulation. No live HP, resources, positions, outcomes, chapter clears
// or runtime callback is injected. Separate projection-only cases below name
// their synthetic view explicitly. The historical 24-tick input clip is also
// an explicit initial recording fixture, not a newly played recording.
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({ addEventListener(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn);
  }, removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
  emit(type, fields = {}) {
    const event = { type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; },
      stopPropagation() {}, ...fields };
    for (const fn of [...listeners.get(type) || []]) fn(event);
    return event;
  }, count() { return [...listeners.values()].reduce((sum, list) => sum + list.size, 0); } }, extra);
}
function dimensions(path) {
  try {
    const data = readFileSync(new URL('..' + path, import.meta.url));
    if (data.subarray(1, 4).toString() === 'PNG')
      return { naturalWidth: data.readUInt32BE(16), naturalHeight: data.readUInt32BE(20) };
  } catch {}
  return { naturalWidth: 1024, naturalHeight: 1024 };
}
function fixture({ legacyRecording, labArchive } = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, querySelectorAll: () => [], documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), elements = new Map(), values = new Map();
  if (labArchive !== undefined) values.set(KEY, labArchive);
  let serial = 0, now = 0;
  const requestAnimationFrame = callback => { queue.set(++serial, callback); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
  { get: (target, key) => target[key] ?? (() => {}) });
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, document,
    navigator: { getGamepads: () => [] },
    Image: class { set src(path) { Object.assign(this, dimensions(path), { complete: true }); queueMicrotask(() => this.onload?.()); } } });
  document.defaultView = window;
  const element = extra => emitter({ tagName: 'DIV', hidden: true, disabled: false, value: '',
    textContent: '', innerHTML: '', options: [], ownerDocument: document,
    setAttribute() {}, getAttribute() { return null; }, append() {}, scrollIntoView() {},
    focus() { document.activeElement = this; }, querySelector() { return null; }, querySelectorAll() { return []; }, ...extra });
  const canvas = element({ tagName: 'CANVAS', width: 1000, height: 560, getContext: () => context,
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, width: 1000, height: 560 }), closest: () => null });
  document.activeElement = canvas;
  const el = key => {
    if (key === 'canvas') return canvas;
    if (!elements.has(key)) elements.set(key, element());
    return elements.get(key);
  };
  el('lab-controls').hidden = false;
  Object.assign(el('lab-sequence-slot'), { value: '0', options: [0, 1, 2].map(slot => ({ value: String(slot), textContent: '' })) });
  el('lab-sequence-mode').value = 'slot';
  const state = { owner: OWNER, allowed: true, commits: 0, renders: 0, messages: [], ensure: true, ensureCalls: 0 };
  const profile = { ...createXenoTrialsProgressV96(), ...(legacyRecording ? { practiceRecordingV209: copy(legacyRecording) } : {}) };
  const storage = { failed: false, writes: 0, attempts: 0, getItem: key => values.get(key) ?? null,
    setItem(key, value) { this.attempts++; if (this.failed) throw Error('quota'); this.writes++; values.set(key, value); },
    removeItem(key) { this.attempts++; if (this.failed) throw Error('quota'); this.writes++; values.delete(key); } };
  const root = element({ scrollTop: 7 });
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, generation: 238, selectionStep: 'combat', runtime: null, root, el,
    unsavedResult: null, exhibitionSelectionV232: { record: false }, getReducedMotion: () => true,
    audioEnabledV189: false, canCommit: () => state.allowed, isRunning: () => false,
    state: () => copy(profile), getProgress: () => copy(profile), getOwnerIdV233: () => state.owner,
    replayStorageV232: () => storage, onCommit() { state.commits++; },
    ensureTournamentOwnerV233() { state.ensureCalls++; if (state.ensure instanceof Error) throw state.ensure; return state.ensure; },
    render() { state.renders++; }, message(value) { state.messages.push(value); },
    updateMatch(snapshot) { this.updateLabSequencesV238(snapshot); },
    closeRuntime() { this.runtime?.stop(); this.runtime = null; this.archiveWalkRuntimeV237?.stop(); this.archiveWalkRuntimeV237 = null; this.generation++; },
  });
  const h = { ui, state, profile, storage, values, elements, el, root, canvas, window, document, queue,
    runtime: () => ui.runtime, snapshot: () => ui.runtime?.getState(),
    frames(count = 1) {
      for (let index = 0; index < count; index++) {
        now += 1000 / 120; const callbacks = [...queue.values()]; queue.clear();
        for (const callback of callbacks) callback(now);
      }
    },
    async start() {
      const settings = { playerId: 'warrior', opponentId: 'runner', behavior: 'idle',
        roundSeconds: 30, roundsToWin: 1, difficulty: 'easy' };
      assert.equal(await ui.launch(getXenoTrialsSandboxConfigV208(settings), null, 'sandbox', settings, legacyRecording), true);
      ui.runtime.skipSequence(); let budget = 1000;
      while (h.snapshot().presentation.blocksSimulation && budget-- > 0) h.frames();
      assert.ok(budget > 0); h.frames(3); assert.equal(h.snapshot().phase, 'active');
      return h;
    },
    record(slot = 1) {
      ui.runtime.pause(); el('lab-controls').hidden = false; el('lab-sequence-slot').value = String(slot);
      assert.equal(ui.editLabSequenceV238('record'), true);
      ui.runtime.resume(); ui.runtime.setInput('right', true); h.frames(34);
      ui.runtime.setInput('right', false); ui.runtime.pause();
      assert.equal(ui.editLabSequenceV238('stop'), true);
      assert.equal(h.snapshot().labSequencesV238.state, 'ready');
      return h.snapshot().labSequencesV238;
    },
    close() { ui.closeRuntime(); } };
  return h;
}
async function inRuntime(options, action) {
  const h = fixture(options), previous = { window: globalThis.window, document: globalThis.document };
  globalThis.window = h.window; globalThis.document = h.document;
  try { await h.start(); return await action(h); }
  finally { h.close(); globalThis.window = previous.window; globalThis.document = previous.document; }
}
function projection(patch = {}) {
  return { phase: 'active', labV236: { paused: true }, labSequencesV238: {
    enabled: true, state: 'idle', slots: [{ slot: 0, ticks: 0, available: false },
      { slot: 1, ticks: 24, available: true }, { slot: 2, ticks: 0, available: false }],
    selectedSlot: 1, mode: 'slot', captureTicks: 0, readyTicks: 0, legacyAvailable: false,
    playingSlot: null, loops: 0, error: null, ...patch } };
}
function archiveFixture() {
  const h = fixture(); h.ui.selectionStep = 'archives';
  h.ui.archiveStateV234 = createXenoTrialsArchiveMapV234({ ownerId: OWNER });
  const nodes = new Map(), panel = h.el('archive-walk-panel');
  panel.querySelector = selector => {
    if (selector === '[data-xt-archive-walk-canvas]') return h.canvas;
    if (selector === '[data-xt-archive-survey-instruction]' && !panel.innerHTML.includes('data-xt-archive-survey-instruction')) return null;
    if (!nodes.has(selector)) nodes.set(selector, emitter({ textContent: '', innerHTML: '' }));
    return nodes.get(selector);
  };
  panel.contains = target => target === h.canvas || [...nodes.values()].includes(target);
  return h;
}

test('absent laboratory views hide both the sequence menu and the terminal commit action', () => {
  const h = fixture(); h.el('lab-sequences').hidden = h.el('practice-sequence-commit').hidden = false;
  h.ui.updateLabSequencesV238({ phase: 'match-over' });
  assert.equal(h.el('lab-sequences').hidden, true); assert.equal(h.el('practice-sequence-commit').hidden, true);
  assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0);
});
test('projection updates refresh slot labels while preserving the user-selected slot and playback mode', () => {
  const h = fixture(); h.el('lab-sequence-slot').value = '2'; h.el('lab-sequence-mode').value = 'random';
  h.ui.updateLabSequencesV238(projection()); h.ui.updateLabSequencesV238(projection({ selectedSlot: 0, mode: 'slot' }));
  assert.equal(h.el('lab-sequence-slot').value, '2'); assert.equal(h.el('lab-sequence-mode').value, 'random');
  assert.deepEqual(h.el('lab-sequence-slot').options.map(option => option.textContent), ['Cellule 1 · vide', 'Cellule 2 · 0.2 s', 'Cellule 3 · vide']);
  assert.equal(h.storage.writes, 0);
});
test('an empty selected cell blocks single-cell playback while ordered and random modes may use another occupied cell', () => {
  const h = fixture();
  for (const [mode, disabled] of [['slot', true], ['ordered', false], ['random', false]]) {
    h.el('lab-sequence-mode').value = mode; h.ui.updateLabSequencesV238(projection());
    assert.equal(h.el('lab-sequence-play').disabled, disabled);
  }
  h.ui.updateLabSequencesV238(projection({ slots: [0, 1, 2].map(slot => ({ slot, ticks: 0, available: false })) }));
  assert.equal(h.el('lab-sequence-play').disabled, true);
});
test('ready, recording and playing projections expose only their corresponding paused actions', () => {
  const h = fixture();
  for (const state of ['recording', 'ready', 'playing']) {
    h.ui.updateLabSequencesV238(projection({ state, readyTicks: 24 }));
    assert.equal(h.el('lab-sequence-record').disabled, true);
    assert.equal(h.el('lab-sequence-stop').disabled, state !== 'recording');
    assert.equal(h.el('lab-sequence-commit').disabled, state !== 'ready');
    assert.equal(h.el('lab-sequence-stop-play').disabled, state !== 'playing');
    assert.equal(h.el('lab-sequence-discard').disabled, false);
    assert.equal(h.el('lab-sequence-import').disabled, true);
  }
  const unpaused = projection({ state: 'ready', readyTicks: 24 }); unpaused.labV236.paused = false;
  h.ui.updateLabSequencesV238(unpaused);
  assert.equal(h.el('lab-sequence-commit').disabled, true); assert.equal(h.el('practice-sequence-commit').hidden, true);
  unpaused.phase = 'match-over'; h.ui.updateLabSequencesV238(unpaused);
  assert.equal(h.el('practice-sequence-commit').hidden, false);
  assert.match(h.el('practice-sequence-commit').textContent, /CELLULE 2/);
});

test('actual UI edits require the paused laboratory menu, active combat, writable profile and no paid ticket', async () => inRuntime({}, h => {
  const before = copy(h.profile);
  assert.equal(h.ui.editLabSequenceV238('record'), false);
  h.runtime().pause(); h.el('lab-controls').hidden = true;
  assert.equal(h.ui.editLabSequenceV238('record'), false); h.el('lab-controls').hidden = false;
  for (const [alter, restore] of [
    [() => { h.ui.active = false; }, () => { h.ui.active = true; }],
    [() => { h.state.allowed = false; }, () => { h.state.allowed = true; }],
    [() => { h.ui.selectionStep = 'archives'; }, () => { h.ui.selectionStep = 'combat'; }],
    [() => { h.profile.pending = { id: 'declared-paid-ticket-fixture' }; }, () => { h.profile.pending = null; }],
  ]) { alter(); assert.equal(h.ui.editLabSequenceV238('record'), false); restore(); }
  assert.equal(h.snapshot().labSequencesV238.state, 'idle'); assert.equal(h.storage.writes, 0);
  assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
}));
test('UI recording commits an actual accepted native input clip into only its chosen profile cell', async () => inRuntime({}, h => {
  const before = copy(h.profile), sequence = h.record(2);
  assert.ok(sequence.readyTicks >= 24); assert.equal(sequence.selectedSlot, 2); assert.equal(h.storage.writes, 0);
  assert.equal(h.ui.editLabSequenceV238('commit'), true);
  const bank = loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).bank;
  assert.ok(bank.slots[2].duration >= 24); assert.deepEqual(bank.slots.slice(0, 2), [null, null]);
  assert.ok(bank.slots[2].runs.some(([, mask]) => (mask & 2) !== 0));
  assert.equal(h.snapshot().labSequencesV238.state, 'idle');
  assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
}));
test('a denied storage write retains the real ready clip and exposes a retry that later saves it', async () => inRuntime({}, h => {
  const before = copy(h.profile), sequence = h.record(1); h.storage.failed = true;
  assert.equal(h.ui.editLabSequenceV238('commit'), false);
  assert.equal(h.snapshot().labSequencesV238.state, 'ready');
  assert.equal(h.snapshot().labSequencesV238.readyTicks, sequence.readyTicks);
  assert.match(h.el('lab-sequence-status').textContent, /réessayez/);
  assert.equal(h.values.has(KEY), false); h.storage.failed = false;
  assert.equal(h.ui.editLabSequenceV238('commit'), true);
  assert.equal(loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).bank.slots[1].duration, sequence.readyTicks);
  assert.equal(h.storage.writes, 1); assert.deepEqual(h.profile, before);
}));
test('clearing an occupied cell uses the real storage transaction and leaves campaign and unrelated memories untouched', async () => inRuntime({}, h => {
  const before = copy(h.profile); h.values.set('unrelated-memory', 'keep');
  h.record(1); assert.equal(h.ui.editLabSequenceV238('commit'), true);
  assert.equal(h.ui.editLabSequenceV238('clear'), true);
  assert.equal(loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).reason, 'bank-missing');
  assert.equal(h.values.get('unrelated-memory'), 'keep'); assert.equal(h.storage.writes, 2);
  assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
}));
test('the explicit historical import remains ready until saved and never rewrites its V209 profile recording', async () => {
  const legacyRecording = { version: 209, duration: 24, runs: [[24, 2]] };
  await inRuntime({ legacyRecording }, h => {
    const before = copy(h.profile); h.runtime().pause(); h.el('lab-sequence-slot').value = '0';
    assert.equal(h.ui.editLabSequenceV238('import'), true);
    assert.equal(h.snapshot().labSequencesV238.readySource, 'legacy'); assert.equal(h.storage.writes, 0);
    assert.equal(h.ui.editLabSequenceV238('commit'), true);
    assert.deepEqual(loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).bank.slots[0], legacyRecording);
    assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
  });
});
test('UI ordered playback mirrors a recorded native right movement onto the actual dummy without resetting menu selections', async () => inRuntime({}, h => {
  const before = copy(h.profile); h.record(1); assert.equal(h.ui.editLabSequenceV238('commit'), true);
  h.el('lab-sequence-slot').value = '2'; h.el('lab-sequence-mode').value = 'ordered';
  const opponentX = h.snapshot().fighters[1].x;
  assert.equal(h.ui.editLabSequenceV238('play'), true); h.runtime().resume(); h.frames(20);
  assert.ok(h.snapshot().fighters[1].x < opponentX);
  assert.equal(h.snapshot().labSequencesV238.playingSlot, 1);
  assert.equal(h.el('lab-sequence-slot').value, '2'); assert.equal(h.el('lab-sequence-mode').value, 'ordered');
  h.runtime().pause(); assert.equal(h.ui.editLabSequenceV238('stop-play'), true);
  assert.equal(h.snapshot().labSequencesV238.state, 'idle'); assert.deepEqual(h.profile, before);
}));
test('invalid slots, unknown actions and empty playback cannot manufacture a cell or write a profile', async () => inRuntime({}, h => {
  h.runtime().pause();
  for (const slot of ['-1', '3', 'NaN']) {
    h.el('lab-sequence-slot').value = slot; assert.equal(h.ui.editLabSequenceV238('record'), false);
  }
  h.el('lab-sequence-slot').value = '0';
  assert.equal(h.ui.editLabSequenceV238('invented'), false);
  assert.equal(h.ui.editLabSequenceV238('play'), false);
  assert.equal(h.ui.editLabSequenceV238('commit'), false);
  assert.equal(h.snapshot().labSequencesV238.state, 'idle'); assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0);
}));
test('the real runtime rejects a changed owner even if a stale UI menu remains open', async () => inRuntime({}, h => {
  h.record(0); const before = copy(h.profile); h.state.owner = 'ui238-profile-b';
  assert.equal(h.ui.editLabSequenceV238('commit'), false);
  assert.equal(h.runtime().labSequenceActionV238('commit'), false);
  assert.equal(h.snapshot().labSequencesV238.enabled, false); assert.equal(h.storage.writes, 0);
  h.state.owner = OWNER; assert.equal(h.ui.editLabSequenceV238('commit'), false);
  assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
}));
test('an obsolete launch generation cannot commit its old real input bank through the captured callback', async () => inRuntime({}, h => {
  h.record(0); h.ui.generation++;
  assert.equal(h.ui.editLabSequenceV238('commit'), false);
  assert.equal(h.snapshot().labSequencesV238.enabled, false);
  assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0);
}));
test('a real native terminal result can retain its ready input clip with the pause menu closed', async () => inRuntime({}, h => {
  const before = copy(h.profile); h.runtime().pause();
  assert.equal(h.ui.editLabSequenceV238('record'), true); h.runtime().resume();
  for (let tick = 0; tick < 5000 && h.snapshot().phase !== 'match-over'; tick++) {
    const [a, b] = h.snapshot().fighters, distance = gap(a, b);
    h.runtime().setInput('right', b.x > a.x && distance > 0);
    h.runtime().setInput('left', b.x < a.x && distance > 0);
    h.runtime().setInput('light', distance <= 38 && tick % 3 === 0); h.frames();
  }
  assert.equal(h.snapshot().phase, 'match-over'); assert.equal(h.snapshot().result.completed, true);
  assert.equal(h.snapshot().labSequencesV238.state, 'ready');
  h.el('lab-controls').hidden = true; assert.equal(h.ui.canEditLabV236(), false);
  h.ui.updateLabSequencesV238(h.snapshot()); assert.equal(h.el('practice-sequence-commit').hidden, false);
  assert.equal(h.ui.editLabSequenceV238('commit'), true);
  assert.equal(loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).bank.slots[0].duration >= 24, true);
  assert.equal(h.snapshot().phase, 'match-over'); assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
}));
test('unavailable owner projections disable every sequence action without erasing selections or local bytes', () => {
  const h = fixture(); h.values.set(KEY, 'retained bytes'); h.el('lab-sequence-slot').value = '2';
  h.el('lab-sequence-mode').value = 'random';
  h.ui.updateLabSequencesV238(projection({ enabled: false, state: 'unavailable', slots: [], error: 'owner-changed' }));
  for (const action of ['record', 'stop', 'commit', 'play', 'stop-play', 'clear', 'import', 'discard'])
    assert.equal(h.el('lab-sequence-' + action).disabled, true);
  assert.equal(h.el('practice-sequence-commit').hidden, true);
  assert.equal(h.el('lab-sequence-slot').value, '2'); assert.equal(h.el('lab-sequence-mode').value, 'random');
  assert.equal(h.values.get(KEY), 'retained bytes'); assert.equal(h.storage.writes, 0);
});
test('the default archive entry starts the existing free walk without imposing survey relays or economy changes', () => {
  const h = archiveFixture(), before = copy(h.profile);
  try {
    assert.equal(h.ui.openArchiveWalkV237(), true); const state = h.ui.archiveWalkRuntimeV237.getState();
    assert.equal(h.ui.selectionStep, 'archive-walk'); assert.equal(Object.hasOwn(state, 'surveyV238'), false);
    assert.doesNotMatch(h.el('archive-walk-panel').innerHTML, /data-xt-archive-survey/);
    assert.ok(h.queue.size > 0); assert.equal(h.storage.writes, 0); assert.deepEqual(h.profile, before);
  } finally { h.close(); }
  assert.equal(h.queue.size, 0); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
});
test('only a deliberate boolean survey entry starts the additional relay objective, while truthy strings keep free exploration', () => {
  for (const [choice, survey] of [[true, true], [false, false], ['true', false], [1, false]]) {
    const h = archiveFixture(), before = copy(h.profile);
    try {
      assert.equal(h.ui.openArchiveWalkV237(choice), true); const state = h.ui.archiveWalkRuntimeV237.getState();
      assert.equal(Object.hasOwn(state, 'surveyV238'), survey);
      if (survey) { assert.equal(state.surveyV238.scanned.length, 0); assert.equal(state.surveyV238.relays.length, 3); }
      assert.equal(h.el('archive-walk-panel').innerHTML.includes('data-xt-archive-survey'), survey);
      assert.deepEqual(h.profile, before); assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0);
    } finally { h.close(); }
  }
});
test('archive UI guards refuse pending or read-only entries and rebind a stale map to the actual owner without storing it', () => {
  for (const mutate of [h => { h.ui.active = false; }, h => { h.state.allowed = false; },
    h => { h.ui.selectionStep = 'combat'; }, h => { h.profile.pending = { id: 'declared-paid-ticket-fixture' }; },
    h => { h.ui.archivePendingV234 = {}; }, h => { h.state.ensure = false; }, h => { h.state.ensure = Error('denied'); }]) {
    const h = archiveFixture(); mutate(h);
    try { assert.equal(h.ui.openArchiveWalkV237(true), false); assert.equal(h.ui.archiveWalkRuntimeV237, undefined); }
    finally { h.close(); }
    assert.equal(h.queue.size, 0); assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0);
  }
  const h = archiveFixture(); h.state.owner = 'ui238-profile-b';
  try {
    assert.equal(h.ui.openArchiveWalkV237(true), true);
    assert.equal(h.ui.archiveStateV234.ownerId, h.state.owner);
    assert.equal(h.ui.archiveWalkRuntimeV237.getState().ownerId, h.state.owner);
    assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0);
  } finally { h.close(); }
});

test('a corrupt cell archive survives menu reads and denied commit until explicit UI deletion, then the same native ready clip can retry', async () => {
  const legacyRecording = { version: 209, duration: 24, runs: [[24, 2]] };
  const corrupt = 'declared corrupt laboratory archive retained until explicit deletion';
  await inRuntime({ legacyRecording, labArchive: corrupt }, h => {
    const before = copy(h.profile); h.values.set('atf:profile:other', 'unrelated saved profile');
    assert.equal(h.values.get(KEY), corrupt); assert.equal(h.storage.writes, 0);
    assert.equal(h.snapshot().labSequencesV238.storageIssue, 'archive-invalid');
    assert.equal(h.el('lab-sequence-clear-blocked').hidden, false);
    const ready = h.record(0);
    assert.equal(h.values.get(KEY), corrupt); assert.equal(h.storage.writes, 0);
    assert.equal(h.ui.editLabSequenceV238('commit'), false);
    assert.equal(h.snapshot().labSequencesV238.state, 'ready');
    assert.equal(h.snapshot().labSequencesV238.readyTicks, ready.readyTicks);
    assert.equal(h.values.get(KEY), corrupt); assert.equal(h.storage.writes, 0);
    assert.equal(h.ui.clearBlockedLabSequencesV238(), true);
    assert.equal(h.values.has(KEY), false); assert.equal(h.storage.writes, 1);
    assert.equal(h.snapshot().labSequencesV238.state, 'ready');
    assert.equal(h.snapshot().labSequencesV238.storageIssue, null);
    assert.equal(h.el('lab-sequence-clear-blocked').hidden, true);
    assert.equal(h.ui.editLabSequenceV238('commit'), true);
    assert.equal(loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).bank.slots[0].duration, ready.readyTicks);
    assert.equal(h.storage.writes, 2);
    assert.equal(h.values.get('atf:profile:other'), 'unrelated saved profile');
    assert.deepEqual(h.profile.practiceRecordingV209, legacyRecording);
    assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
  });
});
test('a stale blocked-archive action cannot erase repaired valid bytes or act after an owner change or UI closure', async () => {
  const corrupt = 'declared corrupt archive observed by an earlier menu';
  // The repair below is an explicit separate-writer storage fixture. No native
  // actor or recording is injected, and it is not counted as a new capture.
  const repaired = JSON.stringify({ version: 238, banks: [{ version: 238, ownerId: OWNER,
    slots: [{ version: 209, duration: 24, runs: [[24, 2]] }, null, null] }] });
  for (const mode of ['repaired', 'owner-changed', 'closed']) {
    await inRuntime({ labArchive: corrupt }, h => {
      const before = copy(h.profile); h.runtime().pause();
      assert.equal(h.snapshot().labSequencesV238.storageIssue, 'archive-invalid');
      if (mode === 'repaired') h.values.set(KEY, repaired);
      else if (mode === 'owner-changed') h.state.owner = 'ui238-profile-b';
      else h.ui.active = false;
      const retained = h.values.get(KEY);
      assert.equal(h.ui.clearBlockedLabSequencesV238(), false);
      assert.equal(h.values.get(KEY), retained); assert.equal(h.storage.writes, 0);
      assert.deepEqual(h.profile, before); assert.equal(h.state.commits, 0);
      if (mode === 'repaired') assert.equal(loadXenoTrialsLabSequenceBankV238(h.storage, OWNER).bank.slots[0].duration, 24);
    });
  }
});
test('sandbox owner initialization must succeed before a runtime or cell memory is created', async () => {
  const settings = { playerId: 'warrior', opponentId: 'runner', behavior: 'idle', roundSeconds: 30, roundsToWin: 1 };
  for (const denied of [false, Error('owner persistence denied')]) {
    const h = fixture(), before = copy(h.profile); h.state.ensure = denied; h.ui.selectionStep = 'activities';
    try {
      assert.equal(await h.ui.launch(getXenoTrialsSandboxConfigV208(settings), null, 'sandbox', settings), false);
      assert.equal(h.state.ensureCalls, 1); assert.equal(h.ui.runtime, null);
      assert.equal(h.ui.selectionStep, 'activities'); assert.equal(h.queue.size, 0);
      assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
      assert.equal(h.storage.writes, 0); assert.equal(h.state.commits, 0); assert.deepEqual(h.profile, before);
    } finally { h.close(); }
  }
  await inRuntime({}, h => { assert.equal(h.state.ensureCalls, 1); assert.ok(h.ui.runtime); });
});
