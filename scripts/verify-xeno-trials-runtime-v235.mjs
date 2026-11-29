import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsDefaultPadBindingsV235 } from '../src/xeno-trials-pad-bindings-v235.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAdvancedTrainingConfigV235 } from '../src/xeno-trials-advanced-training-v235.js';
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
const duel = () => ({ playerId: 'warrior', opponentId: 'warrior', seed: 235, introSeconds: 0,
  roundSeconds: 180, roundsToWin: 2, holdRoundTransition: true,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false,
    playerTeam: [{ id: 'warrior' }], opponentTeam: [{ id: 'warrior' }] } });
const coop = () => ({ playerId: 'warrior', seed: 235, introSeconds: 0,
  coopV234: { partnerId: 'runner', protocolId: 'xth180-incoming-1' } });
const pad = index => ({ index, id: `V235 declared pad ${index}`, mapping: 'standard', connected: true,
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

const press = (pad, index, pressed = true) => { pad.buttons[index] = { pressed, value: Number(pressed) }; };
const resetPad = pad => { pad.axes.fill(0); for (let index = 0; index < 17; index++) press(pad, index, false); };
function profile() {
  const value = getXenoTrialsDefaultPadBindingsV235();
  value.player.actions.light = 'button:4'; value.opponent.actions.heavy = 'button:5';
  return value;
}
function verifyArchive(h) {
  assert.equal(h.replays.length, 1);
  const replay = h.replays[0]; assert.equal(verifyXenoTrialsReplayV232(replay).valid, true);
  assert.equal(replay.config.padBindingsV235, undefined);
  assert.equal(replay.config.exhibitionV232?.padBindingsV235, undefined);
  const reader = createXenoTrialsReplayPlayerV232(replay); reader.step(replay.operations);
  assert.equal(reader.getDigest(), replay.finalHash);
}

test('custom P1/P2 ports, buttons and axes reach two native contacts and replay only logical inputs', async () => {
  const value = profile(); value.player.port = 2; value.opponent.port = 3; value.deadzone = .50;
  const pads = [0, 1, 2, 3].map(pad), h = host({ padBindingsV235: value, pads }); await h.start();
  const before = h.state().fighters.map(actor => actor.x);
  pads[0].axes[0] = 1; pads[1].axes[0] = -1; press(pads[0], 4); press(pads[1], 5);
  h.frames(8); assert.deepEqual(h.state().fighters.map(actor => actor.x), before);
  assert.ok(h.state().fighters.every(actor => actor.attack === null));
  assert.deepEqual(h.state().exhibitionViewV232.local.padAssignments, { player: 2, opponent: 3 });
  pads[2].axes[0] = .4; pads[3].axes[0] = -.4; h.frames(8);
  assert.deepEqual(h.state().fighters.map(actor => actor.x), before, 'custom deadzone is used by both native owners');
  pads[2].axes[0] = .8; pads[3].axes[0] = -.8;
  until(h, () => getXenoTrialsBodyGapV105(...h.state().fighters) <= 18, 500);
  resetPad(pads[2]); resetPad(pads[3]); h.frames(3);
  press(pads[2], 4); h.frames(3); assert.equal(h.state().fighters[0].attack?.kind, 'light');
  assert.equal(h.state().fighters[1].attack, null);
  h.frames(45); press(pads[2], 4, false); h.frames(40);
  assert.ok(h.state().fighters[0].stats.hits > 0); assert.ok(h.state().fighters[0].stats.damage > 0);
  press(pads[3], 5); h.frames(3); assert.equal(h.state().fighters[1].attack?.kind, 'heavy');
  h.frames(65); press(pads[3], 5, false);
  assert.ok(h.state().fighters[1].stats.hits > 0); assert.ok(h.state().fighters[1].stats.damage > 0);
  assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); h.runtime.stop(); verifyArchive(h);
});

test('the solo adapter obeys an explicit absent port and never steals a different connected controller', async () => {
  const value = profile(); value.player.port = 2; value.opponent.port = 3;
  const first = pad(0), assigned = pad(2), settings = duel(); settings.exhibitionV232.controls = 'cpu';
  const h = host({ config: settings, padBindingsV235: value, pads: [first] }); await h.start();
  press(first, 4); first.axes[0] = 1; h.frames(12);
  assert.equal(h.state().gamepadV186.connected, false); assert.equal(h.state().gamepadV186.index, null);
  assert.equal(h.state().fighters[0].attack, null);
  press(assigned, 4); h.pads = [first, assigned]; h.frames(10);
  assert.equal(h.state().gamepadV186.index, 2); assert.equal(h.state().gamepadV186.needsNeutral, true);
  assert.equal(h.state().fighters[0].attack, null);
  press(assigned, 4, false); h.frames(3); press(assigned, 4); h.frames(3);
  assert.equal(h.state().fighters[0].attack?.kind, 'light'); h.runtime.stop(); verifyArchive(h);
});

test('editing both pad maps while paused gates held commands, rejects Start assignment and reset restores native aliases', async () => {
  const pads = [pad(0), pad(1)], h = host({ padBindingsV235: profile(), pads }); await h.start();
  press(pads[0], 4); press(pads[1], 5); h.frames(3); assert.equal(h.runtime.pause(), true);
  const tick = h.state().tick, value = profile(); value.player.actions.light = 'button:12'; value.opponent.actions.heavy = 'button:13';
  press(pads[0], 12); press(pads[1], 13);
  assert.equal(h.runtime.setPadBindingsV235(value), true); h.frames(20); assert.equal(h.state().tick, tick);
  assert.equal(h.runtime.resume(), true); h.frames(90);
  assert.ok(h.state().fighters.every(actor => actor.attack === null), 'held newly mapped controls cannot enter the resumed fight');
  for (const p of pads) resetPad(p); h.frames(3); press(pads[0], 12); press(pads[1], 13); h.frames(3);
  assert.equal(h.state().fighters[0].attack?.kind, 'light'); assert.equal(h.state().fighters[1].attack?.kind, 'heavy');
  for (const p of pads) resetPad(p); h.frames(90); h.runtime.pause();
  const invalid = profile(); invalid.player.actions.light = 'button:9';
  assert.equal(h.runtime.setPadBindingsV235(invalid), false);
  press(pads[0], 2); press(pads[1], 2); assert.equal(h.runtime.setPadBindingsV235(null), true);
  h.runtime.resume(); h.frames(70); assert.ok(h.state().fighters.every(actor => actor.attack === null));
  for (const p of pads) resetPad(p); h.frames(3); press(pads[0], 2); press(pads[1], 2); h.frames(3);
  assert.ok(h.state().fighters.every(actor => actor.attack?.kind === 'light'));
  h.runtime.stop(); verifyArchive(h);
  assert.equal(h.runtime.setPadBindingsV235(profile()), false, 'a stopped owner cannot accept another input preference');
});

test('custom team controls perform a native relay for each human without firing their context-exclusive interaction', async () => {
  const value = profile(); value.player.actions.tag = 'button:12'; value.opponent.actions.tag = 'button:13';
  const settings = duel(); Object.assign(settings.exhibitionV232, { mode: 'tag',
    playerTeam: [{ id: 'warrior' }, { id: 'runner' }], opponentTeam: [{ id: 'warrior' }, { id: 'runner' }] });
  const pads = [pad(0), pad(1)], h = host({ config: settings, padBindingsV235: value, pads }); await h.start();
  press(pads[0], 12); press(pads[1], 13); h.frames(3);
  until(h, () => h.state().tagV232.teams.player.activeIndex === 1 && h.state().tagV232.teams.opponent.activeIndex === 1, 100);
  assert.equal(h.state().tagV232.teams.player.activeIndex, 1); assert.equal(h.state().tagV232.teams.opponent.activeIndex, 1);
  assert.ok(h.state().fighters.every(actor => actor.id === 'runner'));
  assert.equal(h.state().exhibitionViewV232.local.player.interact, false);
  assert.equal(h.state().exhibitionViewV232.local.opponent.interact, false);
  const changes = h.state().tagV232.teams.player.changes; h.frames(550);
  assert.equal(h.state().tagV232.teams.player.changes, changes, 'held custom relay cannot repeat after cooldown');
  for (const p of pads) resetPad(p); h.frames(3); h.runtime.stop(); verifyArchive(h);
});

test('disconnecting the assigned P2 pad pauses both friendly owners and cannot substitute another controller or CPU', async () => {
  const value = profile(); value.player.port = 2; value.opponent.port = 3;
  const first = pad(2), second = pad(3), unrelated = pad(1), h = host({ config: coop(), padBindingsV235: value, pads: [first, second, unrelated] });
  await h.start(); press(second, 5); h.frames(3); assert.equal(h.state().fighters[1].attack?.kind, 'heavy');
  h.pads = [first, unrelated]; h.window.emit('gamepaddisconnected', { gamepad: second }); h.frames(3);
  assert.equal(h.state().paused, true); assert.equal(h.state().partnerInputSourceV234, 'direct');
  assert.deepEqual(h.state().localInputV234.padAssignments, { player: 2, opponent: 3 });
  assert.equal(h.state().localInputV234.gamepads.opponent.connected, false);
  assert.ok(Object.values(h.state().localInputV234.player).every(value => value === false));
  assert.ok(Object.values(h.state().localInputV234.opponent).every(value => value === false));
  const tick = h.state().tick; press(unrelated, 5); h.frames(30); assert.equal(h.state().tick, tick);
  h.runtime.stop(); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []); verifyArchive(h);
});

