import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsDefaultBindingsV234 } from '../src/xeno-trials-bindings-v234.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAdvancedTrainingConfigV234 } from '../src/xeno-trials-advanced-training-v234.js';
import { verifyXenoTrialsReplayV232, createXenoTrialsReplayPlayerV232 } from '../src/xeno-trials-replay-v232.js';

// Real production runtime, fixed-step engine, local keyboard/gamepad owners and
// renderer. Declared doubles: host DOM/focus/listeners, RAF, standard pads,
// Canvas paint calls and image decoding (actual PNG dimensions). No gameplay
// state, impact, completion, result, health or meter is injected in these flows.
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({ addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    emit(type, supplied = {}) {
      const event = { type, defaultPrevented: false, isTrusted: true,
        preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...supplied };
      for (const fn of [...listeners.get(type) || []]) fn(event);
      return event;
    }, count: () => [...listeners.values()].reduce((sum, entries) => sum + entries.size, 0) }, extra);
}
function decoded(path) {
  try {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    if (bytes.subarray(1, 4).toString() === 'PNG') return { naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20), complete: true, src: path };
  } catch {}
  return { naturalWidth: 1024, naturalHeight: 1024, complete: true, src: path };
}
const duel = () => ({ playerId: 'warrior', opponentId: 'warrior', seed: 234, introSeconds: 0,
  roundSeconds: 180, roundsToWin: 2, holdRoundTransition: true,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false,
    playerTeam: [{ id: 'warrior' }], opponentTeam: [{ id: 'warrior' }] } });
const coop = () => ({ playerId: 'warrior', seed: 234, introSeconds: 0,
  coopV234: { partnerId: 'runner', protocolId: 'xth180-incoming-1' } });
const pad = index => ({ index, id: `V234 declared pad ${index}`, mapping: 'standard', connected: true,
  axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), texts = [], replays = [], results = [], checkpoints = [], loaded = new Set();
  let serial = 0, now = 0, pads = options.pads || [];
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    fillText: (...args) => texts.push(args), createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }) }, { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = emitter({ tagName: 'CANVAS', width: 800, height: 600, ownerDocument: document,
    getContext: () => context, closest: () => null, setAttribute() {},
    focus() { document.activeElement = this; } });
  document.activeElement = canvas;
  const root = emitter({ contains: target => target === canvas });
  const requestAnimationFrame = fn => { queue.set(++serial, fn); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, navigator: { getGamepads: () => pads },
    Image: class { set src(path) { const { src, ...size } = decoded(path); this.path = src; Object.assign(this, size); queueMicrotask(() => this.onload?.()); } } });
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, controlsRoot: root,
    config: options.config || duel(), audioEnabled: false, reducedMotion: true,
    loadImage: async path => { loaded.add(path); return decoded(path); }, getGamepads: () => pads,
    requestAnimationFrame, cancelAnimationFrame, onState() {}, onResult: value => results.push(value),
    onCheckpoint: value => { checkpoints.push(value); return true; }, onReplayV232: value => replays.push(value), ...options });
  const h = { window, document, canvas, root, runtime, queue, texts, replays, results, checkpoints, loaded,
    state: () => runtime.getState(), set pads(value) { pads = value; },
    frames(count = 1) { for (let index = 0; index < count; index++) {
      now += 1000 / 120; const callbacks = [...queue.values()]; queue.clear(); for (const fn of callbacks) fn(now);
    } },
    key(code, down = true, fields = {}) { return window.emit(down ? 'keydown' : 'keyup', { code, target: canvas, ...fields }); },
    async start() {
      assert.equal(await runtime.start(), true); runtime.skipSequence();
      let budget = 1000;
      while (h.state().presentation.blocksSimulation && !h.state().paused && budget-- > 0) h.frames();
      assert.ok(budget > 0); assert.equal(h.state().presentation.blocksSimulation, false); h.frames(3); return h;
    } };
  return h;
}
function approach(h, gap = 18) {
  h.runtime.setInput('right', true); let budget = 800;
  while (getXenoTrialsBodyGapV105(...h.state().fighters, 1) > gap && budget-- > 0) h.frames();
  h.runtime.setInput('right', false); h.frames(2); assert.ok(budget > 0);
}
function until(h, predicate, budget, input = null) {
  while (!predicate() && budget-- > 0) { input?.(); h.frames(); }
  assert.ok(predicate(), JSON.stringify(h.state().advancedTrainingV234 || h.state().coopViewV234));
}
function earnMeter(h, cost, code = 'Digit1') {
  let budget = 8;
  while (h.state().fighters[0].superMeterV148 < cost && budget-- > 0) {
    approach(h, 12); h.key(code); h.frames(2); h.key(code, false); h.frames(55);
  }
  assert.ok(h.state().fighters[0].superMeterV148 >= cost);
  assert.equal(h.state().advancedTrainingV234.index, 1);
  assert.ok(h.state().fighters[0].stats.hits > 0);
}

