import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_ADVANCED_TRAINING_V235 } from '../src/xeno-trials-advanced-training-v235.js';
import { getXenoTrialsAdvancedTrainingConfigV240, createXenoTrialsAdvancedTrainingObserverV240 } from '../src/xeno-trials-model-training-v240.js';
import { XENO_TRIALS_LOW_DEFENSE_ID_V243 as ID, getXenoTrialsLowDefenseCapabilityV243 as capability,
  getXenoTrialsLowDefenseSelectionV243 as selection, getXenoTrialsLowDefenseConfigV243 as config,
  getXenoTrialsAdvancedTrainingConfigV243 as wrappedConfig, createXenoTrialsLowDefenseObserverV243 as observer,
  createXenoTrialsAdvancedTrainingObserverV243 as wrappedObserver,
  validXenoTrialsLowDefenseCompletionV243 as valid } from '../src/xeno-trials-low-defense-training-v243.js';
import { renderXenoTrialsAdvancedTrainingBoardV243 as board, readXenoTrialsAdvancedTrainingSelectionV243 as read }
  from '../src/xeno-trials-low-defense-training-ui-v243.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96, completeXenoTrialsAdvancedTrainingV234,
  completeXenoTrialsLowDefenseTrainingV243 as complete } from '../src/xeno-trials-progress-v96.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';

const DT = 1 / 120, copy = value => JSON.parse(JSON.stringify(value));
const actions = ['left', 'right', 'jump', 'guard', 'parry', 'light', 'heavy', 'special', 'super', 'crouch', 'evade', 'antiAir', 'signature2', 'signature3'];
const economicKeys = ['credits', 'xp', 'serial', 'wins', 'losses', 'draws', 'ledger', 'pending', 'unlocked'];
function unchangedEconomy(after, before) { for (const key of economicKeys) assert.deepEqual(after[key], before[key], key); }
// Declared initial fixtures authorize ownership only. Every positive/negative
// native journey starts at normal spawns/full HP/normal stamina/zero meter.
// All subsequent state changes are public controls and native engine steps.
function launch({ id = 'warrior', supplied = {}, options = {} } = {}) {
  const profile = { ...createXenoTrialsProgressV96(), unlocked: [id] }, settings = config(profile, supplied);
  assert.ok(settings); const match = createXenoTrialsMatchV96(settings), teacher = observer(match, options); assert.ok(teacher);
  const player = match.fighters[0], opponent = match.fighters[1], events = [], frames = [];
  function step(input = {}, other, activeTick = true) {
    let before = JSON.stringify(match); const taught = teacher.opponentInput(input);
    assert.equal(JSON.stringify(match), before, 'coach emits P2 controls without changing simulation');
    const tick = match.tick; stepXenoTrialsMatchV96(match, DT, input, other ?? taught ?? {});
    before = JSON.stringify(match); teacher.observe(input, activeTick && match.tick !== tick);
    assert.equal(JSON.stringify(match), before, 'observer is read-only for HP, stamina, meter, positions, attacks, events and result');
    for (const event of match.events) if (!events.some(old => old.id === event.id)) events.push(copy(event));
    frames.push({ tick: match.tick, index: teacher.view().index, own: player.attack?.kind,
      other: opponent.attack?.kind, lowAge: opponent.attack?.kind === 'low' ? opponent.attack.age : null });
  }
  function control() { return teacher.view().index === 0 ? { guard: true, crouch: true }
    : teacher.view().index === 2 ? { light: true } : {}; }
  function until(predicate, input = control, budget = 1800) {
    while (!predicate() && budget-- > 0 && !match.result) step(input());
    assert.ok(predicate(), JSON.stringify(teacher.view()));
  }
  return { profile, settings, match, teacher, player, opponent, events, frames, step, control, until };
}

