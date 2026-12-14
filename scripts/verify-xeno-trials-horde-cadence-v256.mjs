import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { beginXenoTrialsV96, checkpointXenoTrialsV186, createXenoTrialsProgressV96,
  normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { XENO_TRIALS_HORDE_CADENCE_V256 as programs, getXenoTrialsHordeCadenceV256 as view,
  advanceXenoTrialsHordeCadenceV256 as advance, drawXenoTrialsHordeCadenceV256 as draw } from '../src/xeno-trials-horde-cadence-v256.js';
import { XENO_TRIALS_HORDE_BOARD_V213 as board, getXenoTrialsHordeProtocolV180 } from '../src/xeno-trials-horde-v180.js';
import { getXenoTrialsHordeViewV180, getXenoTrialsHordeBriefingV180 } from '../src/xeno-trials-horde-ui-v180.js';
import { getXenoTrialsHordeGateV213, getXenoTrialsHordeMinigameV213 } from '../src/xeno-trials-horde-minigames-v213.js';
import { getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsProgramPageV186 } from '../src/xeno-trials-programs-v186.js';
import { getXenoTrialsReinforcementV201 } from '../src/xeno-trials-reinforcements-v201.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { autoTranslateV185 } from '../src/i18n-auto-v185.js';

const start = 'horde-cadence-start-v256', success = 'horde-cadence-v256', missed = 'horde-cadence-missed-v256';
const cues = m => m.events.filter(e => e.tick === m.tick && e.type.startsWith('horde-cadence'));
const step = (m, controls) => stepXenoTrialsMatchV96(m, XENO_TRIALS_STEP_V96, controls);
function ticket(id = programs[0].id) {
  const opened = beginXenoTrialsV96(createXenoTrialsProgressV96(), { playerId: 'warrior', activityV119: { branch: 'horde', id } });
  assert.ok(opened.applied);
  return { profile: opened.state, match: createXenoTrialsMatchV96({ ...opened.config, introSeconds: 0 }) };
}
function fight(m, cadence = 54) {
  const [player, ...enemies] = m.fighters;
  const nearest = enemies.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
  step(m, { left: nearest?.x < player.x, right: nearest?.x > player.x,
    heavy: m.tick % cadence === 0, light: m.tick % cadence === Math.floor(cadence / 2) });
}
function firstPair() {
  const run = ticket();
  while (run.match.tick < 1000 && !view(run.match)?.remaining) fight(run.match);
  assert.equal(view(run.match)?.remaining, 240);
  return run;
}
function reload(profile, match) {
  const saved = checkpointXenoTrialsV186(profile, match);
  assert.equal(saved.applied, true, saved.reason);
  const next = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(saved.state)));
  const resumed = restoreXenoTrialsHordeMatchV180(next.pending.checkpointV186.snapshot);
  assert.equal(resumed?.paused, true);
  assert.equal(view(resumed), null);
  setXenoTrialsPausedV96(resumed, false);
  assert.deepEqual(view(resumed), view(match));
  assert.equal(next.credits, profile.credits);
  return { profile: next, match: resumed };
}

test('three bilingual Cadence programs have nine distinct arrivals and eighty low-HP contacts on the real board', () => {
  assert.deepEqual(programs.map(p => p.id), ['xth256-dock-pulse', 'xth256-transfer-pulse', 'xth256-core-pulse']);
  assert.deepEqual(getXenoTrialsProgramPageV186(board, { kind: 'standard' }).entries.slice(0, 3), programs);
  assert.ok(!getXenoTrialsProgramPageV186(board, { kind: 'boss' }).entries.some(p => p.beatsV256));
  assert.equal(board.length, 94);
  assert.equal(new Set(board.map(p => p.id)).size, 94);
  assert.deepEqual(programs.map(p => p.totalEnemies), [24, 26, 30]);
  assert.deepEqual(programs.map(p => p.beatsV256), [4, 3, 2]);
  assert.equal(new Set(programs.flatMap(p => p.waves.map(w => w.gatesV256))).size, 9);
  try {
    for (const p of programs) {
      assert.equal(getXenoTrialsHordeProtocolV180(p.id), p);
      assert.equal(getXenoTrialsHordeMinigameV213(p.id), p);
      assert.equal(p.waves.length, 3);
      for (const w of p.waves) {
        assert.ok(w.hp >= 15 && w.hp <= 24);
        assert.ok(w.concurrent >= 4 && w.concurrent <= 8 && w.concurrent < w.total);
        assert.ok(w.opponentIds.every(id => getXenoTrialsFighterV96(id)));
        const opening = Array.from({ length: w.concurrent }, (_, i) => getXenoTrialsHordeGateV213(w, i).x);
        assert.equal(new Set(opening).size, opening.length);
      }
      const orders = () => getXenoTrialsHordeBriefingV180({ branch: 'horde', id: p.id }).orders;
      setLanguageV185('fr', { persist: false });
      const fr = p.title;
      assert.ok(orders().includes(p.beatsV256 + ' temps'));
      assert.match(orders(), /20 points d’endurance.*meneur.*souffle.*dalle.*purge/);
      setLanguageV185('en', { persist: false });
      assert.notEqual(p.title, fr);
      assert.ok(autoTranslateV185(orders()).includes(p.beatsV256 + ' beats'));
      assert.match(autoTranslateV185(orders()), /20 stamina.*leader.*airflow.*pad.*vents/);
    }
  } finally { setLanguageV185('fr', { persist: false }); }
});

