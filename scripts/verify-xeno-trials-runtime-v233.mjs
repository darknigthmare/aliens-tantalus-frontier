import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createXenoTrialsRuntimeV96, XENO_TRIALS_TOUCH_ZONES_V217 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { drawXenoTrialsClashV233, getXenoTrialsTouchZonesV233 } from '../src/xeno-trials-exhibition-presentation-v233.js';
import { createXenoTrialsReplayPlayerV232, verifyXenoTrialsReplayV232,
  hashXenoTrialsReplayStateV232 } from '../src/xeno-trials-replay-v232.js';

// Production runtime, renderer, local keyboard owner and pointer listeners.
// Declared host doubles: DOM/focus/listeners, RAF, Canvas call recorder and image
// decoding (dimensions read from the actual PNGs). These are Node flow tests,
// not Chromium screenshots or physical touch/controller quality assurance.
const copy = value => JSON.parse(JSON.stringify(value));
function emitter(extra = {}) {
  const listeners = new Map();
  return Object.assign({
    addEventListener(type, callback) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(callback); },
    removeEventListener(type, callback) { listeners.get(type)?.delete(callback); },
    emit(type, supplied = {}) {
      const event = { type, defaultPrevented: false, isTrusted: true,
        preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...supplied };
      for (const callback of [...listeners.get(type) || []]) callback(event);
      return event;
    },
    listenerCount() { return [...listeners.values()].reduce((sum, entries) => sum + entries.size, 0); }
  }, extra);
}
function decoded(path) {
  try {
    const bytes = readFileSync(new URL(`..${path}`, import.meta.url));
    if (bytes.subarray(1, 4).toString() === 'PNG')
      return { naturalWidth: bytes.readUInt32BE(16), naturalHeight: bytes.readUInt32BE(20), complete: true, src: path };
  } catch {}
  return { naturalWidth: 1024, naturalHeight: 1024, complete: true, src: path };
}
function config({ mode = 'tag', clash = 'timing', profiles = true, ...patch } = {}) {
  const count = mode === 'tag' ? 2 : 1;
  return { playerId: 'warrior', opponentId: 'warrior', seed: 233, introSeconds: 0,
    roundsToWin: 2, roundSeconds: 180, holdRoundTransition: true,
    exhibitionV232: { mode, controls: 'local', assists: mode === 'tag',
      ...(clash ? { clashV233: { mode: clash } } : {}),
      ...(profiles && mode === 'tag' ? { assistProfilesV233: { player: 'heavy', opponent: 'special' } } : {}),
      playerTeam: [{ id: 'warrior' }, { id: 'defender' }].slice(0, count),
      opponentTeam: [{ id: 'warrior' }, { id: 'xenoborg' }].slice(0, count) }, ...patch };
}
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), captures = new Set(), texts = [], paints = [], states = [], replays = [], results = [], checkpoints = [];
  let serial = 0, now = 0;
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    fillText: (...args) => texts.push(args), drawImage: (...args) => paints.push(args),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
  { get: (object, key) => object[key] ?? (() => {}) });
  const canvas = emitter({ tagName: 'CANVAS', width: 800, height: 600, ownerDocument: document,
    getContext: () => context, closest: () => null, setAttribute() {},
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 1000, height: 560 }),
    setPointerCapture: id => captures.add(id), releasePointerCapture: id => captures.delete(id),
    focus() { document.activeElement = this; } });
  document.activeElement = canvas;
  const root = emitter({ contains: item => item === canvas });
  const requestAnimationFrame = callback => { queue.set(++serial, callback); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, navigator: { getGamepads: () => [] },
    Image: class { set src(path) { Object.assign(this, decoded(path)); queueMicrotask(() => this.onload?.()); } } });
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, controlsRoot: root,
    config: options.config || config(), touchZonesV217: true, audioEnabled: false, reducedMotion: true,
    loadImage: async path => decoded(path), getGamepads: () => [], requestAnimationFrame, cancelAnimationFrame,
    onState: value => states.push(value), onResult: value => results.push(value),
    onCheckpoint: value => { checkpoints.push(value); return true; }, onReplayV232: value => replays.push(value), ...options });
  const h = { window, document, canvas, root, context, runtime, queue, captures, texts, paints, states, replays, results, checkpoints,
    state: () => runtime.getState(),
    frames(count = 1) {
      for (let index = 0; index < count; index++) {
        now += 1000 / 120; const callbacks = [...queue.values()]; queue.clear();
        for (const callback of callbacks) callback(now);
      }
    },
    key(code, down = true) { return window.emit(down ? 'keydown' : 'keyup', { code, target: canvas }); },
    touch(index, down = true, pointerId = 1, type = down ? 'pointerdown' : 'pointerup') {
      const event = canvas.emit(type, { pointerId, pointerType: 'touch', target: canvas,
        clientX: 10 + (index % 4 + .5) * 250, clientY: 20 + (Math.floor(index / 4) + .5) * 140 });
      // Browsers implicitly release capture after a touch ends.
      if (['pointerup', 'pointercancel'].includes(type)) captures.delete(pointerId);
      return event;
    },
    async start() {
      assert.equal(await runtime.start(), true); runtime.skipSequence();
      for (let count = 0; count < 900 && h.state().presentation.blocksSimulation && !h.state().paused; count++) h.frames();
      assert.equal(h.state().presentation.blocksSimulation, false); h.frames(3); return h;
    } };
  return h;
}
function approach(h, gap = 20) {
  h.runtime.setInput('right', true);
  let budget = 800;
  while (getXenoTrialsBodyGapV105(...h.state().fighters, 1) > gap && budget-- > 0) h.frames();
  h.runtime.setInput('right', false); h.frames(2); assert.ok(budget > 0);
}
function earnMeter(h, minimum = 35) {
  let budget = 7;
  while (h.state().fighters[0].superMeterV148 < minimum && budget-- > 0) {
    approach(h); h.runtime.setInput('light', true); h.frames(2);
    h.runtime.setInput('light', false); h.frames(55);
  }
  assert.ok(h.state().fighters[0].superMeterV148 >= minimum, 'meter comes from native light contacts');
}
function openClash(h) {
  approach(h); h.key('KeyK'); h.key('Numpad2');
  let budget = 50;
  while (!h.state().clashViewV233?.active && budget-- > 0) h.frames();
  h.key('KeyK', false); h.key('Numpad2', false);
  assert.ok(budget > 0, 'two real heavy commands open a native clash');
  assert.equal(h.state().clashViewV233.active, true);
}

