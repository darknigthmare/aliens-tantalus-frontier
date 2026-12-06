import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsArtV96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from '../src/xeno-trials-scale-v110.js';
import { XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241 as frames, getXenoTrialsPaintedPresentationV241 } from '../src/xeno-trials-painted-atlas-v241.js';
import { getXenoTrialsAttackV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { getXenoTrialsPresentationPlateV230 } from '../src/xeno-trials-presentation-art-v230.js';
import { createXenoTrialsSelectionMotionV230 } from '../src/xeno-trials-selection-motion-v230.js';

// Production runtime, native engine and UI selection owner. Declared host
// doubles: DOM event/focus emitter, controlled 120 Hz RAF, Canvas paint spies,
// real PNG/WebP header dimensions, and no gamepads/audio. All positive combat
// and verdict tests use physical key streams from ordinary spawns/full native
// resources. No live HP, position, meter, attack clock, result, pose or tick is
// injected. Initial match configurations and host doubles are the only fixtures.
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
  seed: 241, introSeconds: 0, stageId: 'containment-deck', roundsToWin: 1, roundSeconds: 180,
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
      if (options.failPainted && path.startsWith('/assets/openai/xeno-trials-v241/')) throw new Error('Declared optional painted PNG failure');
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
  const supports = frame.supports || [];
  if (supports.length) {
    assert.ok(supports.some(([, y]) => Math.abs(y - frame.rootY) <= 4), 'At least one anatomical support must meet the native floor');
    assert.ok(supports.every(([, y]) => y <= frame.rootY + 3), 'A lifted trailing foot is valid; a support below the floor is not');
  }
}

const lowTriplets = ['runner', 'mire-v209-neomorph', 'prowler', 'spitter'];
const guardModels = ['combat-synth', 'synth-heavy', 'royal-guard', 'razor-claws', 'mire-v209-blight'];
const presentationModels = ['royal-guard', 'razor-claws', 'ravager', 'combat-synth', 'synth-guard',
  'synth-trooper', 'synth-heavy', 'mire-v209-blight'];
const frameFor = (id, kind, phase = null) => frames.find(row => row.fighterId === id
  && (phase ? row.action === kind && row.phase === phase : row.kind === kind));
const isAdditional = receipt => receipt?.path?.startsWith('/assets/openai/xeno-trials-v241/');
function exactDraw(h, frame) {
  assert.ok(h.draws.some(draw => draw.path === frame.path
    && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)),
  `Canvas must consume the exact ${frame.id} crop, rather than only preload its PNG`);
}
function attackPhase(actor) {
  const attack = actor.attack;
  const spec = attack && getXenoTrialsAttackV147(getXenoTrialsFighterV96(actor.id), attack.kind,
    XENO_TRIALS_ATTACKS_V96[attack.kind]);
  assert.ok(attack && spec, 'A drawn attack must still have its accepted native clock');
  return attack.age < spec.startup ? 'windup' : attack.age < spec.startup + spec.active ? 'contact' : 'recovery';
}
function collectAction(h, kind, limit = 140) {
  const seen = new Map();
  for (let n = 0; n < limit; n++) {
    h.frames(); const state = h.state(), receipt = playerReceipt(h);
    if (!isAdditional(receipt) || receipt.action !== kind) continue;
    const frame = frameFor(state.fighters[0].id, kind, receipt.phase);
    assert.ok(frame, 'Every additional receipt must belong to this actor and native action phase');
    assert.equal(receipt.phase, attackPhase(state.fighters[0]));
    assertProjection(receipt, frame, state.fighters[0]); exactDraw(h, frame);
    seen.set(receipt.phase, receipt);
  }
  return seen;
}
function lowInput(h) {
  h.key('KeyC'); h.tap('KeyJ'); h.frames(2); h.key('KeyC', false);
}
function winNormally(h) {
  for (let attempt = 0; attempt < 70 && h.state().phase === 'active'; attempt++) {
    moveClose(h); h.tap('KeyJ');
    for (let n = 0; n < 110 && h.state().phase === 'active'; n++) h.frames();
  }
  assert.equal(h.state().phase, 'match-over'); assert.equal(h.state().result.winner, 'player');
  assert.equal(h.state().fighters[1].hp, 0); assert.equal(h.results.length, 1);
  assert.ok(h.state().fighters[0].stats.hits > 0);
}