for (const [index, program] of programs.entries()) {
  test(program.id + ' survives active and intermission saves, actual CPU waves and one settlement', () => {
    let { profile, match: m } = ticket(program.id);
    let pairs = 0, max = 0, starts = 0, misses = 0, simultaneous = 0, air = 0, purge = 0, pending = null;
    const traces = ['', '', ''], resumed = new Set();
    while (!m.result && m.tick < program.roundSeconds * 120) {
      const h = m.hordeV180;
      max = Math.max(max, h.alive);
      assert.ok(h.alive <= h.concurrent);
      for (const e of m.events) if (e.tick === m.tick) {
        if (e.type === 'horde-spawn-v180') {
          const w = program.waves[e.wave - 1];
          assert.equal(e.hp, w.hp);
          assert.equal(e.slotIndex, traces[e.wave - 1].length);
          traces[e.wave - 1] += e.gateV213 === 'left' ? 'L' : 'R';
        }
        if (e.type === 'horde-airflow-v255') air++;
        if (e.type === 'horde-purge-v253') purge++;
      }
      if (h.phase === 'intermission' && !resumed.has(h.wave)) {
        assert.equal(h.cadenceV256.openedTick, 0);
        const forecast = getXenoTrialsReinforcementV201(m);
        const w = program.waves[h.wave], first = w.gatesV256.slice(0, w.concurrent);
        assert.deepEqual(forecast.gateContactsV213, { left: first.split('L').length - 1, right: first.split('R').length - 1 });
        resumed.add(h.wave);
        ({ profile, match: m } = reload(profile, m));
      }
      const kills = m.hordeV180.totalKills;
      fight(m, index === 2 ? 65 : 54);
      const delta = m.hordeV180.totalKills - kills;
      for (const e of cues(m)) {
        assert.equal(e.beats, program.beatsV256);
        assert.equal(e.wave, m.hordeV180.wave);
        if (e.type === start) {
          starts++;
          assert.ok(delta > 0);
          assert.equal(e.endTick, m.tick + e.beats * 60);
          assert.equal(view(m).remaining, e.beats * 60);
          pending = e;
        } else if (e.type === success) {
          assert.ok(delta > 0 && e.kills <= delta + Number(!!pending));
          assert.ok(!pending || m.tick <= pending.endTick);
          if (!pending) simultaneous++;
          assert.ok(e.stamina > 0 && e.stamina <= 10 * e.kills);
          pairs += e.kills / 2;
          pending = null;
        } else {
          assert.equal(e.type, missed);
          assert.equal(pending?.endTick, m.tick);
          assert.equal(delta, 0);
          pending = null;
          misses++;
        }
      }
      if (m.hordeV180.phase === 'intermission') pending = null;
      assert.equal(m.hordeV180.cadenceV256.pairs, pairs);
      if (!m.result && cues(m).length) ({ profile, match: m } = reload(profile, m));
    }
    assert.equal(m.result?.winner, 'player');
    assert.equal(m.result.hordeV180.kills, program.totalEnemies);
    assert.deepEqual(traces, program.waves.map(w => w.gatesV256));
    assert.equal(max, index === 2 ? 8 : 6);
    assert.ok(starts > 0 && pairs > 0 && simultaneous > 0 && (index === 0 || misses > 0));
    assert.deepEqual([air, purge, resumed.size], [3, 1, 2]);
    assert.equal(view(m), null);
    assert.ok(getXenoTrialsHordeViewV180(m).phase.endsWith('PAIRES ' + pairs));
    const paid = settleXenoTrialsV96(profile, m.result);
    assert.equal(paid.receipt.credits, program.reward + 80);
    assert.equal(settleXenoTrialsV96(paid.state, m.result).applied, false);
    const saved = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(paid.state)));
    assert.deepEqual(saved.modesV119.hordeCleared, [program.id]);
  });
}