test('the 600-second boss cooperative runtime preserves two friendly slots, native boss telemetry and a read-only two-input archive', async () => {
  const settings = { playerId: 'warrior', seed: 235, introSeconds: 0,
    coopV234: { partnerId: 'queen', protocolId: 'xth186-royal-5' } };
  const pads = [pad(0), pad(1)], h = host({ config: settings, padBindingsV235: profile(), pads }); await h.start();
  const before = h.state(); assert.equal(before.config.roundSeconds, 600);
  assert.equal(before.config.hordeV180.protocolId, settings.coopV234.protocolId);
  assert.deepEqual(before.coopViewV234.players.map(actor => actor.instanceId), ['player', 'coop-p2']);
  assert.deepEqual(before.coopViewV234.players.map(actor => actor.id), ['warrior', 'queen']);
  assert.equal(before.coopViewV234.players[1].hp, 310);
  assert.equal(before.coopViewV234.bossFinaleV186.phase, 'pending');
  assert.deepEqual(before.bossV186, before.coopViewV234.bossFinaleV186);
  assert.equal(before.bossV186.fighterId, 'queen'); assert.equal(before.bossV186.instanceId, null);
  press(pads[1], 5); h.frames(3); assert.equal(h.state().fighters[1].attack?.kind, 'heavy');
  assert.equal(h.state().fighters[0].attack, null); press(pads[1], 5, false); h.frames(60);
  assert.equal(h.runtime.saveCheckpoint(), false); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []);
  h.runtime.stop(); verifyArchive(h);
  assert.equal(h.replays[0].config.roundSeconds, 600);
  assert.equal(h.replays[0].config.coopV234.protocolId, 'xth186-royal-5');
});