for (const id of lowTriplets) test(`${id}: real low contact paints all three native phases; airborne P2 earns a separate anti-air contact`, async t => {
  const h = host({ config: config(id, 'runner') }); t.after(() => h.runtime.stop()); await h.start();
  assert.equal(h.state().fighters[0].hp, getXenoTrialsFighterV96(id).hp);
  assert.equal(h.state().fighters[1].hp, getXenoTrialsFighterV96('runner').hp);
  moveClose(h); const beforeLow = h.state().fighters[1].hp;
  lowInput(h); const low = collectAction(h, 'low');
  assert.deepEqual(new Set(low.keys()), new Set(['windup', 'contact', 'recovery']));
  assert.ok(h.state().fighters[1].hp < beforeLow, 'A genuine native low hit must accompany the three drawings');
  moveClose(h); const beforeAir = h.state().fighters[1].hp;
  const serial = h.state().serial; h.tap('KeyU');
  // The target jumps through its ordinary local input after .05 s. This delay
  // keeps even Prowler's low strike band below the airborne Runner at contact.
  h.frames(6); h.tap('ArrowUp'); let airborneHit = false;
  const phases = new Set();
  for (let n = 0; n < 140; n++) {
    h.frames(); const state = h.state(), receipt = playerReceipt(h);
    if (isAdditional(receipt) && receipt.action === 'anti-air') {
      assert.equal(receipt.phase, 'contact'); assert.equal(attackPhase(state.fighters[0]), 'contact');
      const frame = frameFor(id, 'anti-air', 'contact'); assertProjection(receipt, frame, state.fighters[0]);
      exactDraw(h, frame); phases.add(receipt.phase);
    }
    if (state.fighters[0].attack?.kind === 'anti-air' && state.fighters[0].attack.hit) {
      assert.ok(state.fighters[1].y > 0);
      airborneHit ||= state.events.some(row => row.id > serial && row.type === 'hit'
        && row.attacker === 'player' && row.side === 'opponent' && row.damage > 0);
    }
  }
  assert.deepEqual(phases, new Set(['contact'])); assert.equal(airborneHit, true);
  assert.ok(h.state().fighters[1].hp < beforeAir);
  assert.deepEqual(h.state().events.filter(row => row.type === 'attack' && row.side === 'player').map(row => row.kind), ['low', 'anti-air']);
  assert.equal(h.stack.length, 0, 'Painted low poses must balance both legacy and atlas transforms');
});

for (const id of ['synth-guard', 'synth-trooper']) test(`${id}: native low startup uses V241 and its V240 contact remains admitted`, async t => {
  const h = host({ config: config(id, 'runner') }); t.after(() => h.runtime.stop()); await h.start();
  moveClose(h); const before = h.state().fighters[1].hp; lowInput(h);
  let startup = false, previousContact = false;
  for (let n = 0; n < 140; n++) {
    h.frames(); const actor = h.state().fighters[0], receipt = playerReceipt(h);
    if (receipt?.action !== 'low') continue;
    if (isAdditional(receipt)) {
      assert.equal(receipt.phase, 'windup'); assert.equal(attackPhase(actor), 'windup');
      const frame = frameFor(id, 'low', 'windup'); assertProjection(receipt, frame, actor); exactDraw(h, frame); startup = true;
    } else if (receipt.path.startsWith('/assets/openai/xeno-trials-v240/')) {
      assert.equal(receipt.phase, 'contact'); assert.equal(attackPhase(actor), 'contact'); previousContact = true;
    }
  }
  assert.equal(startup, true); assert.equal(previousContact, true); assert.ok(h.state().fighters[1].hp < before);
  assert.equal(h.stack.length, 0);
});

test('Ravager low contact is projected from its genuine low clock and grounded hit', async t => {
  const h = host({ config: config('ravager', 'runner') }); t.after(() => h.runtime.stop()); await h.start();
  moveClose(h); const before = h.state().fighters[1].hp; lowInput(h);
  const phases = collectAction(h, 'low'); assert.deepEqual([...phases.keys()], ['contact']);
  assert.ok(h.state().fighters[1].hp < before); assert.ok(h.state().fighters[0].stats.hits > 0);
  assert.equal(h.stack.length, 0);
});

