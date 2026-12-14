import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { beginXenoTrialsV96, checkpointXenoTrialsV186, createXenoTrialsProgressV96,
  normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { advanceXenoTrialsHordeAirflowV255 as advance, getXenoTrialsHordeAirflowV255 as view,
  drawXenoTrialsHordeAirflowV255 as draw } from '../src/xeno-trials-horde-airflow-v255.js';
import { getXenoTrialsHordeViewV180, getXenoTrialsHordeBriefingV180 } from '../src/xeno-trials-horde-ui-v180.js';
import { getXenoTrialsHordeRelayV252 } from '../src/xeno-trials-horde-relay-v252.js';
import { getXenoTrialsHordeFormationV254 } from '../src/xeno-trials-horde-formation-v254.js';
import { getXenoTrialsHordePurgeV253 } from '../src/xeno-trials-horde-purge-v253.js';
import { XENO_TRIALS_HORDE_MINIGAMES_V213 as games } from '../src/xeno-trials-horde-minigames-v213.js';
import { XENO_TRIALS_HORDE_PROTOCOLS_V186 } from '../src/xeno-trials-horde-v180.js';
import { ARBITER_HORDE_PROTOCOLS_V191 } from '../src/xeno-arbiter-protocols-v191.js';
import { getXenoTrialsBodyGapV105 as gap, XENO_TRIALS_ARENA_V105 as arena } from '../src/xeno-trials-geometry-v105.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { autoTranslateV185 } from '../src/i18n-auto-v185.js';

const push = { guard: true }, pull = { guard: true, crouch: true };
const step = (m, controls) => stepXenoTrialsMatchV96(m, XENO_TRIALS_STEP_V96, controls);
const signals = m => m.events.filter(e => e.type.startsWith('horde-airflow'));
const gaps = m => m.fighters.slice(1).map(enemy => gap(m.fighters[0], enemy));
const run = (m, controls, ticks) => { for (let i = 0; i < ticks; i++) step(m, controls); };
const orders = m => getXenoTrialsHordeViewV180(m).announcement;

function open(id) {
  const ticket = beginXenoTrialsV96(createXenoTrialsProgressV96(), { playerId: 'warrior', activityV119: { branch: 'horde', id } });
  assert.ok(ticket.applied);
  return { state: ticket.state, match: createXenoTrialsMatchV96({ ...ticket.config, introSeconds: 0 }) };
}

function fight(m, cadence) {
  const [player, ...enemies] = m.fighters;
  const nearest = enemies.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
  step(m, { left: nearest?.x < player.x, right: nearest?.x > player.x,
    heavy: m.tick % cadence === 0, light: m.tick % cadence === Math.floor(cadence / 2) });
}

// Play to a real second wave. The first two troops can move when the field
// opens, but the third has already committed to its native special.
function colony() {
  const ticket = open('xth224-colony-pressure'), m = ticket.match;
  while (m.tick < 5000 && (m.hordeV180.wave !== 2 || !view(m))) fight(m, 54);
  assert.equal(view(m)?.phase, 'warning');
  assert.equal(view(m).remaining, 120);
  assert.equal(view(m).gate, 'right');
  return ticket;
}

function checkpoint(state, match) {
  const saved = checkpointXenoTrialsV186(state, match);
  assert.equal(saved.applied, true, saved.reason);
  const progress = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(saved.state)));
  const resumed = restoreXenoTrialsHordeMatchV180(progress.pending.checkpointV186.snapshot);
  assert.ok(resumed?.paused);
  run(resumed, pull, 10);
  assert.equal(resumed.tick, match.tick);
  assert.equal(view(resumed), null);
  setXenoTrialsPausedV96(resumed, false);
  assert.deepEqual(view(resumed), view(match));
  assert.equal(progress.credits, state.credits);
  return { progress, resumed };
}

