import assert from 'node:assert/strict';
import test from 'node:test';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step, XENO_TRIALS_STEP_V96 as dt,
  getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyBoundsV105 as bounds, getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsImpactV255 as contact } from '../src/xeno-trials-impact-v255.js';
import { drawXenoTrialsImpactFxV255 as draw } from '../src/xeno-trials-impact-fx-v255.js';
import { createXenoTrialsReplayRecorderV232 as record, createXenoTrialsReplayPlayerV232 as replay,
  hashXenoTrialsReplayStateV232 as hash } from '../src/xeno-trials-replay-v232.js';

const config = { playerId: 'import-blue-drone', opponentId: 'import-synth-jerri-2', introSeconds: 0,
  seed: 255, stageId: 'containment-deck', holdRoundTransition: true, roundSeconds: 180, roundsToWin: 1,
  exhibitionV232: { mode: 'duel', controls: 'local', assists: false } };

function approach(match, advance) {
  for (let i = 0; i < 340 && gap(...match.fighters) > 10; i++) advance({ right: true });
  assert.ok(gap(...match.fighters) <= 10);
}

// Real inputs, including stamina depletion by holding the guard.
function duel(kind) {
  const m = create({ ...config, playerId: kind === 'acid' ? 'spitter' : config.playerId });
  const advance = (a = {}, b = {}) => step(m, dt, a, b);
  approach(m, advance);
  const [attacker, defender] = m.fighters;
  if (kind === 'guard-break') for (let i = 0; i < 5000 && defender.stamina > 12; i++) advance({}, { guard: true });
  const target = bounds(defender), source = bounds(attacker);
  const guarding = kind === 'guard-break' || kind === 'block';
  const action = kind === 'acid' ? 'special' : guarding ? 'heavy' : kind === 'parry' ? 'light' : kind;
  for (let i = 0; i < 130 && !m.events.some(contact); i++)
    advance(kind === 'low' ? { crouch: true, light: true } : { [action]: true },
      kind === 'parry' ? { parry: i >= 7 } : { guard: guarding });
  const e = m.events.find(contact);
  assert.equal(e?.type, guarding ? kind : kind === 'parry' ? 'parry-v208' : 'hit');
  return { m, e, target, source, impact: contact(e) };
}

// Record the geometry, opacity and order the actual Canvas API receives.
function paint(match, options = {}) {
  const calls = [], stack = [];
  const ctx = { globalAlpha: 1, fillStyle: '#888',
    save() { stack.push({ globalAlpha: this.globalAlpha, fillStyle: this.fillStyle }); },
    restore() { Object.assign(this, stack.pop()); },
    createRadialGradient(...args) {
      calls.push(['glow', ...args]);
      return { addColorStop(...stop) { calls.push(['stop', ...stop]); } };
    },
    fill() { calls.push(['fill', this.fillStyle, this.globalAlpha]); }
  };
  for (const key of ['moveTo', 'lineTo', 'beginPath', 'rect', 'clip', 'fillRect', 'translate', 'scale', 'rotate'])
    ctx[key] = (...args) => {
      assert.ok(args.every(Number.isFinite), key);
      calls.push([key, ...args]);
    };
  const before = hash(match);
  const count = draw(ctx, match, options);
  assert.equal(hash(match), before);
  assert.equal(stack.length, 0);
  assert.equal(ctx.globalAlpha, 1);
  assert.equal(ctx.fillStyle, '#888');
  return { count, calls };
}

