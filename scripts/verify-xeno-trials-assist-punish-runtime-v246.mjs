import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { createXenoTrialsProgressV96 as fresh, normalizeXenoTrialsProgressV96 as normalize,
  completeXenoTrialsAssistPunishTrainingV246 as persist, beginXenoTrialsV96 as begin } from '../src/xeno-trials-progress-v96.js';
import { validXenoTrialsAssistPunishCompletionV246 as valid } from '../src/xeno-trials-assist-punish-training-v246.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 as fighter } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 as attack } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 as attacks } from '../src/xeno-trials-combat-contract-v186.js';
const ID = 'assist-punish', copy = value => JSON.parse(JSON.stringify(value));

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
function fixture(profile = 'heavy') {
  const window = emitter(), document = emitter({ hidden: false, focused: true, hasFocus() { return this.focused; },
    querySelectorAll: () => [], documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), nodes = new Map(); let serial = 0, now = 0, progress = normalize(fresh());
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
  const root = element({ scrollTop: 0 }), state = { owner: 'workshop246-a', allowed: true, fail: false, attempts: 0, commits: 0, messages: [] };
  const ui = Object.assign(Object.create(XenoTrialsUiV96.prototype), { active: true, generation: 246, root, el,
    selectionStep: 'advanced', runtime: null, unsavedResult: null, exhibitionSelectionV232: { record: false },
    advancedSelectionV234: { assistPunishProfile: profile, assistPunishDummy: 'coach' },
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
  const snapshot = h.snapshot(), view = snapshot.advancedTrainingV234, [p, o] = snapshot.fighters, distance = gap(p, o);
  if (view.releaseRequired) return {};
  if (view.phase === 0) return { left: o.x < p.x && distance > 0, right: o.x > p.x && distance > 0,
    light: distance <= 38 && snapshot.tick % 3 === 0 };
  if (view.phase === 1) { const reserve = snapshot.tagV232.teams.opponent.members[1], strike = reserve.attack;
    const spec = strike && attack(fighter(reserve.id), strike.kind, attacks[strike.kind]);
    return { parry: Boolean(spec && strike.age >= spec.startup - 4 / 120) };
  }
  return view.phase === 3 ? { guard: true, super: true } : {};
}
function drive(h, predicate, budget = 16000) {
  for (let n = 0; n < budget && !predicate(h.snapshot()); n++) {
    const view = h.snapshot().advancedTrainingV234;
    assert.equal(view.state, 'active', view.retryCue || view.cue);
    const input = controls(h);
    for (const key of ['left', 'right', 'light', 'parry', 'guard', 'super']) h.runtime().setInput(key, input[key] === true);
    h.frames();
  }
  assert.ok(predicate(h.snapshot()), JSON.stringify(h.snapshot().advancedTrainingV234));
}
async function using(profile, action) {
  const h = fixture(profile), saved = { window: globalThis.window, document: globalThis.document };
  globalThis.window = h.window; globalThis.document = h.document;
  try { return await action(h); }
  finally { h.close(); globalThis.window = saved.window; globalThis.document = saved.document; }
}

test('real UI launch hides the workshop HUD during the native intro and Skip enters the ordinary zero-meter course', async () => using('light', async h => {
  await h.start(false); let s = h.snapshot(); assert.equal(s.presentation.blocksSimulation, true);
  assert.equal(h.el('advanced-hud').hidden, true); assert.equal(h.el('skip-sequence').hidden, false);
  assert.equal(s.advancedTrainingV234.phase, 0); assert.equal(h.progress.credits, 150);
  h.runtime().skipSequence(); for (let n = 0; n < 1000 && h.snapshot().presentation.blocksSimulation; n++) h.frames();
  h.frames(20); s = h.snapshot(); assert.equal(s.presentation.blocksSimulation, false);
  assert.equal(h.el('advanced-hud').hidden, false); assert.equal(s.fighters[0].superMeterV148, 0);
  assert.equal(s.fighters[0].hp, 220); assert.equal(h.progress.ledger.length, 0);
}));
test('light support course completes through production UI/runtime and saves one mark without any economic result', async () => using('light', async h => {
  await h.start(); drive(h, s => s.advancedTrainingV234.state === 'complete');
  const s = h.snapshot(), c = h.runtime().getAdvancedTrainingCompletionV234(); assert.ok(c);
  assert.equal(c.assistMeterCost, 25); assert.equal(c.hitDamage, 42); assert.equal(s.fighters[1].hp, 52);
  assert.equal(s.opponentInputSourceV163, 'direct'); // Declared coach P2 stream, not CPU evidence.
  assert.deepEqual(h.progress.advancedTrainingClearedV234, [ID]); assert.equal(h.state.commits, 1);
  assert.equal(h.progress.credits, 150); assert.equal(h.progress.xp, 0); assert.deepEqual(h.progress.ledger, []);
  assert.equal(h.progress.pending, null); assert.equal(h.el('advanced-save').hidden, true);
}));
test('heavy support completion survives a real UI commit refusal and manual retry without duplicate marks or gains', async () => using('heavy', async h => {
  h.state.fail = true; await h.start(); const before = copy(h.progress);
  drive(h, s => s.advancedTrainingV234.state === 'complete'); assert.deepEqual(h.progress, before);
  const c = h.runtime().getAdvancedTrainingCompletionV234(); assert.ok(c); assert.equal(c.assistMeterCost, 35);
  assert.equal(h.el('advanced-save').hidden, false); h.state.fail = false;
  h.ui.updateMatch(h.snapshot()); assert.deepEqual(h.progress.advancedTrainingClearedV234, [ID]);
  assert.equal(h.state.commits, 1); const paid = copy(h.progress);
  h.ui.updateMatch(h.snapshot()); assert.deepEqual(h.progress, paid); assert.equal(h.state.commits, 1);
  assert.equal(h.el('advanced-save').hidden, true); assert.equal(h.progress.credits, 150); assert.equal(h.progress.xp, 0);
}));
test('native pause expires an armed attempt and production Rejouer creates a fresh ordinary course without refilling the old match', async () => using('heavy', async h => {
  await h.start(); drive(h, s => s.advancedTrainingV234.phase === 2);
  const tick = h.snapshot().tick; assert.equal(h.runtime().pause(), true); h.frames(40);
  assert.equal(h.snapshot().tick, tick); assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
  assert.equal(h.runtime().resume(), true); h.frames(3); assert.equal(h.snapshot().advancedTrainingV234.state, 'retry');
  const old = h.runtime(); await h.start(); assert.notEqual(h.runtime(), old);
  assert.equal(h.snapshot().advancedTrainingV234.phase, 0); assert.equal(h.snapshot().fighters[0].superMeterV148, 0);
  assert.equal(h.snapshot().fighters[0].hp, 220); assert.equal(h.progress.credits, 150); assert.equal(h.state.commits, 0);
}));
test('real owner and focus changes permanently revoke unsaved live runtime receipts', async () => {
  for (const reason of ['owner', 'focus']) await using('heavy', async h => {
    h.state.fail = true; await h.start(); drive(h, s => s.advancedTrainingV234.state === 'complete');
    const c = h.runtime().getAdvancedTrainingCompletionV234(); assert.ok(valid(c, h.progress));
    if (reason === 'owner') h.state.owner = 'workshop246-b';
    else { h.document.focused = false; h.window.emit('blur'); }
    assert.equal(h.runtime().getAdvancedTrainingCompletionV234(), null);
    h.state.owner = 'workshop246-a'; h.document.focused = true;
    assert.equal(valid(c, h.progress), false); assert.equal(persist(h.progress, c).applied, false);
    h.state.fail = false; assert.equal(h.ui.persistAdvancedV234(h.snapshot().advancedTrainingV234), false);
    assert.equal(h.progress.advancedTrainingClearedV234, undefined); assert.equal(h.state.commits, 0);
    assert.match(h.el('advanced-cue').textContent, /Relevé interrompu/); assert.equal(h.el('advanced-actions').hidden, false);
    await h.start(); assert.equal(h.snapshot().advancedTrainingV234.phase, 0);
    assert.equal(h.snapshot().fighters[0].superMeterV148, 0); assert.equal(valid(c, h.progress), false);
  });
  await using('light', async h => {
    await h.start(); h.frames(20); assert.equal(h.snapshot().advancedTrainingV234.state, 'active');
    h.document.focused = false; h.window.emit('blur');
    assert.equal(h.snapshot().advancedTrainingV234.state, 'stopped');
    assert.match(h.el('advanced-cue').textContent, /Relevé interrompu/); assert.equal(h.el('advanced-actions').hidden, false);
    h.document.focused = true; h.window.emit('focus'); await h.start();
    assert.equal(h.snapshot().advancedTrainingV234.phase, 0); assert.equal(h.snapshot().fighters[0].superMeterV148, 0);
  });
});
test('production start rejects wrong team choices, read-only owners and real pending tickets before creating a runtime', async () => using('heavy', async h => {
  h.ui.advancedSelectionV234.player0 = 'queen'; assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null);
  delete h.ui.advancedSelectionV234.player0; h.state.allowed = false;
  assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null); h.state.allowed = true;
  const issued = begin(h.progress, { playerId: 'warrior' }); assert.equal(issued.applied, true); h.ui.onCommit(issued.state);
  assert.equal(h.ui.startAdvancedV234(ID), false); assert.equal(h.runtime(), null);
  assert.equal(h.progress.credits, 150); assert.equal(h.progress.xp, 0); assert.deepEqual(h.progress.ledger, []);
}));