test('owned exact mirror selection is readonly and strips nonordinary configuration', () => {
  const profile = { unlocked: ['warrior', 'runner', 'arachnoid'] }, before = copy(profile);
  assert.equal(config({ unlocked: [] }), null); assert.equal(config(profile, null), null);
  assert.equal(selection(profile, { player0: 'unknown::' }).reason, 'invalid-owned-selection');
  assert.equal(selection(profile, { opponent0: 'runner::' }).reason, 'matching-owned-mirror-required');
  assert.equal(config(profile, { defenseDummy: 'forged' }), null);
  const native = config(profile, { player0: 'arachnoid::purple', defenseDummy: 'local', practice: true, superMeterV148: 100 });
  assert.equal(native.playerVariant, 'purple'); assert.equal(native.opponentVariant, 'purple');
  assert.equal(native.exhibitionV232.controls, 'local'); assert.equal(native.rulesV119.initialHp, null);
  for (const key of ['practice', 'training', 'superMeterV148', 'activityV119', 'hordeV180', 'operationV188'])
    assert.equal(Object.hasOwn(native, key), false);
  assert.deepEqual(profile, before); assert.equal(capability('unknown'), null);
  const nativeCapability = capability('warrior');
  assert.ok(nativeCapability.low.recovery > nativeCapability.light.startup + 2 * DT);
  assert.ok(nativeCapability.guardCost + nativeCapability.light.cost < nativeCapability.definition.stamina);
});

test('all eight existing builders and observers retain their existing contract', () => {
  const profile = { unlocked: ['warrior', 'runner', 'spitter'] };
  for (const id of [...XENO_TRIALS_ADVANCED_TRAINING_V235.map(row => row.id), 'model-mastery']) {
    assert.deepEqual(wrappedConfig(id, profile), getXenoTrialsAdvancedTrainingConfigV240(id, profile));
    const match = createXenoTrialsMatchV96(wrappedConfig(id, profile));
    assert.deepEqual(wrappedObserver(id, match).view(), createXenoTrialsAdvancedTrainingObserverV240(id, match).view());
  }
  const html = board(profile); assert.equal((html.match(/data-xt-advanced-card=/g) || []).length, 9);
  assert.ok(html.includes('data-xt-advanced-start="low-guard-punish"'));
  assert.deepEqual(read({ player0: 'warrior::', defenseDummy: 'local' }).defenseDummy, 'local');
});

for (const id of ['warrior', 'runner', 'synth-trooper']) test(`native ${id}: low block, released same-attack recovery punish and 24 neutral ticks`, () => {
  const f = launch({ id }); f.until(() => f.teacher.view().state === 'complete');
  const receipt = f.teacher.completion(), spec = capability(id).low;
  assert.ok(valid(receipt, f.profile)); assert.equal(Object.isFrozen(receipt), true);
  assert.ok(receipt.punishAge >= spec.startup + spec.active && receipt.punishAge < spec.startup + spec.active + spec.recovery);
  assert.ok(f.events.some(row => row.id === receipt.lowAttackId + 1 && row.kind === 'low'));
  assert.ok(f.events.some(row => row.id === receipt.blockEventId && row.type === 'block'));
  assert.ok(f.events.some(row => row.id === receipt.hitEventId && row.type === 'hit'));
  assert.ok(f.player.hp < getXenoTrialsFighterV96(id).hp, 'native guard chip remains');
  assert.ok(f.opponent.hp < getXenoTrialsFighterV96(id).hp, 'punish has real damage');
  assert.ok(f.player.stamina < getXenoTrialsFighterV96(id).stamina, 'guard and light pay stamina');
  assert.ok(receipt.neutralTick - receipt.punishTick >= 24); assert.equal(f.match.result, null);
});

test('native impact order preserves the canceled low reference and exact recovery age', () => {
  const f = launch(); f.until(() => f.teacher.view().index === 2);
  const low = f.opponent.attack, before = low.age;
  f.until(() => f.teacher.view().index === 3);
  assert.equal(f.opponent.attack, null); assert.ok(low.age > before); assert.equal(low.hit, true);
  f.until(() => f.teacher.view().state === 'complete'); assert.equal(f.teacher.completion().punishAge, low.age);
});

test('standing guard takes a native low hit and cannot count a block', () => {
  const f = launch(); f.until(() => f.teacher.view().state === 'retry', () => ({ guard: true }));
  assert.equal(f.teacher.view().index, 0); assert.ok(f.events.some(row => row.type === 'hit' && row.side === 'player'));
  assert.equal(f.teacher.completion(), null);
});