test('team touch zones add relay/support while all legacy regions survive outside tag', () => {
  const legacy = [...XENO_TRIALS_TOUCH_ZONES_V217];
  for (const supplied of [{}, { exhibitionV232: { mode: 'duel' } }, { activityV119: { branch: 'campaign' } }])
    assert.equal(getXenoTrialsTouchZonesV233(supplied, legacy), legacy);
  const mapped = getXenoTrialsTouchZonesV233(config(), legacy);
  assert.deepEqual(mapped, legacy.map((action, index) => index === 7 ? 'tag' : index === 15 ? 'assist' : action));
  assert.deepEqual(legacy, XENO_TRIALS_TOUCH_ZONES_V217);
});

test('real pointer touch at index 7 starts one native relay and retained contact cannot repeat it', async () => {
  const h = host(); await h.start(); const before = h.state().fighters[0].id;
  const event = h.touch(7); assert.equal(event.defaultPrevented, true); h.frames(3);
  assert.equal(h.state().tagV232.teams.player.transition.stage, 'out');
  assert.equal(h.state().fighters[0].attack, null);
  h.frames(80); assert.notEqual(h.state().fighters[0].id, before);
  assert.equal(h.state().tagV232.teams.player.changes, 1);
  h.frames(500); assert.equal(h.state().tagV232.teams.player.changes, 1);
  h.touch(7, false); h.frames(2); h.runtime.stop();
  assert.equal(h.captures.size, 0); assert.equal(verifyXenoTrialsReplayV232(h.replays[0]).valid, true);
});

test('real index 15 support reports insufficient meter, then spends the selected heavy profile once', async () => {
  const h = host(); await h.start();
  const initial = h.state().exhibitionViewV232.assists.sides.player;
  assert.equal(initial.reason, 'meter'); assert.equal(initial.meterCost, 35);
  assert.equal(initial.reserveHp, h.state().tagV232.teams.player.members[1].hp);
  h.touch(15); h.frames(3); h.touch(15, false);
  assert.equal(h.state().exhibitionViewV232.assists.sides.player.stats.accepted, 0);
  assert.ok(h.state().events.some(row => row.type === 'assist-denied-v232' && row.reason === 'meter'));
  earnMeter(h); const meter = h.state().fighters[0].superMeterV148;
  h.touch(15); h.frames(3);
  const side = h.state().exhibitionViewV232.assists.sides.player;
  assert.equal(side.stats.accepted, 1); assert.equal(side.actor.profileV233, 'heavy');
  assert.equal(h.state().fighters[0].superMeterV148, Math.round((meter - 35) * 100) / 100);
  h.frames(250); assert.equal(h.state().exhibitionViewV232.assists.sides.player.stats.accepted, 1);
  h.touch(15, false); h.runtime.stop();
});

test('reserve HP denial is produced by native KO and the same support touch cannot revive it', async () => {
  const h = host({ config: config({ rulesV119: { initialHp: 1 } }) }); await h.start();
  h.touch(7); h.frames(80); h.touch(7, false); approach(h);
  h.key('Numpad1'); h.frames(60); h.key('Numpad1', false);
  const state = h.state(), side = state.exhibitionViewV232.assists.sides.player;
  assert.equal(state.tagV232.teams.player.members[1].hp, 0);
  assert.equal(side.reserveHp, 0); assert.equal(side.reason, 'reserve-ko');
  h.touch(15); h.frames(3); h.touch(15, false);
  assert.equal(h.state().exhibitionViewV232.assists.sides.player.actor, null);
  assert.equal(h.state().tagV232.teams.player.members[1].hp, 0);
  h.runtime.stop();
});

