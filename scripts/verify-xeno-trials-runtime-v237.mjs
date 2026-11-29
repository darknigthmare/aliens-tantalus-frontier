import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { getXenoTrialsPracticeConfigV207 } from '../src/xeno-trials-practice-v207.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  XENO_TRIALS_STEP_V96 as DT } from '../src/xeno-trials-engine-v96.js';
import { createXenoTrialsReplayRecorderV232, createXenoTrialsReplayPlayerV232,
  hashXenoTrialsReplayStateV232 as digest } from '../src/xeno-trials-replay-v232.js';
import { getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';

// Actual native controller and simulation. Explicit host fixtures: DOM/focus,
// RAF clock, Canvas paint spies, no gamepads and image decoding with actual PNG
// dimensions (fallback dimensions only for non-PNG host resources). Takeover
// ownership is a declared initial profile fixture; no live HP, meter, position,
// CPU, attack, projectile, event or result injection is used.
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
const duel = () => ({ playerId: 'warrior', opponentId: 'warrior', seed: 236, introSeconds: 0,
  roundSeconds: 180, roundsToWin: 2, holdRoundTransition: true,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false,
    playerTeam: [{ id: 'warrior' }], opponentTeam: [{ id: 'warrior' }] } });
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), texts = [], paints = [], replays = [], results = [], checkpoints = [], loaded = new Set();
  let serial = 0, now = 0, pads = options.pads || [];
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    fillText: (...args) => texts.push(args), strokeRect(...args) { paints.push({ kind: 'rect', args, color: this.strokeStyle }); }, createLinearGradient: () => ({ addColorStop() {} }),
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
  const h = { window, document, canvas, root, runtime, queue, texts, paints, replays, results, checkpoints, loaded,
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

function sandbox(settings = {}) {
  const value = { playerId: 'warrior', opponentId: 'runner', behavior: 'idle',
    roundSeconds: 120, roundsToWin: 3, difficulty: 'easy', ...settings };
  return { config: getXenoTrialsSandboxConfigV208(value), practiceV207: 'sandbox', practiceSandboxV208: value };
}
const nativeProjection = (state, reference) => Object.fromEntries(Object.keys(reference).map(key => [key, state[key]]));
const copy = value => JSON.parse(JSON.stringify(value));
function sourceConfig(player = 'spitter', opponent = 'warrior', controls = 'local') {
  return { playerId: player, opponentId: opponent, introSeconds: 0, roundSeconds: 180, roundsToWin: 1,
    holdRoundTransition: true, seed: 237, matchId: 'runtime-fork-v237',
    exhibitionV232: { mode: 'duel', controls, assists: false,
      playerTeam: [{ id: player }], opponentTeam: [{ id: opponent }] } };
}
function sourceArchive({ cpu = false, flight = true } = {}) {
  const match = createXenoTrialsMatchV96(sourceConfig(cpu ? 'warrior' : 'spitter', 'warrior', cpu ? 'cpu' : 'local'));
  const recorder = createXenoTrialsReplayRecorderV232(match); assert.ok(recorder);
  function tick(input = {}) {
    const targetInput = cpu ? null : {};
    assert.equal(recorder.beforeStep(match, DT, input, targetInput), true);
    stepXenoTrialsMatchV96(match, DT, input, targetInput); assert.equal(recorder.afterStep(match), true);
  }
  let budget = 5000;
  if (flight) {
    while (match.fighters[0].stats.hits < 1 && budget-- > 0) {
      const [a, b] = match.fighters;
      tick(gap(a, b, 1) > 12 ? { right: true } : !a.attack && a.stamina >= 25 ? { heavy: true } : {});
    }
    assert.ok(budget > 0); assert.ok(match.fighters[0].superMeterV148 > 0);
    while ((match.fighters[0].attack || gap(...match.fighters, 1) < 200) && budget-- > 0) tick({ left: true });
    while (match.fighters[0].stamina < 50 && budget-- > 0) tick();
    tick({ special: true });
    while (!match.projectiles.length && budget-- > 0) tick();
    assert.ok(match.projectiles.length); assert.equal(match.fighters[0].attack.kind, 'special');
  } else for (let i = 0; i < 45; i++) tick();
  const position = recorder.getState().operations, state = copy(match);
  for (let i = 0; i < 15; i++) tick();
  const replay = recorder.finish(match); assert.ok(replay); return { replay, position, state };
}
function forkOptions(source, behavior = 'idle') {
  const owner = 'runtime-fork-owner-v237';
  const profile = { unlocked: ['warrior', 'spitter'], credits: 150, xp: 0, serial: 0, ledger: [], pending: null };
  return { config: source.replay.config, takeoverV237: { replay: source.replay, position: source.position, ownerId: owner, behavior },
    takeoverOwnerV237: owner, takeoverProfileV237: profile };
}

test('sandbox diagnostics start off and can only change while loaded, focused and paused', async () => {
  const h = host(sandbox()); assert.equal(h.state().labV236.diagnostics, false);
  assert.equal(h.runtime.setLabDiagnosticsV237(true), false); await h.start();
  assert.equal(h.runtime.setLabDiagnosticsV237(true), false); assert.equal(h.state().labDiagnosticsV237, undefined);
  assert.equal(h.runtime.pause(), true); assert.equal(h.runtime.setLabDiagnosticsV237('true'), false);
  h.document.focused = false; assert.equal(h.runtime.setLabDiagnosticsV237(true), false);
  h.document.focused = true; assert.equal(h.runtime.setLabDiagnosticsV237(true), true);
  assert.equal(h.state().labV236.diagnostics, true); assert.equal(h.state().labDiagnosticsV237.readOnly, true);
  h.runtime.stop(); assert.equal(h.runtime.setLabDiagnosticsV237(false), false); assert.equal(h.queue.size, 0);
});

test('diagnostic rendering paints native bounds without changing the paused native state', async () => {
  const h = host(sandbox()); await h.start(); h.runtime.pause();
  const reference = createXenoTrialsMatchV96(h.state().config), before = digest(nativeProjection(h.state(), reference));
  const index = h.paints.length; assert.equal(h.runtime.setLabDiagnosticsV237(true), true);
  assert.equal(digest(nativeProjection(h.state(), reference)), before);
  const paints = h.paints.slice(index), d = h.state().labDiagnosticsV237;
  assert.ok(paints.some(p => p.color === '#8bd8ed')); assert.ok(paints.some(p => p.color === '#a9e994'));
  assert.ok(paints.some(p => p.args[0] === d.actors[0].body.left && p.args[1] === 450 - d.actors[0].body.top));
  const tick = h.state().tick; h.frames(120); assert.equal(h.state().tick, tick);
  assert.equal(h.runtime.setLabDiagnosticsV237(false), true); assert.equal(h.state().labDiagnosticsV237, undefined);
  assert.equal(digest(nativeProjection(h.state(), reference)), before); h.runtime.stop();
});

test('live diagnostic contact, one-frame dummy movement and ordinary resume keep their actual native clocks', async () => {
  const h = host(sandbox({ behavior: 'jump' })); await h.start(); h.runtime.pause();
  assert.equal(h.runtime.setLabDiagnosticsV237(true), true);
  const tick = h.state().tick, time = h.state().timeRemaining;
  assert.equal(h.runtime.stepLabFrameV236(), true); const after = h.state();
  assert.equal(after.tick, tick + 1); assert.ok(Math.abs(time - after.timeRemaining - DT) < 1e-9);
  assert.equal(after.paused, true); assert.equal(after.labDiagnosticsV237.tick, after.tick);
  assert.ok(after.labDiagnosticsV237.actors[1].body.bottom > 0);
  h.runtime.resume(); h.key('KeyD'); h.frames(45); h.key('KeyD', false); h.key('KeyK'); h.frames(4); h.key('KeyK', false);
  assert.equal(h.state().labDiagnosticsV237.actors[0].attack?.kind, 'heavy');
  assert.ok(h.paints.some(p => ['#ffd78a', '#d9bac0'].includes(p.color)));
  h.runtime.stop(); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []); assert.deepEqual(h.replays, []);
});

