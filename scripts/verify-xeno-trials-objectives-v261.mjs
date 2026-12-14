import assert from 'node:assert/strict';
import test from 'node:test';
import { drawXenoTrialsCoopMarkersV261 as markers } from '../src/xeno-trials-coop-ui-v261.js';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { XENO_TRIALS_MOVE_CONTROLS_V207 as controls } from '../src/xeno-trials-moveset-v207.js';
import { getXenoTrialsHordeRelayV252 as relay, getXenoTrialsHordeRelayLabelV252 as relayLabel,
  resolveXenoTrialsHordeRelayV252 as charge } from '../src/xeno-trials-horde-relay-v252.js';
import { getXenoTrialsHordePurgeV253 as valve, resolveXenoTrialsHordePurgeV253 as purge } from '../src/xeno-trials-horde-purge-v253.js';
import { getXenoTrialsHordeFormationV254 as mark, resolveXenoTrialsHordeFormationV254 as breakFormation } from '../src/xeno-trials-horde-formation-v254.js';
import { getXenoTrialsHordeAirflowV255 as fan, advanceXenoTrialsHordeAirflowV255 as vent } from '../src/xeno-trials-horde-airflow-v255.js';
import { getXenoTrialsHordeCadenceV256 as meter, advanceXenoTrialsHordeCadenceV256 as beat } from '../src/xeno-trials-horde-cadence-v256.js';
import { getXenoTrialsHordeEchoV257 as read, advanceXenoTrialsHordeEchoV257 as echo,
  getXenoTrialsHordeEchoLabelV257 as echoLabel } from '../src/xeno-trials-horde-echo-v257.js';
import { createXenoTrialsAudioV189 as audio } from '../src/xeno-trials-audio-v189.js';

const classic = 'xth213-airlock-relay', scan = 'xth257-bridge-link', pulse = 'xth256-dock-pulse';
function duo(protocolId = classic) {
  const match = create({ playerId: 'warrior', seed: 261, introSeconds: 0, matchId: 'team-261',
    coopV234: { protocolId, partnerId: 'runner' } });
  const [a, b, enemy] = match.fighters;
  const events = [];
  const notify = (type, data) => events.push({ type, tick: match.tick, ...data });
  return { match, h: match.hordeV180, a, b, enemy, events, notify };
}

test('two separate pads grant one team link on the director step, with separate meter caps and a bilingual receipt', () => {
  const { match, h, a, b } = duo();
  match.fighters = [a, b];
  Object.assign(h, { phase: 'intermission', waveKills: 4, totalKills: 4, alive: 0, remaining: 0, nextWaveTick: 121 });
  match.tick = 120;
  Object.assign(a, { x: 370, stamina: 6, specialCooldown: 3, superMeterV148: 96 });
  Object.assign(b, { x: 630, stamina: 9, specialCooldown: 4, superMeterV148: 12 });
  step(match, 1 / 120, { guard: true }, { guard: true });
  assert.equal(h.wave, 2);
  assert.deepEqual([a.superMeterV148, b.superMeterV148], [100, 24]);
  for (const actor of [a, b]) {
    assert.equal(actor.stamina, definition(actor.id).stamina);
    assert.equal(actor.specialCooldown, 0);
  }
  const view = relay(match);
  assert.deepEqual(view.slots, ['player', 'opponent']);
  assert.match(relayLabel(view, 'fr'), /LIAISON/);
  assert.match(relayLabel(view, 'en'), /LINKED/);
  for (let i = 0; i < 12; i++) step(match, 1 / 120, { guard: true }, { guard: true });
  assert.equal(match.events.filter(e => e.type === 'horde-relay-v252').length, 1);
  assert.equal(b.superMeterV148, 24);
});

test('one pad cannot pay the link twice and release gating, pause and KOs suppress ineligible slots', () => {
  const { match, h, a, b, notify, events } = duo();
  Object.assign(h, { phase: 'intermission', nextWaveTick: 500 });
  match.tick = 500;
  for (const actor of [a, b]) Object.assign(actor, { x: 370, previousInput: { guard: true }, stamina: 12 });
  assert.equal(relay(match).linkedV261, false);
  b.x = 630;
  a.rearmControls = { guard: true };
  match.paused = true;
  charge(match, notify);
  assert.equal(events.length, 0);
  match.paused = false;
  assert.equal(relay(match).linkedV261, false);
  a.hp = 0;
  charge(match, notify);
  assert.deepEqual(events[0].slots, ['opponent']);
  assert.equal(a.stamina, 12);
  assert.equal(b.stamina, definition(b.id).stamina);
  assert.equal(relay({ ...match, coopV234: {} }), null);
});

