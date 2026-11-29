import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsInputBufferV239 as buffer, XENO_TRIALS_INPUT_BUFFER_V239 as limits }
  from '../src/xeno-trials-input-buffer-v239.js';
import { XENO_TRIALS_BINDING_ACTIONS_V234 as actions, getXenoTrialsDefaultBindingsV234,
  getXenoTrialsPlayerKeysV234 } from '../src/xeno-trials-bindings-v234.js';
import { createXenoTrialsLocalInputV232 } from '../src/xeno-trials-local-input-v232.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as nativeRelease,
  XENO_TRIALS_STEP_V96 as DT } from '../src/xeno-trials-engine-v96.js';

// All matches and fixed steps are production-native, with unmodified starting
// HP, positions, stamina, meters, RNG, timers and moves. Only match configuration
// and physical input streams are fixtures. The historical reproduction uses
// declared DOM/event doubles and a 60 Hz host timeline; it is not browser QA.
const config = { playerId: 'warrior', opponentId: 'warrior', introSeconds: 0, seed: 239 };
const make = extra => create({ ...config, ...extra });
function tick(b, m, player = {}, opponent = {}) {
  const input = b.beforeStep(m, player, opponent);
  step(m, DT, input.playerInput, input.opponentInput);
  assert.equal(b.afterStep(m), true);
  return input;
}
const tap = (b, action, side = 'player', source = `key:${action}`) => {
  assert.equal(b.press(side, source, action), true);
  assert.equal(b.release(side, source), true);
};
const attacks = (m, side = 'player') => m.events.filter(event => event.type === 'attack' && event.side === side);

test('historical polling drops a 9 ms press wholly between 60 Hz frames, but a retained press reaches the native engine', () => {
  const listeners = new Map(), canvas = { tagName: 'CANVAS' }, timeline = [];
  const window = { addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); } };
  const document = { hidden: false, activeElement: canvas, hasFocus: () => true,
    addEventListener() {}, removeEventListener() {} };
  const controller = createXenoTrialsLocalInputV232({ window, document, canvas });
  const b = buffer(), historical = make(), retained = make();
  const emit = (type, at) => {
    timeline.push({ type, at });
    for (const fn of listeners.get(type) || []) fn({ code: 'Numpad1', target: canvas, preventDefault() {} });
    if (type === 'keydown') b.press('opponent', 'key:Numpad1', 'light');
    else b.release('opponent', 'key:Numpad1');
  };
  emit('keydown', 1); emit('keyup', 10); timeline.push({ type: 'raf', at: 1000 / 60 });
  step(historical, DT, {}, controller.getOpponentInput());
  const first = tick(b, retained);
  assert.equal(timeline[1].at - timeline[0].at, 9);
  assert.equal(historical.fighters[1].attack, null);
  assert.equal(first.opponentInput.light, true);
  assert.equal(retained.fighters[1].attack.kind, 'light');
  assert.equal(tick(b, retained).opponentInput.light, false);
  controller.stop(); b.stop();
});

for (const side of ['player', 'opponent']) for (const action of actions) {
  test(`${side} ${action}: a complete between-step tap equals one real native press and one neutral tick`, () => {
    const b = buffer(), retained = make(), direct = make();
    tap(b, action, side);
    const values = [{ [action]: true }, {}];
    for (const expected of values) {
      const input = tick(b, retained);
      assert.equal(input[`${side}Input`][action], expected[action] === true);
      step(direct, DT, side === 'player' ? expected : {}, side === 'opponent' ? expected : {});
      assert.deepEqual(retained, direct);
    }
    assert.equal(b.view().sides[side].queuedEdges, 0);
  });
}

test('two ticks in one rendered frame consume a short guard press once and then observe its real release', () => {
  const b = buffer(), m = make(); tap(b, 'guard');
  const first = tick(b, m), second = tick(b, m);
  assert.equal(first.playerInput.guard, true); assert.equal(second.playerInput.guard, false);
  assert.equal(m.tick, 2); assert.equal(m.fighters[0].guard, false);
  assert.equal(m.fighters[0].previousInput.guard, false);
});

test('rapid successive taps of one action retain an intervening native neutral tick', () => {
  const b = buffer(), m = make(); tap(b, 'light'); tap(b, 'light'); tap(b, 'light');
  assert.deepEqual(Array.from({ length: 6 }, () => tick(b, m).playerInput.light), [true, false, true, false, true, false]);
  for (let n = 0; n < 180; n++) tick(b, m);
  assert.equal(attacks(m).length, 1, 'rejected presses during recovery are not retried later');
  tap(b, 'light'); tick(b, m); assert.equal(attacks(m).length, 2);
});

