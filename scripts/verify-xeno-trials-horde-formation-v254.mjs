import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { beginXenoTrialsV96, checkpointXenoTrialsV186, createXenoTrialsProgressV96,
  normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsHordeViewV180, getXenoTrialsHordeBriefingV180 } from '../src/xeno-trials-horde-ui-v180.js';
import { drawXenoTrialsHordeFormationV254 as draw, getXenoTrialsHordeFormationV254 as formation } from '../src/xeno-trials-horde-formation-v254.js';
import { XENO_TRIALS_HORDE_MINIGAMES_V213 as games, getXenoTrialsHordeGateV213 } from '../src/xeno-trials-horde-minigames-v213.js';
import { XENO_TRIALS_HORDE_PROTOCOLS_V186 } from '../src/xeno-trials-horde-v180.js';
import { ARBITER_HORDE_PROTOCOLS_V191 } from '../src/xeno-arbiter-protocols-v191.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { autoTranslateV185 } from '../src/i18n-auto-v185.js';

const step = (match, input = {}) => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input);
const receipts = match => match.events.filter(event => event.type === 'horde-formation-v254');
const dock = 'xth213-dock-crossfire';

function open(id = dock) {
  const ticket = beginXenoTrialsV96(createXenoTrialsProgressV96(), { playerId: 'warrior', activityV119: { branch: 'horde', id } });
  assert.ok(ticket.applied);
  return { state: ticket.state, match: createXenoTrialsMatchV96({ ...ticket.config, introSeconds: 0 }) };
}

function fight(match, cadence, { east = false, jump = null, delay = 0 } = {}) {
  const [hero, ...contacts] = match.fighters;
  const nearest = contacts.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
  step(match, { right: east || nearest?.x > hero.x, left: !east && nearest?.x < hero.x, jump: match.tick === jump,
    heavy: match.tick >= delay && (match.tick - delay) % cadence === 0,
    light: !delay && match.tick % cadence === Math.floor(cadence / 2) });
}

function checkpoint(state, match) {
  const saved = checkpointXenoTrialsV186(state, match);
  assert.equal(saved.applied, true, saved.reason);
  const progress = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(saved.state)));
  const resumed = restoreXenoTrialsHordeMatchV180(progress.pending.checkpointV186.snapshot);
  assert.ok(resumed?.paused);
  assert.equal(formation(resumed), null);
  step(resumed, { heavy: true });
  assert.equal(resumed.tick, match.tick);
  setXenoTrialsPausedV96(resumed, false);
  assert.deepEqual(formation(resumed), formation(match));
  assert.equal(progress.credits, state.credits);
  return { progress, resumed };
}

test('real dock checkpoint before and after a leader KO preserves one interruption, three survivors and an untouched reinforcement', () => {
  const { state, match } = open();
  const expected = formation(match);
  assert.equal(expected.side, 'right');
  assert.equal(expected.leaderId, 'horde-2');
  while (match.tick < 185) fight(match, 105);
  const { progress, resumed } = checkpoint(state, match);
  while (match.tick < 237) {
    fight(match, 105);
    fight(resumed, 105);
  }
  const survivor = resumed.fighters.find(f => f.instanceIdV180 === 'horde-1');
  assert.ok(survivor.attack);
  assert.ok(resumed.fighters.slice(1).every(f => f.hp === 16));
  fight(match, 105);
  fight(resumed, 105);
  assert.deepEqual(resumed.fighters, match.fighters);
  assert.deepEqual(resumed.events, match.events);
  assert.equal(resumed.rng, match.rng);
  assert.equal(survivor.attack, null);
  assert.equal(resumed.hordeV180.waveKills, 1);
  assert.equal(resumed.fighters[0].stats.damage, 16);
  const view = formation(resumed);
  assert.deepEqual([view.phase, view.affected, view.remaining], ['broken', 3, 90]);
  assert.equal(view.stunned.length, 3);
  assert.deepEqual(receipts(resumed)[0].affected, ['horde-1', 'horde-3', 'horde-4']);
  assert.ok(resumed.fighters.slice(1, 4).every(f => f.hp === 16 && f.stun === .75 && !f.guard && !f.attack));
  const replacement = resumed.fighters.at(-1);
  assert.equal(replacement.spawnTickV180, resumed.tick);
  assert.equal(replacement.stun, 0);
  const reload = checkpoint(progress, resumed);
  const after = reload.resumed;
  for (let tick = 0; tick < 90; tick++) {
    assert.equal(formation(after).remaining, 90 - tick);
    step(after);
  }
  assert.equal(formation(after), null);
  assert.equal(receipts(after).length, 1);
  assert.ok(after.fighters.slice(1).every(f => f.stun < 1e-8));
});

// Unmodified tickets and fixed inputs. The reactor requires jumping over
// the guard to reach the rear of the column before launching the heavy.
test('the first marked detachment can be broken on all eleven stages against the CPU, including a simultaneous sweep', () => {
  const openings = new Map([
    [dock, [105]],
    ['xth213-reactor-switchback', [54, { east: true, jump: 215, delay: 319 }]],
    ['xth218-bridge-retake', [65]],
    ['xth220-evac-relief', [110, { east: true }]],
    ['xth225-archive-raid', [95, { east: true, jump: 280 }]]
  ]);
  const durations = new Map();
  let sweeps = 0;
  for (const game of games) {
    const { match } = open(game.id);
    const mark = formation(match);
    const [cadence, strategy] = openings.get(game.id) || [54];
    while (match.tick < 2100 && !match.result && !match.hordeV180.waveKills) fight(match, cadence, strategy);
    const view = formation(match);
    assert.equal(view?.phase, 'broken', game.id);
    assert.equal(view.leaderId, mark.leaderId);
    assert.equal(view.affected, game.waves[0].concurrent - match.hordeV180.waveKills);
    assert.equal(receipts(match).length, 1);
    assert.ok(match.fighters.slice(1).every(f => f.stun === (f.spawnTickV180 === match.tick ? 0 : view.ticks / 120)));
    durations.set(mark.rank, view.ticks);
    if (match.hordeV180.waveKills > 1) sweeps++;
  }
  assert.ok(sweeps > 0);
  assert.deepEqual(Object.fromEntries(durations), { front: 60, support: 72, flank: 90, rear: 108 });
});

