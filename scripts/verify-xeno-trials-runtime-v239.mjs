import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsDefaultBindingsV234 } from '../src/xeno-trials-bindings-v234.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { getXenoTrialsBodyBoundsV105, getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_STAGES_V96 } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_STAGE_LINKS_V239 as LINKS } from '../src/xeno-trials-stage-links-v239.js';
import { XENO_TRIALS_TRANSIT_ART_V239 as ART } from '../src/xeno-trials-transit-art-v239.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsCameraV119 } from '../src/xeno-trials-scale-v110.js';

// Production runtime/engine/adapters and real PNG dimensions. Declared host
// doubles: DOM events/focus and pointer capture, a controlled 60/120 Hz RAF,
// Canvas paint spies, image decoding from PNG headers and an empty pad list.
// All successful attacks, recordings and crossings use physical event streams
// from ordinary spawns and full native resources. No HP, position, RNG, meter,
// combat result, native tick or scene callback is injected into gameplay. The
// camera-only test translates detached render inputs to test coordinate rebasing.
// These are host
// integration tests, not a physical-device or Chromium playthrough.
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, supplied = {}) {
      const event = { type, defaultPrevented: false, isTrusted: true,
        preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...supplied };
      for (const fn of [...listeners.get(type) || []]) fn(event);
      return event;
    }, count: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0),
  }, extra);
}
function decoded(path) {
  try {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    if (bytes.subarray(1, 4).toString() === 'PNG') return { naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20), complete: true, src: path };
  } catch {}
  return { naturalWidth: 1024, naturalHeight: 1024, complete: true, src: path };
}
const duel = () => ({ playerId: 'warrior', opponentId: 'runner', introSeconds: 0,
  seed: 239, stageId: 'containment-deck', roundSeconds: 180,
  exhibitionV232: { mode: 'duel', controls: 'local' } });
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), loaded = new Set(), texts = [], draws = [];
  let serial = 0, now = 0;
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    fillText(value) { texts.push(String(value)); }, drawImage(image, ...args) { draws.push({ path: image?.src, args }); },
  }, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = emitter({ tagName: 'CANVAS', width: 1000, height: 560, ownerDocument: document,
    captures: new Set(), setPointerCapture(id) { this.captures.add(id); }, releasePointerCapture(id) { this.captures.delete(id); },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 560 }),
    getContext: () => context, closest: () => null, setAttribute() {}, focus() { document.activeElement = this; } });
  document.activeElement = canvas;
  const root = emitter({ contains: target => target === canvas || target?.control === true });
  const requestAnimationFrame = fn => { queue.set(++serial, fn); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, navigator: { getGamepads: () => [] } });
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, controlsRoot: root,
    config: duel(), audioEnabled: false, reducedMotion: false, recordReplayV232: false,
    loadImage: async path => { loaded.add(path); if (options.failTransit && path === ART.path) throw new Error('optional scenery fixture'); return decoded(path); },
    getGamepads: () => [], requestAnimationFrame, cancelAnimationFrame, ...options });
  const h = { window, document, canvas, root, runtime, queue, loaded, texts, draws,
    state: () => runtime.getState(),
    frames(count = 1) { for (let i = 0; i < count; i++) {
      now += 1000 / (options.hostHz || 120); const pending = [...queue.values()]; queue.clear(); for (const fn of pending) fn(now);
    } },
    key(code, down = true, fields = {}) { return window.emit(down ? 'keydown' : 'keyup', { code, target: canvas, ...fields }); },
    tap(code, fields = {}) { h.key(code, true, fields); h.key(code, false, fields); },
    button(action) { return { control: true, tagName: 'BUTTON', captures: new Set(),
      getAttribute: name => name === 'data-xeno-action' ? action : null,
      closest(selector) { return selector.includes('data-xeno-action') || selector.includes('button') ? this : null; },
      setPointerCapture(id) { this.captures.add(id); }, releasePointerCapture(id) { this.captures.delete(id); } }; },
    async start() {
      assert.equal(await runtime.start(), true); runtime.skipSequence(); let budget = 1000;
      while (h.state().presentation.blocksSimulation && !h.state().paused && budget-- > 0) h.frames();
      assert.ok(budget > 0); h.frames(3); return h;
    },
  };
  return h;
}
const attackEvents = (h, side = 'player') => h.state().events.filter(event => event.type === 'attack' && event.side === side);