test('objective workshops, exhibitions and replay readers cannot expose the sandbox diagnostics controls', async () => {
  const source = sourceArchive({ flight: false });
  for (const options of [{ config: duel() }, { config: getXenoTrialsPracticeConfigV207('distance'), practiceV207: 'distance' },
    { config: source.replay.config, replayV232: source.replay }]) {
    const h = host(options); await h.start(); h.runtime.pause();
    assert.equal(h.runtime.setLabDiagnosticsV237(true), false); assert.equal(h.state().labDiagnosticsV237, undefined);
    h.runtime.stop();
  }
});

test('verified takeover retains full native HP, earned gauge, attack, projectile and provenance before admitting controls', async () => {
  const source = sourceArchive(), options = forkOptions(source), profileBefore = copy(options.takeoverProfileV237), archiveBefore = JSON.stringify(source.replay);
  const expected = copy(source.state), sourceHash = digest(expected); setXenoTrialsPausedV96(expected, true);
  const h = host(options), state = h.state();
  assert.equal(state.takeoverV237.sourceStateHash, sourceHash); assert.equal(state.takeoverV237.position, source.position);
  assert.equal(state.takeoverV237.rewardEligible, false); assert.equal(state.takeoverV237.sourceReplayReadOnly, true);
  assert.equal(digest(nativeProjection(state, expected)), digest(expected));
  assert.ok(state.fighters[0].superMeterV148 > 0); assert.ok(state.projectiles.length > 0);
  assert.ok(state.fighters[0].attack); assert.equal(state.paused, true);
  assert.equal(state.exhibitionViewV232, undefined); assert.equal(state.replayV232, undefined);
  await h.start(); const before = h.state(); h.frames(100); assert.equal(h.state().tick, before.tick);
  assert.equal(h.runtime.setLabDiagnosticsV237(true), true); assert.equal(h.runtime.stepLabFrameV236(), true);
  assert.equal(h.state().tick, before.tick + 1); assert.equal(h.state().paused, true);
  assert.equal(h.state().projectiles[0].x > before.projectiles[0].x, true);
  assert.equal(h.runtime.resume(), true); h.frames(120);
  const x = h.state().fighters[0].x; h.key('KeyA'); h.frames(14); h.key('KeyA', false);
  assert.ok(h.state().fighters[0].x < x); h.runtime.stop();
  assert.deepEqual(options.takeoverProfileV237, profileBefore); assert.equal(JSON.stringify(source.replay), archiveBefore);
  assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []); assert.deepEqual(h.replays, []);
});

