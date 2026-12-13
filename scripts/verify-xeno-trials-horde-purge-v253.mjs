import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { beginXenoTrialsV96, checkpointXenoTrialsV186, createXenoTrialsProgressV96,
  normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsHordeViewV180, getXenoTrialsHordeBriefingV180 } from '../src/xeno-trials-horde-ui-v180.js';
import { getXenoTrialsHordeRelayV252 } from '../src/xeno-trials-horde-relay-v252.js';
import { drawXenoTrialsHordePurgeV253 as draw, getXenoTrialsHordePurgeV253 as purge } from '../src/xeno-trials-horde-purge-v253.js';
import { XENO_TRIALS_HORDE_MINIGAMES_V213 as games } from '../src/xeno-trials-horde-minigames-v213.js';
import { XENO_TRIALS_HORDE_PROTOCOLS_V186 } from '../src/xeno-trials-horde-v180.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { autoTranslateV185 } from '../src/i18n-auto-v185.js';

const step = (match, input = {}) => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input);
const receipts = match => match.events.filter(event => event.type === 'horde-purge-v253');
const hangar = 'xth221-hangar-watch';
const fight = (match, period) => {
  const [player, ...enemies] = match.fighters;
  const nearest = enemies.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
  step(match, { left: nearest?.x < player.x, right: nearest?.x > player.x, heavy: match.tick % period === 0,
    light: match.tick % period === Math.floor(period / 2) });
};

function checkpoint(state, match) {
  const saved = checkpointXenoTrialsV186(state, match);
  assert.equal(saved.applied, true, saved.reason);
  const progress = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(saved.state)));
  const resumed = restoreXenoTrialsHordeMatchV180(progress.pending.checkpointV186.snapshot);
  assert.ok(resumed?.paused);
  assert.equal(resumed.tick, match.tick);
  step(resumed, { crouch: true });
  assert.equal(resumed.tick, match.tick);
  assert.equal(purge(resumed), null);
  setXenoTrialsPausedV96(resumed, false);
  assert.deepEqual(purge(resumed), purge(match));
  return { progress, resumed };
}

// Produce the warning by fighting the actual CPU on a new ticket. No actor,
// resource, wave clock or AI is injected into the saved state.
function open(id, cadence) {
  const ticket = beginXenoTrialsV96(createXenoTrialsProgressV96(), { playerId: 'warrior', activityV119: { branch: 'horde', id } });
  const match = createXenoTrialsMatchV96({ ...ticket.config, introSeconds: 0 });
  let previous;
  while (!match.result && match.tick < 10000 && !purge(match)) {
    previous = getXenoTrialsHordeRelayV252(match);
    fight(match, cadence);
  }
  assert.equal(previous?.wave, match.hordeV180.waveCount);
  assert.equal(getXenoTrialsHordeRelayV252(match), null);
  assert.equal(match.tick, match.hordeV180.nextWaveTick + 120);
  assert.equal(purge(match)?.remaining, 240);
  return { state: ticket.state, match };
}