test('runtime resolves custom P1/P2 physical codes and preserves the native logical replay', async () => {
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = 'Digit1'; profile.opponent.heavy = 'Digit2';
  const h = host({ bindingsV234: profile }); await h.start();
  h.key('KeyJ'); h.key('Numpad2'); h.frames(3);
  assert.ok(h.state().fighters.every(actor => actor.attack === null));
  h.key('KeyJ', false); h.key('Numpad2', false);
  h.key('Digit1'); h.key('Digit2'); h.frames(3);
  assert.equal(h.state().fighters[0].attack.kind, 'light'); assert.equal(h.state().fighters[1].attack.kind, 'heavy');
  h.key('Digit1', false); h.key('Digit2', false); h.frames(100); h.runtime.stop();
  assert.equal(h.replays.length, 1); const replay = h.replays[0];
  assert.equal(replay.config.bindingsV234, undefined); assert.equal(replay.config.exhibitionV232.bindingsV234, undefined);
  assert.equal(verifyXenoTrialsReplayV232(replay).valid, true);
});

test('editing bindings while paused consumes held keys and reset returns the historical keyboard', async () => {
  const h = host(); await h.start(); h.key('KeyJ'); h.frames(2); h.runtime.pause();
  const tick = h.state().tick, profile = getXenoTrialsDefaultBindingsV234();
  profile.player.light = 'Digit1'; profile.opponent.light = 'Digit2';
  assert.equal(h.runtime.setBindingsV234(profile), true);
  h.key('Digit1'); h.key('Digit2'); h.frames(20); assert.equal(h.state().tick, tick);
  h.runtime.resume(); h.frames(100);
  assert.ok(h.state().fighters.every(actor => actor.attack === null));
  h.key('Digit1', false); h.key('Digit2', false); h.key('Digit1'); h.key('Digit2'); h.frames(2);
  assert.ok(h.state().fighters.every(actor => actor.attack?.kind === 'light'));
  h.key('Digit1', false); h.key('Digit2', false); h.frames(100); h.runtime.pause();
  const invalid = getXenoTrialsDefaultBindingsV234(); invalid.player.light = 'KeyP';
  assert.equal(h.runtime.setBindingsV234(invalid), false);
  assert.equal(h.runtime.setBindingsV234(null), true); h.runtime.resume(); h.key('KeyJ', false); h.key('KeyJ'); h.frames(2);
  assert.equal(h.state().fighters[0].attack?.kind, 'light'); h.runtime.stop();
  assert.equal(verifyXenoTrialsReplayV232(h.replays[0]).valid, true);
});

test('a physical key changing owners cannot leave a stale P1 action after a later reset', async () => {
  const h = host(); await h.start(); h.key('KeyJ'); h.frames(2); h.runtime.pause();
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = 'Digit1'; profile.opponent.light = 'KeyJ';
  assert.equal(h.runtime.setBindingsV234(profile), true);
  h.key('KeyJ', false); h.runtime.resume(); h.frames(100); h.runtime.pause();
  assert.equal(h.runtime.setBindingsV234(null), true); h.runtime.resume(); h.frames(100);
  assert.ok(h.state().fighters.every(actor => actor.attack === null));
  h.key('KeyJ'); h.frames(2); assert.equal(h.state().fighters[0].attack?.kind, 'light');
  assert.equal(h.state().fighters[1].attack, null); h.runtime.stop();
});