test('ordinary sustained guard drains stamina and a real guard break cannot certify low defense', () => {
  const f = launch({ supplied: { defenseDummy: 'local' } });
  for (let n = 0; n < 2200; n++) f.step({ guard: true, crouch: true }, {});
  assert.ok(f.player.stamina < capability('warrior').guardCost);
  let budget = 400;
  while (f.teacher.view().state === 'active' && budget-- > 0) {
    const other = f.opponent.attack ? {} : getXenoTrialsBodyGapV105(f.opponent, f.player, f.opponent.facing) > 10
      ? { left: true } : { crouch: true, light: true };
    f.step({ guard: true, crouch: true }, other);
  }
  assert.equal(f.teacher.view().state, 'retry'); assert.ok(f.events.some(row => row.type === 'guard-break'));
  assert.equal(f.teacher.completion(), null);
});

test('the final native neutral interval lasts 24 consecutive simulation ticks', () => {
  const f = launch(); f.until(() => f.teacher.view().index === 3);
  f.until(() => !f.player.attack && f.player.stun <= 0 && f.opponent.stun <= 0);
  const firstNeutral = f.match.tick; assert.equal(f.teacher.view().state, 'active');
  for (let n = 0; n < 22; n++) f.step(); assert.equal(f.teacher.view().state, 'active');
  f.step(); assert.equal(f.teacher.view().state, 'complete'); assert.equal(f.match.tick - firstNeutral, 23);
});

test('an early whiff cannot skip the native low defense', () => {
  const f = launch(); f.step({ light: true }); assert.equal(f.teacher.view().state, 'retry');
  assert.equal(f.teacher.completion(), null); assert.equal(f.opponent.hp, getXenoTrialsFighterV96('warrior').hp);
});

test('held defense and a late response expire the original low recovery', () => {
  for (const release of [false, true]) {
    const f = launch(); f.until(() => f.teacher.view().index === 1);
    const lowId = f.opponent.attack.id;
    f.until(() => f.teacher.view().state === 'retry', () => release ? {} : { guard: true, crouch: true });
    assert.equal(f.teacher.completion(), null); assert.ok(f.events.some(row => row.id === lowId + 1));
    f.step({}, { crouch: true, light: true }); assert.equal(f.teacher.view().state, 'retry');
    assert.equal(f.opponent.attack?.kind, 'low'); assert.notEqual(f.opponent.attack.id, lowId,
      'a second real low cannot replace the expired blocked attack');
  }
});

test('local mirror ordinary P2 chord produces the same genuine workshop', () => {
  const f = launch({ supplied: { defenseDummy: 'local' } }); assert.equal(f.teacher.opponentInput(), undefined);
  let budget = 1800;
  while (f.teacher.view().state === 'active' && budget-- > 0) {
    const view = f.teacher.view();
    const other = view.index > 0 || f.opponent.attack ? {} : getXenoTrialsBodyGapV105(f.opponent, f.player, f.opponent.facing) > 10
      ? { left: true } : { crouch: true, light: true };
    f.step(f.control(), other);
  }
  assert.equal(f.teacher.view().state, 'complete'); assert.ok(valid(f.teacher.completion(), f.profile));
});

test('retry is explicit and changes no native resource or history', () => {
  const f = launch(); f.until(() => f.teacher.view().state === 'retry', () => ({ guard: true }));
  const before = structuredClone(f.match); assert.equal(f.teacher.retry(), true); assert.deepEqual(f.match, before);
  assert.equal(f.teacher.retry(), false); f.until(() => f.teacher.view().state === 'complete');
  assert.ok(f.player.hp < 219); assert.ok(valid(f.teacher.completion(), f.profile));
});

test('pause and nonactive observations cannot advance or reuse a contact', () => {
  const f = launch(); f.until(() => f.teacher.view().index === 1);
  setXenoTrialsPausedV96(f.match, true); const before = copy(f.teacher.view());
  for (let n = 0; n < 20; n++) f.step({ light: true });
  assert.deepEqual(f.teacher.view(), before); setXenoTrialsPausedV96(f.match, false);
  f.until(() => f.teacher.view().state === 'complete');
  const discarded = launch(); discarded.until(() => discarded.teacher.view().index === 0 && discarded.opponent.attack?.age >= .14);
  discarded.step({ guard: true, crouch: true }, undefined, false); discarded.step({});
  assert.equal(discarded.teacher.view().index, 0); assert.equal(discarded.teacher.completion(), null);
});

