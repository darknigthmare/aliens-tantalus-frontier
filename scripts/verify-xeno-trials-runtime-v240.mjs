import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_PAINTED_FRAMES_V240, getXenoTrialsPaintedPresentationV240,
  getXenoTrialsPaintedNativePoseV240 } from '../src/xeno-trials-painted-atlas-v240.js';
import { getXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-art-v230.js';
import { createXenoTrialsSelectionMotionV230 } from '../src/xeno-trials-selection-motion-v230.js';

// Production runtime, native engine and UI selection owner. Declared host
// doubles: DOM event/focus emitter, controlled 120 Hz RAF, Canvas paint spies,
// real PNG/WebP header dimensions, and no gamepads/audio. All positive combat
// and verdict tests use physical key streams from ordinary spawns/full native
// resources. No live HP, position, meter, attack clock, result, pose or tick is
// injected. Detached negative fixtures below test only sampler rejection.
// This is host integration evidence, not Chromium or physical-device play.
const copy = value => JSON.parse(JSON.stringify(value));
const flush = () => new Promise(resolve => setImmediate(resolve));
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, fields = {}) {
      const event = { type, isTrusted: true, defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...fields };
      for (const fn of [...listeners.get(type) || []]) fn(event);
      return event;
    }, count: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0)
  }, extra);
}
const imageSizes = new Map();
function decoded(path) {
  if (!imageSizes.has(path)) {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    let naturalWidth, naturalHeight;
    if (bytes.subarray(1, 4).toString() === 'PNG') {
      naturalWidth = bytes.readUInt32BE(16); naturalHeight = bytes.readUInt32BE(20);
    } else {
      const kind = bytes.toString('ascii', 12, 16);
      if (kind === 'VP8X') { naturalWidth = bytes.readUIntLE(24, 3) + 1; naturalHeight = bytes.readUIntLE(27, 3) + 1; }
      else if (kind === 'VP8L') {
        const bits = bytes.readUInt32LE(21); naturalWidth = (bits & 0x3fff) + 1; naturalHeight = ((bits >>> 14) & 0x3fff) + 1;
      } else if (kind === 'VP8 ') {
        naturalWidth = bytes.readUInt16LE(26) & 0x3fff; naturalHeight = bytes.readUInt16LE(28) & 0x3fff;
      } else throw new Error(`Undecoded production image: ${path}`);
    }
    imageSizes.set(path, { naturalWidth, naturalHeight, complete: true, src: path });
  }
  return imageSizes.get(path);
}
function paintContext() {
  const draws = [], transforms = [], stack = [];
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    save() { stack.push(this.globalAlpha); }, restore() { this.globalAlpha = stack.pop(); },
    translate(...args) { transforms.push(['translate', ...args]); }, scale(...args) { transforms.push(['scale', ...args]); },
    drawImage(image, ...args) { draws.push({ path: image?.src, args }); }
  }, { get: (target, key) => target[key] ?? (() => {}) });
  return { context, draws, transforms, stack };
}
const config = (playerId = 'warrior', opponentId = 'runner') => ({ playerId, opponentId,
  seed: 240, introSeconds: 0, stageId: 'containment-deck', roundsToWin: 1, roundSeconds: 180,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false } });
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), loaded = new Set(), results = [], paint = paintContext();
  let serial = 0, now = 0;
  const canvas = emitter({ tagName: 'CANVAS', width: 1000, height: 560, ownerDocument: document,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 560 }),
    getContext: () => paint.context, closest: () => null, setAttribute() {}, focus() { document.activeElement = this; } });
  document.activeElement = canvas;
  const root = emitter({ contains: target => target === canvas });
  const requestAnimationFrame = fn => { queue.set(++serial, fn); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, navigator: { getGamepads: () => [] },
    Image: class {
      set src(path) {
        try { Object.assign(this, decoded(path)); queueMicrotask(() => this.onload?.()); }
        catch (error) { queueMicrotask(() => this.onerror?.(error)); }
      }
    } });
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, controlsRoot: root,
    config: config(), audioEnabled: false, reducedMotion: false, recordReplayV232: false,
    loadImage: async path => {
      loaded.add(path);
      if (options.failPainted && path.startsWith('/assets/openai/xeno-trials-v240/')) throw new Error('Declared optional painted PNG failure');
      return decoded(path);
    }, getGamepads: () => [], requestAnimationFrame, cancelAnimationFrame,
    onResult: result => results.push(result), ...options });
  const h = { runtime, window, document, canvas, root, queue, loaded, results, ...paint,
    state: () => runtime.getState(),
    frames(count = 1) { for (let i = 0; i < count; i++) {
      now += 1000 / 120; const pending = [...queue.values()]; queue.clear(); pending.forEach(fn => fn(now));
    } },
    key(code, down = true) { return window.emit(down ? 'keydown' : 'keyup', { code, target: canvas }); },
    tap(code) { h.key(code); h.key(code, false); },
    async start(skip = true) {
      assert.equal(await runtime.start(), true); await flush();
      if (skip) {
        runtime.skipSequence(); let budget = 1200;
        while (h.state().presentation.blocksSimulation && budget-- > 0) h.frames();
        assert.ok(budget > 0, 'bounded native presentation'); h.frames(3);
      }
      return h;
    }
  };
  return h;
}
const receipts = state => state.rigViewsV154.map(view => view.poseV240).filter(Boolean);
const playerReceipt = h => receipts(h.state()).find(receipt => receipt.fighterId === h.state().fighters[0].id);
function moveClose(h, gap = 12) {
  let budget = 1200; h.key('KeyD');
  try { while (h.state().phase === 'active' && getXenoTrialsBodyGapV105(...h.state().fighters) > gap && budget-- > 0) h.frames(); }
  finally { h.key('KeyD', false); }
  assert.ok(budget > 0, 'bounded physical approach');
}
function nativeState(state) {
  const initial = createXenoTrialsMatchV96(state.config);
  return Object.fromEntries(Object.keys(initial).filter(key => key !== 'paused').map(key => [key, state[key]]));
}
function assertProjection(receipt, frame, actor) {
  assert.equal(receipt.path, frame.path); assert.deepEqual(receipt.sourceRect, frame.sourceRect);
  assert.equal(receipt.fighterId, actor.id); assert.equal(receipt.variant, actor.variant ?? null);
  assert.equal(receipt.canonExact, false); assert.equal(receipt.support[1], 450 - actor.y);
  const metrics = getXenoTrialsRenderMetricsV110(actor.id, actor.variant);
  const scale = metrics.visibleHeight / frame.statureHeight;
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
  near(receipt.bounds.top, receipt.support[1] + (frame.alphaBounds[1] - frame.rootY) * scale);
  near(receipt.bounds.bottom, receipt.support[1] + (frame.alphaBounds[3] - frame.rootY) * scale);
  for (const [, y] of frame.supports || []) assert.ok(Math.abs((y - frame.rootY) * scale) <= scale * 4);
}

