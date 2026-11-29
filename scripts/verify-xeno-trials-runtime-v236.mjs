import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { getXenoTrialsPracticeConfigV207 } from '../src/xeno-trials-practice-v207.js';
import { getXenoTrialsAdvancedTrainingConfigV235 } from '../src/xeno-trials-advanced-training-v235.js';
import { stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { hashXenoTrialsReplayStateV232, verifyXenoTrialsReplayV232, createXenoTrialsReplayPlayerV232 } from '../src/xeno-trials-replay-v232.js';
import { loadXenoTrialsCoopCheckpointV236, saveXenoTrialsCoopCheckpointV236,
  resumeXenoTrialsCoopCheckpointV236 } from '../src/xeno-trials-coop-checkpoint-v236.js';

// Production runtime, fixed-step engine, renderer, ordinary input and dummy.
// Declared doubles: DOM/focus/listeners, RAF clock, Canvas paint, no pads and
// image decoding using actual PNG dimensions. Sandbox fixtures explicitly
// choose their existing roster models; no ownership, HP, meter, contact,
// completion, checkpoint or result is injected into a running match.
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

function sandbox(settings = {}) {
  const value = { playerId: 'warrior', opponentId: 'runner', behavior: 'idle',
    roundSeconds: 120, roundsToWin: 3, difficulty: 'easy', ...settings };
  return { config: getXenoTrialsSandboxConfigV208(value), practiceV207: 'sandbox', practiceSandboxV208: value };
}
const engineView = state => Object.fromEntries(['tick', 'round', 'phase', 'phaseTime', 'roundWinner', 'timeRemaining',
  'fighters', 'projectiles', 'rng', 'serial', 'events', 'wins', 'accumulator', 'result'].map(key => [key, state[key]]));
function denied(h) {
  assert.equal(h.runtime.getLabSpeedV236(), null);
  assert.equal(h.state().labV236, undefined);
  assert.equal(h.runtime.setLabSpeedV236(.5), false);
  assert.equal(h.runtime.stepLabFrameV236(), false);
}

test('laboratory clock is session-local and editing requires a loaded, paused, focused sandbox', async () => {
  const h = host(sandbox());
  assert.equal(h.runtime.getLabSpeedV236(), 1);
  assert.equal(h.runtime.setLabSpeedV236(.5), false); assert.equal(h.runtime.stepLabFrameV236(), false);
  await h.start();
  assert.equal(h.state().labV236.rewardEligible, false);
  assert.equal(h.state().labV236.canSetSpeed, false);
  assert.equal(h.runtime.setLabSpeedV236(.5), false); assert.equal(h.runtime.stepLabFrameV236(), false);
  h.runtime.pause();
  assert.equal(h.state().labV236.canSetSpeed, true); assert.equal(h.state().labV236.canStepFrame, true);
  for (const value of [0, .1, .75, 2, NaN, Infinity, '.5', null, undefined]) assert.equal(h.runtime.setLabSpeedV236(value), false);
  assert.equal(h.runtime.setLabSpeedV236(.5), true); assert.equal(h.runtime.getLabSpeedV236(), .5);
  const state = h.state(); state.labV236.speed = 100;
  assert.equal(h.runtime.getLabSpeedV236(), .5, 'the returned view cannot edit the active clock');
  h.document.focused = false;
  assert.equal(h.runtime.setLabSpeedV236(.25), false); assert.equal(h.runtime.stepLabFrameV236(), false);
  h.document.focused = true; h.document.hidden = true;
  assert.equal(h.runtime.setLabSpeedV236(.25), false); assert.equal(h.runtime.stepLabFrameV236(), false);
  h.document.hidden = false;
  assert.equal(h.runtime.setLabSpeedV236(.25), true);
  h.runtime.stop();
  assert.equal(h.runtime.setLabSpeedV236(1), false); assert.equal(h.runtime.stepLabFrameV236(), false);
  assert.equal(h.queue.size, 0);
  const next = host(sandbox()); assert.equal(next.runtime.getLabSpeedV236(), 1); next.runtime.stop();
});

for (const speed of [1, .5, .25]) test(`sandbox ${speed}× preserves the native 120Hz clock with the corresponding wall time`, async () => {
  const h = host(sandbox()); await h.start();
  h.runtime.pause(); assert.equal(h.runtime.setLabSpeedV236(speed), true);
  const before = h.state(); h.runtime.resume();
  // The first RAF only establishes a wall-clock origin, just as in a duel.
  h.frames(); h.runtime.setInput('right', true); h.frames(240);
  const after = h.state(), ticks = 240 * speed;
  assert.equal(after.tick - before.tick, ticks);
  assert.ok(Math.abs(before.timeRemaining - after.timeRemaining - ticks / 120) < 1e-9);
  assert.ok(after.fighters[0].x > before.fighters[0].x, 'ordinary movement still reaches the native actor');
  assert.equal(after.fighters[1].hp, before.fighters[1].hp);
  assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
  h.runtime.stop();
});

test('one paused frame advances an ongoing airborne attack exactly like one native step and leaves pause intact', async () => {
  const h = host(sandbox()); await h.start();
  h.runtime.setInput('jump', true); h.frames(8); h.runtime.setInput('jump', false);
  h.runtime.setInput('light', true); h.frames(3); h.runtime.setInput('light', false);
  h.runtime.pause(); const before = h.state();
  assert.ok(before.fighters[0].y > 0); assert.ok(before.fighters[0].attack);
  const expected = structuredClone(before); expected.paused = false; expected.accumulator = 0;
  stepXenoTrialsMatchV96(expected, XENO_TRIALS_STEP_V96, {}, {});
  assert.equal(h.runtime.stepLabFrameV236(), true);
  assert.deepEqual(engineView(h.state()), engineView(expected));
  assert.equal(h.state().paused, true); assert.equal(h.state().labV236.frameSteps, 1);
  assert.equal(h.queue.size, 0, 'the command does not schedule combat RAF');
  assert.equal(h.state().fighters[0].attack.age, before.fighters[0].attack.age + XENO_TRIALS_STEP_V96);
  const parked = h.state(); h.frames(240); assert.deepEqual(engineView(h.state()), engineView(parked));
  h.runtime.stop();
});

test('repeated frame commands preserve native dummy jumps and cannot accumulate wall-clock debt on resume', async () => {
  const h = host(sandbox({ behavior: 'jump' })); await h.start();
  h.runtime.pause(); assert.equal(h.runtime.setLabSpeedV236(.25), true);
  const before = h.state(); let airborne = false;
  for (let index = 0; index < 90; index++) {
    assert.equal(h.runtime.stepLabFrameV236(), true);
    assert.equal(h.state().tick, before.tick + index + 1);
    assert.equal(h.state().paused, true);
    if (h.state().fighters[1].y > 0) airborne = true;
  }
  assert.equal(airborne, true); assert.equal(h.state().labV236.frameSteps, 90);
  h.frames(600); const tick = h.state().tick;
  h.runtime.resume(); h.frames(); assert.equal(h.state().tick, tick);
  h.frames(4); assert.equal(h.state().tick, tick + 1);
  h.runtime.stop();
});

test('native projectile emission, travel and collision continue one paused frame at a time without injected contact', async () => {
  const h = host(sandbox({ playerId: 'spitter', opponentId: 'warrior' })); await h.start();
  h.runtime.setInput('special', true);
  let budget = 150;
  while (!h.state().projectiles.length && budget-- > 0) h.frames();
  assert.ok(budget > 0, 'the existing Spitter signature must emit its own projectile');
  h.runtime.setInput('special', false); h.runtime.pause();
  const before = h.state(), projectile = before.projectiles[0];
  assert.equal(before.fighters[0].stats.damage, 0);
  assert.equal(h.runtime.stepLabFrameV236(), true);
  const moved = h.state().projectiles.find(entry => entry.id === projectile.id);
  assert.ok(moved); assert.notEqual(moved.x, projectile.x); assert.ok(moved.life < projectile.life);
  budget = 400;
  while (!h.state().fighters[0].stats.damage && budget-- > 0) assert.equal(h.runtime.stepLabFrameV236(), true);
  assert.ok(budget > 0); assert.ok(h.state().fighters[0].stats.damage > 0);
  assert.ok(h.state().fighters[1].hp < before.fighters[1].hp);
  assert.ok(h.state().events.some(event => ['hit', 'acid-contact-v152'].includes(event.type)));
  assert.equal(h.state().paused, true); assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []);
  h.runtime.stop();
});

