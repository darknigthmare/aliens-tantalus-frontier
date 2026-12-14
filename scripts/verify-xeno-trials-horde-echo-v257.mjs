import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { beginXenoTrialsV96, checkpointXenoTrialsV186, createXenoTrialsProgressV96,
  normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_HORDE_ECHO_V257 as programs, getXenoTrialsHordeEchoV257 as view,
  advanceXenoTrialsHordeEchoV257 as advance, drawXenoTrialsHordeEchoV257 as draw } from '../src/xeno-trials-horde-echo-v257.js';
import { XENO_TRIALS_HORDE_BOARD_V213 as previous, XENO_TRIALS_HORDE_BOARD_V257 as board,
  getXenoTrialsHordeProtocolV180 } from '../src/xeno-trials-horde-v180.js';
import { getXenoTrialsHordeBriefingV180, getXenoTrialsHordeViewV180 } from '../src/xeno-trials-horde-ui-v180.js';
import { getXenoTrialsHordeAirflowV255 } from '../src/xeno-trials-horde-airflow-v255.js';
import { getXenoTrialsHordeRelayV252 } from '../src/xeno-trials-horde-relay-v252.js';
import { getXenoTrialsHordePurgeV253 } from '../src/xeno-trials-horde-purge-v253.js';
import { getXenoTrialsHordeFormationV254 } from '../src/xeno-trials-horde-formation-v254.js';
import { getXenoTrialsHordeCadenceV256 } from '../src/xeno-trials-horde-cadence-v256.js';
import { getXenoTrialsProgramPageV186 } from '../src/xeno-trials-programs-v186.js';
import { getXenoTrialsHordeGateV213 } from '../src/xeno-trials-horde-minigames-v213.js';
import { getXenoTrialsReinforcementV201 } from '../src/xeno-trials-reinforcements-v201.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { autoTranslateV185 } from '../src/i18n-auto-v185.js';

const warning = 'horde-echo-warning-v257', opening = 'horde-echo-open-v257', pulse = 'horde-echo-v257';
const shot = 'horde-echo-intercept-v257';
const step = (m, input) => stepXenoTrialsMatchV96(m, XENO_TRIALS_STEP_V96, input);
function ticket(index = 0, introSeconds = 0) {
  const opened = beginXenoTrialsV96(createXenoTrialsProgressV96(), {
    playerId: 'warrior', activityV119: { branch: 'horde', id: programs[index].id } });
  assert.equal(opened.applied, true);
  return { profile: opened.state, match: createXenoTrialsMatchV96({ ...opened.config, introSeconds }) };
}

// Direction and attack buttons only. Aim ahead of the moving strip, then
// turn to face the nearest survivor after charging the receiver.
function fight(m, cadence = 54, lead = 450) {
  const [p, ...enemies] = m.fighters;
  const first = enemies.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  const scan = view(m), steer = scan?.remaining && scan.progress < 1;
  const target = steer ? scan.x + (scan.side === 'right' ? 1 : -1) * (scan.phase === 'return' ? 0 : lead) : first?.x;
  const slack = steer ? 10 : 0;
  step(m, { left: target < p.x - slack, right: target > p.x + slack, heavy: m.tick % cadence === 0,
    light: m.tick % cadence === Math.floor(cadence / 2) });
}

function resume(profile, match) {
  const save = checkpointXenoTrialsV186(profile, match);
  assert.equal(save.applied, true, match.tick + ': ' + save.reason);
  const next = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(save.state)));
  const restored = restoreXenoTrialsHordeMatchV180(next.pending.checkpointV186.snapshot);
  assert.equal(restored?.paused, true);
  assert.equal(view(restored), null);
  assert.equal(next.credits, profile.credits);
  setXenoTrialsPausedV96(restored, false);
  assert.deepEqual(view(restored), view(match));
  assert.deepEqual(restored.hordeV180, match.hordeV180);
  return { profile: next, match: restored };
}