test('simultaneous heavy/light taps retain native priority instead of serializing lower-priority attacks', () => {
  const b = buffer(), m = make(); tap(b, 'light'); tap(b, 'heavy');
  const input = tick(b, m);
  assert.equal(input.playerInput.light, true); assert.equal(input.playerInput.heavy, true);
  assert.equal(m.fighters[0].attack.kind, 'heavy');
  assert.deepEqual(attacks(m).map(event => event.kind), ['heavy']);
});

test('crouch plus light reaches the native low strike in the same tick', () => {
  const b = buffer(), m = make(); tap(b, 'crouch'); tap(b, 'light'); tick(b, m);
  assert.equal(m.fighters[0].attack.kind, 'low'); assert.equal(m.fighters[0].movesetV207.low, true);
});

test('parry plus light keeps native defensive priority and does not invent a second press after the parry', () => {
  const b = buffer(), m = make(); tap(b, 'parry'); tap(b, 'light'); tick(b, m);
  assert.equal(m.fighters[0].parryV208.started, 1); assert.equal(m.fighters[0].attack, null);
  for (let n = 0; n < 80; n++) tick(b, m);
  assert.equal(attacks(m).length, 0);
});

test('holds and charge/rearm eligibility follow the same native stream without repeating an edge', () => {
  const b = buffer(), retained = make({ rulesV119: { specialLockSeconds: 20 } });
  const direct = make({ rulesV119: { specialLockSeconds: 20 } });
  b.press('player', 'key:L', 'special');
  for (let n = 0; n < 2460; n++) {
    const input = tick(b, retained); assert.equal(input.playerInput.special, true);
    step(direct, DT, { special: true }, {}); assert.deepEqual(retained, direct);
    b.press('player', 'key:L', 'special', { repeat: true });
  }
  assert.equal(retained.fighters[0].stats.specials, 0, 'expiry cannot rearm an already held restricted action');
  b.release('player', 'key:L'); tick(b, retained);
  b.press('player', 'key:L', 'special'); tick(b, retained);
  assert.equal(retained.fighters[0].stats.specials, 1);
});

test('movement holds and opposite directions preserve the native axis without adding displacement', () => {
  const b = buffer(), retained = make(), direct = make();
  b.press('player', 'key:left', 'left'); b.press('player', 'key:right', 'right');
  for (let n = 0; n < 30; n++) {
    tick(b, retained); step(direct, DT, { left: true, right: true }, {});
    assert.deepEqual(retained, direct);
  }
  assert.equal(retained.fighters[0].x, 310);
  b.release('player', 'key:left'); tick(b, retained); step(direct, DT, { right: true }, {});
  assert.deepEqual(retained, direct); assert.ok(retained.fighters[0].x > 310);
});

test('two physical aliases of one action keep one shared hold until both are released', () => {
  const b = buffer(), m = make();
  b.press('player', 'key:A', 'left'); b.press('player', 'key:Q', 'left');
  assert.equal(b.view().sides.player.queuedEdges, 1); tick(b, m);
  b.release('player', 'key:A'); assert.equal(b.readHeld('player').left, true);
  assert.equal(tick(b, m).playerInput.left, true);
  b.release('player', 'key:Q'); assert.equal(tick(b, m).playerInput.left, false);
});

test('a held pad/touch source is not neutralized by the release of a buffered keyboard source', () => {
  const b = buffer(), m = make(); tap(b, 'guard');
  assert.equal(tick(b, m, { guard: true }).playerInput.guard, true);
  assert.equal(tick(b, m, { guard: true }).playerInput.guard, true);
  assert.equal(m.fighters[0].guard, true);
  assert.equal(tick(b, m).playerInput.guard, false);
});

test('tag and attack chords preserve native team priority and require actual release after the relay', () => {
  const b = buffer(), m = make({ exhibitionV232: { mode: 'tag', controls: 'local', assists: true,
    playerTeam: [{ id: 'warrior' }, { id: 'runner' }], opponentTeam: [{ id: 'warrior' }, { id: 'runner' }] } });
  b.press('player', 'key:R', 'tag'); b.press('player', 'key:J', 'light');
  tick(b, m); assert.equal(m.tagV232.teams.player.transition.stage, 'out'); assert.equal(m.fighters[0].attack, null);
  for (let n = 0; n < 110; n++) tick(b, m);
  assert.equal(m.tagV232.teams.player.changes, 1); assert.equal(m.fighters[0].id, 'runner');
  assert.equal(m.fighters[0].attack, null);
  b.release('player', 'key:R'); b.release('player', 'key:J'); tick(b, m);
  tap(b, 'light'); tick(b, m); assert.equal(m.fighters[0].attack.kind, 'light');
});