test('cooperative runtime sends remapped P2 commands to the friendly partner and records a valid archive', async () => {
  const profile = getXenoTrialsDefaultBindingsV234(); profile.opponent.light = 'Digit7'; profile.opponent.right = 'Digit6';
  const h = host({ config: coop(), bindingsV234: profile }); await h.start();
  const initial = h.state(), friends = initial.coopViewV234.players;
  assert.deepEqual(friends.map(actor => actor.controlSide), ['player', 'opponent']);
  assert.deepEqual(friends.map(actor => actor.id), ['warrior', 'runner']);
  assert.equal(initial.coopViewV234.friendlyFire, false); assert.equal(initial.partnerInputSourceV234, 'direct');
  h.key('Numpad1'); h.frames(2); assert.equal(h.state().fighters[1].attack, null); h.key('Numpad1', false);
  h.key('Digit7'); h.frames(2); assert.equal(h.state().fighters[1].attack?.kind, 'light');
  assert.equal(h.state().fighters[0].attack, null); h.key('Digit7', false); h.frames(60);
  const x = h.state().fighters[1].x; h.key('Digit6'); h.frames(20); h.key('Digit6', false);
  assert.ok(h.state().fighters[1].x > x); assert.equal(h.state().fighters[0].previousInput.right, false);
  assert.equal(h.runtime.saveCheckpoint(), false); h.runtime.stop();
  assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []);
  assert.equal(h.replays.length, 1); assert.equal(verifyXenoTrialsReplayV232(h.replays[0]).valid, true);
  const reader = createXenoTrialsReplayPlayerV232(h.replays[0]); reader.step(h.replays[0].operations);
  assert.equal(reader.getDigest(), h.replays[0].finalHash);
});

test('cooperative P2 pad disconnect pauses both owners without replacing the partner with CPU input', async () => {
  const first = pad(0), second = pad(1), h = host({ config: coop(), pads: [first, second] }); await h.start();
  second.buttons[2] = { pressed: true, value: 1 }; h.frames(3);
  assert.equal(h.state().localInputV234.opponent.light, true);
  h.pads = [first]; h.window.emit('gamepaddisconnected', { gamepad: second }); h.frames(3);
  assert.equal(h.state().paused, true); assert.equal(h.state().partnerInputSourceV234, 'direct');
  assert.ok(Object.values(h.state().localInputV234.player).every(value => value === false));
  assert.ok(Object.values(h.state().localInputV234.opponent).every(value => value === false));
  const tick = h.state().tick; h.frames(30); assert.equal(h.state().tick, tick); h.runtime.stop();
  assert.equal(verifyXenoTrialsReplayV232(h.replays[0]).valid, true);
});

test('relay workshop completes through real remapped keys without result, checkpoint or replay rewards', async () => {
  const config = getXenoTrialsAdvancedTrainingConfigV234('tag-return', { unlocked: ['warrior', 'runner'] });
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.tag = 'Digit8';
  const h = host({ config, bindingsV234: profile, advancedTrainingV234: 'tag-return' }); await h.start();
  assert.equal(h.runtime.getAdvancedTrainingCompletionV234(), null);
  h.key('Digit8'); until(h, () => h.state().advancedTrainingV234.index === 1, 100);
  h.frames(550); assert.equal(h.state().advancedTrainingV234.index, 1, 'holding cannot count as a return relay');
  h.key('Digit8', false); h.frames(2); h.key('Digit8');
  until(h, () => h.state().advancedTrainingV234.state === 'complete', 100);
  assert.deepEqual(h.runtime.getAdvancedTrainingCompletionV234(), { id: 'tag-return', marker: 'advanced-tag-return-v234', credits: 0, xp: 0 });
  const tick = h.state().tick; h.frames(80); assert.equal(h.state().tick, tick);
  assert.equal(h.runtime.pause(), false, 'a completed workshop must keep its repeat/leave buttons reachable when canvas focus changes');
  assert.equal(h.state().paused, false); assert.equal(h.runtime.resume(), false);
  assert.equal(h.state().advancedTrainingV234.title, 'Relais et retour');
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
});