test('three bilingual survival entries follow Cadence on page one and preserve all 94 previous dossiers', () => {
  assert.deepEqual(board, [...previous.slice(0, 3), ...programs, ...previous.slice(3)]);
  assert.deepEqual(getXenoTrialsProgramPageV186(board).entries.slice(3, 6), programs);
  assert.deepEqual(board.slice(0, 3).map(p => p.beatsV256), [4, 3, 2]);
  assert.equal(new Set(board.map(p => p.id)).size, 97);
  assert.deepEqual(programs.map(p => p.totalEnemies), [24, 26, 30]);
  assert.deepEqual(programs.map(p => p.stageId), ['xt179-bridge', 'xt179-archives', 'xt179-ship-extraction']);
  try {
    for (const p of programs) {
      assert.equal(getXenoTrialsHordeProtocolV180(p.id), p);
      assert.equal(p.waves.length, 3);
      for (const wave of p.waves) {
        const xs = Array.from({ length: wave.concurrent }, (_, i) => getXenoTrialsHordeGateV213(wave, i).x);
        assert.equal(new Set(xs).size, wave.concurrent);
        assert.ok(wave.hp >= 15 && wave.hp <= 21 && wave.concurrent <= 8);
      }
      const orders = () => getXenoTrialsHordeBriefingV180({ branch: 'horde', id: p.id }).orders;
      setLanguageV185('fr', { persist: false });
      assert.match(p.title, /^ÉCHO/);
      assert.match(orders(), /2,5 s.*moitié.*intercepte.*24.*sautez.*12/);
      assert.doesNotMatch(orders(), /dalle|purge|paire|meneur/);
      setLanguageV185('en', { persist: false });
      assert.match(p.title, /^ECHO/);
      const { match } = ticket(programs.indexOf(p));
      step(match, {});
      assert.match(getXenoTrialsHordeViewV180(match).announcement, /BOTH AIRLOCKS. Wave 1 of 3.*BEACON MOVING/);
      const final = { ...match, phase: 'match-over', result: { winner: 'player' } };
      assert.equal(getXenoTrialsHordeViewV180(final).phase, 'SECTOR SECURED · LOCKS 0');
      assert.match(autoTranslateV185(orders()), /2.5 seconds.*halves.*shots.*24.*jump.*12/);
    }
  } finally { setLanguageV185('fr', { persist: false }); }
});