for (const id of guardModels) test(`${id}: both local operators earn the exact guard crop with opposite facing and stable floor scale`, async t => {
  const h = host({ config: config(id, id) }); t.after(() => h.runtime.stop()); await h.start();
  const frame = frameFor(id, 'guard'); assert.ok(frame);
  const original = h.state().fighters.map(actor => ({ hp: actor.hp, stamina: actor.stamina }));
  h.key('KeyS'); h.key('ArrowDown'); h.frames(6);
  const state = h.state();
  for (const actor of state.fighters) {
    assert.equal(actor.guard, true); assert.equal(actor.hp, original[actor.side === 'player' ? 0 : 1].hp);
    const receipt = state.rigViewsV154.find(view => view.side === actor.side)?.poseV240;
    assert.equal(receipt?.kind, 'guard'); assertProjection(receipt, frame, actor);
  }
  assert.equal(state.fighters[0].facing, -state.fighters[1].facing);
  assert.equal(new Set(frames.filter(row => row.fighterId === id).map(row => row.statureHeight)).size, 1);
  exactDraw(h, frame); assert.equal(h.stack.length, 0);
  h.key('KeyS', false); h.key('ArrowDown', false); h.frames(4);
  assert.ok(h.state().fighters.every(actor => !actor.guard));
  assert.ok(receipts(h.state()).every(receipt => !isAdditional(receipt) || receipt.kind !== 'guard'));
});

for (const id of presentationModels) test(`${id}: native introduction precedes tick zero and a full-health duel earns the distinct victory plate`, async t => {
  const h = host({ config: config(id, 'runner') }); t.after(() => h.runtime.stop()); await h.start(false);
  const intro = getXenoTrialsPaintedPresentationV241('intro', id);
  const victory = getXenoTrialsPaintedPresentationV241('victory', id);
  assert.ok(intro && victory); assert.notDeepEqual(intro.sourceRect, victory.sourceRect);
  let sawIntro = false, budget = 1200;
  while (h.state().presentation.blocksSimulation && budget-- > 0) {
    h.frames(); const state = h.state();
    const view = state.rigViewsV154.find(row => row.side === 'player');
    if (view?.presentationV230?.mode === 'painted-intro' && view.presentationV230.platePath === intro.path) {
      sawIntro = true; assert.equal(state.tick, 0); assert.equal(state.fighters[0].hp, getXenoTrialsFighterV96(id).hp);
      assertProjection(view.poseV240, intro, state.fighters[0]); exactDraw(h, intro);
    }
  }
  assert.ok(budget > 0); assert.equal(sawIntro, true); h.frames(3);
  winNormally(h); const result = copy(h.state().result), terminal = nativeState(h.state()); let sawVictory = false;
  for (let n = 0; n < 1200; n++) {
    h.frames(); const state = h.state(), view = state.rigViewsV154.find(row => row.side === 'player');
    if (view?.presentationV230?.mode === 'painted-victory' && view.presentationV230.platePath === victory.path) {
      sawVictory = true; assertProjection(view.poseV240, victory, state.fighters[0]); exactDraw(h, victory);
    }
  }
  assert.equal(sawVictory, true); assert.deepEqual(h.state().result, result); assert.deepEqual(nativeState(h.state()), terminal);
  assert.equal(h.stack.length, 0);
});

test('all eight selection owners decode their own new cell and retain their own neutral on optional image failure', async () => {
  for (const id of presentationModels) for (const fail of [false, true]) {
    const queue = new Map(), paint = paintContext(), loaded = [], document = emitter({ hidden: false }); let serial = 0;
    document.defaultView = { requestAnimationFrame(fn) { queue.set(++serial, fn); return serial; }, cancelAnimationFrame(key) { queue.delete(key); } };
    document.createElement = () => ({ dataset: {}, style: {}, getContext: () => paint.context, setAttribute() {}, remove() {} });
    const target = { isConnected: true, clientWidth: 290, clientHeight: 180, append(canvas) { this.canvas = canvas; } };
    const fallback = { style: {} }, motion = createXenoTrialsSelectionMotionV230({ document,
      getPlate: getXenoTrialsPresentationPlateV230, loadImage: async path => {
        loaded.push(path); if (fail && path.startsWith('/assets/openai/xeno-trials-v241/')) throw new Error('Declared optional selection PNG failure');
        return decoded(path);
      } });
    try {
      motion.sync([{ slot: 'player', id, variant: null, facing: -1, host: target, fallback }]); await flush();
      for (let n = 0; n < 22; n++) { const pending = [...queue.values()]; queue.clear(); pending.forEach(fn => fn(n * 32)); }
      const receipt = motion.snapshot()[0]?.incoming, frame = getXenoTrialsPaintedPresentationV241('select', id);
      assert.equal(receipt?.id, id); assert.equal(receipt.path, fail ? getXenoTrialsArtV96(id).path : frame.path);
      assert.equal(receipt.support[1], 166); assert.equal(target.canvas.hidden, false);
      if (!fail) assert.ok(paint.draws.some(draw => draw.path === frame.path && JSON.stringify(draw.args.slice(0, 4)) === JSON.stringify(frame.sourceRect)));
      assert.ok(loaded.includes(frame.path));
    } finally { motion.stop(); }
    assert.equal(queue.size, 0); assert.equal(document.count(), 0);
  }
});

