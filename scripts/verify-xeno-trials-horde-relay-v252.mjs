import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, restoreXenoTrialsHordeMatchV180, setXenoTrialsPausedV96,
  stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 } from '../src/xeno-trials-engine-v96.js';
import { beginXenoTrialsV96, checkpointXenoTrialsV186, createXenoTrialsProgressV96,
  normalizeXenoTrialsProgressV96, settleXenoTrialsV96 } from '../src/xeno-trials-progress-v96.js';
import { getXenoTrialsHordeViewV180, getXenoTrialsHordeBriefingV180 } from '../src/xeno-trials-horde-ui-v180.js';
import { drawXenoTrialsHordeRelayV252, getXenoTrialsHordeRelayV252 as relay } from '../src/xeno-trials-horde-relay-v252.js';
import { XENO_TRIALS_HORDE_MINIGAMES_V213 as games } from '../src/xeno-trials-horde-minigames-v213.js';
import { XENO_TRIALS_HORDE_PROTOCOLS_V186 } from '../src/xeno-trials-horde-v180.js';
import { setLanguageV185 } from '../src/i18n-v185.js';
import { autoTranslateV185 } from '../src/i18n-auto-v185.js';

const step = (match, input = {}) => stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input);
const receipts = match => match.events.filter(event => event.type === 'horde-relay-v252');

function fight(match, special = false, period = special ? 240 : 180) {
  const [hero, ...others] = match.fighters;
  const enemy = others.sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0];
  step(match, { left: enemy?.x < hero.x, right: enemy?.x > hero.x,
    [special ? 'special' : 'heavy']: match.tick % period === 0, light: match.tick % period === Math.floor(period / 2) });
}

function checkpoint(state, match) {
  const saved = checkpointXenoTrialsV186(state, match);
  assert.equal(saved.applied, true, saved.reason);
  const progress = normalizeXenoTrialsProgressV96(JSON.parse(JSON.stringify(saved.state)));
  const resumed = restoreXenoTrialsHordeMatchV180(progress.pending.checkpointV186.snapshot);
  assert.ok(resumed?.paused);
  return { progress, resumed };
}

// Use real CPU fights and a legitimate ticket. The special that clears the
// first wave is still cooling down when the second opens on the east side.
function prepare() {
  const opened = beginXenoTrialsV96(createXenoTrialsProgressV96(),
    { playerId: 'warrior', activityV119: { branch: 'horde', id: games[0].id } });
  const match = createXenoTrialsMatchV96({ ...opened.config, introSeconds: 0 });
  assert.equal(relay(match), null);
  let preview;
  while (match.tick < 2400 && !match.result && match.hordeV180.phase === 'active') {
    fight(match, true);
    if (relay(match)?.phase === 'preview') preview = getXenoTrialsHordeViewV180(match).announcement;
  }
  assert.match(preview, /GARDE SUR UNE DALLE/);
  assert.equal(relay(match).phase, 'open');
  assert.equal(relay(match).pad, null);
  assert.equal(relay(match).remainingTicks, 120);
  assert.ok(match.fighters[0].specialCooldown > 1);
  return checkpoint(opened.state, match);
}

function approach(match) {
  setXenoTrialsPausedV96(match, false);
  while (match.hordeV180.phase === 'intermission' && relay(match).pad === null) step(match, { right: true });
  assert.equal(relay(match).pad, 110);
}

test('a native guard on the pad recharges exactly at wave arrival, survives reload and allows a new special', () => {
  const { progress, resumed: match } = prepare();
  const hero = match.fighters[0], hp = hero.hp, meter = hero.superMeterV148;
  const arrival = match.hordeV180.nextWaveTick;
  approach(match);
  const announcement = getXenoTrialsHordeViewV180(match).announcement;
  while (match.tick < arrival - 1) step(match, { guard: true });
  assert.equal(relay(match).phase, 'armed');
  assert.equal(getXenoTrialsHordeViewV180(match).announcement, announcement);
  assert.ok(hero.stamina < 38 && hero.specialCooldown > 0);
  assert.equal(receipts(match).length, 0);
  step(match, { guard: true });
  assert.deepEqual(relay(match), { phase: 'charged', pad: 110, wave: 2 });
  assert.equal(receipts(match).length, 1);
  assert.equal(receipts(match)[0].tick, arrival);
  assert.equal(hero.hp, hp);
  assert.equal(hero.superMeterV148, meter);
  assert.equal(hero.stamina, 100);
  assert.equal(hero.specialCooldown, 0);
  assert.equal(match.hordeV180.alive, 3);
  assert.ok(match.fighters.slice(1).every(f => f.hp === 18 && f.spawnTickV180 === arrival));
  const reloaded = checkpoint(progress, match);
  assert.equal(reloaded.progress.credits, progress.credits);
  assert.deepEqual(relay(reloaded.resumed), relay(match));
  setXenoTrialsPausedV96(reloaded.resumed, false);
  for (const copy of [match, reloaded.resumed]) {
    step(copy, { special: true });
    assert.equal(copy.fighters[0].attack?.kind, 'special');
    assert.equal(copy.fighters[0].stamina, 62);
    assert.ok(copy.fighters[0].specialCooldown > 1);
    assert.equal(receipts(copy).length, 1);
  }
  const resumed = reloaded.resumed;
  while (!resumed.result && resumed.tick < 9000) fight(resumed);
  assert.equal(resumed.result?.winner, 'player');
  assert.equal(relay(resumed), null);
  const paid = settleXenoTrialsV96(reloaded.progress, resumed.result);
  assert.equal(paid.applied, true);
  assert.equal(paid.receipt.credits, games[0].reward + 80);
  assert.equal(settleXenoTrialsV96(paid.state, resumed.result).applied, false);
});