const plans = [
  [[54, 450], [54, 450], [54, 450]],
  [[54, 450], [54, 160], [54, 450]],
  [[105, 450], [65, 120], [65, 120]]
];
for (const [index, program] of programs.entries()) {
  test(program.id + ' wins with all three locks, bounded live crowds and authentic repeated checkpoint recovery', () => {
    let { profile, match: m } = ticket(index);
    const lanes = ['', '', ''], warnings = [], locks = [], opens = [], pauses = [];
    let shots = 0, max = 0, contested = false;
    while (!m.result && m.tick < program.roundSeconds * 120) {
      const h = m.hordeV180, v = view(m);
      let save = false;
      assert.ok(h.alive <= h.concurrent);
      max = Math.max(max, h.alive);
      if (v) {
        assert.ok(v.x - v.radius >= -800 && v.x + v.radius <= 1800);
        assert.ok(v.progress >= 0 && v.progress <= 1);
        assert.equal(getXenoTrialsHordeRelayV252(m), null);
        assert.equal(getXenoTrialsHordePurgeV253(m), null);
        assert.equal(getXenoTrialsHordeFormationV254(m), null);
        assert.equal(getXenoTrialsHordeAirflowV255(m), null);
        assert.equal(getXenoTrialsHordeCadenceV256(m), null);
        if (v.age === 260 || v.age === 479) save = true;
        if (h.echoV257.contested) contested = true;
      }
      for (const e of m.events) if (e.tick === m.tick) {
        if (e.type === 'horde-spawn-v180') {
          assert.equal(e.hp, program.waves[e.wave - 1].hp);
          lanes[e.wave - 1] += e.gateV213 === 'left' ? 'L' : 'R';
        }
        if (e.type === warning) {
          assert.equal(e.wave, warnings.length + 1);
          assert.equal(v.phase, 'warning');
          assert.equal(v.x, e.x);
          assert.equal(e.startTick - m.tick, 180);
          assert.equal(e.endTick - e.startTick, 300);
          assert.ok(Math.abs(m.fighters[0].x - e.x) <= 200);
          warnings.push(e);
          save = true;
        }
        if (e.type === opening) {
          assert.equal(v.phase, 'scan');
          assert.equal(e.tick, warnings.at(-1).startTick);
          assert.equal(e.x, warnings.at(-1).x);
          assert.equal(e.side, warnings.at(-1).side);
          opens.push(e.wave);
          save = true;
        }
        if (e.type === shot) {
          assert.ok(e.count >= 1);
          assert.equal(v.progress, 1);
          assert.ok(m.projectiles.every(p => p.owner !== 'opponent' || Math.abs(p.x - e.x) > v.radius));
          shots += e.count;
        }
        if (e.type === pulse) {
          assert.equal(e.tick, warnings.at(-1).endTick);
          assert.equal(e.x, v.destination);
          assert.equal(e.x, warnings.at(-1).x + (e.side === 'right' ? 1 : -1) * program.echoV257.distance);
          assert.equal(e.outcome, 'locked');
          assert.equal(v.phase, 'locked');
          assert.ok(e.stamina >= 0 && e.stamina <= 24);
          assert.ok(e.held * 2 - h.echoV257.contested >= v.target);
          locks.push(e.wave);
          assert.deepEqual(h.echoV257.locks, locks);
          save = true;
        }
      }
      if (h.phase === 'intermission' && !pauses.includes(h.wave)) {
        const cue = getXenoTrialsReinforcementV201(m);
        assert.equal(cue.wave, h.wave + 1);
        assert.equal(view(m), null);
        assert.equal(h.echoV257.held, 0);
        assert.equal(h.echoV257.anchor, null);
        pauses.push(h.wave);
        save = true;
      }
      if (save) ({ profile, match: m } = resume(profile, m));
      fight(m, ...plans[index][h.wave - 1]);
    }
    assert.equal(m.result?.winner, 'player');
    assert.equal(m.result.hordeV180.kills, program.totalEnemies);
    assert.deepEqual(lanes, program.waves.map(w => w.gatesV256));
    assert.equal(max, index === 2 ? 8 : 6);
    assert.deepEqual(locks, [1, 2, 3]);
    assert.deepEqual(opens, locks);
    assert.deepEqual(pauses, [1, 2]);
    assert.equal(contested, true);
    if (index) assert.ok(shots > 0, 'native hostile projectile intercepted');
    assert.match(getXenoTrialsHordeViewV180(m).phase, /VERROUS 3/);
    const paid = settleXenoTrialsV96(profile, m.result);
    assert.equal(paid.receipt.credits, program.reward + 80);
    assert.equal(settleXenoTrialsV96(paid.state, m.result).applied, false);
    const kept = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(paid.state)));
    assert.deepEqual(kept.modesV119.hordeCleared, [program.id]);
  });
}

test('one genuine archive save permits a late jump or a bounded drain, and the missed lock never blocks victory', () => {
  let { profile, match: m } = ticket(1);
  while (m.tick < 4000 && !(m.hordeV180.wave === 2 && view(m)?.age === 360)) fight(m);
  const { destination } = view(m);
  const save = resume(profile, m);
  const jumped = save.match;
  for (const match of [m, jumped]) {
    for (let ticks = 120; ticks > 0; ticks--) {
      const p = match.fighters[0];
      step(match, { left: p.x > destination + 4, right: p.x < destination - 4, jump: match === jumped && ticks === 12 });
      if (ticks === 60) assert.equal(view(match).phase, 'return');
    }
    assert.ok(Math.abs(match.fighters[0].x - destination) <= view(match).radius);
    assert.equal(match.events.at(-1).type, pulse);
    assert.deepEqual(match.hordeV180.echoV257.locks, [1]);
  }
  assert.ok(jumped.fighters[0].y > 0);
  assert.equal(view(jumped).phase, 'evaded');
  assert.equal(jumped.events.at(-1).stamina, 0);
  assert.equal(view(m).phase, 'drained');
  assert.equal(m.events.at(-1).stamina, -12);
  assert.equal(m.fighters[0].hp, jumped.fighters[0].hp);
  while (!m.result && m.tick < 20000) fight(m);
  assert.equal(m.result?.winner, 'player');
  assert.ok(m.hordeV180.echoV257.locks.length < 3);
  assert.equal(settleXenoTrialsV96(profile, m.result).applied, true);
});