test('missing V241 PNGs change no native low, airborne anti-air, guard or verdict trajectory', async t => {
  const good = host({ config: config('synth-guard', 'runner') });
  const failed = host({ config: config('synth-guard', 'runner'), failPainted: true });
  t.after(() => { good.runtime.stop(); failed.runtime.stop(); }); await good.start(); await failed.start();
  const both = [good, failed], step = (count = 1) => {
    for (let n = 0; n < count; n++) {
      both.forEach(h => h.frames()); assert.deepEqual(nativeState(good.state()), nativeState(failed.state()));
      assert.ok(receipts(failed.state()).every(receipt => !isAdditional(receipt)));
    }
  };
  both.forEach(h => h.key('KeyD')); let budget = 1200;
  while (getXenoTrialsBodyGapV105(...good.state().fighters) > 10 && budget-- > 0) step();
  both.forEach(h => h.key('KeyD', false)); assert.ok(budget > 0);
  both.forEach(h => { h.key('KeyC'); h.tap('KeyJ'); }); step(2); both.forEach(h => h.key('KeyC', false));
  let sawV241 = false;
  for (let n = 0; n < 140; n++) { step(); sawV241 ||= isAdditional(playerReceipt(good)); }
  both.forEach(h => h.tap('KeyU')); step(6); both.forEach(h => h.tap('ArrowUp')); step(140);
  both.forEach(h => h.key('KeyS')); step(12); both.forEach(h => h.key('KeyS', false)); step(4);
  for (let attempt = 0; attempt < 70 && good.state().phase === 'active'; attempt++) {
    both.forEach(h => h.key('KeyD')); let approach = 1200;
    while (getXenoTrialsBodyGapV105(...good.state().fighters) > 10 && approach-- > 0) step();
    both.forEach(h => h.key('KeyD', false)); assert.ok(approach > 0);
    both.forEach(h => h.tap('KeyJ'));
    for (let n = 0; n < 110 && good.state().phase === 'active'; n++) step();
  }
  assert.equal(sawV241, true); assert.equal(good.state().phase, 'match-over');
  assert.equal(good.state().result.winner, 'player'); assert.deepEqual(good.state().result, failed.state().result);
  step(1200); assert.ok(failed.draws.every(draw => !draw.path?.startsWith('/assets/openai/xeno-trials-v241/')));
  assert.ok(failed.loaded.has(getXenoTrialsArtV96('synth-guard').path));
});

test('focus pause freezes an accepted V241 low; reduced motion preserves native input and stop retires its lifecycle', async t => {
  const h = host({ config: config('runner', 'synth-trooper') });
  const reduced = host({ config: config('runner', 'synth-trooper'), reducedMotion: true });
  t.after(() => { h.runtime.stop(); reduced.runtime.stop(); }); await h.start(); await reduced.start();
  for (const owner of [h, reduced]) { owner.key('KeyC'); owner.tap('KeyJ'); owner.frames(4); }
  assert.equal(playerReceipt(h)?.action, 'low'); assert.equal(isAdditional(playerReceipt(h)), true);
  assert.ok(receipts(reduced.state()).every(receipt => !isAdditional(receipt)));
  const before = h.state(); h.window.emit('blur'); const paused = h.state(); assert.equal(paused.paused, true);
  assert.equal(paused.tick, before.tick); assert.equal(paused.fighters[0].hp, before.fighters[0].hp);
  assert.deepEqual(paused.fighters[0].attack, before.fighters[0].attack);
  assert.equal(paused.fighters[0].movesetV207.held, 0, 'Focus loss must release the physical crouch source');
  const frozen = nativeState(paused); h.frames(20);
  assert.deepEqual(nativeState(h.state()), frozen); assert.equal(h.runtime.resume(), true);
  h.key('KeyC', false); reduced.key('KeyC', false); h.frames(20); reduced.frames(20);
  assert.deepEqual(h.state().fighters[0].stats, reduced.state().fighters[0].stats);
  assert.equal(h.state().fighters[0].hp, reduced.state().fighters[0].hp);
  h.runtime.stop(); assert.equal(h.queue.size, 0); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
  const stopped = nativeState(h.state()); h.tap('KeyK'); h.frames(20); assert.deepEqual(nativeState(h.state()), stopped);
});