test('a low stance by P2 rescues P1 from the last purge and only live exposed operators are drained otherwise', () => {
  for (const mode of ['valve', 'uncovered', 'alone']) {
    const { match, h, a, b, enemy, notify, events } = duo();
    Object.assign(h, { wave: h.waveCount, nextWaveTick: 600 });
    match.tick = 959;
    Object.assign(a, { x: 425, stamina: 19 });
    Object.assign(b, { x: 500, stamina: 9 });
    enemy.stamina = 35;
    if (mode === 'valve') b.movesetV207 = { held: 1 << controls.indexOf('crouch'), rearm: 0, low: true };
    if (mode === 'alone') a.hp = 0;
    if (mode === 'uncovered') b.y = 8;
    assert.equal(valve(match).slot, mode === 'uncovered' ? 'player' : 'opponent');
    match.tick++;
    purge(match, notify);
    assert.equal(events.length, 1);
    assert.deepEqual([a.stamina, b.stamina, enemy.stamina],
      mode === 'valve' ? [19, 9, 0] : mode === 'alone' ? [19, 0, 35] : [7, 9, 35]);
  }
});

test('when P1 is down the formation still has a target and only living enemies are staggered', () => {
  const { match, a, b, notify, events } = duo();
  a.hp = 0;
  match.fighters.find(f => f.instanceIdV180 === mark(match).leaderId).hp = 0;
  breakFormation(match, notify);
  assert.equal(events.length, 1);
  assert.deepEqual(events[0].affected, ['horde-2', 'horde-3']);
  assert.equal(b.stun, 0);
});

test('airflow uses one active guard, switches on release and cannot push through the other operator', () => {
  const { match, h, a, b, enemy, notify } = duo();
  Object.assign(h, { waveSpawned: 4, remaining: 0, nextSpawnTick: 500 });
  match.tick = 668;
  a.x = -100; b.x = 500; enemy.x = 200;
  b.previousInput = { guard: true };
  assert.equal(fan(match).slot, 'opponent');
  vent(match, notify);
  assert.ok(enemy.x < 200 && enemy.x >= 196);
  a.previousInput = { guard: true };
  assert.equal(fan(match).slot, fan(match).gate === 'right' ? 'opponent' : 'player');
  b.previousInput.guard = false;
  assert.equal(fan(match).slot, 'player');
  b.x = enemy.x + 1;
  const x = enemy.x;
  vent(match, notify);
  assert.equal(enemy.x, x);
  a.hp = 0;
  assert.equal(fan(match).mode, 'neutral');
});

test('cadence groups KOs once, clips each gain separately and lets a surviving partner finish an open pair', () => {
  const { match, h, a, b, notify, events } = duo(pulse);
  a.stamina = definition(a.id).stamina - 3; b.stamina = 0;
  match.tick = 61;
  beat(match, 2, notify);
  assert.deepEqual([h.cadenceV256.pairs, a.stamina, b.stamina], [1, definition(a.id).stamina, 20]);
  match.tick++;
  beat(match, 1, notify);
  const { remaining } = meter(match);
  assert.ok(remaining > 0);
  a.hp = 0; a.stamina = 4;
  match.tick += remaining;
  beat(match, 1, notify);
  assert.equal(events.filter(e => e.type === 'horde-cadence-v256').length, 2);
  assert.deepEqual([h.cadenceV256.pairs, a.stamina, b.stamina], [2, 4, 40]);
});