test('strict initial admission rejects practice, loans, altered resources and nonmirror configurations', () => {
  const base = config({ unlocked: ['warrior'] });
  // Declared malformed initial CONFIG fixtures at tick0, before observer/inputs.
  // createMatch canonicalizes unknown fields, so admission is tested at its
  // actual match-config boundary; no live actor/resource/timer is assigned.
  for (const rejected of [{ practice: true }, { activityV119: { branch: 'campaign', id: 'initial-fixture' } },
    { rulesV119: { ...base.rulesV119, initialHp: 10 } },
    { exhibitionV232: { ...base.exhibitionV232, assists: true } }]) {
    const initial = createXenoTrialsMatchV96(base); Object.assign(initial.config, rejected);
    assert.equal(observer(initial), null);
  }
  const nonmirror = createXenoTrialsMatchV96({ ...base, exhibitionV232: {
    ...base.exhibitionV232, opponentTeam: [{ id: 'runner', variant: null }] } });
  assert.equal(observer(nonmirror), null);
  const started = launch(); started.step(); assert.equal(observer(started.match), null);
});

test('only a live exact owner receipt persists once; copied, forged, unowned and stopped receipts fail', () => {
  let owner = true; const f = launch({ id: 'synth-trooper', options: { isCurrentOwner: () => owner } });
  f.until(() => f.teacher.view().state === 'complete'); const receipt = f.teacher.completion(), before = copy(f.profile);
  assert.equal(complete(f.profile, copy(receipt)).applied, false); assert.equal(complete(f.profile, { id: ID }).applied, false);
  assert.equal(complete({ unlocked: [] }, receipt).applied, false); assert.equal(completeXenoTrialsAdvancedTrainingV234(f.profile, ID).applied, false);
  const tx = complete(f.profile, receipt); assert.equal(tx.applied, true); unchangedEconomy(tx.state, normalizeXenoTrialsProgressV96(before));
  assert.deepEqual(normalizeXenoTrialsProgressV96(copy(tx.state)).advancedTrainingClearedV234, [ID]);
  assert.equal(complete(tx.state, receipt).reason, 'already-complete');
  owner = false; assert.equal(valid(receipt, f.profile), false); owner = true;
  assert.equal(valid(receipt, f.profile), false); assert.equal(f.teacher.completion(), null);
  const stopped = launch(); stopped.until(() => stopped.teacher.view().state === 'complete');
  const old = stopped.teacher.completion(); stopped.teacher.stop(); assert.equal(valid(old, stopped.profile), false);
});