test('a CPU-source fork retains RNG and brain memory and gives the chosen native dummy its new controls', async () => {
  const source = sourceArchive({ cpu: true, flight: false }), options = forkOptions(source, 'jump');
  assert.equal(source.state.opponentInputSourceV163, 'cpu');
  const h = host(options), state = h.state(); assert.deepEqual(state.ai, source.state.ai); assert.equal(state.rng, source.state.rng);
  await h.start(); assert.equal(h.runtime.resume(), true); h.frames(8);
  assert.ok(h.state().fighters[1].y > 0, 'the configured jump behavior is now driven by ordinary practice input');
  h.key('Numpad2'); h.frames(2); h.key('Numpad2', false);
  assert.equal(h.state().fighters[0].previousInput.heavy, false, 'old P2 numerical commands are not a second human port');
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
});

test('read-only viewer position can seed an independent fork without changing or controlling its original archive', async () => {
  const source = sourceArchive({ flight: false }), original = JSON.stringify(source.replay);
  const h = host({ replayV232: source.replay, config: source.replay.config }); await h.start(); h.runtime.pause();
  assert.equal(h.runtime.seekReplayV232(source.position), true); assert.equal(h.runtime.getReplayPositionV237(), source.position);
  const before = h.state(), fork = host(forkOptions(source)); await fork.start(); fork.runtime.resume(); fork.frames(20); fork.runtime.stop();
  assert.deepEqual(h.state().fighters, before.fighters); assert.equal(h.runtime.getReplayPositionV237(), source.position);
  assert.equal(h.state().replayV232.readOnly, true); assert.equal(JSON.stringify(source.replay), original);
  h.runtime.stop(); assert.equal(h.runtime.getReplayPositionV237(), null);
});