for (const id of ['warrior', 'runner', 'mire-v210-praetorian-avp']) {
  test(`${id}: physical light earns native damage and all three independent painted phases with fixed source scale`, async t => {
    const h = host({ config: config(id, 'synth-trooper') }); t.after(() => h.runtime.stop()); await h.start();
    const initial = h.state(); assert.equal(initial.fighters[0].hp, getXenoTrialsFighterV96(id).hp);
    assert.equal(initial.fighters[1].hp, getXenoTrialsFighterV96('synth-trooper').hp);
    moveClose(h); const hp = h.state().fighters[1].hp, phases = new Set(); h.tap('KeyJ');
    for (let n = 0; n < 140; n++) {
      h.frames(); const state = h.state(), receipt = playerReceipt(h);
      if (receipt?.action !== 'light') continue;
      phases.add(receipt.phase);
      const frame = XENO_TRIALS_PAINTED_FRAMES_V240.find(row => row.fighterId === id && row.action === 'light' && row.phase === receipt.phase);
      assertProjection(receipt, frame, state.fighters[0]);
      assert.ok(h.draws.some(draw => draw.path === frame.path && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)));
    }
    assert.deepEqual(phases, new Set(['windup', 'contact', 'recovery']));
    assert.ok(h.state().fighters[1].hp < hp); assert.ok(h.state().fighters[0].stats.hits > 0);
    assert.ok(h.state().fighters[0].stats.damage > 0);
    assert.equal(h.state().events.filter(event => event.type === 'attack' && event.side === 'player').length, 1);
  });
}