test('the same colony checkpoint yields push, pull or neutral without overwriting an attack or charging a second reward', () => {
  const { state, match } = colony();
  const first = checkpoint(state, match);
  const high = first.resumed, low = structuredClone(high), neutral = structuredClone(high);
  const warning = orders(high);
  assert.match(warning, /Souffle imminent.*est/);
  for (const [m, input] of [[high, push], [low, pull], [neutral, {}]]) {
    run(m, input, 119);
    assert.equal(orders(m), warning);
    assert.equal(view(m).remaining, 1);
    assert.equal(signals(m).length, 1);
    step(m, input);
    assert.equal(view(m).remaining, 144);
    assert.equal(signals(m).length, 2);
  }
  assert.deepEqual([high, low, neutral].map(m => [view(m).mode, signals(m).at(-1).affected]),
    [['push', 2], ['pull', 2], ['neutral', 0]]);
  assert.equal(high.fighters[3].attack.kind, 'special');
  for (const m of [high, low]) {
    assert.deepEqual(m.fighters.map(f => f.hp), neutral.fighters.map(f => f.hp));
    assert.deepEqual(m.fighters[3], neutral.fighters[3]);
    assert.deepEqual(m.projectiles, neutral.projectiles);
  }
  assert.ok(gaps(high).slice(0, 2).every((x, i) => Math.abs(x - gaps(neutral)[i] - 4) < 1e-8));
  assert.ok(gaps(low).slice(0, 2).every((x, i) => Math.abs(x - gaps(neutral)[i] + 3) < 1e-8));
  run(high, push, 72);
  run(low, pull, 72);
  assert.ok(gaps(high)[1] - gaps(low)[1] > 100);
  const next = checkpoint(first.progress, high);
  run(high, pull, 72);
  run(next.resumed, pull, 72);
  assert.equal(view(high), null);
  assert.deepEqual(high.fighters, next.resumed.fighters);
  assert.deepEqual(high.events, next.resumed.events);
  assert.equal(signals(high).length, 2);
  const m = next.resumed;
  while (!m.result && m.tick < 12000) fight(m, 54);
  assert.equal(m.result?.winner, 'player');
  const payment = settleXenoTrialsV96(next.progress, m.result);
  assert.equal(payment.receipt.credits, games.find(g => g.id === m.hordeV180.protocolId).reward + 80);
  assert.equal(settleXenoTrialsV96(payment.state, m.result).applied, false);
});

test('guard changes apply immediately, pause gates held inputs, and the airflow has no independent clock', () => {
  const { match } = colony();
  run(match, push, 120);
  const active = orders(match);
  assert.match(active, /Souffle actif/);
  step(match, pull);
  assert.ok(match.fighters[0].stun > 0);
  assert.equal(view(match).mode, 'neutral');
  run(match, push, 15);
  step(match, pull);
  assert.equal(view(match).mode, 'pull');
  assert.equal(orders(match), active);
  step(match, {});
  assert.equal(view(match).mode, 'neutral');
  step(match, push);
  assert.equal(view(match).mode, 'push');
  setXenoTrialsPausedV96(match, true);
  const paused = structuredClone(match);
  run(match, push, 30);
  assert.deepEqual(match, paused);
  setXenoTrialsPausedV96(match, false);
  step(match, push);
  assert.equal(view(match).mode, 'neutral');
  step(match, {});
  step(match, pull);
  assert.equal(view(match).mode, 'pull');
  const states = [30, 60, 120].map(hz => {
    const m = structuredClone(match);
    for (let i = 0; i < hz; i++) stepXenoTrialsMatchV96(m, 1 / hz, i < hz / 2 ? push : pull);
    return m;
  });
  assert.deepEqual(states[0], states[1]);
  assert.deepEqual(states[1], states[2]);
  assert.equal(signals(states[0]).length, 2);
});

