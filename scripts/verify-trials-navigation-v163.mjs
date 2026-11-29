import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { XenoTrialsUiV96 } from '../src/xeno-trials-ui-v96.js';
import { XENO_TRIALS_RIGS_V154 } from '../src/xeno-trials-rig-v154.js';
import { createXenoTrialsProgressV96, beginXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';

function target(props = {}) {
  const handlers = new Map();
  return Object.assign({ addEventListener(type, fn) { if (!handlers.has(type)) handlers.set(type, new Set()); handlers.get(type).add(fn); },
    removeEventListener(type, fn) { handlers.get(type)?.delete(fn); },
    emit(type, event = {}) {
      const dispatched = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...event };
      for (const fn of [...handlers.get(type) || []]) fn(dispatched);
      return dispatched;
    } }, props);
}

async function nativeExitHost({ exit = true, fullscreen = false, touch = false } = {}) {
  const document = target({ hidden: false, hasFocus: () => true }), window = target();
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({ measureText: t => ({ width: String(t).length * 7 }), createLinearGradient: () => gradient },
    { get: (value, key) => value[key] || (() => {}) });
  const canvas = target({ tagName: 'CANVAS', width: 1000, height: 560, setAttribute() {}, getContext: () => ctx,
    getBoundingClientRect: () => ({ left: 30, top: 20, width: 1000, height: 560 }),
    closest: () => null, focus() { document.activeElement = this; document.emit('focusin', { target: this }); } });
  const queue = new Map(), results = [];
  let serial = 0, time = 0, ui, returned = 0;
  // Declared roster unlock and1HP runtime fixture; the ticket, settlement and
  // button transactions use the production progress/UI functions.
  let progress = createXenoTrialsProgressV96();
  progress.unlocked.push('import-game-dd-wy-commando');
  const started = beginXenoTrialsV96(progress, { playerId: 'import-game-dd-wy-commando', opponentId: 'prowler',
    difficulty: 'hard', roundSeconds: 30 });
  assert.equal(started.applied, true); progress = started.state;
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, touchZonesV217: touch,
    config: { ...started.config, rulesV119: { initialHp: 1 } },
    loadImage: async path => {
      const rig = XENO_TRIALS_RIGS_V154.find(r => r.path === path);
      return { naturalWidth: rig?.sourceWidth || 1000, naturalHeight: rig?.sourceHeight || 560, complete: true };
    }, requestAnimationFrame: fn => { queue.set(++serial, fn); return serial; }, cancelAnimationFrame: id => queue.delete(id),
    onState: s => ui?.updateMatch(s), onResult: r => { results.push(structuredClone(r)); assert.equal(ui.finish(r), true); } });
  const elements = new Map([['canvas', canvas]]), attributes = new Map();
  // The declared DOM double models modal document order, hidden ancestors and
  // generated binding controls. It does not claim browser layout or CSS tests.
  const childKeys = { 'pause-overlay': ['pause-main', 'controls'],
    'pause-main': ['resume-overlay', 'replay-controls', 'exhibition-leave', 'pause-commands', 'audio-toggle',
      'retry-checkpoint-overlay', 'practice-restart', 'abandon-overlay'],
    'replay-controls': ['replay-position', 'replay-restart'], controls: ['commands-back', 'bindings-editor', 'pad-bindings-editor'] };
  const parents = new Map(Object.entries(childKeys).flatMap(([parent, children]) => children.map(child => [child, parent])));
  const tagNames = { 'pause-overlay': 'SECTION', 'pause-main': 'DIV', controls: 'SECTION',
    'replay-controls': 'DIV', 'replay-position': 'INPUT', 'bindings-editor': 'DIV', 'pad-bindings-editor': 'DIV' };
  const matches = (node, selector) => selector.split(',').some(part => {
    const item = part.trim();
    if (item === '[hidden]') return node.hidden;
    if (item === '[tabindex]:not([tabindex="-1"])') return node.hasAttribute('tabindex') && node.getAttribute('tabindex') !== '-1';
    if (item === 'a[href]') return node.tagName === 'A' && node.hasAttribute('href');
    const attr = /^\[([^=\]]+)(?:="([^"]*)")?\]$/.exec(item);
    return attr ? node.hasAttribute(attr[1]) && (attr[2] === undefined || node.getAttribute(attr[1]) === attr[2])
      : node.tagName === item.toUpperCase();
  });
  const descendants = node => [...node.children || []].flatMap(child => [child, ...descendants(child)]);
  const makeNode = (tagName, attributes = {}, parentElement = null) => {
    const attrs = new Map(Object.entries(attributes));
    const node = target({ tagName, parentElement, hidden: attrs.has('hidden'), disabled: attrs.has('disabled'),
      children: [], dataset: Object.fromEntries([...attrs].filter(([key]) => key.startsWith('data-')).map(([key, value]) =>
        [key.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value])),
      setAttribute(key, value) { attrs.set(key, String(value)); }, getAttribute: key => attrs.get(key) ?? null,
      hasAttribute: key => attrs.has(key),
      contains(other) { for (let ancestor = other; ancestor; ancestor = ancestor.parentElement) if (ancestor === this) return true; return false; },
      closest(selector) { for (let ancestor = this; ancestor; ancestor = ancestor.parentElement) if (matches(ancestor, selector)) return ancestor; return null; },
      getClientRects() { return this.closest('[hidden]') ? [] : [{ left: 0, top: 0, width: 100, height: 30 }]; },
      querySelectorAll(selector) { return descendants(this).filter(child => matches(child, selector)); },
      querySelector(selector) { return this.querySelectorAll(selector)[0] || null; },
      click() { this.onclick?.({ target: this }); },
      focus() { document.activeElement = this; document.emit('focusin', { target: this }); } });
    let markup = '';
    Object.defineProperty(node, 'innerHTML', { get: () => markup, set(value) {
      markup = String(value); this.children = [];
      // Parse generated editor tags into a tree so tabindex, button order and
      // hidden wrappers participate in the same focus query as static controls.
      const stack = [this], voidTags = new Set(['AREA', 'BASE', 'BR', 'COL', 'EMBED', 'HR', 'IMG', 'INPUT', 'LINK', 'META', 'PARAM', 'SOURCE', 'TRACK', 'WBR']);
      for (const token of markup.matchAll(/<\/?([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
        if (token[0][1] === '/') { if (stack.length > 1) stack.pop(); continue; }
        const attributes = Object.fromEntries([...token[2].matchAll(/([^\s=/>]+)(?:\s*=\s*"([^"]*)")?/g)].map(match => [match[1], match[2] ?? '']));
        const child = makeNode(token[1].toUpperCase(), attributes, stack.at(-1));
        stack.at(-1).children.push(child);
        if (!voidTags.has(child.tagName) && !token[0].endsWith('/>')) stack.push(child);
      }
    } });
    return node;
  };
  const element = key => {
    if (!elements.has(key)) {
      const node = makeNode(tagNames[key] || 'BUTTON', { 'data-xt': key }); elements.set(key, node);
      if (parents.has(key)) node.parentElement = element(parents.get(key));
      if (childKeys[key]) Object.defineProperty(node, 'children', { get: () => childKeys[key].map(element) });
    }
    return elements.get(key);
  };
  element('form').elements = new Proxy({}, { get: (_, key) => element(`form-${String(key)}`) });
  const root = target({ ownerDocument: document, removeAttribute: k => attributes.delete(k),
    getAttribute: k => attributes.get(k), setAttribute: (k, value) => attributes.set(k, value),
    querySelector: selector => element(selector.match(/data-xt="([^"]+)"/)?.[1] || 'super-control') });
  if (fullscreen) {
    document.fullscreenEnabled = true;
    root.requestFullscreen = async () => {
      document.fullscreenElement = root;
      root.emit('fullscreenchange');
    };
    document.exitFullscreen = async () => {
      document.fullscreenElement = null;
      root.emit('fullscreenchange');
    };
  }
  document.documentElement = { classList: { remove() {} } };
  class MinimalUi extends XenoTrialsUiV96 { updateOpponents() {} restorePendingSelection() {} render() {} }
  ui = new MinimalUi({ root, getProgress: () => progress, canCommit: () => true,
    onCommit(next) { progress = next; }, onReturn() { returned++; } });
  ui.active = true; ui.selectionStep = 'combat'; ui.runtime = runtime;
  assert.equal(await runtime.start(), true); canvas.focus();
  const frames = (count = 1) => { for (let n = 0; n < count; n++) {
    time += 100; const callbacks = [...queue.values()]; queue.clear(); callbacks.forEach(fn => fn(time));
  } };
  for (let frame = 0; frame < 5000; frame++) {
    const state = runtime.getState();
    if (exit ? state.exitV157 : state.phase === 'active' && !state.presentation.blocksSimulation) break;
    frames();
  }
  if (exit) assert.equal(runtime.getState().exitV157?.phase, 'playing');
  else assert.equal(runtime.getState().phase, 'active');
  return { runtime, root, document, window, canvas, element, results, ui, frames, returned: () => returned,
    progress: () => structuredClone(progress) };
}

test('keyboard focus preserves the native return action so Enter can close an actual exit without a modal stealing focus', async () => {
  const h = await nativeExitHost(), button = h.element('return'), result = structuredClone(h.results);
  button.focus();
  assert.equal(h.runtime.getState().paused, false); assert.equal(h.document.activeElement, button);
  h.window.emit('keydown', { target: button, code: 'Enter' });
  // The DOM host supplies the button's standard Enter default activation; the
  // actual production onclick then owns close/stop/navigation and cleanup.
  if (h.document.activeElement === button) button.onclick();
  assert.equal(h.ui.runtime, null); assert.equal(h.returned(), 1);
  assert.deepEqual(h.results, result); assert.equal(h.runtime.getState().exitV157, null);
});

test('a real primary-pointer return gesture keeps its target through focus until the native click closes the exit', async () => {
  const h = await nativeExitHost(), button = h.element('return');
  const result = structuredClone(h.results);
  h.document.emit('pointerdown', { target: button, button: 0, pointerId: 7, isPrimary: true });
  button.focus();
  assert.equal(h.runtime.getState().paused, false, 'pointer focus cannot insert the pause modal over its own pending return click');
  assert.equal(h.document.activeElement, button);
  h.document.emit('pointerup', { target: button, button: 0, pointerId: 7, isPrimary: true });
  button.onclick();
  assert.equal(h.ui.runtime, null); assert.equal(h.ui.active, false); assert.equal(h.returned(), 1);
  assert.equal(h.runtime.getState().exitV157, null); assert.deepEqual(h.results, result);
});

test('ordinary menu fields, unrelated buttons, hidden documents and blur keep their native pause ownership', async () => {
  for (const kind of ['field', 'other-menu', 'hidden', 'blur']) {
    const h = await nativeExitHost();
    if (kind === 'field' || kind === 'other-menu') h.element(kind).focus();
    if (kind === 'hidden') { h.document.hidden = true; h.document.emit('visibilitychange'); }
    if (kind === 'blur') h.window.emit('blur');
    assert.equal(h.runtime.getState().paused, true, kind);
    if (kind !== 'hidden') assert.equal(h.document.activeElement, h.element('resume-overlay'), kind);
    assert.equal(h.results.length, 1); h.ui.close();
  }
});

test('focusing return releases held combat movement and requires a real key release before rearming it', async () => {
  const h = await nativeExitHost({ exit: false });
  h.window.emit('keydown', { target: h.canvas, code: 'ArrowRight' }); h.frames();
  assert.equal(h.runtime.getState().fighters[0].previousInput.right, true);
  h.element('return').focus();
  assert.equal(h.runtime.getState().paused, false);
  assert.equal(h.runtime.getState().fighters[0].previousInput.right, false);
  h.window.emit('keydown', { target: h.canvas, code: 'ArrowRight', repeat: true }); h.frames();
  assert.equal(h.runtime.getState().fighters[0].previousInput.right, false);
  h.window.emit('keyup', { target: h.canvas, code: 'ArrowRight' });
  h.window.emit('keydown', { target: h.canvas, code: 'ArrowRight', repeat: false }); h.frames();
  assert.equal(h.runtime.getState().fighters[0].previousInput.right, true); h.ui.close();
});

test('the combat tablet enters and exits its own fullscreen without pausing the fight on button focus', async () => {
  const h = await nativeExitHost({ exit: false, fullscreen: true });
  h.ui.selectionStep = 'combat';
  const button = h.element('tablet-fullscreen');
  const attributes = new Map();
  button.setAttribute = (key, value) => attributes.set(key, value);
  assert.equal(button.hidden, false);
  button.focus();
  assert.equal(h.runtime.getState().paused, false);
  await button.onclick();
  assert.equal(h.document.fullscreenElement, h.root);
  assert.equal(attributes.get('aria-pressed'), 'true');
  h.ui.close();
  assert.equal(h.document.fullscreenElement, null);
  assert.equal(attributes.get('aria-pressed'), 'false');
});

test('a paused unfinished ticket keeps its real abandonment action and both modal focus boundaries', async () => {
  const h = await nativeExitHost({ exit: false }), initial = h.progress();
  h.runtime.pause();
  const resume = h.element('resume-overlay'), abandon = h.element('abandon-overlay');
  assert.equal(abandon.hidden, false); assert.equal(abandon.disabled, false);
  assert.equal(h.document.activeElement, resume);
  assert.equal(h.document.emit('keydown', { code: 'Tab', shiftKey: true, target: resume }).defaultPrevented, true);
  assert.equal(h.document.activeElement, abandon);
  assert.equal(h.document.emit('keydown', { code: 'Tab', target: abandon }).defaultPrevented, true);
  assert.equal(h.document.activeElement, resume);
  abandon.onclick();
  assert.equal(h.ui.runtime, null); assert.equal(h.progress().pending, null);
  assert.equal(h.progress().credits, initial.credits); assert.equal(h.progress().xp, initial.xp);
  assert.equal(h.progress().ledger.at(-1).winner, 'abandoned'); assert.equal(h.results.length, 0);
  h.ui.close();
});

test('a paused completed outro offers only applicable actions and keeps Tab inside the pause dialog', async () => {
  const h = await nativeExitHost(), settled = h.progress(), result = structuredClone(h.results);
  assert.equal(settled.pending, null); assert.equal(settled.ledger.length, 1);
  assert.notEqual(settled.ledger[0].winner, 'abandoned');
  h.runtime.pause();
  const overlay = h.element('pause-overlay'), resume = h.element('resume-overlay'), abandon = h.element('abandon-overlay');
  assert.equal(overlay.hidden, false); assert.equal(abandon.hidden, true); assert.equal(abandon.disabled, true);
  const frozen = h.runtime.getState();
  assert.equal(h.document.activeElement, resume);
  assert.equal(h.document.emit('keydown', { code: 'Tab', shiftKey: true, target: resume }).defaultPrevented, true);
  assert.equal(h.document.activeElement, h.element('pause-commands'));
  assert.equal(h.document.emit('keydown', { code: 'Tab', target: h.element('pause-commands') }).defaultPrevented, true);
  assert.equal(h.document.activeElement, resume);
  // A previously queued handler cannot overwrite the completed result either.
  abandon.onclick();
  assert.equal(h.ui.runtime, h.runtime); assert.deepEqual(h.progress(), settled);
  h.frames(5); assert.deepEqual(h.runtime.getState(), frozen);
  resume.onclick(); h.frames(2);
  assert.equal(h.runtime.getState().paused, false); assert.deepEqual(h.progress(), settled);
  assert.deepEqual(h.results, result); h.ui.close();
});

test('the pause commands keep the fight frozen, trap Tab, and give Escape to their Back action', async () => {
  const h = await nativeExitHost({ exit: false });
  const overlay = h.element('pause-overlay'), page = h.element('controls'), main = h.element('pause-main');
  const commands = h.element('pause-commands'), back = h.element('commands-back');
  const attributes = new Map();
  overlay.setAttribute = (key, value) => attributes.set(key, value);
  h.runtime.pause();
  const frozen = h.runtime.getState();
  assert.equal(page.hidden, true);
  assert.equal(main.hidden, false);
  commands.click();
  assert.equal(page.hidden, false);
  assert.equal(main.hidden, true);
  assert.equal(attributes.get('aria-labelledby'), 'xeno-trials-commands-title-v217');
  assert.equal(h.document.activeElement, back);
  const editor = h.element('pad-bindings-editor'), resetBindings = editor.querySelector('[data-xt-pad-reset]');
  assert.equal(editor.querySelectorAll('select').length, 36, 'both physical pad columns and their two ports remain inside the modal');
  assert.equal(editor.querySelectorAll('input').length, 1, 'deadzone participates in native focus navigation');
  assert.ok(resetBindings, 'the actual generated binding editor participates in the dialog focus order');
  assert.equal(h.element('resume-overlay').closest('[hidden]'), main);
  assert.equal(h.element('resume-overlay').getClientRects().length, 0);
  assert.equal(resetBindings.closest('[hidden]'), null);
  assert.equal(h.document.emit('keydown', { code: 'Tab', shiftKey: true, target: back }).defaultPrevented, true);
  assert.equal(h.document.activeElement, resetBindings);
  assert.equal(h.document.emit('keydown', { code: 'Tab', target: resetBindings }).defaultPrevented, true);
  assert.equal(h.document.activeElement, back);
  // Intermediate focus uses the browser's ordinary Tab default; the trap only
  // prevents escape at either boundary of the complete controls/editor page.
  assert.equal(h.document.emit('keydown', { code: 'Tab', target: back }).defaultPrevented, false);
  h.canvas.focus();
  assert.equal(h.document.activeElement, h.canvas);
  assert.equal(h.document.emit('keydown', { code: 'Tab', target: h.canvas }).defaultPrevented, true);
  assert.equal(h.document.activeElement, back);
  h.canvas.focus();
  const escape = h.document.emit('keydown', { code: 'Escape', target: h.canvas });
  assert.equal(escape.defaultPrevented, true);
  h.window.emit('keydown', escape);
  assert.equal(page.hidden, true);
  assert.equal(main.hidden, false);
  assert.equal(attributes.get('aria-labelledby'), 'xeno-trials-pause-title-v119');
  assert.equal(h.document.activeElement, commands);
  h.frames(6);
  assert.deepEqual(h.runtime.getState(), frozen);
  commands.click();
  back.click();
  assert.equal(h.document.activeElement, commands);
  const resumeEscape = h.document.emit('keydown', { code: 'Escape', target: commands });
  assert.equal(resumeEscape.defaultPrevented, false);
  h.window.emit('keydown', resumeEscape);
  assert.equal(h.runtime.getState().paused, false);
  assert.equal(h.document.activeElement, h.canvas);
  h.ui.close();
});

test('arena touch zones keep mouse clicks inert and release held actions on drag, cancel, and pause', async () => {
  const h = await nativeExitHost({ exit: false, touch: true });
  const sample = { pointerId: 7, clientX: 405, clientY: 70 };
  const input = () => h.runtime.getState().fighters[0].previousInput;
  h.canvas.emit('pointerdown', { ...sample, pointerType: 'mouse' }); h.frames();
  assert.equal(input().right, false);
  const captured = [];
  h.canvas.setPointerCapture = id => captured.push(id);
  const touch = { ...sample, pointerType: 'touch' };
  assert.equal(h.canvas.emit('pointerdown', touch).defaultPrevented, true);
  assert.deepEqual(captured, [7]);
  h.frames(); assert.equal(input().right, true);
  h.canvas.emit('pointermove', { ...touch, clientX: 155 }); h.frames();
  assert.equal(input().right, false); assert.equal(input().left, true);
  h.canvas.emit('pointercancel', touch); h.frames();
  assert.equal(input().left, false);
  h.canvas.emit('pointerdown', touch); h.frames();
  assert.equal(input().right, true);
  h.runtime.pause(); h.runtime.resume();
  h.canvas.emit('pointermove', touch); h.frames(2);
  assert.equal(input().right, false);
  h.ui.close();
});