test('outside a team exhibition index 7 remains special and index 15 remains interact in native replay input', async () => {
  const h = host({ config: config({ mode: 'duel', clash: false }) }); await h.start();
  h.touch(7); h.frames(2); assert.equal(h.state().fighters[0].attack.kind, 'special');
  h.touch(7, false); h.frames(100); h.touch(15); h.frames(3); h.touch(15, false);
  assert.equal(h.state().assistsV232, undefined); assert.equal(h.state().tagV232, undefined);
  h.runtime.stop(); const replay = h.replays[0];
  assert.ok(replay.runs.some(row => typeof row[0] === 'number' && (row[2] & 2 ** 16) !== 0));
  assert.equal(verifyXenoTrialsReplayV232(replay).valid, true);
});

test('native heavy commands drive the runtime overlay while paint and returned views remain read-only', async () => {
  const h = host({ config: config({ mode: 'duel' }) }); await h.start(); openClash(h);
  const state = h.state(), view = state.clashViewV233;
  assert.equal(view.phase, 'cue'); assert.ok(h.texts.some(([value]) => value === 'MIRE / SYNCHRONISATION'));
  assert.equal(Object.isFrozen(view), true);
  const before = hashXenoTrialsReplayStateV232(h.state().clashV233);
  const painted = drawXenoTrialsClashV233(h.context, view);
  assert.equal(painted.phase, 'cue'); assert.equal(painted.channels.length, 2);
  assert.equal(hashXenoTrialsReplayStateV232(h.state().clashV233), before);
  assert.throws(() => { view.elapsedTicks = 99; }, TypeError);
  state.clashV233.active.elapsedTicks = 99;
  assert.notEqual(h.state().clashV233.active.elapsedTicks, 99);
  h.frames(40); assert.equal(h.state().clashViewV233.phase, 'response');
  assert.ok(h.texts.some(([value]) => value === 'IMPULSION UNIQUE'));
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []);
});

test('clash pause cancels pending hits and a held timing touch must release before combat resumes', async () => {
  const h = host({ config: config({ mode: 'duel' }) }); await h.start(); openClash(h);
  h.touch(2); h.frames(2); const hp = h.state().fighters.map(actor => actor.hp);
  assert.equal(h.runtime.pause(), true); assert.equal(h.state().clashViewV233.active, false);
  assert.equal(h.state().clashV233.lastResult.reason, 'pause');
  assert.equal(h.runtime.resume(), true); h.frames(45);
  assert.deepEqual(h.state().fighters.map(actor => actor.hp), hp);
  assert.equal(h.state().fighters[0].attack, null);
  h.touch(2, false); h.touch(2); h.frames(2);
  assert.equal(h.state().fighters[0].attack?.kind, 'light'); h.touch(2, false);
  h.runtime.stop(); assert.equal(verifyXenoTrialsReplayV232(h.replays[0]).valid, true);
});

test('runtime archive retains clash/profile config and reproduces the final state with independent SHA-256', async () => {
  const h = host(); await h.start(); openClash(h);
  let budget = 200;
  while (h.state().clashViewV233.active && budget-- > 0) {
    const tick = h.state().clashViewV233.elapsedTicks + 1;
    h.runtime.setInput('light', tick === 96);
    if (tick === 116) h.key('Numpad1'); else if (tick === 117) h.key('Numpad1', false);
    h.frames();
  }
  assert.ok(budget > 0); assert.equal(h.state().clashV233.lastResult.winner, 'player');
  h.runtime.stop(); assert.equal(h.replays.length, 1);
  const replay = h.replays[0], checked = verifyXenoTrialsReplayV232(replay);
  assert.equal(checked.valid, true, JSON.stringify(checked));
  assert.deepEqual(replay.config.exhibitionV232.clashV233, { mode: 'timing' });
  assert.deepEqual(replay.config.exhibitionV232.assistProfilesV233, { player: 'heavy', opponent: 'special' });
  const reader = createXenoTrialsReplayPlayerV232(replay); assert.equal(reader.step(replay.operations), true);
  assert.equal(reader.getDigest(), replay.finalHash);
  const restored = reader.getState(); delete restored.replayV232;
  const sorted = value => Array.isArray(value) ? value.map(sorted) : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])])) : value;
  assert.equal(createHash('sha256').update(JSON.stringify(sorted(restored))).digest('hex'), replay.finalHash);
  assert.equal(restored.clashV233.lastResult.winner, 'player');
  assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []);
});

test('stop releases touch captures and owners, and late pointer work cannot mutate the match', async () => {
  const h = host(); await h.start(); h.touch(1); h.frames(3); assert.equal(h.captures.size, 1);
  h.runtime.stop(); const state = h.state();
  assert.equal(h.captures.size, 0); assert.equal(h.queue.size, 0);
  assert.equal(h.canvas.listenerCount(), 0); assert.equal(h.root.listenerCount(), 0);
  h.touch(7); h.frames(30); assert.deepEqual(h.state().fighters, state.fighters);
  assert.equal(h.replays.length, 1);
});