test('the last real reserve gate drives 35 warnings and 35 openings, all eleven CPU victories and single ticket settlements', () => {
  const cadences = [180, 180, 105, 65, 54, 65, 65, 54, 54, 65, 65];
  const warnings = new Set(), openings = new Set(), gates = new Set();
  for (const [index, game] of games.entries()) {
    const { match: m, state } = open(game.id);
    let latest;
    while (!m.result && m.tick < game.roundSeconds * 120) {
      fight(m, cadences[index]);
      for (const event of m.events) {
        if (event.tick !== m.tick) continue;
        if (event.type === 'horde-spawn-v180') latest = event;
        if (!event.type.startsWith('horde-airflow')) continue;
        const key = game.id + '-' + event.wave;
        const set = event.type === 'horde-airflow-warning-v255' ? warnings : openings;
        assert.ok(!set.has(key));
        set.add(key);
        assert.equal(event.wave, latest.wave);
        assert.equal(event.gate, latest.gateV213);
        assert.equal(latest.slotIndex, game.waves[event.wave - 1].total - 1);
        assert.equal(event.tick, event.activationTick - (set === warnings ? 120 : 0));
        assert.equal(event.endTick - event.activationTick, 144);
        assert.ok(event.activationTick >= latest.tick + 240);
        if (set === openings) assert.deepEqual([event.mode, event.affected], ['neutral', 0]);
        gates.add(event.gate);
      }
      if (view(m)) {
        assert.equal(getXenoTrialsHordeRelayV252(m), null);
        assert.equal(getXenoTrialsHordeFormationV254(m), null);
        assert.equal(getXenoTrialsHordePurgeV253(m), null);
      }
    }
    assert.equal(m.result?.winner, 'player', game.id);
    assert.equal(m.result.hordeV180.kills, game.totalEnemies);
    const paid = settleXenoTrialsV96(state, m.result);
    assert.equal(paid.receipt.credits, game.reward + 80);
    assert.equal(settleXenoTrialsV96(paid.state, m.result).applied, false);
  }
  assert.equal(warnings.size, 35);
  assert.deepEqual(openings, warnings);
  assert.deepEqual(gates, new Set(['left', 'right']));
});

test('airflow respects the stronger flank, range, clearance, walls and protected movement states', () => {
  const { match } = colony();
  run(match, push, 120);
  // Isolate a pair at known body gaps for boundary checks.
  const [operator, soldier] = match.fighters;
  function pair(side, distance, low = false, patch = {}, operatorX = 500) {
    const player = { ...operator, x: operatorX, movesetV207: { low } };
    const enemy = { ...soldier, x: player.x + side * 300, facing: -side, ...patch };
    enemy.x += side * (distance - gap(player, enemy));
    const start = enemy.x;
    let receipt;
    advance({ ...match, fighters: [player, enemy] }, (_, event) => { receipt = event; });
    const delta = enemy.x - start;
    assert.equal(receipt.affected, Number(delta !== 0));
    assert.equal(player.x, operatorX);
    return delta;
  }
  assert.equal(pair(1, 100), 4);
  assert.equal(pair(-1, 100), -3);
  assert.equal(pair(1, 100, true), -3);
  assert.equal(pair(-1, 100, true), 2);
  for (const side of [-1, 1]) {
    assert.ok(Math.abs(pair(side, 43, true) + side) < 1e-8);
    assert.ok(Math.abs(pair(side, 619) - side) < 1e-8);
    assert.equal(pair(side, 25, true), 0);
    assert.equal(pair(side, 621, true), 0);
    assert.equal(pair(side, 621), 0);
    for (const patch of [{ enemyRankV186: 'boss' }, { hp: 0 }, { y: 3 }, { attack: {} }, { stun: .1 },
      { groundRecoveryV211: {} }, { movesetV207: { evade: {} } }, { side: 'player' }]) {
      assert.equal(pair(side, 200, true, patch), 0);
      assert.equal(pair(side, 200, false, patch), 0);
    }
    const edge = side > 0 ? arena.right : arena.left, x = edge - side * 301;
    const wallGap = gap({ ...operator, x }, { ...soldier, x: edge - side, facing: -side });
    assert.equal(pair(side, wallGap, false, {}, x), side);
  }
  for (const patch of [{ y: 1 }, { stun: .2 }, { attack: {} }, { groundRecoveryV211: {} },
    { movesetV207: { evade: {} } }, { rearmControls: { guard: true } }]) {
    assert.equal(view({ ...match, fighters: [{ ...operator, ...patch }, soldier] }).mode, 'neutral');
  }
  // A receipt cannot keep the vent running, even if it claims a later end.
  match.tick = view(match).endTick;
  match.events.push({ ...signals(match).at(-1), endTick: match.tick + 100 });
  const before = structuredClone(match);
  advance(match, assert.fail);
  assert.equal(view(match), null);
  assert.deepEqual(match, before);
});