test('training timing uses real native heavy contacts, a remapped light key and bounded completion', async () => {
  const config = getXenoTrialsAdvancedTrainingConfigV234('clash-timing', { unlocked: ['warrior'] });
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.heavy = 'Digit1'; profile.player.light = 'Digit2';
  const h = host({ config, bindingsV234: profile, advancedTrainingV234: 'clash-timing' }); await h.start(); approach(h);
  h.key('Digit1'); until(h, () => Boolean(h.state().clashV233?.active), 100); h.key('Digit1', false);
  until(h, () => h.state().clashV233.active.elapsedTicks >= 95, 120); h.key('Digit2'); h.frames(2); h.key('Digit2', false);
  until(h, () => h.state().advancedTrainingV234.state !== 'active', 150);
  assert.equal(h.state().advancedTrainingV234.state, 'complete');
  assert.equal(h.state().clashV233.lastResult.responses.player.status, 'accepted');
  assert.ok(h.state().fighters[0].stats.hits > 0);
  assert.equal(h.runtime.getAdvancedTrainingCompletionV234().marker, 'advanced-clash-timing-v234');
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.replays, []); assert.deepEqual(h.checkpoints, []);
});

test('heavy-support runtime workshop earns its real meter and finishes on the reserve native contact', async () => {
  const config = getXenoTrialsAdvancedTrainingConfigV234('heavy-assist', { unlocked: ['warrior', 'runner'] });
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = 'Digit1'; profile.player.assist = 'Digit2';
  const h = host({ config, bindingsV234: profile, advancedTrainingV234: 'heavy-assist' }); await h.start();
  earnMeter(h, 35); approach(h, 12); const meter = h.state().fighters[0].superMeterV148;
  h.key('Digit2'); h.frames(2); h.key('Digit2', false);
  assert.equal(h.state().fighters[0].superMeterV148, Math.round((meter - 35) * 100) / 100);
  until(h, () => h.state().advancedTrainingV234.state !== 'active', 450);
  assert.equal(h.state().advancedTrainingV234.state, 'complete');
  assert.ok(h.state().assistsV232.sides.player.stats.hits > 0);
  assert.equal(h.runtime.getAdvancedTrainingCompletionV234().marker, 'advanced-heavy-assist-v234');
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.replays, []); assert.deepEqual(h.checkpoints, []);
});

test('projectile-support runtime workshop follows the owned reserve emission through a native impact', async () => {
  const config = getXenoTrialsAdvancedTrainingConfigV234('projectile-assist', { unlocked: ['warrior', 'runner', 'spitter'] });
  const profile = getXenoTrialsDefaultBindingsV234(); profile.player.light = 'Digit1'; profile.player.assist = 'Digit2';
  const h = host({ config, bindingsV234: profile, advancedTrainingV234: 'projectile-assist' }); await h.start();
  assert.equal(h.state().tagV232.teams.player.members[1].id, 'spitter');
  earnMeter(h, 45); h.runtime.setInput('left', true);
  until(h, () => getXenoTrialsBodyGapV105(...h.state().fighters, 1) >= 155, 300);
  h.runtime.setInput('left', false); h.frames(2); h.key('Digit2'); h.frames(2); h.key('Digit2', false);
  until(h, () => h.state().advancedTrainingV234.index >= 3, 450);
  assert.ok(h.state().projectiles.some(projectile => projectile.ownerAssistInstanceV233
    && projectile.assistOwnerInstanceV233 === 'player-0'));
  until(h, () => h.state().advancedTrainingV234.state !== 'active', 500);
  assert.equal(h.state().advancedTrainingV234.state, 'complete');
  assert.ok(h.state().assistsV232.sides.player.stats.hits > 0);
  assert.equal(h.runtime.getAdvancedTrainingCompletionV234().marker, 'advanced-projectile-assist-v234');
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.replays, []); assert.deepEqual(h.checkpoints, []);
});

test('training incompatible sessions are rejected before any host listeners are installed', () => {
  assert.throws(() => host({ config: coop(), advancedTrainingV234: 'tag-return' }), /incompatible/);
  assert.throws(() => host({ config: duel(), advancedTrainingV234: 'unknown' }), /indisponible/);
});