test('the hangar valve discharges once after reload, drains only escorts and preserves the boss and reward', () => {
  const first = open(hangar, 65);
  const { resumed: match, progress } = checkpoint(first.state, first.match);
  const warning = getXenoTrialsHordeViewV180(match).announcement;
  assert.match(warning, /Purge imminente/);
  assert.equal(purge(match).position, 'valve');
  for (let i = 0; i < 239; i++) step(match, { crouch: true });
  assert.equal(purge(match).position, 'reversing');
  assert.equal(purge(match).remaining, 1);
  assert.equal(getXenoTrialsHordeViewV180(match).announcement, warning);
  assert.equal(receipts(match).length, 0);
  const hp = match.fighters.map(f => f.hp);
  const boss = match.fighters.find(f => f.enemyRankV186 === 'boss');
  const escorts = match.fighters.filter(f => f.enemyRankV186 === 'troop');
  assert.ok(boss && escorts.length === 2 && escorts.every(f => f.stamina > 0));
  const before = boss.stamina;
  step(match, { crouch: true });
  assert.equal(match.tick, match.hordeV180.nextWaveTick + 360);
  assert.equal(receipts(match).length, 1);
  assert.deepEqual(purge(match), { phase: 'reversed', age: 0, drain: 0, affected: 2 });
  assert.deepEqual(match.fighters.map(f => f.hp), hp);
  assert.equal(boss.stamina, before);
  assert.ok(escorts.every(f => f.stamina === 0));
  const next = checkpoint(progress, match);
  assert.equal(next.progress.credits, first.state.credits);
  const resumed = next.resumed;
  step(resumed, { crouch: true });
  assert.ok(resumed.fighters.filter(f => f.enemyRankV186 === 'troop').some(f => f.stamina > 0));
  assert.equal(receipts(resumed).length, 1);
  while (!resumed.result && resumed.tick < 8000) fight(resumed, 65);
  assert.equal(resumed.result?.winner, 'player');
  assert.equal(resumed.result.hordeV180.bossFinaleV186.defeated, true);
  assert.equal(purge(resumed), null);
  const paid = settleXenoTrialsV96(next.progress, resumed.result);
  assert.equal(paid.applied, true);
  assert.equal(paid.receipt.credits, games.find(g => g.id === hangar).reward + 80);
  assert.equal(settleXenoTrialsV96(paid.state, resumed.result).applied, false);
});

test('on the same floor mark, a late release, pause, jump, low strike and rearmed crouch produce different outcomes', () => {
  const { match } = open(hangar, 65);
  for (let i = 0; i < 216; i++) step(match, { crouch: true });
  const rearmed = structuredClone(match);
  setXenoTrialsPausedV96(rearmed, true);
  setXenoTrialsPausedV96(rearmed, false);
  step(rearmed, { crouch: true });
  assert.notEqual(purge(rearmed).position, 'reversing');
  step(rearmed);
  for (let i = 0; i < 22; i++) step(rearmed, { crouch: true });
  assert.equal(purge(rearmed).phase, 'reversed');
  const jumped = structuredClone(match);
  step(jumped, { jump: true });
  for (let i = 0; i < 23; i++) {
    step(jumped);
    step(match, { crouch: true });
  }
  assert.equal(purge(jumped).phase, 'avoided');
  assert.ok(jumped.fighters[0].y > 0 && Math.abs(jumped.fighters[0].x - 900) < 56);
  const guarded = structuredClone(match);
  step(guarded, { crouch: true });
  assert.equal(purge(guarded).phase, 'reversed');
  for (const failure of ['release', 'pause', 'strike']) {
    const copy = structuredClone(match);
    if (failure === 'pause') {
      setXenoTrialsPausedV96(copy, true);
      step(copy, { crouch: true });
      assert.equal(copy.tick, match.tick);
      setXenoTrialsPausedV96(copy, false);
    }
    step(copy, { crouch: failure !== 'release', light: failure === 'strike' });
    const hero = copy.fighters[0];
    assert.equal(purge(copy).phase, 'drained', failure);
    assert.equal(purge(copy).drain, 12);
    if (failure === 'strike') assert.equal(hero.attack?.kind, 'low');
    else assert.equal(hero.stamina, guarded.fighters[0].stamina - 12);
    assert.equal(hero.hp, guarded.fighters[0].hp);
    assert.ok(copy.fighters.slice(1).every(f => f.stamina > 0));
  }
  step(match);
  step(match, { crouch: true });
  assert.equal(receipts(match).length, 1);
  assert.equal(purge(match).phase, 'drained');
});