for (const hostHz of [120, 60]) {
  test(`${hostHz} Hz: P1/P2 complete taps before a RAF each reach one native attack with no repeated edge`, async t => {
    const h = host({ hostHz }); t.after(() => h.runtime.stop()); await h.start();
    const before = h.state().tick; h.tap('KeyJ'); h.tap('Numpad2');
    assert.equal(h.runtime.getInputStateV239().sides.player.queuedEdges, 2);
    assert.equal(h.runtime.getInputStateV239().sides.opponent.queuedEdges, 2);
    h.frames(); const state = h.state();
    assert.equal(state.tick - before, hostHz === 60 ? 2 : 1);
    assert.equal(state.fighters[0].attack.kind, 'light'); assert.equal(state.fighters[1].attack.kind, 'heavy');
    h.frames(100); assert.equal(attackEvents(h).length, 1); assert.equal(attackEvents(h, 'opponent').length, 1);
    assert.equal(h.state().fighters[0].previousInput.light, false); assert.equal(h.state().fighters[1].previousInput.heavy, false);
    assert.equal(h.runtime.getInputStateV239().sides.player.queuedEdges, 0);
  });

  test(`${hostHz} Hz: local team keys do not duplicate ownership and both native relays accept a brief tap`, async t => {
    const h = host({ hostHz, config: { ...duel(), exhibitionV232: { mode: 'tag', controls: 'local', assists: true,
      playerTeam: [{ id: 'warrior' }, { id: 'runner' }], opponentTeam: [{ id: 'warrior' }, { id: 'runner' }] } } });
    t.after(() => h.runtime.stop()); await h.start(); h.tap('KeyR'); h.tap('NumpadAdd'); h.frames(65);
    for (const side of ['player', 'opponent']) {
      assert.equal(h.state().tagV232.teams[side].changes, 1);
      assert.equal(h.state().tagV232.teams[side].activeIndex, 1);
      assert.equal(h.runtime.getInputStateV239().sides[side].queuedEdges, 0);
      assert.equal(h.runtime.getInputStateV239().sides[side].sources, 0);
    }
  });
}

test('native solo controls retain a complete press even without the local two-player adapter', async t => {
  const h = host({ config: { ...duel(), exhibitionV232: undefined }, hostHz: 60 });
  t.after(() => h.runtime.stop()); await h.start(); h.tap('KeyJ'); h.frames();
  assert.equal(attackEvents(h).length, 1); assert.equal(h.state().fighters[0].attack.kind, 'light');
});

test('focus/pause gate clears queued taps and prevents held or menu-origin presses after resume until physical keyup', async t => {
  const h = host(); t.after(() => h.runtime.stop()); await h.start();
  h.tap('KeyJ'); h.key('Numpad2'); h.window.emit('blur'); assert.equal(h.state().paused, true);
  h.key('KeyK'); h.key('Numpad2', true, { repeat: true });
  assert.equal(h.runtime.resume(), true); h.frames(3);
  h.key('KeyK', true, { repeat: true }); h.key('Numpad2', true, { repeat: true }); h.frames(3);
  assert.equal(attackEvents(h).length, 0); assert.equal(attackEvents(h, 'opponent').length, 0);
  h.key('KeyK', false); h.key('Numpad2', false); h.tap('KeyK'); h.tap('Numpad2'); h.frames();
  assert.equal(h.state().fighters[0].attack.kind, 'heavy'); assert.equal(h.state().fighters[1].attack.kind, 'heavy');
});

test('keyboard presses first appearing on a menu target stay quarantined on return to the canvas', async t => {
  const h = host(); t.after(() => h.runtime.stop()); await h.start();
  const menu = { tagName: 'BUTTON', closest: () => null };
  h.key('KeyJ', true, { target: menu }); h.key('Numpad1', true, { target: menu });
  h.key('KeyJ'); h.key('Numpad1'); h.frames(3);
  assert.equal(attackEvents(h).length, 0); assert.equal(attackEvents(h, 'opponent').length, 0);
  h.key('KeyJ', false); h.key('Numpad1', false); h.tap('KeyJ'); h.tap('Numpad1'); h.frames();
  assert.equal(attackEvents(h).length, 1); assert.equal(attackEvents(h, 'opponent').length, 1);
});

test('remapping while P2 holds a key releases its old owner, then admits the restored binding after a real keyup', async t => {
  const h = host(); t.after(() => h.runtime.stop()); await h.start();
  h.key('Numpad1'); const profile = getXenoTrialsDefaultBindingsV234();
  profile.opponent.light = 'Digit1'; assert.equal(h.runtime.setBindingsV234(profile), true);
  h.key('Numpad1', false); assert.equal(h.runtime.getInputStateV239().sides.opponent.sources, 0);
  assert.equal(h.runtime.setBindingsV234(null), true); h.tap('Numpad1'); h.frames();
  assert.equal(h.state().fighters[1].attack.kind, 'light'); assert.equal(attackEvents(h).length, 0);
});