test('a missed blur stops the slow clock and the frame command cannot run behind another window', async () => {
  const h = host(sandbox()); await h.start(); h.runtime.pause(); h.runtime.setLabSpeedV236(.5); h.runtime.resume();
  h.frames(12); h.document.focused = false; h.frames(); const tick = h.state().tick;
  assert.equal(h.state().paused, true); h.frames(100); assert.equal(h.state().tick, tick);
  assert.equal(h.runtime.stepLabFrameV236(), false); assert.equal(h.runtime.resume(), false);
  h.document.focused = true; assert.equal(h.runtime.stepLabFrameV236(), true);
  assert.equal(h.state().tick, tick + 1); h.runtime.stop();
});

test('paid duels, exhibitions, cooperative hordes, objective workshops and advanced certifications never admit lab controls', async () => {
  const entries = [
    { config: { playerId: 'warrior', opponentId: 'runner', seed: 236 } },
    { config: duel() },
    { config: coop() },
    { practiceV207: 'distance', config: getXenoTrialsPracticeConfigV207('distance') },
    { advancedTrainingV234: 'parry-punish', config: getXenoTrialsAdvancedTrainingConfigV235('parry-punish', { unlocked: ['warrior'] }) },
  ];
  for (const options of entries) {
    const h = host(options); await h.start(); h.runtime.pause(); const before = engineView(h.state());
    denied(h); assert.deepEqual(engineView(h.state()), before); h.runtime.stop();
  }
});