// Declared DOM/Canvas/RAF, PNG-dimensions, ownership and quota host fixtures;
// UI.launch still creates the production runtime and all contacts use real inputs.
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
  const state = { owner: 'ui243-owner-a', allowed: true, failed: false, commits: 0, attempts: 0, messages: [], renders: 0,
    profile: normalizeXenoTrialsProgressV96(progress || { ...createXenoTrialsProgressV96(), unlocked: ['warrior', 'runner', 'spitter', modelId] }) };
  const storage = { writes: 0, getItem: key => values.get(key) ?? null,
    setItem(key, value) { this.writes++; values.set(key, value); }, removeItem(key) { this.writes++; values.delete(key); } };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), {
    active: true, generation: 243, selectionStep: 'advanced', runtime: null, root, el, unsavedResult: null,
    advancedSelectionV234: { player0: `${modelId}::${variant ?? ''}`, defenseDummy: 'coach' },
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
    async start(id = ID) {
      assert.equal(await ui.startAdvancedV234(id, null), true, state.messages.join('\n'));
      ui.runtime.skipSequence(); let budget = 1000;
      while (h.snapshot().presentation.blocksSimulation && budget-- > 0) h.frames();
      assert.ok(budget > 0); h.frames(3); assert.equal(h.snapshot().phase, 'active'); return h;
    },
    drive(budget = 3000, until = snapshot => snapshot.advancedTrainingV234.state !== 'active') {
      while (!until(h.snapshot()) && budget-- > 0) {
        const snapshot = h.snapshot(), view = snapshot.advancedTrainingV234;
        const player = snapshot.fighters[0], opponent = snapshot.fighters[1];
        const input = view.index === 0 ? { guard: true, crouch: true } : view.index === 2 ? { light: true } : {};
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

for (const modelId of ['warrior', 'synth-trooper']) test(`shared campaign/standalone UI.launch ${modelId}: native low course and exact-once local mark`, async () => inRuntime({ modelId }, h => {
  const before = copy(h.state.profile), initial = h.snapshot();
  assert.equal(initial.fighters[0].hp, getXenoTrialsFighterV96(modelId).hp);
  assert.equal(initial.fighters[0].superMeterV148 || 0, 0); assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
  const completed = h.drive(); assert.equal(completed.advancedTrainingV234.state, 'complete');
  assert.equal(h.state.commits, 1); assert.deepEqual(h.state.profile.advancedTrainingClearedV234, [ID]);
  assert.equal(h.el('advanced-cue').textContent, 'CERTIFICATION CONSERVÉE'); assert.equal(h.el('advanced-save').hidden, true);
  assert.equal(completed.result, null); unchangedEconomy(h.state.profile, before); assert.equal(h.storage.writes, 0);
  assert.equal(h.ui.persistAdvancedV234(completed.advancedTrainingV234), true); assert.equal(h.state.commits, 1);
}));

test('quota failure retains the live exact proof for an explicit save retry without a second debit', async () => inRuntime({}, h => {
  const before = copy(h.state.profile); h.state.failed = true; h.drive();
  assert.equal(h.state.commits, 0); assert.deepEqual(h.state.profile, before); assert.equal(h.el('advanced-save').hidden, false);
  const resource = copy(h.snapshot().fighters), proof = h.runtime().getAdvancedTrainingCompletionV234(); assert.ok(proof);
  h.state.failed = false; h.ui.updateMatch(h.snapshot()); assert.equal(h.state.commits, 1);
  assert.deepEqual(h.snapshot().fighters, resource); h.ui.updateMatch(h.snapshot()); assert.equal(h.state.commits, 1);
  unchangedEconomy(h.state.profile, before);
}));

test('read-only, switched owner, generation replacement and closed UI reject persistence', async () => {
  for (const condition of ['readonly', 'owner', 'generation', 'inactive']) await inRuntime({}, h => {
    h.state.failed = true; h.drive(); h.state.failed = false;
    const before = copy(h.state.profile), view = h.snapshot().advancedTrainingV234;
    if (condition === 'readonly') h.state.allowed = false;
    if (condition === 'owner') h.state.owner = 'ui243-owner-b';
    if (condition === 'generation') h.ui.generation++;
    if (condition === 'inactive') h.ui.active = false;
    assert.equal(h.ui.persistAdvancedV234(view), false); assert.equal(h.state.commits, 0); assert.deepEqual(h.state.profile, before);
    assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
  });
});

test('production pause, explicit repeat and stop respect the workshop lifecycle', async () => inRuntime({}, async h => {
  h.drive(1000, state => state.advancedTrainingV234.index === 1);
  h.runtime().pause(); const paused = h.snapshot(); h.input({ light: true }); h.frames(20);
  assert.equal(h.snapshot().tick, paused.tick); assert.equal(h.snapshot().advancedTrainingV234.index, 1);
  h.input({}); h.runtime().resume(); h.drive(); assert.equal(h.state.commits, 1);
  const old = h.runtime(), receipt = old.getAdvancedTrainingCompletionV234(); assert.ok(receipt);
  await h.start(); assert.equal(old.getAdvancedTrainingCompletionV234(), null);
  assert.equal(valid(receipt, h.state.profile), false); assert.equal(h.snapshot().fighters[0].hp, 220);
  h.drive(); assert.equal(h.state.commits, 1); h.close(); assert.equal(h.queue.size, 0);
}));

test('adversarial initial facing fixture: real crouched guard from the wrong direction takes a low hit', () => {
  const settings = config({ unlocked: ['warrior'] }), match = createXenoTrialsMatchV96(settings);
  // Deliberate preheld-guard/orientation fixture before observer/first tick, solely to
  // exercise frontal rejection. Ordinary mirror spawns never have this facing;
  // body separation prevents a fabricated cross-up during the native journey.
  match.fighters[0].facing = -1;
  match.fighters[0].guard = true;
  const teacher = observer(match); assert.ok(teacher); let budget = 1000;
  while (teacher.view().state === 'active' && budget-- > 0) {
    const input = { guard: true, crouch: true }, tick = match.tick;
    stepXenoTrialsMatchV96(match, DT, input, teacher.opponentInput(input)); teacher.observe(input, match.tick > tick);
  }
  assert.equal(teacher.view().state, 'retry'); assert.equal(teacher.view().index, 0);
  assert.ok(match.events.some(row => row.type === 'hit' && row.side === 'player'));
  assert.equal(match.events.some(row => row.type === 'block'), false);
});