test('short mouse and accessible-button presses reach the native engine once and clear pointer captures on stop', async t => {
  const h = host(); t.after(() => h.runtime.stop()); await h.start();
  const button = h.button('light');
  h.root.emit('pointerdown', { target: button, pointerId: 17, pointerType: 'mouse', button: 0 });
  h.root.emit('pointerup', { target: button, pointerId: 17, pointerType: 'mouse', button: 0 });
  h.frames(); assert.equal(attackEvents(h).length, 1); h.frames(100);
  const heavy = h.button('heavy');
  h.root.emit('keydown', { target: heavy, code: 'Enter' }); h.root.emit('keyup', { target: heavy, code: 'Enter' });
  h.frames(); assert.equal(h.state().fighters[0].attack.kind, 'heavy'); assert.equal(attackEvents(h).length, 2);
  h.root.emit('pointerdown', { target: heavy, pointerId: 18, pointerType: 'touch', button: 0 });
  h.runtime.stop(); assert.equal(heavy.captures.size, 0); assert.equal(h.queue.size, 0);
  assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
});

test('an accessible button key released outside its root is rearmed before the next real activation', async t => {
  const h = host(); t.after(() => h.runtime.stop()); await h.start();
  const button = h.button('heavy');
  h.root.emit('keydown', { target: button, code: 'Enter' });
  h.root.emit('focusout', { target: button });
  h.window.emit('keyup', { target: h.canvas, code: 'Enter' });
  assert.equal(h.runtime.getInputStateV239().sides.player.sources, 0);
  h.root.emit('keydown', { target: button, code: 'Enter' });
  h.root.emit('keyup', { target: button, code: 'Enter' }); h.frames();
  assert.equal(h.state().fighters[0].attack?.kind, 'heavy'); assert.equal(attackEvents(h).length, 1);
});

test('touch-zone taps wholly between frames retain their action and a canceled hold releases normally', async t => {
  const h = host({ touchZonesV217: true, hostHz: 60 }); t.after(() => h.runtime.stop()); await h.start();
  h.canvas.emit('pointerdown', { target: h.canvas, pointerId: 3, pointerType: 'touch', button: 0, clientX: 625, clientY: 70 });
  h.canvas.emit('pointerup', { target: h.canvas, pointerId: 3, pointerType: 'touch', button: 0 });
  h.frames(); assert.equal(h.state().fighters[0].attack.kind, 'light'); assert.equal(attackEvents(h).length, 1);
  h.canvas.emit('pointerdown', { target: h.canvas, pointerId: 4, pointerType: 'touch', button: 0, clientX: 375, clientY: 210 });
  h.canvas.emit('pointercancel', { target: h.canvas, pointerId: 4, pointerType: 'touch', button: 0 });
  h.frames(3); assert.equal(h.state().fighters[0].guard, false); assert.equal(h.runtime.getInputStateV239().sides.player.sources, 0);
});

for (const surface of ['canvas', 'button']) for (const releaseType of ['pointerup', 'pointercancel']) {
  test(`${surface}: ${releaseType} outside capture after pause rearms the same physical identifier without duplicate edges`, async t => {
    const h = host({ touchZonesV217: true, hostHz: 60 }); t.after(() => h.runtime.stop()); await h.start();
    const button = h.button('light'), target = surface === 'canvas' ? h.canvas : button;
    const owner = surface === 'canvas' ? h.canvas : h.root;
    const fields = { target, pointerId: 29, pointerType: 'touch', button: 0, clientX: 625, clientY: 70 };
    owner.emit('pointerdown', fields); assert.equal(h.runtime.getInputStateV239().sides.player.sources, 1);
    assert.equal(h.runtime.pause(), true);
    assert.equal(target.captures.size, 0, 'pause relinquishes the real capture before physical release');
    // Model the browser's lost-capture notification separately from the later
    // physical release, which now targets a node outside the original surface.
    owner.emit('lostpointercapture', fields);
    assert.equal(h.runtime.getInputStateV239().sides.player.queuedEdges, 0);
    h.window.emit(releaseType, { ...fields, target: { tagName: 'DIV' } });
    assert.equal(h.runtime.getInputStateV239().sides.player.sources, 0);
    assert.equal(h.runtime.resume(), true); h.frames(3); assert.equal(attackEvents(h).length, 0);
    owner.emit('pointerdown', fields); owner.emit('pointerup', fields);
    owner.emit('lostpointercapture', fields); h.window.emit('pointerup', fields);
    owner.emit('lostpointercapture', fields);
    assert.equal(h.runtime.getInputStateV239().sides.player.queuedEdges, 2,
      'bubbled release and lost-capture notifications cannot append a second neutral edge');
    h.frames(); assert.equal(attackEvents(h).length, 1); assert.equal(h.state().fighters[0].attack.kind, 'light');
    assert.equal(h.runtime.getInputStateV239().sides.player.queuedEdges, 0);
    h.frames(100); assert.equal(attackEvents(h).length, 1);
  });
}