test('all eleven native CPU runs retain the optional final discharge and can still win without reversing it', () => {
  const cadences = [180, 180, 105, 65, 54, 65, 65, 54, 54, 65, 65];
  const outcomes = new Set();
  for (const [index, game] of games.entries()) {
    const { match } = open(game.id, cadences[index]);
    const events = new Set();
    while (!match.result && match.tick < game.roundSeconds * 120) {
      fight(match, cadences[index]);
      for (const receipt of receipts(match)) {
        events.add(receipt.id);
        assert.equal(receipt.tick, match.hordeV180.nextWaveTick + 360);
        assert.ok(receipt.drain >= 0 && receipt.drain <= 12);
        outcomes.add(receipt.outcome);
      }
    }
    assert.equal(events.size, 1, game.id);
    assert.equal(match.result?.winner, 'player', game.id);
    assert.equal(match.result.hordeV180.kills, game.totalEnemies);
  }
  assert.deepEqual(outcomes, new Set(['avoided', 'drained']));
});

function paint(match, zoom, language, reducedMotion) {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
  const camera = { translateX: 500 - 900 * zoom, zoom, floor: 450 };
  draw(ctx, purge(match), camera, language, reducedMotion);
  assert.deepEqual(calls.at(-1), ['restore']);
  assert.ok(calls.some(([key, x, y, width]) => key === 'fillRect' && y === 454
    && Math.abs(x - (500 - 120 * zoom)) < .001 && width === 240 * zoom));
  assert.ok(calls.some(([key, x, y, width]) => key === 'fillRect' && y === 454
    && Math.abs(x - (500 - 56 * zoom)) < .001 && width === 112 * zoom));
  return calls;
}

test('the real vent and valve widths align at both zoom levels, with static reduced motion and localised notices', () => {
  const { match } = open(hangar, 65);
  const saved = structuredClone(match);
  for (const [zoom, language, text] of [[.38, 'fr', /2,0 s.*ACCROUPISSEZ-VOUS/], [1.6, 'en', /2\.0 s.*CROUCH/]]) {
    const before = paint(match, zoom, language, true);
    assert.match(before.find(([key]) => key === 'fillText')[1], text);
    assert.deepEqual(before, paint(match, zoom, language, false));
  }
  assert.deepEqual(match, saved);
  for (let i = 0; i < 240; i++) step(match, { crouch: true });
  const reduced = paint(match, .38, 'en', true);
  assert.match(reduced.find(([key]) => key === 'fillText')[1], /PURGE REVERSED.*2/);
  const jet = ([kind, , y]) => kind === 'lineTo' && y < 450;
  assert.ok(paint(match, .38, 'en', false).some(jet));
  assert.ok(!reduced.some(jet));
  step(match);
  assert.deepEqual(paint(match, .38, 'en', true), reduced);
  for (let i = 1; i < 108; i++) step(match);
  assert.equal(purge(match), null);
  try {
    for (const game of games) {
      const briefing = () => getXenoTrialsHordeBriefingV180({ branch: 'horde', id: game.id }).orders;
      setLanguageV185('fr', { persist: false });
      assert.match(briefing(), /grilles de purge.*12 points.*vanne/);
      setLanguageV185('en', { persist: false });
      assert.match(autoTranslateV185(briefing()), /Guard on a lit pad.*12 stamina.*Crouch on a valve/);
    }
  } finally { setLanguageV185('fr', { persist: false }); }
});

test('the optional hazard stays silent in other protocols, operations, coop and terminal views', () => {
  const { match } = open(hangar, 65);
  for (const { id } of XENO_TRIALS_HORDE_PROTOCOLS_V186) {
    const other = { ...match, hordeV180: { ...match.hordeV180, protocolId: id } };
    assert.equal(purge(other), null);
    assert.doesNotMatch(getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders, /grilles de purge/);
  }
  for (const other of [{ coopV234: {} }, { operationV188: {} }, { presentation: { blocksSimulation: true } },
    { phase: 'intro' }, { result: {} }, { hordeV180: null }, { timeRemaining: 0 }]) assert.equal(purge({ ...match, ...other }), null);
});
