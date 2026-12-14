import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, getXenoTrialsSnapshotV96 as snapshot } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsArtV96 as art, XENO_TRIALS_STAGES_V96 as stages } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsPaintedNativePoseV254 as pose } from '../src/xeno-trials-painted-atlas-v254.js';
import { getXenoTrialsRenderMetricsV110 as metrics } from '../src/xeno-trials-scale-v110.js';
import { getXenoTrialsBodyBoundsV105 as bounds } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFootworkV256 as contacts } from '../src/xeno-trials-footwork-v256.js';
import { getXenoTrialsFootworkViewV256 as view, drawXenoTrialsFootworkV256 as draw,
  drawXenoTrialsAirShadowV256 as shadow } from '../src/xeno-trials-footwork-fx-v256.js';
import { getXenoTrialsRoomV255 as room } from '../src/xeno-trials-soundscape-v255.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as replay,
  hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const config = { playerId: 'import-blue-drone', opponentId: 'import-synth-jerri-2', seed: 256, stageId: 'containment-deck',
  introSeconds: 0, holdRoundTransition: true, roundsToWin: 1, roundSeconds: 180,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false } };
const dt = 1 / 120;
function advance(m, ticks, a = {}, b = {}) {
  for (let i = 0; i < ticks; i++) step(m, dt, a, b);
}

// Four-tick-aligned physical control transitions are identical at each rate.
function play(batch = 1) {
  const m = create(config), recorder = record(m), rows = [], samples = new Map();
  for (let i = 0; i < 328; i += batch) {
    const a = i < 40 ? { right: true } : i >= 80 && i < 84 ? { jump: true, right: true }
      : i >= 236 && i < 240 ? { evade: true, right: true } : {};
    assert.ok(recorder.beforeStep(m, batch * dt, a, {}));
    step(m, batch * dt, a, {});
    assert.ok(recorder.afterStep(m));
    const active = contacts(m);
    assert.ok(Object.isFrozen(active) && active.length <= 12);
    for (const row of active) if (row.tick > i) {
      rows.push(row); samples.set(row.kind, snapshot(m));
    }
    if (m.tick === 196) samples.set('mature', snapshot(m));
  }
  return { rows, samples, tape: recorder.finish(m), m };
}

// The only drawing substitute records Canvas primitives, including nested
// transforms. Physics, contact collection, stage lookup and replay are native.
function canvas() {
  const calls = [], stack = [];
  const ctx = { calls, globalAlpha: 1, fillStyle: '#123',
    save() { stack.push([this.globalAlpha, this.fillStyle]); },
    restore() { [this.globalAlpha, this.fillStyle] = stack.pop(); },
    createRadialGradient() { return { addColorStop: (...args) => calls.push(['stop', ...args]) }; },
    close() {
      assert.equal(stack.length, 0);
      assert.equal(this.globalAlpha, 1);
      assert.equal(this.fillStyle, '#123');
    }
  };
  for (const key of ['translate', 'scale', 'beginPath', 'moveTo', 'lineTo', 'fill', 'stroke', 'ellipse', 'fillRect'])
    ctx[key] = (...args) => {
      assert.ok(args.every(Number.isFinite) && ctx.globalAlpha >= 0 && ctx.globalAlpha <= 1);
      calls.push([key, ...args, ctx.globalAlpha]);
    };
  return ctx;
}
function paint(m, stage = config.stageId, reduced = false) {
  const digest = hash(m), before = contacts(m);
  const ctx = canvas(), list = view(m, stage, 1.3, reduced);
  for (const plane of ['rear', 'front']) draw(ctx, list, plane, 450);
  ctx.close(); assert.equal(hash(m), digest); assert.equal(contacts(m), before);
  return ctx.calls;
}

test('native strides, braking, jump, landing and dash are fixed-step contacts at 30, 60 and 120 Hz', () => {
  const { rows, m } = play();
  assert.deepEqual(rows.map(r => r.kind), ['step', 'brake', 'jump', 'land', 'evade', 'brake']);
  assert.ok(rows.every(r => Object.isFrozen(r) && r.direction === 1 && r.strength > 0 && r.fighterId === config.playerId));
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  for (const batch of [2, 4]) {
    const other = play(batch);
    assert.deepEqual(other.rows, rows);
    assert.equal(hash(other.m), hash(m));
  }
  assert.deepEqual(contacts(m), []);
  assert.equal(view(m, config.stageId), null);
  assert.ok(m.events.some(e => e.type === 'evade-v207'));
  assert.ok(!m.events.some(e => rows.some(r => r.kind === e.type)));
});

test('painted forward and backward double supports place each footfall on a measured sole, even at negative X', () => {
  for (const axis of [1, -1]) {
    const m = create(config), actor = m.fighters[0], seen = new Set();
    for (let i = 0; i < 220; i++) {
      advance(m, 1, axis === 1 ? { right: true } : { left: true });
      const row = contacts(m).at(-1);
      if (row?.tick !== m.tick) continue;
      assert.equal(row.direction, axis);
      const frame = pose(actor, art(actor.id));
      assert.equal(frame.supports.length, 2);
      const k = actor.facing * frame.sourceFacing * metrics(actor.id, actor.variant).visibleHeight / frame.statureHeight;
      const soles = frame.supports.map(([x]) => actor.x + (x - frame.rootX) * k);
      assert.ok(Math.abs(row.x - (axis > 0 ? Math.max(...soles) : Math.min(...soles))) < .001);
      seen.add(frame.walkIndex);
    }
    assert.deepEqual([...seen].sort(), [0, 2]);
    if (axis < 0) assert.ok(actor.x < 0);
  }
});