test('painted PNG failure keeps the exact base identity and all native HP, hits, damage and positions unchanged', async t => {
  const good = host(), failed = host({ failPainted: true });
  t.after(() => { good.runtime.stop(); failed.runtime.stop(); }); await good.start(); await failed.start();
  good.key('KeyD'); failed.key('KeyD');
  for (let n = 0; n < 120 && getXenoTrialsBodyGapV105(...good.state().fighters) > 10; n++) { good.frames(); failed.frames(); }
  good.key('KeyD', false); failed.key('KeyD', false); good.tap('KeyJ'); failed.tap('KeyJ');
  let painted = false;
  for (let n = 0; n < 140; n++) {
    good.frames(); failed.frames(); painted ||= Boolean(playerReceipt(good)?.action === 'light');
    assert.deepEqual(nativeState(good.state()), nativeState(failed.state()));
    assert.equal(receipts(failed.state()).length, 0);
  }
  assert.equal(painted, true); assert.ok(good.state().fighters[1].hp < getXenoTrialsFighterV96('runner').hp);
  assert.ok(failed.loaded.has(getXenoTrialsArtV96('warrior').path));
  assert.ok(failed.draws.some(draw => draw.path === getXenoTrialsArtV96('warrior').path || draw.path?.includes('warrior-combat-sheet')));
  assert.ok(!failed.draws.some(draw => draw.path?.startsWith('/assets/openai/xeno-trials-v240/')));
});

test('physical low, anti-air and evasion states use the admitted synth costume rather than a held UI command', async t => {
  const h = host({ config: config('synth-guard', 'runner') }); t.after(() => h.runtime.stop()); await h.start();
  h.key('KeyC'); h.tap('KeyJ'); h.frames(2); h.key('KeyC', false);
  let low = null;
  // Later atlases add windup/recovery bookends. This historical witness must
  // still observe the original contact, rather than the last attack drawing.
  for (let n = 0; n < 120; n++) { h.frames(); const receipt = playerReceipt(h);
    if (receipt?.action === 'low' && receipt.phase === 'contact') low = receipt; }
  assert.equal(low?.kind, 'low-hit');
  h.tap('KeyU'); let antiAir = null;
  for (let n = 0; n < 120; n++) { h.frames(); const receipt = playerReceipt(h);
    if (receipt?.action === 'anti-air' && receipt.phase === 'contact') antiAir = receipt; }
  assert.equal(antiAir?.kind, 'anti-air');
  h.tap('ShiftLeft'); let evade = null;
  for (let n = 0; n < 80; n++) { h.frames(); if (playerReceipt(h)?.action === 'evade') evade = playerReceipt(h); }
  assert.equal(evade?.kind, 'evade');
  for (const receipt of [low, antiAir, evade]) {
    assert.equal(receipt.fighterId, 'synth-guard');
    const frame = XENO_TRIALS_PAINTED_FRAMES_V240.find(row => row.fighterId === 'synth-guard' && row.kind === receipt.kind);
    assert.ok(frame); assert.equal(receipt.path, frame.path); assert.deepEqual(receipt.sourceRect, frame.sourceRect);
  }
  assert.equal(h.state().fighters[0].hp, getXenoTrialsFighterV96('synth-guard').hp);
});