test('intro, pause, recharge rate and forward-only recovery resist forged progress or events at every refresh rate', () => {
  const { profile, match } = ticket(0, .8);
  assert.equal(view(match), null);
  const start = resume(profile, match);
  while (match.phase !== 'active') step(match, {});
  assert.equal(view(match), null);
  step(match, {});
  assert.equal(view(match).age, 0);
  while (view(match).age < 226) step(match, {});
  const saved = resume(start.profile, match);
  const state = match.hordeV180.echoV257;
  assert.ok(state.held > 0);
  for (const patch of [null, {}, { ...state, held: 49 }, { ...state, anchor: -100 },
    { ...state, contested: state.held + 1 }, { ...state, locks: [1] }, { ...state, bonus: 24 }]) {
    const forged = structuredClone(match);
    forged.hordeV180.echoV257 = patch;
    assert.equal(restoreXenoTrialsHordeMatchV180(forged), null);
    assert.equal(checkpointXenoTrialsV186(profile, forged).applied, false);
  }
  const rollback = structuredClone(match);
  step(rollback, {});
  rollback.hordeV180.echoV257.held -= 3;
  assert.equal(checkpointXenoTrialsV186(saved.profile, rollback).applied, false);
  const paused = structuredClone(match);
  setXenoTrialsPausedV96(paused, true);
  const before = structuredClone(paused);
  for (let i = 0; i < 310; i++) step(paused, { right: true });
  assert.deepEqual(paused, before);
  assert.equal(view(paused), null);
  const states = [30, 60, 120].map(hz => {
    const m = structuredClone(saved.match);
    for (let i = 0; i < hz * 3; i++) stepXenoTrialsMatchV96(m, 1 / hz, { guard: true });
    return m;
  });
  assert.deepEqual(states[0], states[1]);
  assert.deepEqual(states[1], states[2]);
  const finished = states[0];
  assert.equal(finished.events.filter(e => e.type === pulse).length, 1);
  const after = resume(saved.profile, finished);
  const beforeForgery = after.match.fighters[0].stamina;
  after.match.events.push({ type: pulse, wave: 1, tick: after.match.tick, outcome: 'locked', stamina: 24 });
  advance(after.match, assert.fail);
  assert.equal(after.match.fighters[0].stamina, beforeForgery);
  assert.deepEqual(after.match.hordeV180.echoV257.locks, finished.hordeV180.echoV257.locks);
});

function paint(m, language, zoom, reducedMotion) {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
  const camera = { translateX: 500 - m.fighters[0].x * zoom, zoom, floor: 450 };
  draw(ctx, m, camera, language, reducedMotion);
  return calls;
}

test('the strip and pointer follow world positions, reduced motion keeps the forecast stable and the shield expires', () => {
  const { match: m } = ticket();
  step(m, {});
  const initial = structuredClone(m);
  const header = language => paint(m, language, .38, true).filter(([c]) => c === 'fillText').map(([, text]) => text);
  assert.deepEqual(header('fr'), ['ÉCHO 0%', 'BALISE VERS L’EST', '1,5 s']);
  assert.deepEqual(header('en'), ['ECHO 0%', 'BEACON MOVING EAST', '1.5 s']);
  const next = structuredClone(initial);
  step(next, {});
  assert.deepEqual(getXenoTrialsHordeViewV180(m).announcement, getXenoTrialsHordeViewV180(next).announcement);
  assert.deepEqual(paint(m, 'fr', .38, true), paint(next, 'fr', .38, true));
  assert.notDeepEqual(paint(m, 'fr', .38, false), paint(next, 'fr', .38, false));
  for (const zoom of [.38, 1.6]) {
    const calls = paint(m, 'en', zoom, true);
    const [, x, y, width] = calls.find(([name, , , w, h]) => name === 'fillRect' && w !== 968 && h === 24);
    assert.equal(y, 456);
    assert.ok(Math.abs(x - (500 - view(m).radius * zoom)) < 1e-8);
    assert.ok(Math.abs(width - 2 * view(m).radius * zoom) < 1e-8);
    assert.ok(calls.some(([name, x, y]) => name === 'moveTo' && x === 500 && y === 469));
    assert.deepEqual(calls[0], ['save']);
    assert.deepEqual(calls.at(-1), ['restore']);
  }
  assert.deepEqual(m, initial);
  for (const override of [{ phase: 'intro' }, { paused: true }, { result: {} }, { operationV188: {} },
    { coopV234: {} }, { timeRemaining: 0 }, { presentation: { blocksSimulation: true } }])
    assert.deepEqual(paint({ ...m, ...override }, 'en', 1, true), []);
  const { match } = ticket();
  while (match.tick < 481) fight(match);
  assert.equal(view(match).phase, 'locked');
  assert.ok(paint(match, 'fr', 1, false).some(([name, , y, , height]) => name === 'fillRect' && y === 360 && height === 90));
  while (match.tick < 601) fight(match);
  assert.equal(view(match), null);
  assert.deepEqual(paint(match, 'fr', 1, false), []);
});