test('loss of required fighter images never admits a frame command', async () => {
  const h = host({ ...sandbox(), loadImage: async () => { throw new Error('declared image failure'); } });
  assert.equal(await h.runtime.start(), false); assert.equal(h.state().paused, true);
  assert.equal(h.runtime.setLabSpeedV236(.5), false); assert.equal(h.runtime.stepLabFrameV236(), false);
  h.runtime.stop();
});

test('an actual native two-input archive keeps its separate read-only clock', async () => {
  const recording = host({ config: duel() }); await recording.start(); recording.frames(30); recording.runtime.stop();
  assert.equal(recording.replays.length, 1);
  const h = host({ replayV232: recording.replays[0] }); await h.start(); h.runtime.pause();
  const before = engineView(h.state()); denied(h);
  assert.deepEqual(engineView(h.state()), before);
  assert.equal(h.state().replayV232.readOnly, true); h.runtime.stop();
});

function coopMemory() {
  const values = new Map(), profile = { unlocked: ['warrior', 'runner'], credits: 150, xp: 0,
    serial: 0, ledger: [], pending: null }, owner = 'runtime-fixture-v236';
  const attempts = [];
  const storage = { fail: false, getItem: key => values.get(key) ?? null,
    setItem(key, value) { if (this.fail) throw new Error('declared quota fixture'); values.set(key, String(value)); } };
  return { storage, profile, owner, attempts,
    options: { coopOwnerV236: owner, coopProfileV236: profile,
      onCoopCheckpointV236(replay) { attempts.push(replay); return saveXenoTrialsCoopCheckpointV236(storage, owner, profile, replay).saved; } },
    load: () => loadXenoTrialsCoopCheckpointV236(storage, owner, profile).checkpoint };
}
function nativeProjection(state, reference) {
  return Object.fromEntries(Object.keys(reference).map(key => [key, state[key]]));
}
function verifiedFullArchive(h) {
  const replay = h.runtime.getReplayV232(); assert.ok(replay);
  assert.equal(verifyXenoTrialsReplayV232(replay).valid, true);
  const reader = createXenoTrialsReplayPlayerV232(replay); assert.equal(reader.step(replay.operations), true);
  assert.equal(reader.getDigest(), replay.finalHash);
  assert.equal(reader.getState().replayV232.rewardEligible, false); return replay;
}