const defensiveKeys = { parry: 'KeyV', light: 'KeyJ', antiAir: 'KeyU', guard: 'KeyS' };
function setDefensiveKeys(h, input, held) {
  for (const [action, code] of Object.entries(defensiveKeys)) {
    const pressed = input[action] === true;
    if (pressed !== held[action]) { h.key(code, pressed); held[action] = pressed; }
  }
}
function defensiveOrders(state, id) {
  const view = state.advancedTrainingV234, player = state.fighters[0], opponent = state.fighters[1];
  return id === 'parry-punish' ? view.index === 1 ? view.releaseRequired ? {} : { light: true }
    : { parry: opponent.attack?.kind === 'heavy' && opponent.attack.age >= .20 }
    : id === 'anti-air-intercept' ? view.releaseRequired ? {}
      : { antiAir: view.cue === 'CONTACT EN L’AIR · ANTI-AIR' && !player.attack }
      : { guard: view.index === 1 };
}
function finishDefense(h, id) {
  const held = {};
  for (let tick = 0; tick < 3000 && h.state().advancedTrainingV234.state === 'active'; tick++) {
    setDefensiveKeys(h, defensiveOrders(h.state(), id), held); h.frames();
  }
}
for (const id of ['parry-punish', 'anti-air-intercept', 'grab-escape']) {
  test(`runtime defense ${id} completes through physical keyboard events and its native teacher without injected combat state`, async () => {
    const settings = getXenoTrialsAdvancedTrainingConfigV235(id, { unlocked: ['warrior'] }); assert.ok(settings);
    const h = host({ config: settings, advancedTrainingV234: id }); await h.start();
    const initialHp = h.state().fighters[0].hp; finishDefense(h, id);
    const state = h.state(), view = state.advancedTrainingV234;
    assert.equal(view.state, 'complete', JSON.stringify(view));
    assert.deepEqual(h.runtime.getAdvancedTrainingCompletionV234(), { id, marker: `advanced-${id}-v235`, credits: 0, xp: 0 });
    if (id === 'parry-punish') {
      assert.equal(state.fighters[0].hp, initialHp); assert.ok(state.fighters[0].stats.blocks > 0);
      assert.ok(state.events.some(row => row.type === 'parry-v208' && row.side === 'player'));
    } else if (id === 'anti-air-intercept') {
      assert.equal(state.fighters[0].hp, initialHp);
      assert.equal(state.events.filter(row => row.type === 'attack' && row.side === 'player' && row.kind === 'anti-air').length, 2);
    } else {
      assert.ok(state.fighters[0].stats.grappleEscapesV153 > 0);
      assert.ok(state.events.some(row => row.type === 'grapple-end-v153' && row.reason === 'escaped'));
      assert.equal(state.grappleV153, undefined);
    }
    const tick = state.tick; h.frames(30); assert.equal(h.state().tick, tick);
    assert.equal(h.runtime.pause(), false); assert.equal(h.runtime.resume(), false);
    assert.equal(h.runtime.saveCheckpoint(), false); h.runtime.stop();
    assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
  });
}

test('pausing a real teacher approach consumes its held movement edge on resume and the defensive lesson remains completable', async () => {
  const config = getXenoTrialsAdvancedTrainingConfigV235('parry-punish', { unlocked: ['warrior'] });
  const h = host({ config, advancedTrainingV234: 'parry-punish' }); await h.start();
  assert.equal(h.state().fighters[1].previousInput.left, true);
  assert.equal(h.runtime.pause(), true);
  const paused = h.state(); assert.equal(paused.fighters[1].rearmControls.left, true);
  h.frames(60); assert.equal(h.state().tick, paused.tick);
  assert.deepEqual(h.state().fighters, paused.fighters);
  assert.equal(h.runtime.resume(), true); finishDefense(h, 'parry-punish');
  assert.equal(h.state().advancedTrainingV234.state, 'complete', JSON.stringify(h.state().advancedTrainingV234));
  assert.ok(h.state().fighters[0].stats.hits > 0); h.runtime.stop();
  assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
});
