import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize,
  completeXenoTrialsProjectileDefenseTrainingV247 as persist, unlockXenoTrialsFighterV96 as unlock, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { validXenoTrialsProjectileDefenseCompletionV247 as valid } from '../src/xeno-trials-projectile-defense-training-v247.js';
const ID = 'projectile-defense', copy = value => JSON.parse(JSON.stringify(value));

// Real UI.launch/updateMatch/persistAdvanced and real runtime/engine. DOM,
// Canvas, image-header dimensions, RAF scheduling and failed storage commits
// are deterministic host doubles. No match state or completion callback is
// injected. These are Node logical-input tests, not browser/device/layout QA.
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({ addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, extra = {}) { for (const fn of [...listeners.get(type) || []]) fn({ type, preventDefault() {}, stopPropagation() {}, ...extra }); },
    count() { return [...listeners.values()].reduce((sum, rows) => sum + rows.size, 0); } }, extra);
}
function dimensions(path) {
  try { const bytes = readFileSync(new URL('..' + path, import.meta.url));
    if (bytes.subarray(1, 4).toString() === 'PNG') return { naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20) };
  } catch {}
  return { naturalWidth: 1024, naturalHeight: 1024 };
}
function fixture(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true, hasFocus() { return this.focused; },
    querySelectorAll: () => [], documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), nodes = new Map(); let serial = 0, now = 0;
  // Pre-existing 450-credit profile uses the official 300-credit Spitter purchase
  // before runtime construction. The three-starter fixture makes no purchase.
  let progress = normalize(options.starters ? fresh() : unlock({ ...fresh(), credits: 450 }, 'spitter').state);
  const raf = fn => { queue.set(++serial, fn); return serial; }, cancel = id => queue.delete(id);
  const ctx = new Proxy({ globalAlpha: 1, measureText: text => ({ width: String(text).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
  { get: (target, key) => target[key] ?? (() => {}) });
  Object.assign(window, { requestAnimationFrame: raf, cancelAnimationFrame: cancel, document,
    navigator: { getGamepads: () => [] }, Image: class { set src(path) {
      Object.assign(this, dimensions(path), { complete: true }); queueMicrotask(() => this.onload?.());
    } } });
  document.defaultView = window;
  const element = extra => emitter({ hidden: true, disabled: false, value: '', textContent: '', innerHTML: '', options: [],
    ownerDocument: document, dataset: {}, setAttribute() {}, getAttribute() { return null; }, append() {},
    scrollIntoView() {}, focus() { document.activeElement = this; },
    querySelector(selector) { return el('query:' + selector); }, querySelectorAll: () => [], ...extra });
  const canvas = element({ tagName: 'CANVAS', width: 1000, height: 560, getContext: () => ctx,
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, width: 1000, height: 560 }), closest: () => null });
  document.activeElement = canvas;
  function el(key) { if (key === 'canvas') return canvas; if (!nodes.has(key)) nodes.set(key, element()); return nodes.get(key); }
  const root = element({ scrollTop: 0 }), state = { owner: 'workshop247-a', allowed: true, fail: false, attempts: 0, commits: 0, messages: [] };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), { active: true, generation: 247, root, el,
    selectionStep: 'advanced', runtime: null, unsavedResult: null, exhibitionSelectionV232: { record: false },
    advancedSelectionV234: { projectileDefenseDummy: 'coach' },
    state: () => copy(progress), getProgress: () => copy(progress), getOwnerIdV233: () => state.owner,
    canCommit: () => state.allowed,
    getReducedMotion: () => true, audioEnabledV189: false, render() {},
    replayStorageV232: () => ({ getItem: () => null, setItem() {}, removeItem() {} }),
    onCommit(value) { state.attempts++; if (state.fail) throw Error('quota'); progress = normalize(copy(value)); state.commits++; },
    message(text) { state.messages.push(text); }, canTakeoverReplayV237: () => false,
    setPauseCommands() {}, closeRuntime() { this.runtime?.stop(); this.runtime = null; this.generation++; }
  });
  const h = { ui, root, state, window, document, queue, el, nodes,
    get progress() { return progress; }, runtime: () => ui.runtime, snapshot: () => ui.runtime?.getState(),
    frames(count = 1) { for (let n = 0; n < count; n++) { now += 1000 / 120;
      const callbacks = [...queue.values()]; queue.clear(); for (const fn of callbacks) fn(now); } },
    async start(skip = true) { assert.equal(await ui.startAdvancedV234(ID), true);
      if (skip) { ui.runtime.skipSequence(); let n = 0;
        while (h.snapshot().presentation.blocksSimulation && n++ < 1000) h.frames(); assert.ok(n < 1000); h.frames(2); }
      return h;
    }, close() { ui.closeRuntime(); assert.equal(queue.size, 0); }
  };
  return h;
}
function controls(h) {
  const snapshot = h.snapshot(), view = snapshot.advancedTrainingV234;
  if (view.phase === 0) return { guard: true };
  return view.phase === 2 && view.secondEmitted && snapshot.fighters[0].y === 0 ? { jump: true } : {};
}
function drive(h, predicate, budget = 16000) {
  for (let n = 0; n < budget && !predicate(h.snapshot()); n++) {
    const view = h.snapshot().advancedTrainingV234;
    assert.equal(view.state, 'active', view.retryCue || view.cue);
    const input = controls(h);
    for (const key of ['left', 'right', 'light', 'parry', 'guard', 'super', 'jump']) h.runtime().setInput(key, input[key] === true);
    h.frames();
  }
  assert.ok(predicate(h.snapshot()), JSON.stringify(h.snapshot().advancedTrainingV234));
}
async function using(options, action) {
  const h = fixture(options), saved = { window: globalThis.window, document: globalThis.document };
  globalThis.window = h.window; globalThis.document = h.document;
  try { return await action(h); }
  finally { h.close(); globalThis.window = saved.window; globalThis.document = saved.document; }
}