test('a 60 Hz laboratory records the retained tap as exactly one native input tick, followed by release', async t => {
  const settings = { playerId: 'warrior', opponentId: 'runner', behavior: 'idle', roundSeconds: 120, roundsToWin: 3, difficulty: 'easy' };
  let saved = null;
  const h = host({ hostHz: 60, config: getXenoTrialsSandboxConfigV208(settings), practiceV207: 'sandbox',
    practiceSandboxV208: settings, labOwnerV238: 'runtime239-input',
    onLabSequenceBankV238: value => { saved = structuredClone(value); return true; } });
  t.after(() => h.runtime.stop()); await h.start(); h.runtime.pause();
  assert.equal(h.runtime.labSequenceActionV238('record', { slot: 0 }), true);
  h.runtime.resume(); h.frames(2); h.tap('KeyJ'); h.frames(22); h.runtime.pause();
  assert.equal(h.runtime.labSequenceActionV238('stop'), true);
  assert.equal(h.runtime.labSequenceActionV238('commit'), true);
  assert.ok(saved.slots[0].duration >= 24);
  const lightRuns = saved.slots[0].runs.filter(([, mask]) => (mask & 16) !== 0);
  assert.equal(lightRuns.length, 1); assert.equal(lightRuns[0][0], 1);
  assert.equal(attackEvents(h).length, 1);
  assert.equal(h.runtime.labSequenceActionV238('play', { slot: 0 }), true);
  const before = h.state().tick; assert.equal(h.runtime.stepLabFrameV236(), true);
  assert.equal(h.state().tick, before + 1); assert.equal(h.state().paused, true);
});

function walk(h, slot, target) {
  let budget = 2400;
  const center = () => getXenoTrialsBodyBoundsV105(h.state().fighters[slot]).center;
  const code = slot ? center() < target ? 'ArrowRight' : 'ArrowLeft' : center() < target ? 'KeyD' : 'KeyQ';
  h.key(code);
  while (Math.abs(center() - target) > 7 && budget-- > 0) h.frames();
  h.key(code, false); h.frames(); assert.ok(budget > 0, 'native key movement reaches the actual portal');
}
for (const failTransit of [false, true]) {
  test(`physical stage crossing changes rendered scenery and preserves optional-art fallback (missing art: ${failTransit})`, async t => {
    const h = host({ hostHz: 60, failTransit, config: { ...duel(),
      exhibitionV232: { mode: 'duel', controls: 'local', stageLinksV239: true } } });
    t.after(() => h.runtime.stop()); await h.start();
    assert.equal(h.state().currentStageIdV239, 'containment-deck'); assert.ok(h.loaded.has(ART.path));
    for (const id of LINKS.stageIds) assert.ok(h.loaded.has(XENO_TRIALS_STAGES_V96.find(stage => stage.id === id).backdrop));
    walk(h, 1, 1465); walk(h, 0, 1370); assert.equal(h.state().stageLinksViewV239.ready, true);
    const ready = h.state().stageLinksViewV239;
    for (const silhouette of ready.silhouettes) {
      assert.ok(silhouette.left >= ready.portal.bounds.left && silhouette.right <= ready.portal.bounds.right);
      assert.ok(silhouette.top <= ready.portal.bounds.top);
    }
    const before = h.state(), heldHp = before.fighters.map(f => f.hp), spacing = before.fighters[1].x - before.fighters[0].x;
    h.tap('KeyE'); h.tap('NumpadDecimal'); h.frames(); assert.ok(h.state().stageLinksViewV239.transit);
    h.texts.length = 0; let budget = LINKS.transitTicks + 4;
    while (h.state().currentStageIdV239 === 'containment-deck' && budget-- > 0) h.frames();
    assert.ok(budget > 0);
    const after = h.state(); assert.equal(after.currentStageIdV239, 'tantalus-cargo');
    assert.equal(after.stageLinksViewV239.passes, 1); assert.equal(after.config.stageId, 'containment-deck');
    assert.deepEqual(after.fighters.map(f => f.hp), heldHp);
    assert.ok(Math.abs(after.fighters[1].x - after.fighters[0].x - spacing) < 1e-8);
    const translation = LINKS.portals['containment-deck'].arrivalX - LINKS.portals['containment-deck'].x;
    assert.ok(after.cameraV119.zoom >= before.cameraV119.zoom * .9, 'the first arrival frame keeps whole combat scale');
    assert.ok(Math.abs(after.cameraV119.center - before.cameraV119.center - translation) < 50,
      'the first arrival frame translates camera memory with the two native bodies');
    assert.ok(h.texts.some(value => value.includes('Tantalus / Soute simulée')));
    if (failTransit) assert.equal(after.transitDrawV239, null);
    else { assert.equal(after.transitDrawV239.path, ART.path); assert.equal(after.transitDrawV239.state, 'cooldown'); }
  });
}