test('cooperative owners retain independent between-step presses while every enemy remains CPU-controlled', () => {
  const b = buffer(), m = make({ coopV234: { partnerId: 'warrior', protocolId: 'xth180-incoming-1' } });
  tap(b, 'light'); tap(b, 'heavy', 'opponent'); tick(b, m);
  assert.equal(m.fighters[0].attack.kind, 'light'); assert.equal(m.fighters[1].attack.kind, 'heavy');
  assert.equal(m.opponentInputSourceV163, 'cpu'); assert.equal(m.partnerInputSourceV234, 'direct');
});

test('custom bindings resolve to distinct owners and a remap cannot reinterpret a held physical source', () => {
  const b = buffer(), m = make(), profile = getXenoTrialsDefaultBindingsV234();
  [profile.player.light, profile.player.heavy] = [profile.player.heavy, profile.player.light];
  for (const side of ['player', 'opponent']) {
    const mapping = getXenoTrialsPlayerKeysV234(profile, { side, mode: 'local', team: true });
    const code = Object.keys(mapping).find(key => mapping[key] === 'light');
    b.press(side, `key:${code}`, mapping[code]); b.release(side, `key:${code}`);
  }
  const input = tick(b, m); assert.equal(input.playerInput.light, true); assert.equal(input.opponentInput.light, true);
  b.press('player', 'key:KeyK', 'light'); b.suspend('bindings-change');
  assert.equal(b.press('player', 'key:KeyK', 'heavy'), false);
  assert.equal(tick(b, m).playerInput.heavy, false);
  b.release('player', 'key:KeyK'); b.press('player', 'key:KeyK', 'heavy');
  assert.equal(tick(b, m).playerInput.heavy, true);
});

for (const reason of ['pause', 'focus', 'visibility', 'menu', 'scene', 'owner']) {
  test(`${reason} clears pending taps and blocks a surviving physical hold until real release`, () => {
    const b = buffer(), m = make(); tap(b, 'light'); b.press('player', 'key:K', 'heavy');
    b.suspend(reason); assert.equal(b.view().sides.player.queuedEdges, 0);
    assert.equal(b.press('player', 'key:K', 'heavy', { repeat: true }), false);
    assert.equal(b.press('player', 'key:K', 'heavy'), false);
    const input = tick(b, m); assert.equal(input.playerInput.light, false); assert.equal(input.playerInput.heavy, false);
    assert.equal(m.fighters[0].attack, null);
    b.release('player', 'key:K'); tap(b, 'heavy', 'player', 'key:K'); tick(b, m);
    assert.equal(m.fighters[0].attack.kind, 'heavy');
  });
}

test('a key first pressed in a menu or as an orphan repeat cannot activate after resume', () => {
  for (const options of [{ accepted: false }, { repeat: true }]) {
    const b = buffer(), m = make(); assert.equal(b.press('player', 'key:J', 'light', options), false);
    assert.equal(b.press('player', 'key:J', 'light'), false); tick(b, m); assert.equal(m.fighters[0].attack, null);
    b.release('player', 'key:J'); tap(b, 'light', 'player', 'key:J'); tick(b, m);
    assert.equal(m.fighters[0].attack.kind, 'light');
  }
});

test('native pause and out-of-step physical release clear edges without changing HP/resources or reviving a queued attack', () => {
  const b = buffer(), m = make(); b.press('player', 'key:guard', 'guard'); tick(b, m);
  const resources = m.fighters.map(({ hp, stamina }) => ({ hp, stamina }));
  pause(m, true); b.suspend('pause'); b.release('player', 'key:guard');
  nativeRelease(m, 'player', b.readHeld('player'));
  assert.deepEqual(m.fighters.map(({ hp, stamina }) => ({ hp, stamina })), resources);
  b.press('player', 'key:J', 'light', { accepted: false });
  pause(m, false); tick(b, m); assert.equal(m.fighters[0].attack, null); assert.equal(m.fighters[0].guard, false);
});

test('a side-scoped suspension preserves the other owner and queued input', () => {
  const b = buffer(), m = make(); tap(b, 'heavy'); tap(b, 'light', 'opponent');
  b.suspend('key-target', 'opponent'); const input = tick(b, m);
  assert.equal(input.playerInput.heavy, true); assert.equal(input.opponentInput.light, false);
  assert.equal(m.fighters[0].attack.kind, 'heavy'); assert.equal(m.fighters[1].attack, null);
});

test('a physical release with no current binding still clears its original owner after remapping', () => {
  const b = buffer(), m = make();
  b.press('opponent', 'key:Numpad1', 'light'); b.suspend('bindings-change');
  assert.equal(b.release(null, 'key:Numpad1'), true);
  assert.equal(b.view().sides.opponent.sources, 0);
  assert.equal(b.press('opponent', 'key:Numpad1', 'heavy'), true);
  assert.equal(tick(b, m).opponentInput.heavy, true);
});