test('real UI launch hides the course HUD during intro; Skip starts full native resources with pre-existing rights', async () => using({}, async h => {
  await h.start(false); let s = h.snapshot(); assert.equal(s.presentation.blocksSimulation, true);
  assert.equal(h.el('advanced-hud').hidden, true); assert.equal(h.el('skip-sequence').hidden, false);
  assert.equal(s.advancedTrainingV234.phase, 0); assert.equal(h.progress.credits, 150);
  h.runtime().skipSequence(); for (let n = 0; n < 1000 && h.snapshot().presentation.blocksSimulation; n++) h.frames();
  h.frames(20); s = h.snapshot(); assert.equal(s.presentation.blocksSimulation, false);
  assert.equal(h.el('advanced-hud').hidden, false); assert.equal(s.fighters[0].superMeterV148, 0);
  assert.equal(s.fighters[0].hp, 220); assert.equal(s.fighters[1].hp, 185); assert.equal(s.fighters[1].stamina, 100);
  assert.equal(h.progress.ledger.length, 0); assert.deepEqual(h.progress.unlocked, ['warrior', 'runner', 'arachnoid', 'spitter']);
}));
test('production UI/runtime save the native block and crossed second projectile as one zero-economy mark', async () => using({}, async h => {
  await h.start(); const before = copy(h.progress); drive(h, s => s.advancedTrainingV234.state === 'complete');
  const s = h.snapshot(), c = h.runtime().getAdvancedTrainingCompletionV234(); assert.ok(c);
  assert.equal(valid(c, h.progress), true); assert.equal(c.chipDamage, 3); assert.equal(c.finalHp, 217);
  assert.equal(s.fighters[0].hp, 217); assert.equal(s.fighters[1].hp, 185); assert.equal(c.firstProjectileId < c.secondProjectileId, true);
  assert.ok(c.crossingHurtBottom > c.crossingShotY); assert.ok(c.crossingShotX < c.crossingHurtLeft - 9);
  assert.ok(c.neutralTick >= c.endTick + 23); assert.equal(s.projectiles.length, 0);
  assert.equal(s.opponentInputSourceV163, 'direct'); // Declared coach, no native CPU claim.
  assert.deepEqual(h.progress, { ...before, advancedTrainingClearedV234: [ID] }); assert.equal(h.state.commits, 1);
  assert.equal(h.el('advanced-save').hidden, true); assert.equal(h.el('advanced-actions').hidden, false);
  assert.equal(h.el('advanced-title').textContent, 'Ligne de tir · garde et saut');
}));
test('save quota refusal preserves a live completion and retry writes once without extra rights or rewards', async () => using({}, async h => {
  h.state.fail = true; await h.start(); const before = copy(h.progress);
  drive(h, s => s.advancedTrainingV234.state === 'complete'); assert.deepEqual(h.progress, before);
  const c = h.runtime().getAdvancedTrainingCompletionV234(); assert.equal(valid(c, h.progress), true);
  assert.equal(h.el('advanced-save').hidden, false); h.state.fail = false;
  h.ui.updateMatch(h.snapshot()); assert.deepEqual(h.progress, { ...before, advancedTrainingClearedV234: [ID] });
  assert.equal(h.state.commits, 1); const paid = copy(h.progress); h.ui.updateMatch(h.snapshot());
  assert.deepEqual(h.progress, paid); assert.equal(h.state.commits, 1); assert.equal(h.el('advanced-save').hidden, true);
}));
test('native pause during flight expires the witness; Rejouer opens a new ordinary course', async () => using({}, async h => {
  await h.start(); drive(h, s => s.advancedTrainingV234.secondEmitted);
  const tick = h.snapshot().tick, old = h.runtime(); assert.equal(old.pause(), true); h.frames(40);
  assert.equal(h.snapshot().tick, tick); assert.equal(h.snapshot().advancedTrainingV234.state, 'retry');
  assert.equal(h.el('pause-overlay').hidden, true);
  assert.equal(h.el('advanced-actions').hidden, false);
  assert.equal(old.getAdvancedTrainingCompletionV234(), null); assert.equal(old.resume(), false);
  await h.start(); assert.notEqual(h.runtime(), old); assert.equal(h.snapshot().advancedTrainingV234.phase, 0);
  assert.equal(h.snapshot().fighters[0].hp, 220); assert.equal(h.snapshot().fighters[0].superMeterV148, 0);
  assert.equal(h.progress.credits, 150); assert.equal(h.state.commits, 0);
  drive(h, s => s.advancedTrainingV234.state === 'complete'); assert.deepEqual(h.progress.advancedTrainingClearedV234, [ID]);
}));
test('a safe pause before firing freezes ticks and resumes through the native input release boundary', async () => using({}, async h => {
  await h.start(); h.runtime().setInput('guard', true); h.frames(3);
  const tick = h.snapshot().tick; assert.equal(h.runtime().pause(), true); h.frames(30);
  assert.equal(h.snapshot().tick, tick); assert.equal(h.snapshot().advancedTrainingV234.state, 'active');
  assert.equal(h.el('pause-overlay').hidden, false);
  h.runtime().setInput('guard', false); assert.equal(h.runtime().resume(), true); h.frames(2);
  drive(h, s => s.advancedTrainingV234.state === 'complete'); assert.equal(h.progress.credits, 150);
}));
test('owner, focus and hidden-document changes permanently revoke active and unsaved completed witnesses', async () => {
  for (const reason of ['owner', 'focus', 'hidden']) for (const completed of [false, true]) await using({}, async h => {
    h.state.fail = true; await h.start();
    if (completed) drive(h, s => s.advancedTrainingV234.state === 'complete'); else h.frames(10);
    const c = h.runtime().getAdvancedTrainingCompletionV234(); if (completed) assert.equal(valid(c, h.progress), true);
    if (reason === 'owner') h.state.owner = 'workshop247-b';
    else if (reason === 'focus') { h.document.focused = false; h.window.emit('blur'); }
    else { h.document.hidden = true; h.document.emit('visibilitychange'); }
    assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
    h.state.owner = 'workshop247-a'; h.document.focused = true; h.document.hidden = false;
    assert.equal(valid(c, h.progress), false); assert.equal(persist(h.progress, c).applied, false);
    h.state.fail = false; assert.equal(h.ui.persistAdvancedV234(h.snapshot().advancedTrainingV234), false);
    assert.equal(h.progress.advancedTrainingClearedV234, undefined); assert.equal(h.state.commits, 0);
    assert.match(h.el('advanced-cue').textContent, /Relevé interrompu/); assert.equal(h.el('advanced-actions').hidden, false);
    await h.start(); assert.equal(h.snapshot().advancedTrainingV234.phase, 0); assert.equal(h.snapshot().fighters[0].hp, 220);
  });
});
test('detaching the real runtime invalidates an unsaved receipt and removes RAF/listeners', async () => using({}, async h => {
  h.state.fail = true; await h.start(); drive(h, s => s.advancedTrainingV234.state === 'complete');
  const runtime = h.runtime(), c = runtime.getAdvancedTrainingCompletionV234(); assert.equal(valid(c, h.progress), true);
  h.ui.closeRuntime(); assert.equal(valid(c, h.progress), false); assert.equal(runtime.getAdvancedTrainingCompletionV234(), null);
  assert.equal(h.queue.size, 0); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
  assert.equal(h.progress.advancedTrainingClearedV234, undefined); assert.equal(h.state.commits, 0);
}));
test('a persisted mark survives owner reload and can be replayed without another write or economic change', async () => using({}, async h => {
  await h.start(); drive(h, s => s.advancedTrainingV234.state === 'complete'); const saved = copy(h.progress);
  h.ui.closeRuntime(); h.ui.onCommit(normalize(copy(saved))); const writes = h.state.commits;
  assert.deepEqual(h.progress, saved); await h.start(); drive(h, s => s.advancedTrainingV234.state === 'complete');
  assert.deepEqual(h.progress, saved); assert.equal(h.state.commits, writes); assert.equal(h.progress.credits, 150);
}));
test('production start rejects three starters, wrong identities, read-only owners and real pending tickets', async () => {
  await using({ starters: true }, async h => {
    const before = copy(h.progress); assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null);
    assert.deepEqual(h.progress, before); assert.equal(h.state.commits, 0);
  });
  await using({}, async h => {
    h.ui.advancedSelectionV234.player0 = 'runner'; assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null);
    delete h.ui.advancedSelectionV234.player0; h.state.allowed = false;
    assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null); h.state.allowed = true;
    const issued = begin(h.progress, { playerId: 'warrior' }); assert.equal(issued.applied, true); h.ui.onCommit(issued.state);
    assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null);
    assert.equal(h.progress.credits, 150); assert.equal(h.progress.xp, 0); assert.deepEqual(h.progress.ledger, []);
  });
});