test('native strike, block, parry, break, low and swept acid contacts are distinct and precede pushback', () => {
  const patterns = new Set();
  for (const kind of ['light', 'heavy', 'low', 'special', 'acid', 'block', 'guard-break', 'parry']) {
    const { m, e, target, source, impact } = duel(kind);
    assert.ok(impact.x >= target.left && impact.x <= target.center);
    assert.equal(impact.direction, 1);
    assert.equal(impact.sourceId, m.fighters[0].id);
    assert.equal(impact.targetId, m.fighters[1].id);
    assert.ok(impact.y >= target.bottom && impact.y <= target.top);
    if (kind === 'low') assert.ok(impact.y < source.height * .36);
    if (kind === 'heavy' || kind === 'light') {
      const reach = kind === 'heavy' ? 86 : 60;
      const overlap = source.right + reach - target.left;
      assert.ok(Math.abs(impact.x - target.left - Math.min(target.width * .42, overlap * .72)) < 1e-6);
      assert.ok(bounds(m.fighters[1]).left > target.left);
    }
    if (kind === 'acid') {
      assert.equal(impact.x, target.left);
      assert.equal(impact.style, 'acid');
      assert.equal(impact.kind, 'projectile');
      assert.ok(Math.abs(impact.y - source.height * .55) < .001);
    }
    assert.ok(Object.isFrozen(impact));
    assert.equal(contact({ ...e }), null);
    assert.equal(contact(m.events.find(event => event.type === 'attack')), null);
    if (kind === 'parry') assert.equal(Object.keys(e).length, 7);
    const { count, calls } = paint(m, { floor: 532, zoom: 1.2 });
    assert.equal(count, 1);
    assert.deepEqual(calls[0], ['translate', impact.x, 532 - impact.y]);
    patterns.add(JSON.stringify(calls.filter(([key]) => key !== 'translate')));
  }
  // Light and low share a trace, positioned in different vertical bands.
  assert.ok(patterns.size >= 7);
});

test('a reciprocal trade retains both strike kinds after the first strike cleared the second attack', () => {
  const m = create(config);
  approach(m, a => step(m, dt, a, {}));
  for (let i = 0; i < 12; i++) step(m, dt, { light: true }, { light: true });
  const pair = m.events.map(contact).filter(Boolean);
  assert.deepEqual(pair.map(c => [c.kind, c.direction]), [['light', 1], ['light', -1]]);
  const { count, calls } = paint(m);
  assert.equal(count, 2);
  assert.deepEqual(calls.filter(([key]) => key === 'scale').map(([, sx]) => Math.sign(sx)), [1, -1]);
});

test('a committed V208 riposte uses its own strike cue, separate from the preceding parry', () => {
  const m = create({ ...config, playerId: 'import-game-afe2-warden', opponentId: 'runner' });
  approach(m, a => step(m, dt, a, {}));
  m.fighters[0].superMeterV148 = 100; // Fixture for the full-meter precondition only.
  for (let i = 0; i < 20 && !m.fighters[0].parryV208?.openingId; i++) step(m, dt, { parry: i >= 7 }, { light: true });
  const receipt = m.events.find(e => e.type === 'parry-v208');
  assert.equal(contact(receipt)?.direction, -1);
  for (let i = 0; i < 90 && !m.events.some(e => e.type === 'hit'); i++) step(m, dt, { guard: true, super: true }, {});
  const hit = m.events.find(e => e.type === 'hit');
  assert.equal(contact(hit)?.kind, 'super-riposte');
  assert.equal(contact(hit).direction, 1);
  assert.ok(paint(m).calls.some(([, value]) => value === '#fdb846'));
});

test('no VFX before contact, after expiry, on transit or outside combat; pause is frame exact', () => {
  const { m } = duel('heavy');
  const first = paint(m);
  assert.ok(pause(m, true));
  step(m, .2, {}, {});
  assert.deepEqual(paint(m), first);
  assert.ok(pause(m, false));
  const next = snapshot(m);
  assert.deepEqual(paint(next), first);
  const cold = JSON.parse(JSON.stringify(next));
  assert.equal(hash(cold), hash(next));
  assert.equal(paint(cold).count, 0);
  for (const patch of [{ tick: m.tick - 1 }, { round: m.round + 1 }, { phase: 'round-over' },
    { stageLinksV239: { passes: 1 } }, { stageLinksV239: { transit: {} } }])
    assert.equal(paint({ ...m, ...patch }).count, 0);
  for (let i = 0; i < 28; i++) step(m, dt, {}, {});
  assert.equal(paint(m).count, 0);
});