test('only ground presence earns samples, multiple intruders halve the rate once and the field spares friendly or distant shots', () => {
  const { match } = ticket();
  while (match.tick < 181) fight(match);
  const { x, radius } = view(match);
  // Boundary fixtures reuse an active native wave and its actual moving strip.
  for (const [patch, expected] of [[{ x: x + radius }, 2], [{ x: x - radius - 1 }, 0],
    [{ y: 1 }, 0], [{ stun: .1 }, 0], [{ movesetV207: { evade: {} } }, 0]]) {
    const probe = structuredClone(match);
    Object.assign(probe.fighters[0], { x, y: 0, stun: 0 }, patch);
    for (const enemy of probe.fighters.slice(1)) enemy.x = x + radius + 20;
    const old = probe.hordeV180.echoV257.held;
    advance(probe, () => {});
    assert.equal(2 * (probe.hordeV180.echoV257.held - old), expected);
  }
  const contested = structuredClone(match);
  for (const actor of contested.fighters) Object.assign(actor, { x, y: 0, stun: 0 });
  const prior = { ...contested.hordeV180.echoV257 };
  advance(contested, () => {});
  assert.equal(contested.hordeV180.echoV257.held, prior.held + 1);
  assert.equal(contested.hordeV180.echoV257.contested, prior.contested + 1);
  while (match.tick < 481) fight(match);
  const scan = view(match), player = match.fighters[0], stamina = player.stamina;
  const friendly = { owner: 'player', x: scan.x }, far = { owner: 'opponent', x: scan.x + radius + 1 };
  match.projectiles = [friendly, far, { owner: 'opponent', x: scan.x - radius }];
  const log = [];
  advance(match, (type, data) => log.push({ type, ...data }));
  assert.deepEqual(match.projectiles, [friendly, far]);
  assert.deepEqual(log, [{ type: shot, wave: 1, x: scan.x, count: 1 }]);
  assert.equal(player.stamina, stamina);
  assert.deepEqual(match.hordeV180.echoV257.locks, [1]);
});

test('an unattended beacon never wins the encounter and legacy protocols do not accept Echo fields', () => {
  const { match, profile } = ticket(0);
  while (!match.result && match.tick < 22000) step(match, {});
  assert.equal(match.result?.winner, 'opponent');
  const lost = settleXenoTrialsV96(profile, match.result);
  assert.equal(lost.applied, true);
  assert.equal(lost.state.modesV119.hordeCleared.includes(programs[0].id), false);
  for (const protocol of previous) {
    const other = createXenoTrialsMatchV96({ playerId: 'warrior', hordeV180: { protocolId: protocol.id }, introSeconds: 0 });
    assert.equal(other.hordeV180.echoV257, undefined);
    assert.equal(view(other), null);
    advance(other, assert.fail);
    other.hordeV180.echoV257 = { anchor: 500, locks: [1], held: 300, contested: 0 };
    assert.equal(restoreXenoTrialsHordeMatchV180(other), null);
  }
});