test('resuming an opening preserves its deadline, rejects extensions and remains deterministic at 30, 60 and 120 Hz', () => {
  const { profile, match } = firstPair();
  const { profile: saved, match: restored } = reload(profile, match);
  const active = restored.hordeV180.cadenceV256;
  assert.equal(active.openedTick, restored.tick);
  for (const invalid of [null, {}, { ...active, pairs: 1 }, { ...active, openedTick: restored.tick + 1 },
    { ...active, pairs: -1 }, { ...active, openedTick: .5 }, { ...active, bonus: 20 }]) {
    const forged = structuredClone(match);
    forged.hordeV180.cadenceV256 = invalid;
    assert.equal(restoreXenoTrialsHordeMatchV180(forged), null);
    assert.equal(checkpointXenoTrialsV186(profile, forged).applied, false);
  }
  const later = structuredClone(match);
  step(later, {});
  later.hordeV180.cadenceV256.openedTick++;
  assert.equal(checkpointXenoTrialsV186(saved, later).applied, false);
  const paused = structuredClone(restored);
  setXenoTrialsPausedV96(paused, true);
  const before = structuredClone(paused);
  for (let i = 0; i < 300; i++) step(paused, { heavy: true });
  assert.deepEqual(paused, before);
  const results = [30, 60, 120].map(hz => {
    const m = structuredClone(restored);
    for (let i = 0; i < hz * 2; i++) stepXenoTrialsMatchV96(m, 1 / hz, { guard: true });
    assert.equal(cues(m)[0]?.type, missed);
    assert.equal(view(m).phase, 'missed');
    assert.equal(m.hordeV180.cadenceV256.pairs, 0);
    return m;
  });
  assert.deepEqual(results[0], results[1]);
  assert.deepEqual(results[1], results[2]);
  reload(saved, results[0]);
});

test('the last beat is inclusive, a sweep is paired exactly once and the bonus stops at native capacity', () => {
  const { match } = firstPair();
  const player = match.fighters[0], state = match.hordeV180.cadenceV256;
  // Isolate the batch arithmetic at a boundary after a genuine first KO.
  const hp = player.hp, maximum = getXenoTrialsFighterV96(player.id).stamina;
  player.stamina = maximum - 7;
  match.tick += 240;
  match.hordeV180.waveKills += 4;
  const events = [], notify = (type, data) => events.push({ type, ...data });
  advance(match, 4, notify);
  assert.equal(player.hp, hp);
  assert.equal(player.stamina, maximum);
  assert.deepEqual(events.map(e => e.type), [success, start]);
  assert.equal(events[0].stamina, 7);
  assert.equal(events[0].kills, 4);
  assert.equal(state.pairs, 2);
  assert.equal(state.openedTick, match.tick);
  player.stamina = 0;
  match.events.push({ type: success, wave: 1, stamina: 80, tick: match.tick });
  advance(match, 0, assert.fail);
  assert.equal(player.stamina, 0);
  assert.equal(state.pairs, 2);
  match.tick += 241;
  match.hordeV180.waveKills++;
  advance(match, 1, notify);
  assert.equal(events.at(-1).type, missed);
  assert.equal(state.openedTick, 0);
  assert.equal(player.stamina, 0);
});

function paint(m, lang, reduced) {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
  draw(ctx, m, lang, reduced);
  return calls;
}

test('the bilingual beat strip is non-mutating, visually stable in reduced motion and silent outside Cadence', () => {
  const { match } = firstPair();
  const before = structuredClone(match);
  const labels = (m, lang) => paint(m, lang, false).filter(([k]) => k === 'fillText').map(([, text]) => text);
  assert.deepEqual(labels(match, 'fr'), ['CADENCE', 'ENCORE 1 · 2,0 s', 'PAIRES 0']);
  assert.deepEqual(labels(match, 'en'), ['CADENCE', '1 MORE · 2.0 s', 'PAIRS 0']);
  const later = { ...match, tick: match.tick + 1 };
  assert.deepEqual(paint(match, 'en', true), paint(later, 'en', true));
  assert.notDeepEqual(paint(match, 'en', false), paint(later, 'en', false));
  assert.deepEqual(getXenoTrialsHordeViewV180(later).announcement, getXenoTrialsHordeViewV180(match).announcement);
  for (const patch of [{ paused: true }, { result: {} }, { phase: 'intro' }, { coopV234: {} },
    { operationV188: {} }, { timeRemaining: 0 }, { presentation: { blocksSimulation: true } }])
    assert.deepEqual(paint({ ...match, ...patch }, 'fr', false), []);
  assert.deepEqual(match, before);
  for (const program of board.slice(programs.length)) {
    const other = createXenoTrialsMatchV96({ playerId: 'warrior', hordeV180: { protocolId: program.id }, introSeconds: 0 });
    assert.equal(other.hordeV180.cadenceV256, undefined);
    assert.equal(view(other), null);
    advance(other, 4, assert.fail);
  }
});