function paint(match, zoom, language, reducedMotion) {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
  const camera = { translateX: 500 - match.fighters[0].x * zoom, zoom, floor: 450 };
  draw(ctx, match, camera, language, reducedMotion);
  return calls;
}

test('the console follows both body edges, stays below the feet and honours reduced motion at both camera limits', () => {
  const { match } = colony();
  assert.match(paint(match, 1, 'fr').find(([name]) => name === 'fillText')[1], /SOUFFLE DANS 1,0 s/);
  run(match, push, 160);
  run(match, pull, 26);
  assert.equal(view(match).mode, 'pull');
  const before = structuredClone(match);
  for (const zoom of [.38, 1.6]) {
    const calls = paint(match, zoom, 'en', true);
    assert.deepEqual(calls[0], ['save']);
    assert.deepEqual(calls.at(-1), ['restore']);
    const labels = calls.filter(([command]) => command === 'fillText').map(([, label]) => label);
    assert.deepEqual(labels, ['AIRFLOW 0.7 s', 'BOOST · EAST', 'HIGH GUARD · PUSH', 'LOW GUARD · PULL']);
    for (const [, x, y, w, h] of calls.filter(([name]) => name === 'fillRect')) {
      assert.ok(x >= 16 && x <= 984 && x + w >= 16 && x + w <= 984 && y > arena.floor && y + h <= 540);
    }
    const origins = calls.filter(([name, , , width, h]) => name === 'fillRect' && Math.abs(width) > 3 && h === 19);
    assert.equal(origins.length, 2);
    for (const [index, side] of ['left', 'right'].entries()) {
      assert.ok(Math.abs(origins[index][1] - 500 - (view(match)[side] - match.fighters[0].x) * zoom) < 1e-8);
    }
    for (const x of [arena.left, arena.right]) {
      const atWall = { ...match, fighters: [{ ...match.fighters[0], x }] };
      const lanes = paint(atWall, zoom, 'fr', true).filter(([name, , , w, h]) => name === 'fillRect' && Math.abs(w) > 3 && h === 19);
      assert.equal(lanes.length, 1);
      assert.equal(Math.sign(lanes[0][3]), x === arena.left ? 1 : -1);
    }
    const arrows = plan => plan.filter(([name]) => name === 'moveTo');
    const next = { ...match, tick: match.tick + 1 };
    assert.deepEqual(arrows(calls), arrows(paint(next, zoom, 'en', true)));
    assert.notDeepEqual(arrows(paint(match, zoom, 'en', false)), arrows(paint(next, zoom, 'en', false)));
  }
  assert.deepEqual(match, before);
});

test('localized orders and simulation exclude historical waves, operations, coop and inactive play', () => {
  const { match } = colony();
  for (const { id } of [...XENO_TRIALS_HORDE_PROTOCOLS_V186, ...ARBITER_HORDE_PROTOCOLS_V191]) {
    assert.equal(view({ ...match, hordeV180: { ...match.hordeV180, protocolId: id } }), null);
    assert.doesNotMatch(getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders, /souffle/i);
  }
  for (const other of [{ paused: true }, { coopV234: {} }, { operationV188: {} }, { phase: 'intro' },
    { timeRemaining: 0 }, { result: {} }, { hordeV180: null }, { hordeV180: { ...match.hordeV180, remaining: 1 } }]) {
    const m = { ...match, ...other };
    assert.equal(view(m), null);
    assert.deepEqual(paint(m, 1, 'en'), []);
    advance(m, assert.fail);
  }
  assert.equal(view({ ...match, presentation: { blocksSimulation: true } }), null);
  try {
    for (const { id } of games) {
      const briefing = () => getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders;
      setLanguageV185('fr', { persist: false });
      assert.match(briefing(), /garde haute repousse.*garde basse les attire/);
      setLanguageV185('en', { persist: false });
      assert.match(autoTranslateV185(briefing()), /high guard pushes.*Low guard draws/);
      assert.match(autoTranslateV185(orders(match)), /Airflow incoming.*EAST.*High guard pushes, low guard pulls/);
    }
  } finally { setLanguageV185('fr', { persist: false }); }
});