test('off-pad, released and pause-gated guards miss the same opening without delaying the wave', () => {
  const { resumed } = prepare();
  for (const failure of ['outside', 'release', 'pause']) {
    const match = structuredClone(resumed);
    if (failure === 'outside') setXenoTrialsPausedV96(match, false);
    else approach(match);
    const arrival = match.hordeV180.nextWaveTick;
    while (match.tick < arrival - 1) step(match, { guard: true });
    if (failure === 'pause') {
      assert.equal(relay(match).phase, 'armed');
      setXenoTrialsPausedV96(match, true);
      step(match, { guard: true });
      assert.equal(match.tick, arrival - 1);
      setXenoTrialsPausedV96(match, false);
    }
    step(match, { guard: failure !== 'release' });
    assert.equal(relay(match).phase, 'missed', failure);
    assert.equal(receipts(match).length, 0);
    assert.equal(match.hordeV180.alive, 3);
    assert.ok(match.fighters[0].stamina < 38 && match.fighters[0].specialCooldown > 0);
    step(match, { special: true });
    assert.equal(match.fighters[0].attack, null);
  }
});

test('relay projection stays on the physical pivot across zoom changes and the bilingual briefing is scoped to mini-games', () => {
  const { resumed: match } = prepare();
  approach(match);
  step(match, { guard: true });
  const before = structuredClone(match);
  for (const [zoom, language, label] of [[.38, 'fr', /MAINTENEZ LA GARDE/], [1.6, 'en', /KEEP GUARDING/]]) {
    const calls = [];
    const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
    const camera = { zoom, translateX: 400, floor: 450 };
    drawXenoTrialsHordeRelayV252(ctx, relay(match), camera, language);
    const marker = calls.find(call => call[0] === 'moveTo');
    assert.equal(marker[1], 400 + match.fighters[0].x * zoom);
    assert.ok(marker[2] > camera.floor);
    assert.ok(calls.some(([kind, x, , width]) => kind === 'fillRect' && Math.abs(x - 400 - 45 * zoom) < .001
      && width === 130 * zoom));
    assert.match(calls.find(call => call[0] === 'fillText')[1], label);
    assert.equal(calls.at(-1)[0], 'restore');
  }
  assert.deepEqual(match, before);
  for (const id of XENO_TRIALS_HORDE_PROTOCOLS_V186.map(game => game.id)) {
    assert.equal(relay({ ...match, hordeV180: { ...match.hordeV180, protocolId: id } }), null);
    assert.doesNotMatch(getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders, /dalle allumée/);
  }
  for (const other of [{ coopV234: {} }, { operationV188: {} }, { phase: 'intro' }, { result: {} }, { hordeV180: null }])
    assert.equal(relay({ ...match, ...other }), null);
  try {
    for (const { id, orders } of games) {
      const briefing = () => getXenoTrialsHordeBriefingV180({ branch: 'horde', id }).orders;
      setLanguageV185('fr', { persist: false });
      assert.match(briefing(), /Maintenez la garde sur une dalle allumée/);
      setLanguageV185('en', { persist: false });
      const english = autoTranslateV185(briefing());
      assert.match(english, /Guard on a lit pad/);
      assert.ok(!english.includes(orders));
    }
  } finally { setLanguageV185('fr', { persist: false }); }
});

// The familiar V213 attack cadences are unchanged. Between waves the player
// chooses the closest socket, then holds guard instead of attacking.
test('all 24 openings across the eleven native CPU mini-games can be charged, including the hangar boss', () => {
  const cadences = [180, 180, 105, 65, 54, 65, 65, 54, 54, 65, 65];
  let charges = 0;
  for (const [index, game] of games.entries()) {
    const match = createXenoTrialsMatchV96({ playerId: 'warrior', seed: 96001, introSeconds: 0,
      activityV119: { branch: 'horde', id: game.id } });
    while (!match.result && match.tick < game.roundSeconds * 120) {
      if (match.hordeV180.phase !== 'intermission') {
        fight(match, false, cadences[index]);
        continue;
      }
      const player = match.fighters[0], hp = player.hp;
      const target = Math.round((player.x + 670) / 260) * 260 - 670;
      const near = Math.abs(player.x - target) <= 64;
      step(match, { guard: near, left: !near && target < player.x, right: !near && target > player.x });
      if (match.hordeV180.phase === 'active') {
        assert.equal(relay(match).phase, 'charged', game.id);
        assert.equal(player.hp, hp);
        assert.equal(player.stamina, 100);
        assert.equal(player.specialCooldown, 0);
        charges++;
      }
    }
    assert.equal(match.result?.winner, 'player', game.id);
    assert.equal(match.result.hordeV180.kills, game.totalEnemies);
    if (game.bossFinaleV186) assert.equal(match.result.hordeV180.bossFinaleV186.defeated, true);
  }
  assert.equal(charges, 24);
});