test('camera rebasing preserves scale and source actors, and reset fits a new coordinate epoch immediately', () => {
  const match = createXenoTrialsMatchV96(duel());
  const fighters = structuredClone(match.fighters), original = JSON.stringify(fighters);
  const camera = createXenoTrialsCameraV119(fighters), before = camera.getState();
  const deltaX = -1800, translated = fighters.map(fighter => ({ ...fighter, x: fighter.x + deltaX }));
  const renderFixture = JSON.stringify(translated);
  assert.equal(camera.rebase(deltaX), true);
  const after = camera.update(translated, 0);
  assert.equal(after.zoom, before.zoom); assert.ok(Math.abs(after.center - before.center - deltaX) < 1e-8);
  assert.equal(JSON.stringify(fighters), original); assert.equal(JSON.stringify(translated), renderFixture);
  assert.equal(camera.rebase(Number.NaN), false);
  camera.reset(); const reset = camera.update(fighters, 0);
  assert.equal(reset.zoom, before.zoom); assert.equal(reset.center, before.center);
  assert.equal(JSON.stringify(fighters), original); assert.equal(JSON.stringify(match.fighters), original);
});


test('post-verdict rejected menu input changes only its frontend diagnostic port after a full native victory', async t => {
  const h = host({ hostHz: 60, config: { ...duel(), roundsToWin: 1 } });
  t.after(() => h.runtime.stop()); await h.start();
  const initialHp = h.state().fighters[1].hp;
  let attempts = 40;
  while (h.state().phase === 'active' && attempts-- > 0) {
    if (getXenoTrialsBodyGapV105(...h.state().fighters) > 28) {
      h.key('KeyD'); let travel = 1200;
      while (h.state().phase === 'active' && getXenoTrialsBodyGapV105(...h.state().fighters) > 28 && travel-- > 0) h.frames();
      h.key('KeyD', false); assert.ok(travel > 0, 'native approach reaches physical heavy-strike range');
    }
    h.tap('KeyK'); h.frames(90);
  }
  assert.ok(attempts > 0); assert.equal(h.state().phase, 'match-over');
  assert.equal(h.state().result.winner, 'player');
  assert.equal(h.state().fighters[1].hp, 0); assert.ok(h.state().fighters[0].stats.damage >= initialHp);
  assert.ok(h.state().fighters[0].stats.hits > 1);
  const presenting = () => ['outroV155', 'terminalV156', 'exitV157', 'landingV157', 'finisherV207'].some(key => ['playing', 'offered'].includes(h.state()[key]?.phase));
  let exit = 2400; while (presenting() && exit-- > 0) h.frames();
  assert.ok(exit > 0, 'the accepted native victory finishes its presentation and exits');
  assert.equal(h.state().exitV157?.phase, 'complete');
  const ended = h.state(); assert.equal(Object.hasOwn(ended, 'inputBufferV239'), false);
  const menu = { tagName: 'BUTTON', closest: () => null };
  h.key('KeyJ', true, { target: menu });
  const diagnostic = h.runtime.getInputStateV239();
  assert.equal(diagnostic.sides.player.blockedSources, 1);
  assert.equal(diagnostic.sides.player.queuedEdges, 0);
  assert.deepEqual(h.state(), ended);
  diagnostic.sides.player.blockedSources = 999;
  assert.equal(h.runtime.getInputStateV239().sides.player.blockedSources, 1, 'diagnostics are detached read-only views');
  h.runtime.setInput('right', true); h.frames(20); assert.deepEqual(h.state(), ended);
  h.key('KeyJ', false); assert.equal(h.runtime.getInputStateV239().sides.player.sources, 0);
  assert.deepEqual(h.state(), ended);
});