test('a contested beam samples only once, two operators restore full rate, a shield intercepts hostile shots only', () => {
  const { match, h, a, b, enemy, notify, events } = duo(scan);
  for (let i = 0; i < 180; i++) step(match, 1 / 120, {}, {});
  assert.equal(h.echoV257.anchor, 500);
  match.tick++;
  match.timeRemaining -= 1 / 120;
  const { x, destination } = read(match);
  a.x = x - 50; b.x = x + 50; enemy.x = x;
  echo(match, notify);
  assert.deepEqual([h.echoV257.held, h.echoV257.contested], [1, 0]);
  assert.match(echoLabel(read(match), 'fr'), /DUO/);
  a.stun = 1;
  match.tick++; match.timeRemaining -= 1 / 120;
  echo(match, notify);
  assert.deepEqual([h.echoV257.held, h.echoV257.contested], [2, 1]);
  a.stun = 0;
  for (let tick = 183; tick <= 481; tick++) {
    match.tick++; match.timeRemaining -= 1 / 120;
    const pivot = tick === 481 ? destination : read(match).x;
    a.x = pivot - 50; b.x = pivot + 50;
    if (tick === 480) {
      match.projectiles = [{ owner: 'opponent', x: pivot }, { owner: 'player', x: pivot }, { owner: 'opponent', x: -700 }];
      a.stamina = 0; b.stamina = 5;
    }
    echo(match, notify);
  }
  assert.deepEqual(h.echoV257.locks, [1]);
  assert.deepEqual([a.stamina, b.stamina], [24, 29]);
  assert.equal(match.projectiles.length, 2);
  assert.equal(match.projectiles[0].owner, 'player');
  assert.equal(events.filter(e => e.type === 'horde-echo-intercept-v257').length, 1);
});

test('on failed return P2 is at risk only inside the strip and can evade even after losing P1', () => {
  for (const airborne of [false, true]) {
    const { match, a, b, notify, events } = duo(scan);
    a.hp = 0; a.stamina = 20; b.stamina = 20;
    match.tick = 1; match.timeRemaining -= 1 / 120;
    echo(match, notify);
    const view = read(match);
    assert.equal(view.x, 600);
    b.x = view.destination; b.y = airborne ? 1 : 0;
    match.tick += 480; match.timeRemaining -= 4;
    echo(match, notify);
    assert.equal(events.at(-1).outcome, airborne ? 'evaded' : 'drained');
    assert.deepEqual([a.stamina, b.stamina], [20, airborne ? 20 : 8]);
  }
});

test('the synchronized relay and partner loss have distinct sounds without repeating on resume or masking the verdict', () => {
  const node = () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, frequency: param(), gain: param() });
  const param = () => ({ value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const context = { state: 'running', currentTime: 0, destination: {}, createGain: node, createOscillator: node };
  const { match } = duo();
  const sound = audio({ audioContext: context, ambience: false });
  sound.observeState(match);
  const send = (type, extra = {}) => {
    match.tick += 120; context.currentTime++;
    match.events = [{ type, ...extra, id: ++match.serial, tick: match.tick }];
    sound.observeState(match);
    return sound.getState().counts;
  };
  assert.equal(send('horde-relay-v252').objective, 1);
  assert.equal(send('horde-relay-v252', { linkedV261: true }).linkedPads, 1);
  assert.equal(send('coop-player-ko-v234').partnerDown, 1);
  match.paused = true;
  send('horde-relay-v252', { linkedV261: true });
  match.paused = false; sound.observeState(match);
  assert.equal(sound.getState().counts.linkedPads, 1);
  match.result = { winner: 'opponent' };
  assert.equal(send('coop-player-ko-v234').partnerDown, 1);
});

test('friendly markers stay legible together at the screen edge and keep the survivor’s slot', () => {
  const { match, a, b } = duo(pulse);
  const labels = [];
  const ctx = new Proxy({ fillText: (...args) => labels.push(args) }, { get: (o, k) => o[k] ?? (() => {}) });
  const camera = { translateX: -600, floor: 450, zoom: 1 };
  a.x = b.x = 500; a.y = b.y = 300;
  markers(ctx, match, camera, 'fr');
  assert.deepEqual(labels.map(row => row[0]).sort(), ['J1', 'J2']);
  assert.ok(labels.every(([, x, y]) => x >= 18 && y >= 200));
  assert.ok(labels[1][1] - labels[0][1] >= 40);
  a.hp = 0;
  markers(ctx, match, camera, 'en');
  assert.equal(labels[2][0], 'P2');
  match.paused = true;
  markers(ctx, match, camera, 'en');
  assert.equal(labels.length, 3);
});