for (const id of ['synth-guard', 'combat-synth']) test(`${id}: held native guard and separately controlled P2 heavy hits earn a real guard-break before its painted break key`, async t => {
  const h = host({ config: config(id, 'warrior') }); t.after(() => h.runtime.stop()); await h.start();
  assert.equal(h.state().fighters[0].hp, getXenoTrialsFighterV96(id).hp);
  assert.equal(h.state().fighters[0].stamina, getXenoTrialsFighterV96(id).stamina);
  const frame = XENO_TRIALS_PAINTED_FRAMES_V240.find(row => row.fighterId === id && row.kind === 'break');
  assert.ok(frame);
  const approachP2 = () => {
    let budget = 1200; h.key('ArrowLeft');
    try { while (getXenoTrialsBodyGapV105(...h.state().fighters) > 10 && budget-- > 0) h.frames(); }
    finally { h.key('ArrowLeft', false); }
    assert.ok(budget > 0, 'bounded ordinary P2 approach');
  };
  approachP2(); h.key('KeyS'); h.frames(2); assert.equal(h.state().fighters[0].guard, true);
  let cause = null, painted = null, blocked = 0; const timeline = [];
  for (let attempt = 0; attempt < 12 && !cause; attempt++) {
    approachP2(); let readyBudget = 1200;
    // Only wait for native recovery/regeneration. Holding P1 guard continues
    // its ordinary stamina drain; no resource is assigned by the fixture.
    while ((h.state().fighters[1].attack || h.state().fighters[1].stamina < 30) && readyBudget-- > 0) h.frames();
    assert.ok(readyBudget > 0); h.tap('Numpad2');
    for (let n = 0; n < 140 && !cause; n++) {
      h.frames(); const state = h.state();
      blocked = state.events.filter(event => event.type === 'block' && event.side === 'player').length;
      cause = state.events.find(event => event.type === 'guard-break' && event.side === 'player') || null;
      if (!cause) assert.notEqual(playerReceipt(h)?.kind, 'break', 'Artwork cannot manufacture the break before its native event');
      else {
        assert.equal(cause.attacker, 'opponent'); assert.ok(state.fighters[0].hp > 0);
        assert.equal(state.fighters[0].guardBrokenV147, true); assert.ok(state.fighters[0].stun > 0);
        assert.equal(state.fighters[0].stamina, 0);
      }
    }
  }
  assert.ok(cause, 'Repeated real heavy contacts exhaust the held native guard'); assert.ok(blocked >= 2);
  for (let n = 0; n < 35; n++) {
    const receipt = playerReceipt(h);
    const state = h.state(), actor = state.fighters[0];
    timeline.push({ tick: state.tick, stun: actor.stun, broken: actor.guardBrokenV147, floor: actor.groundRecoveryV211?.phase,
      views: state.rigViewsV154.filter(view => view.side === 'player').map(view => ({ animation: view.animation, kind: view.poseV240?.kind, reaction: view.reactionV186 })) });
    if (receipt?.kind === 'break') { painted = receipt; assertProjection(receipt, frame, h.state().fighters[0]); }
    h.frames();
  }
  h.key('KeyS', false);
  assert.ok(painted, `The accepted guard-break must reach the V240 break drawing: ${JSON.stringify({ cause, timeline })}`);
  assert.ok(h.draws.some(draw => draw.path === frame.path && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)));
  assert.ok(h.state().fighters[1].stats.damage > 0); assert.ok(h.state().fighters[0].stats.blocks >= 2);
});

test('focus pause freezes a real painted attack, reduced motion preserves native combat, and stop retires listeners/RAF', async t => {
  const h = host(), reduced = host({ reducedMotion: true });
  t.after(() => { h.runtime.stop(); reduced.runtime.stop(); }); await h.start(); await reduced.start();
  h.tap('KeyJ'); reduced.tap('KeyJ'); h.frames(4); reduced.frames(4);
  assert.ok(playerReceipt(h)); assert.equal(receipts(reduced.state()).length, 0);
  const before = nativeState(h.state()); h.window.emit('blur'); assert.equal(h.state().paused, true); h.frames(20);
  assert.deepEqual(nativeState(h.state()), before); assert.equal(h.runtime.resume(), true);
  h.frames(20); reduced.frames(20);
  assert.deepEqual(h.state().fighters[0].stats, reduced.state().fighters[0].stats);
  assert.equal(h.state().fighters[0].hp, reduced.state().fighters[0].hp);
  h.runtime.stop(); assert.equal(h.queue.size, 0); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
  const after = nativeState(h.state()); h.tap('KeyK'); h.frames(20); assert.deepEqual(nativeState(h.state()), after);
});

test('the native Praetorian introduction paints its measured cell before simulation starts', async t => {
  const h = host({ config: config('mire-v210-praetorian-avp', 'runner') }); t.after(() => h.runtime.stop()); await h.start(false);
  const frame = getXenoTrialsPaintedPresentationV240('intro', 'mire-v210-praetorian-avp');
  let observed = false;
  for (let n = 0; n < 1000 && h.state().presentation.blocksSimulation; n++) {
    h.frames(); const state = h.state();
    if (state.rigViewsV154.some(view => view.presentationV230?.mode === 'painted-intro' && view.presentationV230.platePath === frame.path)) {
      observed = true; assert.equal(state.tick, 0);
      assert.equal(state.fighters[0].hp, getXenoTrialsFighterV96('mire-v210-praetorian-avp').hp);
    }
  }
  assert.equal(observed, true);
  assert.ok(h.draws.some(draw => draw.path === frame.path && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)));
});