test('two physical keyboard owners pause, save and reconstruct the exact native cooperative state before continuing both streams', async () => {
  const memory = coopMemory(), profileBefore = structuredClone(memory.profile);
  const h = host({ config: coop(), ...memory.options }); await h.start();
  const positions = h.state().fighters.slice(0, 2).map(actor => actor.x);
  h.key('KeyD'); h.key('ArrowRight'); h.frames(20);
  h.key('KeyD', false); h.key('ArrowRight', false); h.frames(2);
  assert.ok(h.state().fighters[0].x > positions[0]); assert.ok(h.state().fighters[1].x > positions[1]);
  assert.equal(h.runtime.saveCoopCheckpointV236(), false, 'an unpaused session cannot be captured');
  assert.equal(h.runtime.pause(), true); assert.equal(memory.attempts.length, 1);
  const checkpoint = memory.load(); assert.ok(checkpoint);
  assert.equal(h.state().coopCheckpointV236.saved, true); assert.equal(h.state().coopCheckpointV236.reason, 'pause');
  assert.equal(h.state().coopCheckpointV236.tick, h.state().tick); assert.equal(h.state().coopCheckpointV236.rewardEligible, false);
  assert.equal(verifyXenoTrialsReplayV232(checkpoint.replay).valid, true);
  const native = resumeXenoTrialsCoopCheckpointV236(checkpoint, memory.owner, memory.profile);
  assert.ok(native); assert.equal(hashXenoTrialsReplayStateV232(native.match), checkpoint.replay.finalHash);
  assert.equal(hashXenoTrialsReplayStateV232(nativeProjection(h.state(), native.match)), checkpoint.replay.finalHash);
  h.runtime.stop(); verifiedFullArchive(h);
  assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []);

  const resumed = host({ config: checkpoint.replay.config, coopCheckpointV236: checkpoint, ...memory.options });
  assert.equal(hashXenoTrialsReplayStateV232(nativeProjection(resumed.state(), native.match)), checkpoint.replay.finalHash);
  assert.equal(resumed.state().coopCheckpointV236.resumed, true);
  assert.equal(resumed.state().coopCheckpointV236.reason, 'restored');
  await resumed.start(); assert.equal(resumed.state().paused, true);
  const restoredTick = resumed.state().tick; resumed.frames(100);
  assert.equal(resumed.state().tick, restoredTick, 'restoring behind preparation cannot advance simulation');
  assert.equal(resumed.runtime.resume(), true); resumed.frames(3);
  const before = resumed.state().fighters.slice(0, 2).map(actor => actor.x);
  resumed.key('ArrowRight'); resumed.frames(12); resumed.key('ArrowRight', false); resumed.frames(2);
  assert.equal(resumed.state().fighters[0].x, before[0], 'P2 cannot steal P1 controls after reconstruction');
  assert.ok(resumed.state().fighters[1].x > before[1], 'the original P2 keyboard owner remains live');
  resumed.key('KeyD'); resumed.frames(12); resumed.key('KeyD', false); resumed.frames(2);
  assert.ok(resumed.state().fighters[0].x > before[0]); resumed.runtime.stop();
  const full = verifiedFullArchive(resumed);
  assert.ok(full.operations > checkpoint.replay.operations); assert.ok(full.ticks > checkpoint.replay.ticks);
  assert.equal(full.checks.find(row => row[0] === checkpoint.replay.operations)?.[1], checkpoint.replay.finalHash,
    'the complete logical prefix is retained in the continuing recording');
  assert.deepEqual(resumed.checkpoints, []); assert.deepEqual(resumed.results, []);
  assert.deepEqual(memory.profile, profileBefore, 'free-play persistence cannot settle a campaign ticket or mutate its economy');
});