test('bad owner, ownership, proof, source, settings and hybrid fork requests are refused before host listeners', () => {
  const source = sourceArchive({ flight: false }), options = forkOptions(source);
  const changed = [
    { takeoverOwnerV237: 'wrong-owner' }, { takeoverProfileV237: { unlocked: ['warrior'] } },
    { takeoverProfileV237: { ...options.takeoverProfileV237, pending: { id: 'active-ticket' } } },
    { takeoverV237: { ...options.takeoverV237, position: source.replay.operations + 1 } },
    { takeoverV237: { ...options.takeoverV237, behavior: 'recording' } },
    { takeoverV237: { ...options.takeoverV237, replay: { ...source.replay, sourceHash: '0'.repeat(64) } } },
    { takeoverV237: { ...options.takeoverV237, replay: { ...source.replay, finalHash: '0'.repeat(64) } } },
    { replayV232: source.replay }, { practiceV207: 'distance' }, { practiceSandboxV208: {} },
    { resumeSnapshot: {} }, { resumeDuelSnapshot: {} }, { coopCheckpointV236: {} },
    { advancedTrainingV234: 'parry-punish' }, { config: { ...source.replay.config, seed: 238 } },
  ];
  for (const extra of changed) {
    const window = emitter(), document = emitter({ hasFocus: () => true });
    assert.throws(() => host({ ...options, ...extra, window, document }), /incompatible|admissible|reprendre/i);
    assert.equal(window.count(), 0); assert.equal(document.count(), 0);
  }
});

test('real tag, cooperative and optional-Clash archives cannot become ordinary sandbox forks', () => {
  const tag = sourceConfig('warrior', 'runner'); tag.exhibitionV232 = { mode: 'tag', controls: 'local', assists: false,
    playerTeam: [{ id: 'warrior' }, { id: 'runner' }], opponentTeam: [{ id: 'runner' }, { id: 'warrior' }] };
  const clash = sourceConfig('warrior', 'runner'); clash.exhibitionV232.clashV233 = { mode: 'timing' };
  const cooperative = { playerId: 'warrior', seed: 237, introSeconds: 0,
    coopV234: { partnerId: 'runner', protocolId: 'xth180-incoming-1' } };
  for (const config of [tag, clash, cooperative]) {
    const match = createXenoTrialsMatchV96(config), recorder = createXenoTrialsReplayRecorderV232(match); assert.ok(recorder);
    for (let i = 0; i < 12; i++) {
      recorder.beforeStep(match, DT, {}, {}); stepXenoTrialsMatchV96(match, DT, {}, {}); recorder.afterStep(match);
    }
    const replay = recorder.finish(match); assert.ok(replay);
    const window = emitter(), document = emitter({ hasFocus: () => true });
    assert.throws(() => host({ ...forkOptions({ replay, position: replay.operations }),
      takeoverProfileV237: { unlocked: ['warrior', 'runner'], pending: null }, window, document }), /admissible|incompatible/i);
    assert.equal(window.count(), 0); assert.equal(document.count(), 0);
  }
});

test('explicit falsy takeover behaviors are rejected instead of silently becoming a CPU dummy', () => {
  const source = sourceArchive({ flight: false }), options = forkOptions(source);
  for (const behavior of [false, null, '', 0]) {
    const window = emitter(), document = emitter({ hasFocus: () => true });
    assert.throws(() => host({ ...options, window, document,
      takeoverV237: { ...options.takeoverV237, behavior } }), /admissible|incompatible/i);
    assert.equal(window.count(), 0); assert.equal(document.count(), 0);
  }
  const h = host({ ...options, takeoverV237: { ...options.takeoverV237, behavior: undefined } });
  assert.equal(h.state().takeoverV237.behavior, 'cpu', 'omitting a behavior still uses the documented default');
  h.runtime.stop();
});

test('a forked native victory finishes the sandbox without settling progression or publishing a replacement archive', async () => {
  const source = sourceArchive(), options = forkOptions(source), original = JSON.stringify(source.replay), profile = copy(options.takeoverProfileV237);
  const h = host(options); await h.start(); h.runtime.resume();
  for (let attempts = 0; attempts < 20 && h.state().phase !== 'match-over'; attempts++) {
    let budget = 600;
    while (gap(...h.state().fighters, 1) > 12 && h.state().phase === 'active' && budget-- > 0) {
      h.key('KeyD'); h.frames(1);
    }
    h.key('KeyD', false); h.key('KeyK'); h.frames(2); h.key('KeyK', false); h.frames(110);
  }
  const end = h.state(); assert.equal(end.phase, 'match-over'); assert.equal(end.result.winner, 'player');
  assert.equal(end.practiceV207.state, 'finished'); assert.equal(end.fighters[1].hp, 0);
  assert.ok(end.fighters[0].stats.hits > source.state.fighters[0].stats.hits);
  assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
  assert.deepEqual(options.takeoverProfileV237, profile); assert.equal(JSON.stringify(source.replay), original); h.runtime.stop();
});