test('each of 24 detachments picks a real opening slot, a missed leader expires and all eleven finales still settle once', () => {
  const cadences = [180, 180, 105, 65, 54, 65, 65, 54, 54, 65, 65];
  let count = 0;
  for (const [index, game] of games.entries()) {
    const { state, match } = open(game.id);
    let wave = 0;
    while (!match.result && match.tick < game.roundSeconds * 120) {
      const horde = match.hordeV180;
      if (wave !== horde.wave) {
        wave = horde.wave;
        if (wave < horde.waveCount) {
          const mark = formation(match), source = game.waves[wave - 1];
          const leader = match.fighters.find(f => f.instanceIdV180 === mark.leaderId);
          const slot = match.fighters.indexOf(leader) - 1;
          assert.ok(slot >= 0 && slot < source.concurrent);
          const gate = getXenoTrialsHordeGateV213(source, slot);
          assert.deepEqual([mark.side, leader.x, leader.hp], [gate.side, gate.x, source.hp]);
          assert.ok(leader.hp >= 15 && leader.hp <= 20);
          count++;
        } else assert.equal(formation(match), null);
      }
      fight(match, cadences[index]);
      if (game.id === dock && wave === 1 && horde.waveKills) {
        assert.equal(formation(match), null);
        assert.equal(receipts(match).length, 0);
      }
    }
    assert.equal(match.result?.winner, 'player', game.id);
    assert.equal(match.result.hordeV180.kills, game.totalEnemies);
    assert.equal(formation(match), null);
    const paid = settleXenoTrialsV96(state, match.result);
    assert.equal(paid.receipt.credits, game.reward + 80);
    assert.equal(settleXenoTrialsV96(paid.state, match.result).applied, false);
  }
  assert.equal(count, 24);
});

function paint(match, zoom, language) {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
  const camera = { translateX: 500 - 700 * zoom, zoom, floor: 450 };
  draw(ctx, match, camera, language);
  assert.deepEqual(calls.at(-1), ['restore']);
  return calls;
}

test('static markers track both zoom levels, separate stacked contacts and respect the recharge readout', () => {
  const { match } = open();
  while (match.tick < 210) fight(match, 105);
  const before = structuredClone(match);
  const mark = formation(match);
  assert.match(getXenoTrialsHordeViewV180(match).announcement, /FLANC EST/);
  for (const zoom of [.38, 1.6]) {
    const calls = paint(match, zoom, 'en');
    assert.match(calls.find(([kind]) => kind === 'fillText')[1], /EAST FLANK.*LEADER FIRST/);
    const [, x, y] = calls.find(([kind]) => kind === 'moveTo');
    assert.ok(Math.abs(x - (500 + (mark.x - 700) * zoom)) < .001);
    assert.ok(y < 450 - mark.top * zoom);
  }
  assert.deepEqual(match, before);
  while (match.tick < 238) fight(match, 105);
  const calls = paint(match, .38, 'fr');
  const markers = calls.filter(([kind, , , width, height]) => kind === 'fillRect' && width === 32 && height === 22);
  assert.equal(markers.length, 3);
  assert.ok(markers.every(([, x], i) => i === 0 || x - markers[i - 1][1] >= 34));
  assert.match(calls.find(([kind]) => kind === 'fillText')[1], /FORMATION BRISÉE.*3/);
  assert.match(getXenoTrialsHordeViewV180(match).announcement, /FORMATION BRISÉE/);
  while (match.tick < 5000 && match.hordeV180.wave === 1) fight(match, 180);
  assert.equal(match.hordeV180.wave, 2);
  assert.equal(formation(match).phase, 'marked');
  assert.ok(!paint(match, .38, 'fr').some(([kind]) => kind === 'fillText'));
});

test('briefings, announcements and targeting exclude operations, coop, paused and historical encounters', () => {
  const { match } = open();
  for (const { id } of [...XENO_TRIALS_HORDE_PROTOCOLS_V186, ...ARBITER_HORDE_PROTOCOLS_V191]) {
    assert.equal(formation({ ...match, hordeV180: { ...match.hordeV180, protocolId: id } }), null);
    assert.doesNotMatch(getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders, /meneur/);
  }
  for (const other of [{ paused: true }, { coopV234: {} }, { operationV188: {} }, { presentation: { blocksSimulation: true } },
    { phase: 'intro' }, { timeRemaining: 0 }, { result: {} }, { hordeV180: null }]) assert.equal(formation({ ...match, ...other }), null);
  try {
    for (const { id } of games) {
      const briefing = () => getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders;
      setLanguageV185('fr', { persist: false });
      assert.match(briefing(), /meneur marqué.*étourdir/);
      setLanguageV185('en', { persist: false });
      assert.match(autoTranslateV185(briefing()), /marked leader first.*stun/);
    }
  } finally { setLanguageV185('fr', { persist: false }); }
});