test('stopping an active cooperative session captures a paused transcript even when replay publication is disabled', async () => {
  const memory = coopMemory(), h = host({ config: coop(), ...memory.options, recordReplayV232: false });
  await h.start(); h.key('ArrowRight'); h.frames(18); const tick = h.state().tick;
  h.runtime.stop(); const checkpoint = memory.load(); assert.ok(checkpoint);
  assert.equal(checkpoint.replay.ticks, tick); assert.ok(memory.attempts.length >= 1);
  const native = resumeXenoTrialsCoopCheckpointV236(checkpoint, memory.owner, memory.profile);
  assert.equal(native.match.paused, true);
  assert.deepEqual(h.replays, [], 'private checkpoint recording does not opt the player into replay publication');
  verifiedFullArchive(h); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []);
  const attempts = memory.attempts.length; h.runtime.stop(); assert.equal(memory.attempts.length, attempts);
  assert.equal(h.runtime.saveCoopCheckpointV236(), false); assert.equal(h.queue.size, 0);
});

test('a failed cooperative storage write remains recoverable through manual retry without consuming a campaign checkpoint', async () => {
  const memory = coopMemory(), h = host({ config: coop(), ...memory.options });
  assert.equal(h.runtime.saveCoopCheckpointV236(), false);
  await h.start(); h.frames(10); memory.storage.fail = true; h.runtime.pause();
  assert.equal(h.state().coopCheckpointV236.saved, false); assert.equal(h.state().coopCheckpointV236.reason, 'pause');
  assert.equal(memory.load(), null); assert.equal(memory.attempts.length, 1);
  assert.equal(h.runtime.saveCoopCheckpointV236(), false); assert.equal(memory.attempts.length, 2);
  memory.storage.fail = false;
  assert.equal(h.runtime.saveCoopCheckpointV236(), true); assert.equal(h.state().coopCheckpointV236.reason, 'manual');
  assert.ok(memory.load()); const attempts = memory.attempts.length;
  assert.equal(h.runtime.saveCoopCheckpointV236(), true); assert.equal(memory.attempts.length, attempts,
    'an already stored identical paused transcript does not repeatedly write storage');
  h.runtime.resume(); h.frames(10); h.runtime.pause(); assert.ok(memory.attempts.length > attempts);
  assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.results, []); h.runtime.stop(); verifiedFullArchive(h);
});

test('cooperative reconstruction rejects a different owner, lost ownership, changed rules and hybrid sessions', async () => {
  const memory = coopMemory(), h = host({ config: coop(), ...memory.options });
  await h.start(); h.frames(10); h.runtime.pause(); const checkpoint = memory.load(); assert.ok(checkpoint); h.runtime.stop();
  const common = { config: checkpoint.replay.config, coopCheckpointV236: checkpoint, ...memory.options };
  const changes = [
    { coopOwnerV236: 'some-other-owner' }, { coopProfileV236: { unlocked: ['warrior'] } },
    { config: { ...checkpoint.replay.config, seed: checkpoint.replay.config.seed + 1 } },
    { config: { ...checkpoint.replay.config, coopV234: { ...checkpoint.replay.config.coopV234, protocolId: 'xth180-incoming-2' } } },
    { config: duel() }, { replayV232: checkpoint.replay }, { practiceV207: 'distance' },
    { advancedTrainingV234: 'parry-punish' }, { resumeSnapshot: {} }, { resumeDuelSnapshot: {} },
    { coopCheckpointV236: { ...checkpoint, version: 235 } },
  ];
  for (const changed of changes) assert.throws(() => host({ ...common, ...changed }), /incompatible|vérifiable|reprendre/i);
  assert.deepEqual(memory.profile, { unlocked: ['warrior', 'runner'], credits: 150, xp: 0, serial: 0, ledger: [], pending: null });
});