test('ordinary physical hits earn the full Warrior verdict before its new victory crop is drawn', async t => {
  const h = host(); t.after(() => h.runtime.stop()); await h.start();
  let victory = false;
  for (let attempt = 0; attempt < 70 && h.state().phase === 'active'; attempt++) {
    moveClose(h); h.tap('KeyJ');
    for (let n = 0; n < 110 && h.state().phase === 'active'; n++) h.frames();
  }
  assert.equal(h.state().phase, 'match-over'); assert.equal(h.state().result.winner, 'player');
  assert.equal(h.state().fighters[1].hp, 0); assert.equal(h.results.length, 1);
  const result = copy(h.state().result), terminal = nativeState(h.state());
  const frame = getXenoTrialsPaintedPresentationV240('victory', 'warrior');
  for (let n = 0; n < 1200; n++) {
    h.frames(); victory ||= h.state().rigViewsV154.some(view => view.presentationV230?.mode === 'painted-victory'
      && view.presentationV230.platePath === frame.path);
  }
  assert.equal(victory, true); assert.deepEqual(h.state().result, result); assert.deepEqual(nativeState(h.state()), terminal);
  assert.ok(h.draws.some(draw => draw.path === frame.path && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)));
});

test('the real selection owner decodes the new Runner crop and keeps base Runner on optional image failure', async () => {
  for (const fail of [false, true]) {
    const queue = new Map(), paint = paintContext(), loaded = [], document = emitter({ hidden: false }); let serial = 0;
    document.defaultView = { requestAnimationFrame(fn) { queue.set(++serial, fn); return serial; }, cancelAnimationFrame(id) { queue.delete(id); } };
    document.createElement = () => ({ dataset: {}, style: {}, getContext: () => paint.context, setAttribute() {}, remove() {} });
    const target = { isConnected: true, clientWidth: 290, clientHeight: 180, append(canvas) { this.canvas = canvas; } };
    const fallback = { style: {} }, motion = createXenoTrialsSelectionMotionV230({ document,
      getPlate: getXenoTrialsPresentationPlateV230, loadImage: async path => {
        loaded.push(path); if (fail && path.startsWith('/assets/openai/xeno-trials-v240/')) throw new Error('Declared optional selection image failure');
        return decoded(path);
      } });
    try {
      motion.sync([{ slot: 'player', id: 'runner', variant: null, facing: 1, host: target, fallback }]); await flush();
      for (let n = 0; n < 22; n++) { const pending = [...queue.values()]; queue.clear(); pending.forEach(fn => fn(n * 32)); }
      const receipt = motion.snapshot()[0]?.incoming; assert.equal(receipt?.id, 'runner');
      const frame = getXenoTrialsPaintedPresentationV240('select', 'runner');
      assert.equal(receipt.path, fail ? getXenoTrialsArtV96('runner').path : frame.path);
      assert.equal(receipt.support[1], 166); assert.equal(target.canvas.hidden, false);
      if (!fail) assert.ok(paint.draws.some(draw => draw.path === frame.path
        && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)));
      assert.ok(loaded.includes(frame.path));
    } finally { motion.stop(); }
    assert.equal(queue.size, 0); assert.equal(document.count(), 0);
  }
});

test('detached malformed, airborne, stunned, wrong-edition and off-phase states never manufacture a native painted action', () => {
  const frame = XENO_TRIALS_PAINTED_FRAMES_V240.find(entry => entry.fighterId === 'warrior' && entry.phase === 'contact');
  const actor = { id: 'warrior', variant: null, hp: 220, y: 0, stun: 0,
    attack: { kind: 'light', age: .2, facing: 1 } }, art = getXenoTrialsArtV96('warrior');
  const options = { spec: { startup: .1, active: .2, recovery: .3 } };
  assert.ok(frame);
  for (const patch of [{ y: 1 }, { hp: 0 }, { stun: 1 }, { variant: 'purple' },
    { attack: { ...actor.attack, age: -1 } }, { attack: { ...actor.attack, age: 9 } },
    { id: 'mire-v210-praetorian-afe' }]) assert.equal(getXenoTrialsPaintedNativePoseV240({ ...actor, ...patch }, art, options), null);
  assert.equal(getXenoTrialsPaintedNativePoseV240(actor, art, { ...options, phase: 'match-over' }), null);
  assert.equal(getXenoTrialsPaintedNativePoseV240(actor, art, { ...options, reducedMotion: true }), null);
});