test('comfort mode keeps one small stationary shape and a gradual fade, with no sparks or glow', () => {
  const { m } = duel('parry'), options = { reducedMotion: true };
  const full = paint(m), start = paint(m, options);
  assert.equal(start.count, 1);
  assert.ok(!start.calls.some(([key]) => key === 'glow'));
  assert.ok(start.calls.length < full.calls.length / 2);
  for (let i = 0; i < 15; i++) step(m, dt, {}, {});
  const end = paint(m, options);
  const geometry = result => result.calls.filter(([key]) => key !== 'fill');
  const opacity = result => result.calls.find(([key]) => key === 'fill')[2];
  assert.deepEqual(geometry(end), geometry(start));
  assert.ok(opacity(end) < opacity(start));
});

test('replay rewind, seek, verification and detached snapshots reproduce the same drawing without changing tape data', () => {
  const m = create(config), recorder = record(m);
  const advance = (a = {}, b = {}) => {
    assert.ok(recorder.beforeStep(m, dt, a, b));
    step(m, dt, a, b);
    assert.ok(recorder.afterStep(m));
  };
  approach(m, advance);
  for (let i = 0; i < 40 && !m.events.some(contact); i++) advance({ heavy: true });
  const hit = m.tick;
  for (let i = 0; i < 5; i++) advance();
  const expected = paint(m);
  assert.equal(expected.count, 1);
  for (let i = 0; i < 40; i++) advance();
  const tape = recorder.finish(m), player = replay(JSON.parse(JSON.stringify(tape)));
  assert.ok(player.seek(hit + 5));
  assert.deepEqual(paint(player.getState()), expected);
  assert.ok(player.seek(hit - 1));
  assert.equal(paint(player.getState()).count, 0);
  assert.ok(player.step(6));
  assert.deepEqual(paint(player.getState()), expected);
  assert.ok(player.seek(tape.operations));
  assert.ok(player.getView().verified);
  assert.equal(paint(player.getState()).count, 0);
});

test('a lethal contact remains available to audio without freezing a sprite over a KO or round transition', () => {
  for (const roundsToWin of [1, 2]) {
    const m = create({ ...config, roundsToWin, rulesV119: { initialHp: 1 } });
    assert.equal(m.fighters[1].hp, 1);
    approach(m, a => step(m, dt, a, {}));
    for (let i = 0; i < 20 && m.phase === 'active'; i++) step(m, dt, { light: true }, {});
    assert.equal(m.phase, roundsToWin === 1 ? 'match-over' : 'round-over');
    assert.equal(contact(m.events.find(e => e.type === 'hit'))?.kind, 'light');
    assert.deepEqual(paint(m), { count: 0, calls: [] });
  }
});

test('native horde multi-target contacts stay in the log but paint only the most recent one', () => {
  const m = create({ playerId: 'warrior', activityV119: { branch: 'horde', id: 'xth224-colony-pressure' }, introSeconds: 0 });
  let simultaneous;
  while (!m.result && m.tick < 1800) {
    const [hero, ...enemies] = m.fighters;
    const target = enemies.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
    step(m, dt, { left: target?.x < hero.x, right: target?.x > hero.x, heavy: m.tick % 54 === 0, light: m.tick % 54 === 27 });
    simultaneous = m.events.filter(e => e.tick === m.tick && contact(e));
    if (simultaneous.length > 1) break;
  }
  assert.ok(simultaneous.length > 1);
  const latest = contact(simultaneous.at(-1));
  const painted = paint(m);
  assert.equal(painted.count, 1);
  assert.deepEqual(painted.calls[0], ['translate', latest.x, 450 - latest.y]);
  assert.equal(paint(snapshot(m), { reducedMotion: true }).count, 1);
});