test('a formerly admitted source rejected by a target/modifier gate cannot continue its old hold', () => {
  const b = buffer(), m = make();
  b.press('opponent', 'key:Numpad1', 'guard'); tick(b, m);
  b.press('opponent', 'key:Numpad1', 'guard', { accepted: false, repeat: true });
  assert.equal(b.readHeld('opponent').guard, false);
  assert.equal(tick(b, m).opponentInput.guard, false);
  assert.equal(b.press('opponent', 'key:Numpad1', 'light'), false);
  b.release('opponent', 'key:Numpad1'); tap(b, 'light', 'opponent', 'key:Numpad1');
  assert.equal(tick(b, m).opponentInput.light, true);
});

test('reads and no-tick accumulator contributions cannot consume or duplicate a press', () => {
  const b = buffer(), m = make(); tap(b, 'light');
  const first = b.beforeStep(m, {}, {}); first.playerInput.light = false;
  assert.equal(b.beforeStep(m, {}, {}).playerInput.light, true);
  assert.equal(b.readHeld('player').light, false);
  step(m, DT / 2, b.beforeStep(m, {}, {}).playerInput, {});
  assert.equal(b.afterStep(m), false); assert.equal(b.view().sides.player.queuedEdges, 2);
  const next = b.beforeStep(m, {}, {}); step(m, DT / 2, next.playerInput, next.opponentInput);
  assert.equal(b.afterStep(m), true); assert.equal(m.tick, 1); assert.equal(attacks(m).length, 1);
  assert.equal(tick(b, m).playerInput.light, false); assert.equal(attacks(m).length, 1);
});

test('an incorrect multi-tick caller fails explicitly rather than silently consuming a pulse twice', () => {
  const b = buffer(), m = make(); tap(b, 'light'); const input = b.beforeStep(m, {}, {});
  step(m, DT * 2, input.playerInput, input.opponentInput);
  assert.throws(() => b.afterStep(m), /exactly one native tick/);
});

test('a null opponent remains native CPU and does not accidentally admit a local human', () => {
  const b = buffer(), m = make(); tap(b, 'heavy', 'opponent');
  const input = tick(b, m, {}, null); assert.equal(input.opponentInput, null);
  assert.equal(m.opponentInputSourceV163, 'cpu'); assert.equal(b.view().sides.opponent.queuedEdges, 2);
  b.suspend('control-owner-change', 'opponent'); assert.equal(b.view().sides.opponent.queuedEdges, 0);
});

test('queue overflow is bounded, drops the stale side and requires release while the other owner remains intact', () => {
  const b = buffer(), m = make();
  for (let n = 0; n < limits.maximumEdgesPerSide / 2; n++) tap(b, 'light');
  tap(b, 'guard', 'opponent');
  assert.equal(b.view().sides.player.queuedEdges, limits.maximumEdgesPerSide);
  assert.equal(b.press('player', 'key:overflow', 'light'), false);
  assert.equal(b.view().sides.player.queuedEdges, 0); assert.equal(b.view().sides.player.overflows, 1);
  assert.equal(b.press('player', 'key:overflow', 'light'), false);
  const input = tick(b, m); assert.equal(input.playerInput.light, false); assert.equal(input.opponentInput.guard, true);
  b.release('player', 'key:overflow'); tap(b, 'light', 'player', 'key:overflow');
  assert.equal(tick(b, m).playerInput.light, true);
});

test('source and identifier bounds prevent unbounded physical-source retention', () => {
  const b = buffer();
  for (let n = 0; n < limits.maximumSourcesPerSide; n++) b.press('player', `pointer:${n}`, 'guard');
  assert.equal(b.press('player', 'pointer:overflow', 'guard'), false);
  assert.equal(b.view().sides.player.sources, limits.maximumSourcesPerSide);
  assert.equal(b.view().sides.player.queuedEdges, 0);
  assert.equal(b.press('player', 'x'.repeat(limits.maximumSourceCharacters + 1), 'light'), false);
  assert.equal(b.press('invalid', 'key:J', 'light'), false);
  assert.equal(b.press('constructor', 'key:J', 'light'), false);
  assert.equal(b.release('__proto__', 'key:J'), false);
  assert.equal(b.suspend('invalid-side', 'toString'), false);
  assert.equal(b.readHeld('constructor').light, false);
  assert.equal(b.press('player', 'key:J', 'invented-command'), false);
});

test('stop is idempotent, drops every source and never retains future presses', () => {
  const b = buffer(), m = make(); tap(b, 'light'); b.press('opponent', 'pointer:1', 'guard');
  assert.equal(b.stop(), true); assert.equal(b.stop(), false);
  assert.equal(b.press('player', 'key:J', 'light'), false);
  assert.equal(b.release('opponent', 'pointer:1'), false);
  assert.equal(tick(b, m).playerInput.light, false); assert.equal(m.fighters[0].attack, null);
  assert.equal(b.view().sides.player.sources, 0); assert.equal(b.view().sides.opponent.sources, 0);
});
