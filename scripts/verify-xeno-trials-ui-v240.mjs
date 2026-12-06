import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, completeXenoTrialsAdvancedTrainingV234,
  completeXenoTrialsModelTrainingV240, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsModelCurriculumV240, getModelTrainingMarkerV240 } from '../src/xeno-trials-model-training-v240.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235 } from '../src/xeno-trials-advanced-training-v235.js';

const copy = value => JSON.parse(JSON.stringify(value));
const actions = ['left', 'right', 'jump', 'guard', 'parry', 'light', 'heavy', 'special', 'super', 'crouch', 'evade', 'antiAir', 'signature2', 'signature3'];
const economicKeys = ['credits', 'xp', 'serial', 'wins', 'losses', 'draws', 'ledger', 'pending', 'unlocked'];

// Declared host fixtures adapted from V238: DOM/listeners, fixed RAF time,
// Canvas draw spies, real PNG decoding dimensions, owner and quota failures.
// Initial ownership authorizes the chosen existing models. UI.launch creates
// the real runtime and model observer; public setInput/RAF drives every native
// contact. No live HP/position/stamina/meter/event/objective/outcome is injected.
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({ addEventListener(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn);
  }, removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
  emit(type, fields = {}) {
    const event = { type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...fields };
    for (const fn of [...listeners.get(type) || []]) fn(event); return event;
  }, count() { return [...listeners.values()].reduce((sum, list) => sum + list.size, 0); } }, extra);
}
function dimensions(path) {
  try {
    const data = readFileSync(new URL('..' + path, import.meta.url));
    if (data.subarray(1, 4).toString() === 'PNG') return { naturalWidth: data.readUInt32BE(16), naturalHeight: data.readUInt32BE(20) };
  } catch {}
  return { naturalWidth: 1024, naturalHeight: 1024 };
}
function fixture({ modelId = 'warrior', variant = null, progress = null } = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true, hasFocus() { return this.focused; },
    querySelectorAll: () => [], documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), elements = new Map(), values = new Map(); let serial = 0, now = 0;
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
  { get: (target, key) => target[key] ?? (() => {}) });
  Object.assign(window, { document, requestAnimationFrame(callback) { queue.set(++serial, callback); return serial; },
    cancelAnimationFrame(id) { queue.delete(id); }, navigator: { getGamepads: () => [] },
    Image: class { set src(path) { Object.assign(this, dimensions(path), { complete: true }); queueMicrotask(() => this.onload?.()); } } });
  document.defaultView = window;
  function element(extra = {}) {
    const attributes = new Map();
    return emitter({ tagName: 'DIV', hidden: true, disabled: false, value: '', textContent: '', innerHTML: '',
      options: [], dataset: {}, ownerDocument: document, classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      setAttribute(key, value) { attributes.set(key, value); }, getAttribute(key) { return attributes.get(key) ?? null; },
      append() {}, replaceChildren() {}, scrollIntoView() {}, focus() { document.activeElement = this; },
      querySelector: () => null, querySelectorAll: () => [], ...extra });
  }
  const canvas = element({ tagName: 'CANVAS', width: 1000, height: 560, getContext: () => context,
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, width: 1000, height: 560 }), closest: () => null });
  document.activeElement = canvas;
  const el = key => { if (key === 'canvas') return canvas; if (!elements.has(key)) elements.set(key, element()); return elements.get(key); };
  const root = element({ scrollTop: 0, querySelector(selector) { return el('selector:' + selector); } });
  const state = { owner: 'ui240-owner-a', allowed: true, failed: false, commits: 0, attempts: 0, messages: [], renders: 0,
    profile: normalizeXenoTrialsProgressV96(progress || { ...createXenoTrialsProgressV96(), unlocked: ['warrior', 'runner', 'spitter', modelId] }) };
  const storage = { writes: 0, getItem: key => values.get(key) ?? null,
    setItem(key, value) { this.writes++; values.set(key, value); }, removeItem(key) { this.writes++; values.delete(key); } };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, generation: 240, selectionStep: 'advanced', runtime: null, root, el, unsavedResult: null,
    advancedSelectionV234: { player0: `${modelId}::${variant ?? ''}`, modelDummy: 'coach' },
    exhibitionSelectionV232: { record: false }, getReducedMotion: () => true, audioEnabledV189: false,
    canCommit: () => state.allowed, isRunning: () => false, getOwnerIdV233: () => state.owner,
    getProgress: () => copy(state.profile), state: () => normalizeXenoTrialsProgressV96(state.profile), replayStorageV232: () => storage,
    onCommit(profile) { state.attempts++; if (state.failed) throw Error('quota'); state.commits++; state.profile = copy(profile); },
    render() { state.renders++; }, message(value) { state.messages.push(value); },
    closeRuntime() { this.runtime?.stop(); this.runtime = null; this.generation++; },
  });
  const h = { ui, state, storage, values, window, document, queue, el, root,
    runtime: () => ui.runtime, snapshot: () => ui.runtime?.getState(),
    frames(count = 1) {
      for (let index = 0; index < count; index++) {
        now += 1000 / 120; const callbacks = [...queue.values()]; queue.clear();
        for (const callback of callbacks) callback(now);
      }
    },
    input(input = {}) { for (const action of actions) ui.runtime.setInput(action, input[action] === true); },
    async start(id = 'model-mastery') {
      assert.equal(await ui.startAdvancedV234(id, null), true, state.messages.join('\n'));
      ui.runtime.skipSequence(); let budget = 1000;
      while (h.snapshot().presentation.blocksSimulation && budget-- > 0) h.frames();
      assert.ok(budget > 0); h.frames(3); assert.equal(h.snapshot().phase, 'active'); return h;
    },
    drive(budget = 3000, until = snapshot => snapshot.advancedTrainingV234.state !== 'active') {
      while (!until(h.snapshot()) && budget-- > 0) {
        const snapshot = h.snapshot(), view = snapshot.advancedTrainingV234;
        const player = snapshot.fighters[0], opponent = snapshot.fighters[1];
        const course = getXenoTrialsModelCurriculumV240(player.id), exercise = course.exercises[view.index];
        let input = {};
        if (exercise && !view.releaseRequired) {
          if (exercise.observerId) {
            const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(player.id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
            input = view.defenseIndex === 1 ? { light: true }
              : { parry: opponent.attack?.kind === 'heavy' && opponent.attack.age >= spec.startup - .04 };
          } else if (exercise.kind) input = getXenoTrialsBodyGapV105(player, opponent, player.facing) > 5
            ? opponent.x > player.x ? { right: true } : { left: true } : { [exercise.input]: !player.attack };
        }
        h.input(input); h.frames();
      }
      assert.ok(until(h.snapshot()), JSON.stringify(h.snapshot().advancedTrainingV234)); return h.snapshot();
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
function unchangedEconomy(after, before) { for (const key of economicKeys) assert.deepEqual(after[key], before[key], key); }

for (const options of [{ modelId: 'warrior' }, { modelId: 'runner' }, { modelId: 'synth-trooper' },
  { modelId: 'arachnoid', variant: 'purple' }, { modelId: 'synth-detonator' }]) {
  test(`UI.launch ${options.modelId}: native course and HUD persist only the exact selected model mark`, async () => inRuntime(options, h => {
    const before = copy(h.state.profile), initial = h.snapshot();
    assert.equal(initial.fighters[0].hp, getXenoTrialsFighterV96(options.modelId).hp);
    assert.equal(initial.fighters[0].superMeterV148 || 0, 0); assert.equal(initial.advancedTrainingV234.modelId, options.modelId);
    assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
    const complete = h.drive(); assert.equal(complete.advancedTrainingV234.state, 'complete');
    assert.equal(h.state.commits, 1); assert.deepEqual(h.state.profile.modelTrainingClearedV240,
      [getModelTrainingMarkerV240(options.modelId, options.variant ?? null)]);
    assert.equal(h.el('advanced-progress').value, options.modelId === 'synth-detonator' ? 3 : 4);
    assert.equal(h.el('advanced-cue').textContent, 'CERTIFICATION CONSERVÉE'); assert.equal(h.el('advanced-save').hidden, true);
    unchangedEconomy(h.state.profile, before); assert.equal(h.storage.writes, 0);
    if (options.modelId === 'synth-detonator') { assert.equal(complete.result.winner, 'opponent'); assert.equal(complete.fighters[0].hp, 0); }
    else assert.equal(complete.result, null);
    const reloaded = normalizeXenoTrialsProgressV96(copy(h.state.profile));
    assert.deepEqual(reloaded.modelTrainingClearedV240, h.state.profile.modelTrainingClearedV240);
    assert.equal(h.ui.persistAdvancedV234(complete.advancedTrainingV234), true); assert.equal(h.state.commits, 1);
  }));
}

test('quota rejection leaves the earned native certificate available for a later exact-once save', async () => inRuntime({}, h => {
  const before = copy(h.state.profile); h.state.failed = true; const completed = h.drive();
  assert.equal(completed.advancedTrainingV234.state, 'complete'); assert.equal(h.state.commits, 0);
  assert.deepEqual(h.state.profile, before); assert.match(h.state.messages.join('\n'), /Sauvegarde refusée : quota/);
  assert.equal(h.el('advanced-save').hidden, false); assert.match(h.el('advanced-cue').textContent, /SAUVEGARDE À RÉESSAYER/);
  assert.ok(h.runtime().getAdvancedTrainingCompletionV234()); h.state.failed = false;
  h.ui.updateMatch(h.snapshot()); assert.equal(h.state.commits, 1); assert.equal(h.el('advanced-save').hidden, true);
  h.ui.updateMatch(h.snapshot()); assert.equal(h.state.commits, 1); unchangedEconomy(h.state.profile, before);
}));

test('read-only, closed UI and switched save owners cannot persist or inherit the live completion', async () => {
  for (const condition of ['readonly', 'inactive', 'owner']) await inRuntime({}, h => {
    h.state.failed = true; h.drive(); h.state.failed = false;
    const before = copy(h.state.profile), view = h.snapshot().advancedTrainingV234;
    if (condition === 'readonly') h.state.allowed = false;
    if (condition === 'inactive') h.ui.active = false;
    if (condition === 'owner') h.state.owner = 'ui240-owner-b';
    assert.equal(h.ui.persistAdvancedV234(view), false); assert.equal(h.state.commits, 0); assert.deepEqual(h.state.profile, before);
    if (condition === 'owner') { h.frames(2); assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null); }
  });
});

test('pause, release and a fresh repeat follow the production lifecycle and preserve owned economy', async () => inRuntime({}, async h => {
  const before = copy(h.state.profile); h.drive(1000, snapshot => snapshot.advancedTrainingV234.index === 1);
  h.runtime().pause(); const paused = h.snapshot(); h.input({ signature2: true }); h.frames(40);
  assert.equal(h.snapshot().tick, paused.tick); assert.equal(h.snapshot().advancedTrainingV234.index, 1);
  h.input({}); h.runtime().resume(); h.drive(); assert.equal(h.state.commits, 1);
  const oldRuntime = h.runtime(); assert.ok(oldRuntime.getAdvancedTrainingCompletionV234());
  await h.start(); assert.equal(oldRuntime.getAdvancedTrainingCompletionV234(), null);
  assert.equal(h.snapshot().advancedTrainingV234.index, 0); assert.equal(h.snapshot().fighters[0].hp, getXenoTrialsFighterV96('warrior').hp);
  assert.equal(h.snapshot().fighters[0].superMeterV148 || 0, 0); h.drive(); assert.equal(h.state.commits, 1);
  unchangedEconomy(h.state.profile, before); h.close(); assert.equal(h.queue.size, 0);
}));

test('an early native miss exposes retry and replay starts at ordinary untouched spawns', async () => inRuntime({}, async h => {
  const initial = h.snapshot(); h.input({ light: true }); h.frames(70);
  assert.equal(h.snapshot().advancedTrainingV234.state, 'retry'); assert.match(h.el('advanced-cue').textContent, /Légère sans contact/);
  assert.equal(h.el('advanced-actions').hidden, false); assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
  assert.equal(h.state.commits, 0); await h.start();
  const fresh = h.snapshot(); assert.equal(fresh.advancedTrainingV234.index, 0);
  assert.equal(fresh.fighters[0].hp, initial.fighters[0].hp); assert.equal(fresh.fighters[0].x, initial.fighters[0].x);
  h.drive(); assert.equal(h.state.commits, 1);
}));

test('normalization and transactions keep the seven historical marks separate and reject fake model receipts', async () => inRuntime({}, h => {
  const untouched = createXenoTrialsProgressV96(); assert.equal(untouched.modelTrainingClearedV240, undefined);
  let historical = copy(untouched);
  for (const entry of XENO_TRIALS_ADVANCED_TRAINING_V235) {
    const transaction = completeXenoTrialsAdvancedTrainingV234(historical, entry.id); assert.equal(transaction.applied, true);
    unchangedEconomy(transaction.state, historical); historical = transaction.state;
  }
  assert.deepEqual(historical.advancedTrainingClearedV234, XENO_TRIALS_ADVANCED_TRAINING_V235.map(row => row.id));
  h.drive(); const receipt = h.runtime().getAdvancedTrainingCompletionV234();
  const transaction = completeXenoTrialsModelTrainingV240(historical, receipt); assert.equal(transaction.applied, true);
  assert.deepEqual(transaction.state.advancedTrainingClearedV234, historical.advancedTrainingClearedV234);
  unchangedEconomy(transaction.state, historical);
  assert.equal(completeXenoTrialsModelTrainingV240(transaction.state, receipt).reason, 'already-complete');
  const ticket = beginXenoTrialsV96(untouched, { playerId: 'warrior', opponentId: 'runner' }); assert.equal(ticket.applied, true);
  const denied = completeXenoTrialsModelTrainingV240(ticket.state, receipt);
  assert.equal(denied.applied, false); assert.deepEqual(denied.state, ticket.state);
  for (const patch of [{ marker: 'fake' }, { credits: 1 }, { nativeTicks: 0 }, { modelId: 'queen' }, { profileId: 'wrong-body' }])
    assert.equal(completeXenoTrialsModelTrainingV240(untouched, { ...receipt, ...patch }).applied, false);
  const normalized = normalizeXenoTrialsProgressV96({ ...transaction.state,
    modelTrainingClearedV240: [receipt.marker, receipt.marker, 'fake'], advancedTrainingClearedV234: ['model-mastery', 'grab-escape'] });
  assert.deepEqual(normalized.modelTrainingClearedV240, [receipt.marker]); assert.deepEqual(normalized.advancedTrainingClearedV234, ['grab-escape']);
  assert.equal(normalizeXenoTrialsProgressV96({ ...untouched, modelTrainingClearedV240: ['fake'] }).modelTrainingClearedV240, undefined);
}));

test('locked selection and write guards refuse launch before creating a runtime or ticket', async () => {
  const h = fixture(), before = copy(h.state.profile);
  h.ui.advancedSelectionV234.player0 = 'queen::'; assert.equal(h.ui.startAdvancedV234('model-mastery'), false);
  assert.equal(h.runtime(), null); assert.deepEqual(h.state.profile, before);
  h.ui.advancedSelectionV234.player0 = 'warrior::'; h.state.allowed = false;
  assert.equal(h.ui.startAdvancedV234('model-mastery'), false); assert.equal(h.runtime(), null); assert.equal(h.state.commits, 0);
  const ticket = beginXenoTrialsV96(before, { playerId: 'warrior', opponentId: 'runner' }); assert.equal(ticket.applied, true);
  const pending = fixture({ progress: ticket.state });
  assert.equal(pending.ui.startAdvancedV234('model-mastery'), false); assert.equal(pending.runtime(), null);
  assert.deepEqual(pending.state.profile, ticket.state); assert.equal(pending.state.commits, 0);
});
