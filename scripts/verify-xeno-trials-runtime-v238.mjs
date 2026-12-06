import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createXenoTrialsRuntimeV96 } from '../src/xeno-trials-runtime-v96.js';
import { createXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { hashXenoTrialsReplayStateV232 as digest } from '../src/xeno-trials-replay-v232.js';

// Explicit host doubles copied from the runtime V237 harness, not imported
// from its test file: DOM/focus, controlled RAF, Canvas paint spies, no gamepads
// and image decoding with real PNG dimensions. All successful team battles
// use four distinct UI-admissible identities, native full HP, ordinary physical
// key events, actual hits and automatic tag replacements. No live HP, meter,
// position, pose, result, callback or progress injection is used. Laboratory
// persistence/owner callbacks below are declared transaction fixtures.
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
const config = () => ({ seed: 238, introSeconds: 0, roundsToWin: 1, roundSeconds: 180, stageId: 'containment-deck',
  exhibitionV232: { mode: 'tag', controls: 'local', assists: false,
    playerTeam: [{ id: 'combat-synth' }, { id: 'synth-guard' }],
    opponentTeam: [{ id: 'runner' }, { id: 'warrior' }] } });
function host(options = {}) {
  const window = emitter(), document = emitter({ hidden: false, focused: true,
    hasFocus() { return this.focused; }, documentElement: { classList: { contains: () => false } } });
  const queue = new Map(), results = [], replays = [], checkpoints = [], loaded = new Set();
  let serial = 0, now = 0;
  const context = new Proxy({ globalAlpha: 1, measureText: value => ({ width: String(value).length * 7 }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
    { get: (target, key) => target[key] ?? (() => {}) });
  const canvas = emitter({ tagName: 'CANVAS', width: 800, height: 600, ownerDocument: document,
    getContext: () => context, closest: () => null, setAttribute() {}, focus() { document.activeElement = this; } });
  document.activeElement = canvas;
  const root = emitter({ contains: target => target === canvas });
  const requestAnimationFrame = fn => { queue.set(++serial, fn); return serial; };
  const cancelAnimationFrame = id => queue.delete(id);
  Object.assign(window, { requestAnimationFrame, cancelAnimationFrame, navigator: { getGamepads: () => [] },
    Image: class { set src(path) { const { src, ...size } = decoded(path); this.path = src; Object.assign(this, size); queueMicrotask(() => this.onload?.()); } } });
  const runtime = createXenoTrialsRuntimeV96({ canvas, window, document, controlsRoot: root,
    config: config(), audioEnabled: false, reducedMotion: false, teamFinisherV238: true, recordReplayV232: false,
    loadImage: async path => { loaded.add(path); return decoded(path); }, getGamepads: () => [],
    requestAnimationFrame, cancelAnimationFrame, onState() {}, onResult: value => results.push(value),
    onCheckpoint: value => { checkpoints.push(value); return true; }, onReplayV232: value => replays.push(value), ...options });
  const h = { window, document, canvas, root, runtime, queue, results, replays, checkpoints, loaded,
    state: () => runtime.getState(),
    frames(count = 1) { for (let i = 0; i < count; i++) {
      now += 1000 / (options.hostHz || 120); const callbacks = [...queue.values()]; queue.clear(); for (const fn of callbacks) fn(now);
    } },
    key(code, down = true, fields = {}) { return window.emit(down ? 'keydown' : 'keyup', { code, target: canvas, ...fields }); },
    async start() {
      assert.equal(await runtime.start(), true); runtime.skipSequence(); let budget = 1000;
      while (h.state().presentation.blocksSimulation && !h.state().paused && budget-- > 0) h.frames();
      assert.ok(budget > 0); h.frames(3); return h;
    } };
  return h;
}
const copy = value => JSON.parse(JSON.stringify(value));
function nativeState(state) {
  const initial = createXenoTrialsMatchV96(state.config);
  // The public runtime intentionally replaces `paused` with its presentation
  // pause state. Test that flag separately; every other native field stays in
  // this digest (including tick, result, resources and all four team bodies).
  return Object.fromEntries(Object.keys(initial).filter(key => key !== 'paused').map(key => [key, state[key]]));
}
function moveUntil(h, code, condition, budget = 1500) {
  if (!condition(h.state())) return;
  h.key(code);
  try { while (h.state().phase === 'active' && condition(h.state()) && budget-- > 0) h.frames(); }
  finally { h.key(code, false); }
  assert.ok(budget > 0, `bounded native movement ${code}`);
}
async function nativeTerminal(options = {}) {
  const h = host(options); await h.start();
  // Deliberately broad 20px target interval also works when one rendered frame
  // accepts two native steps at 60Hz. Its final +38px knockback leaves both
  // Runner and Warrior whole native bodies in the existing 615..745 fixture.
  for (let attempt = 0; attempt < 60 && h.state().phase === 'active'; attempt++) {
    moveUntil(h, 'ArrowLeft', s => s.fighters[1].hp > 0 && s.fighters[1].x > 680);
    moveUntil(h, 'ArrowRight', s => s.fighters[1].hp > 0 && s.fighters[1].x < 660);
    moveUntil(h, 'KeyD', s => getXenoTrialsBodyGapV105(...s.fighters) > 65);
    if (h.state().phase !== 'active') break;
    h.key('KeyK'); h.frames(); h.key('KeyK', false);
    for (let n = 0; n < 110 && h.state().phase === 'active'; n++) h.frames();
  }
  assert.equal(h.state().phase, 'match-over'); assert.equal(h.state().result.winner, 'player');
  assert.equal(h.state().result.playerStats.hits, 15); assert.equal(h.state().result.playerStats.damage, 400);
  assert.deepEqual(h.state().tagV232.teams.opponent.members.map(actor => actor.hp), [0,0]);
  return h;
}
async function offered(options = {}) {
  const h = await nativeTerminal(options); let budget = 1200;
  while (!h.state().teamFinisherV238 && budget-- > 0) h.frames();
  assert.ok(budget > 0); assert.equal(h.state().teamFinisherV238.phase, 'offered'); return h;
}

test('physical local keys earn the full team KO and two separate confirmations draw the two real native participants', async () => {
  const h = await offered(), native = digest(nativeState(h.state())), result = copy(h.state().result);
  assert.equal(h.results.length, 1); assert.equal(h.state().teamFinisherV238.activated, false);
  h.key('KeyF'); h.key('KeyF', false); h.frames(20);
  assert.equal(h.state().teamFinisherV238.phase, 'offered');
  assert.deepEqual(h.state().teamFinisherV238.confirmed, { player: true, opponent: false });
  h.key('NumpadEnter'); h.key('NumpadEnter', false); h.frames(65);
  const state = h.state(), drawn = state.teamFinisherDrawV238;
  assert.equal(state.teamFinisherV238.phase, 'playing'); assert.equal(drawn.actors.length, 2);
  assert.deepEqual(new Set(drawn.actors.map(actor => actor.memberInstanceId)), new Set(['player-0','player-1']));
  for (const actor of drawn.actors) {
    const source = state.tagV232.teams.player.members.find(member => member.instanceIdV232 === actor.memberInstanceId);
    assert.equal(actor.id, source.id); assert.equal(actor.x, source.x); assert.equal(actor.y, source.y);
    assert.equal(actor.mode, 'native-intro-rig'); assert.ok(h.loaded.has(actor.artPath));
  }
  assert.equal(drawn.links.participantInstanceIds.length, 2); assert.equal(drawn.fixture.fixtureId, 'containment-deck-mire-isolation-2');
  assert.equal(digest(nativeState(state)), native); assert.deepEqual(state.result, result);
  h.frames(240); assert.equal(h.state().teamFinisherV238.phase, 'complete');
  assert.equal(digest(nativeState(h.state())), native); assert.equal(h.results.length, 1);
  assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []); h.runtime.stop();
});

test('one rendered 60Hz frame may accept two native steps without making the real ending unreachable', async () => {
  const h = await offered({ hostHz: 60 }), before = digest(nativeState(h.state()));
  assert.equal(h.runtime.confirmTeamFinishV238('player'), true);
  assert.equal(h.runtime.confirmTeamFinishV238('opponent'), true); h.frames(35);
  assert.equal(h.state().teamFinisherDrawV238.actors.length, 2);
  assert.equal(digest(nativeState(h.state())), before); h.runtime.stop();
});

test('team approval buttons retain ordinary focus and two local click approvals without inserting a competing pause', async () => {
  const h = await offered(), before = digest(nativeState(h.state()));
  // Native focus changes are represented by the declared DOM host double;
  // the button then invokes the same public runtime method as the real UI.
  for (const [id, side] of [['team-finish-j1','player'], ['team-finish-j2','opponent']]) {
    const button = { tagName: 'BUTTON', closest(selector) {
      return selector.split(',').some(part => part.trim() === `[data-xt="${id}"]`) ? this : null;
    } };
    h.document.activeElement = button;
    h.document.emit('focusin', { target: button });
    assert.equal(h.state().paused, false, `${id} focus must not compete with its own explicit activation`);
    assert.equal(h.runtime.confirmTeamFinishV238(side), true);
  }
  assert.equal(h.state().teamFinisherV238.phase, 'playing'); assert.equal(digest(nativeState(h.state())), before);
  const external = { tagName: 'BUTTON', closest: () => null };
  h.document.activeElement = external; h.document.emit('focusin', { target: external });
  assert.equal(h.state().paused, true, 'unrelated controls still pause the terminal presentation');
  h.runtime.stop();
});

test('an expired second approval preserves the native result and exposes the individually admitted fallback', async () => {
  const h = await offered(), before = digest(nativeState(h.state()));
  assert.equal(h.runtime.confirmTeamFinishV238('player'), true); h.frames(190);
  assert.equal(h.state().teamFinisherV238.phase, 'declined'); assert.equal(h.state().teamFinisherV238.reason, 'confirmation-timeout');
  assert.equal(h.runtime.confirmTeamFinishV238('opponent'), false);
  assert.equal(h.state().finisherV207.phase, 'offered'); assert.equal(h.runtime.activateFinisher(), true);
  assert.equal(h.state().finisherV207.phase, 'playing'); assert.equal(digest(nativeState(h.state())), before);
  assert.equal(h.results.length, 1); h.runtime.stop();
});

test('pause, focus loss and stop cannot turn held controls into a second operator or change the terminal receipt', async () => {
  const h = await offered(), before = digest(nativeState(h.state()));
  h.key('KeyF'); h.key('KeyF', false);
  assert.equal(h.runtime.pause(), true); const clock = h.state().teamFinisherV238.elapsedMs;
  h.key('NumpadEnter'); h.frames(500); h.key('NumpadEnter', false);
  assert.equal(h.state().teamFinisherV238.elapsedMs, clock); assert.equal(h.state().teamFinisherV238.confirmed.opponent, false);
  assert.equal(h.runtime.resume(), true); assert.equal(h.runtime.confirmTeamFinishV238('opponent'), true); h.frames(60);
  h.document.focused = false; h.frames(); assert.equal(h.state().paused, true);
  assert.equal(h.runtime.confirmTeamFinishV238('player'), false); h.document.focused = true;
  assert.equal(digest(nativeState(h.state())), before);
  h.runtime.stop(); assert.equal(h.queue.size, 0); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0); assert.equal(h.root.count(), 0);
  assert.equal(h.runtime.confirmTeamFinishV238('opponent'), false);
  h.window.emit('keydown', { code: 'NumpadEnter', target: h.canvas }); h.frames(100);
  assert.equal(h.results.length, 1); assert.deepEqual(h.checkpoints, []);
});

test('duplicate and repeated physical presses cannot bypass independent local consent or the live owner guard', async () => {
  let allowed = true;
  const h = await offered({ canActivateFinisher: () => allowed }), before = digest(nativeState(h.state()));
  h.key('KeyF', true, { repeat: true }); assert.deepEqual(h.state().teamFinisherV238.confirmed, { player: false, opponent: false });
  assert.equal(h.runtime.confirmTeamFinishV238('invented'), false);
  h.key('KeyF'); h.key('KeyF', false); assert.equal(h.runtime.confirmTeamFinishV238('player'), false);
  allowed = false; assert.equal(h.runtime.confirmTeamFinishV238('opponent'), false);
  assert.equal(h.state().teamFinisherV238.phase, 'offered'); assert.equal(digest(nativeState(h.state())), before);
  h.runtime.stop();
});

test('skip declines an unaccepted team offer and completes an accepted one without extra callbacks', async () => {
  for (const accepted of [false,true]) {
    const h = await offered(), before = digest(nativeState(h.state()));
    if (accepted) { h.runtime.confirmTeamFinishV238('player'); h.runtime.confirmTeamFinishV238('opponent'); }
    assert.equal(h.runtime.skipSequence(), true);
    assert.equal(h.state().teamFinisherV238.phase, accepted ? 'complete' : 'declined');
    assert.equal(h.state().teamFinisherV238.activated, accepted); assert.equal(h.results.length, 1);
    assert.equal(digest(nativeState(h.state())), before); h.runtime.stop();
  }
});

test('the optional scene is absent without runtime opt-in, under reduced motion and in read-only replay playback', async () => {
  for (const options of [{ teamFinisherV238: false }, { reducedMotion: true }]) {
    const h = await nativeTerminal(options); assert.equal(h.state().teamFinisherV238, undefined);
    assert.equal(h.runtime.confirmTeamFinishV238('player'), false); h.runtime.stop();
  }
  const source = await offered({ recordReplayV232: true }); assert.equal(source.replays.length, 1);
  const record = source.replays[0]; source.runtime.stop();
  const viewer = host({ config: record.config, replayV232: record }); await viewer.start();
  assert.equal(viewer.runtime.seekReplayV232(record.operations), true); assert.equal(viewer.state().phase, 'match-over');
  assert.equal(viewer.state().teamFinisherV238, undefined); assert.equal(viewer.runtime.confirmTeamFinishV238('player'), false);
  assert.deepEqual(viewer.results, []); assert.deepEqual(viewer.checkpoints, []); assert.deepEqual(viewer.replays, []); viewer.runtime.stop();
});

const lab = () => {
  const settings = { playerId: 'warrior', opponentId: 'runner', behavior: 'idle', roundSeconds: 120, roundsToWin: 3, difficulty: 'easy' };
  return { config: getXenoTrialsSandboxConfigV208(settings), practiceV207: 'sandbox', practiceSandboxV208: settings };
};
test('runtime records accepted native inputs, retains a failed bank write and drives the mirrored dummy one paused frame at a time', async () => {
  let saved = null, allowSave = false;
  const h = host({ ...lab(), labOwnerV238: 'runtime238-lab',
    onLabSequenceBankV238: value => { if (!allowSave) return false; saved = copy(value); return true; } });
  await h.start(); h.runtime.pause(); assert.equal(h.runtime.labSequenceActionV238('record', { slot: 0 }), true);
  const before = h.state().tick; h.runtime.resume(); h.key('KeyD'); h.frames(36); h.key('KeyD', false); h.runtime.pause();
  const ticks = h.state().tick - before; assert.ok(ticks >= 24); assert.equal(h.state().labSequencesV238.captureTicks, ticks);
  assert.equal(h.runtime.labSequenceActionV238('stop'), true); assert.equal(h.runtime.labSequenceActionV238('commit'), false);
  assert.equal(h.state().labSequencesV238.state, 'ready'); assert.equal(saved, null);
  allowSave = true; assert.equal(h.runtime.labSequenceActionV238('commit'), true); assert.equal(saved.slots[0].duration, ticks);
  assert.equal(h.runtime.labSequenceActionV238('play', { slot: 0 }), true);
  const x = h.state().fighters[1].x, tick = h.state().tick;
  assert.equal(h.runtime.stepLabFrameV236(), true); assert.equal(h.state().fighters[1].x, x, 'neutral release tick comes first');
  assert.equal(h.runtime.stepLabFrameV236(), true); assert.ok(h.state().fighters[1].x < x);
  assert.equal(h.state().tick, tick + 2); assert.equal(h.state().paused, true);
  h.runtime.stop(); assert.deepEqual(h.results, []); assert.deepEqual(h.checkpoints, []); assert.deepEqual(h.replays, []);
});

test('changing laboratory owner revokes the runtime sequence port and stop releases all pending work', async () => {
  let owner = 'runtime238-owner', writes = 0;
  const h = host({ ...lab(), labOwnerV238: owner, getLabOwnerV238: () => owner,
    onLabSequenceBankV238: () => { writes++; return true; } }); await h.start(); h.runtime.pause();
  assert.equal(h.runtime.labSequenceActionV238('record', { slot: 1 }), true);
  for (let i=0;i<24;i++) assert.equal(h.runtime.stepLabFrameV236(), true);
  assert.equal(h.runtime.labSequenceActionV238('stop'), true); owner = 'other-owner';
  assert.equal(h.runtime.labSequenceActionV238('commit'), false); assert.equal(h.state().labSequencesV238.state, 'unavailable');
  assert.equal(writes, 0); h.runtime.stop(); assert.equal(h.queue.size, 0);
  assert.equal(h.runtime.labSequenceActionV238('record', { slot: 0 }), false);
  assert.equal(h.runtime.stepLabFrameV236(), false); assert.equal(h.window.count(), 0); assert.equal(h.document.count(), 0);
});