test('a non-painted walk uses measured V255 distance, and neither a held wall input nor a grounded traversal becomes a jump', () => {
  const m = create({ ...config, playerId: 'warrior' }), actor = m.fighters[0], origin = actor.x;
  for (let i = 0; i < 120 && !contacts(m)?.length; i++) advance(m, 1, { left: true });
  assert.equal(contacts(m)[0].kind, 'step');
  assert.ok(origin - actor.x >= 68 && origin - actor.x < 74);
  advance(m, 850, { left: true });
  assert.deepEqual(contacts(m), []);
  const ground = create({ ...config, playerId: 'synth-automated-powerloader' });
  advance(ground, 1, { jump: true });
  assert.equal(ground.fighters[0].y, 0);
  assert.equal(contacts(ground)[0]?.kind, 'evade');
});

test('two players of the same species own separate co-op tracks, with no horde NPC footfall spam', () => {
  const m = create({ playerId: 'warrior', seed: 234, introSeconds: 0,
    coopV234: { partnerId: 'warrior', protocolId: 'xth180-incoming-1' } });
  advance(m, 1, { jump: true }, { jump: true });
  const rows = contacts(m);
  assert.deepEqual(rows.map(r => r.instanceId), ['player', 'coop-p2']);
  assert.equal(new Set(rows.map(r => r.id)).size, 2);
  assert.ok(rows.every(r => r.kind === 'jump'));
  assert.equal(view(m, config.stageId).length, 2);
  advance(m, 150);
  assert.ok(contacts(m).every(r => ['player', 'coop-p2'].includes(r.instanceId)));
});

test('all seven sound rooms have distinct floor responses, behind and ahead of the fighter, suppressed by comfort mode', () => {
  const { samples } = play(), m = samples.get('mature');
  const visuals = new Map();
  for (const stage of stages) {
    const type = room(stage.id), list = view(m, stage.id, 1.3);
    assert.equal(list.length, 1);
    if (!visuals.has(type)) {
      const calls = paint(m, stage.id);
      assert.deepEqual(calls[0].slice(0, 3), ['translate', contacts(m).at(-1).x, 450]);
      assert.ok(calls.filter(c => c[0] === 'translate').length >= 2);
      visuals.set(type, JSON.stringify(calls));
    }
  }
  assert.equal(visuals.size, 7);
  assert.equal(new Set(visuals.values()).size, 7);
  for (const sample of samples.values()) assert.deepEqual(paint(sample, config.stageId, true), []);
  assert.equal(view({ ...m, stageLinksV239: { transit: {} } }, config.stageId), null);
  assert.equal(view({ ...m, stageLinksV239: { passes: 1 } }, config.stageId), null);
  assert.equal(view({ ...m, phase: 'match-over' }, config.stageId), null);
  assert.equal(view({ ...m, round: 2 }, config.stageId), null);
});

test('the slide trail stays anchored at the brake after recovery and a reversal', () => {
  for (const axis of [1, -1]) {
    const m = create(config), actor = m.fighters[0];
    const trail = () => view(m, config.stageId)?.find(c => c.row.kind === 'evade');
    advance(m, 1, { evade: true, [axis > 0 ? 'right' : 'left']: true });
    advance(m, 17);
    const distance = trail().slide, end = actor.x;
    assert.ok(distance > 0);
    advance(m, 12, { [axis > 0 ? 'left' : 'right']: true });
    assert.equal(actor.movesetV207?.evade ?? null, null);
    assert.ok((actor.x - end) * axis < 0);
    assert.equal(trail().slide, distance);
    advance(m, 8);
    assert.equal(trail(), undefined);
  }
});

test('airborne contact shadow softens with native height without moving the body', () => {
  const m = create(config), actor = m.fighters[0];
  function cast() {
    const body = bounds(actor), ctx = canvas();
    shadow(ctx, body, 450); ctx.close();
    assert.deepEqual(bounds(actor), body);
    const fills = ctx.calls.filter(c => c[0] === 'fillRect');
    assert.equal(ctx.calls[0][1], body.center);
    return fills;
  }
  advance(m, 1, { jump: true });
  const launch = cast();
  advance(m, 48);
  const high = cast();
  assert.equal(launch.length, 2);
  assert.equal(high.length, 1);
  assert.ok(high[0].at(-1) < launch[0].at(-1));
});

test('pause, replay rewind, seek and expiry preserve frame geometry and serialized state without stale effects', () => {
  const { tape, samples } = play(), player = replay(JSON.parse(JSON.stringify(tape)));
  const m = samples.get('mature'), expected = paint(m);
  assert.ok(expected.length > 0);
  assert.ok(pause(m, true));
  advance(m, 130, { left: true });
  assert.deepEqual(paint(m), expected);
  const cold = JSON.parse(JSON.stringify(m));
  assert.equal(contacts(cold), null);
  assert.equal(hash(m), hash(cold));
  for (const sample of samples.values()) {
    assert.ok(player.seek(sample.tick));
    assert.deepEqual(contacts(player.getState()), contacts(sample));
    assert.deepEqual(paint(player.getState()), paint(sample));
  }
  assert.ok(player.seek(0));
  assert.deepEqual(paint(player.getState()), []);
  assert.ok(player.seek(tape.operations));
  assert.ok(player.getView().verified);
  assert.deepEqual(paint(player.getState()), []);
});
