import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause,
  restoreXenoTrialsHordeMatchV180 as restore, XENO_TRIALS_ATTACKS_V96 as baseAttacks } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V234 as legacy, normalizeXenoTrialsCoopV234,
  getXenoTrialsCoopActorsV234 as actors, getXenoTrialsCoopViewV234 } from '../src/xeno-trials-coop-v234.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V235 as protocols, XENO_TRIALS_COOP_BOSS_PROTOCOLS_V235 as finales,
  normalizeXenoTrialsCoopV235 as normalize, getXenoTrialsCoopViewV235 as view } from '../src/xeno-trials-coop-v235.js';
import { XENO_TRIALS_HORDE_BOSS_PROTOCOLS_V186 as originalFinales } from '../src/xeno-trials-horde-v180.js';
import { getXenoTrialsHordeBossViewV186 as bossView } from '../src/xeno-trials-horde-bosses-v186.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 as bounds, getXenoTrialsBodyGapV105 as gap } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsAttackV147 as attackSpec, getXenoTrialsAttackStyleV147 as attackStyle } from '../src/xeno-trials-signatures-v147.js';

const make = (id = 'xth186-incoming-1', extra = {}) => create({ playerId: 'queen', seed: 235, introSeconds: 0,
  coopV234: { partnerId: 'queen', protocolId: id }, ...extra });
const ticks = (match, count, p1 = {}, p2 = {}) => {
  for (let tick = 0; tick < count; tick++) step(match, 1 / 120, p1, p2);
};

/** Boundary fixture, never presented as a complete played protocol: weak troops
 * are retired by setting their HP to zero until the genuine finale is spawned.
 * The director, counters, intermission, slots, boss and all tested attacks are
 * production code. Separate complete runs below use controls only, without HP,
 * clock, position, CPU, resource, wave, statistic or result injection. */
function finaleFixture(entry, partnerId = entry.bossFinaleV186.fighterId) {
  const match = make(entry.id, { coopV234: { partnerId, protocolId: entry.id } });
  assert.equal(view(match).bossFinaleV186.phase, 'pending');
  let incoming = false;
  for (let tick = 0; tick < 12000 && match.hordeV180.wave < entry.bossFinaleV186.wave; tick++) {
    if (view(match).bossFinaleV186.phase === 'incoming') incoming = true;
    for (const enemy of actors(match).enemies) enemy.hp = 0;
    ticks(match, 1);
  }
  assert.equal(match.hordeV180.wave, entry.bossFinaleV186.wave);
  assert.equal(match.result, null); assert.equal(incoming, true);
  return match;
}

function legalOrders(match, tick) {
  const { player, partner, enemies } = actors(match);
  return [player, partner].map((actor, index) => {
    const target = [...enemies].sort((a, b) => Math.abs(a.x - actor.x) - Math.abs(b.x - actor.x))[0];
    const move = target && gap(actor, target) > 8;
    return { left: Boolean(move && target.x < actor.x), right: Boolean(move && target.x > actor.x),
      heavy: tick % 150 === index * 50, light: tick % 150 === 90 + index * 20,
      special: tick % 960 === index * 180, super: tick % 1440 === index * 180 };
  });
}

test('the cooperative catalogue appends forty exact authored finales and preserves all forty original objects', () => {
  assert.equal(protocols.length, 80); assert.equal(finales.length, 40);
  assert.equal(new Set(protocols.map(entry => entry.id)).size, 80);
  for (let index = 0; index < 40; index++) {
    assert.equal(protocols[index], legacy[index]);
    assert.equal(finales[index], originalFinales[index]);
    assert.equal(protocols[index + 40], originalFinales[index]);
    assert.ok(Object.isFrozen(protocols[index + 40]));
  }
  for (const entry of protocols) {
    const config = { coopV234: { partnerId: 'warrior', protocolId: entry.id } };
    assert.deepEqual(normalize(config), { partnerId: 'warrior', partnerVariant: null, protocolId: entry.id });
  }
  assert.equal(normalizeXenoTrialsCoopV234({ coopV234: { partnerId: 'warrior', protocolId: finales[0].id } }), null,
    'the V234 admission boundary remains historical');
});

test('boss admission preserves exclusions, identity editions, configuration and free-play boundaries', () => {
  const config = { coopV234: { partnerId: 'arachnoid', partnerVariant: 'purple', protocolId: finales[0].id } };
  assert.deepEqual(normalize(config), config.coopV234);
  for (const blocked of [{ activityV119: { branch: 'horde', id: finales[0].id } }, { operationV188: { id: 'invented' } },
    { exhibitionV232: {} }, { practice: true }, { practiceV164: true }, { practiceV207: true }, { practiceV208: true },
    { practiceV232: true }, { practiceSandboxV208: {} }, { training: true }, { trainingV164: true },
    { resumeSnapshot: {} }, { resumeDuelSnapshot: {} }]) assert.equal(normalize({ ...config, ...blocked }), null);
  for (const coopV234 of [{ ...config.coopV234, partnerId: 'invented' }, { ...config.coopV234, partnerVariant: 'invented' },
    { ...config.coopV234, protocolId: 'xtmg213-bulkhead-clamps' }, { ...config.coopV234, protocolId: 'xth191-invented' }])
    assert.equal(normalize({ coopV234 }), null);
  const match = create({ ...config, seed: 235 });
  assert.equal(match.config.coopV234.protocolId, finales[0].id);
  assert.equal(match.config.hordeV180.protocolId, finales[0].id);
  assert.equal(match.config.roundsToWin, 1); assert.equal(match.config.activityV119, undefined);
  pause(match, true); assert.equal(restore(snapshot(match)), null);
});

for (const entry of finales) test(`${entry.id}: native arrival, mixed-health slots, body geometry and independent friendly HUD owners`, () => {
  const match = finaleFixture(entry), { player, partner, enemies } = actors(match);
  const boss = enemies.find(enemy => enemy.enemyRankV186 === 'boss');
  assert.ok(boss); assert.equal(boss.id, entry.bossFinaleV186.fighterId);
  assert.equal(boss.spawnSlotV186, 0); assert.equal(boss.hp, entry.bossFinaleV186.hp);
  assert.equal(boss.maxHpV180, entry.bossFinaleV186.hp);
  assert.equal(boss.damageScaleV180, entry.bossFinaleV186.damageScale);
  assert.equal(enemies.filter(enemy => enemy.enemyRankV186 === 'boss').length, 1);
  assert.ok(enemies.filter(enemy => enemy !== boss).every(enemy => enemy.hp >= 15 && enemy.hp <= 35));
  assert.ok(enemies.length >= 3 && enemies.length <= 5);
  for (const friendly of [player, partner]) {
    assert.equal(friendly.hp, definition(friendly.id).hp);
    assert.equal(friendly.enemyRankV186, undefined); assert.equal(friendly.spawnSlotV186, undefined);
    assert.equal(friendly.damageScaleV180, undefined);
  }
  assert.equal(partner.id, boss.id, 'matching model identities do not confuse ownership');
  const ordinary = create({ opponentId: boss.id }).fighters[1];
  assert.equal(bounds(boss).width, bounds(ordinary).width); assert.equal(bounds(boss).height, bounds(ordinary).height);
  const telemetry = view(match).bossFinaleV186;
  assert.equal(telemetry.phase, 'active'); assert.equal(telemetry.instanceId, boss.instanceIdV180);
  assert.notEqual(telemetry.instanceId, partner.instanceIdV180);
  assert.equal(view(match).players[1].instanceId, 'coop-p2'); assert.equal(view(match).players[1].hp, partner.hp);
  assert.deepEqual(telemetry, bossView(entry, match.hordeV180, match.fighters));
  assert.ok(match.events.some(event => event.type === 'horde-boss-incoming-v186'));
  assert.ok(match.events.some(event => event.type === 'horde-boss-spawn-v186'
    && event.instanceId === boss.instanceIdV180 && event.hp === boss.hp));
  pause(match, true); const before = snapshot(match); ticks(match, 30, { heavy: true }, { heavy: true });
  assert.deepEqual(snapshot(match), before); assert.equal(restore(before), null);
});

for (const id of ['xth186-incoming-1', 'xth186-blackout-1', 'xth186-acid-1', 'xth186-royal-5']) {
  test(`${id}: real boss CPU telegraph precedes contact and targets the nearest living second operator`, () => {
    const entry = finales.find(entry => entry.id === id), match = finaleFixture(entry, 'queen');
    const { player, partner, enemies } = actors(match), boss = enemies.find(enemy => enemy.enemyRankV186 === 'boss');
    // Spatial/grace fixture only: preserve the boss CPU, attack choice and HP.
    player.x = -700; partner.x = 500; partner.facing = 1; boss.facing = -1;
    boss.x += bounds(partner).right + 12 - bounds(boss).left;
    for (const enemy of enemies) if (enemy !== boss) { enemy.x = 1700; enemy.spawnTickV180 = match.tick + 1000; }
    let warning;
    for (let tick = 0; tick < 1000 && !warning; tick++) {
      ticks(match, 1, {}, { guard: true });
      warning = match.events.find(event => event.type === 'horde-boss-telegraph-v186');
    }
    assert.ok(warning); assert.equal(warning.instanceId, boss.instanceIdV180);
    assert.equal(boss.targetInstanceV234, 'coop-p2'); assert.equal(warning.attackId, boss.attack?.id);
    const spec = attackSpec(definition(boss.id), warning.kind, baseAttacks[warning.kind]);
    assert.equal(warning.startupSeconds, spec.startup); assert.equal(warning.style, attackStyle(definition(boss.id), warning.kind));
    assert.ok(boss.attack.age < spec.startup, 'warning accompanies accepted windup, before the native hit window');
    assert.equal(boss.stats.hits, 0); assert.equal(player.hp, definition(player.id).hp);
    assert.equal(partner.hp, definition(partner.id).hp);
    assert.equal(match.opponentInputSourceV163, 'cpu'); assert.equal(match.partnerInputSourceV234, 'direct');
  });
}

for (const id of ['xth186-incoming-1', 'xth186-quarantine-1', 'xth186-blackout-1', 'xth186-acid-1']) {
  test(`${id}: both legal input streams complete every native wave and the real boss without injected combat state`, () => {
    const match = make(id), playerHp = match.fighters.slice(0, 2).map(actor => actor.hp);
    let previousWave = 1, previousHp = playerHp, activeBoss = false, incomingBoss = false;
    for (let tick = 0; tick < 120 * 400 && !match.result; tick++) {
      step(match, 1 / 120, ...legalOrders(match, tick));
      const telemetry = view(match).bossFinaleV186;
      activeBoss ||= telemetry.phase === 'active'; incomingBoss ||= telemetry.phase === 'incoming';
      const hp = match.fighters.slice(0, 2).map(actor => actor.hp);
      assert.ok(hp.every((value, index) => value <= previousHp[index]), 'waves never heal or resurrect either operator');
      previousHp = hp; previousWave = match.hordeV180.wave;
    }
    assert.equal(match.result?.winner, 'player'); assert.equal(match.result.reason, 'coop-cleared');
    assert.equal(match.hordeV180.totalKills, match.hordeV180.totalEnemies);
    assert.equal(match.hordeV180.wavesCleared, match.hordeV180.waveCount);
    assert.ok(previousWave >= 3); assert.equal(activeBoss, true); assert.equal(incomingBoss, true);
    assert.equal(match.result.hordeV180.bossFinaleV186.defeated, true);
    assert.equal(match.result.hordeV180.bossFinaleV186.phase, 'defeated');
    assert.equal(match.result.hordeV180.bossFinaleV186.hp, 0);
    assert.ok(match.events.some(event => event.type === 'horde-boss-telegraph-v186'));
    assert.ok(match.result.coopV234.players.every(actor => actor.stats.hits > 0 && actor.stats.damage > 0));
    const entry = finales.find(entry => entry.id === id), totalHp = entry.waves.reduce((sum, wave) => sum
      + (wave.enemySlotsV186 ? wave.enemySlotsV186.reduce((hp, slot) => hp + slot.hp, 0) : wave.total * wave.hp), 0);
    assert.equal(match.result.playerStats.damage, totalHp, 'all credited damage belongs to actual enemy HP, never a teammate');
    assert.equal(match.result.activityV119, undefined); assert.equal(match.config.activityV119, undefined);
    assert.equal(match.events.filter(event => event.type === 'match-end').length, 1);
    const terminal = snapshot(match); ticks(match, 120, { special: true }, { special: true });
    assert.deepEqual(snapshot(match), terminal);
  });
}

test('boss damage can eliminate one operator while the other finishes, and a double KO remains one shared defeat', () => {
  // The complete blackout run naturally eliminates P1; no HP is edited.
  const match = make('xth186-blackout-1'); let sawSolo = false;
  for (let tick = 0; tick < 120 * 400 && !match.result; tick++) {
    step(match, 1 / 120, ...legalOrders(match, tick));
    if (view(match).alive === 1) { sawSolo = true; assert.equal(match.fighters[0].eliminatedV234, true); }
  }
  assert.equal(sawSolo, true); assert.equal(match.result?.winner, 'player');
  assert.equal(match.fighters[0].hp, 0); assert.ok(match.fighters[1].hp > 0);
  const idle = make('xth186-incoming-1', { playerId: 'runner', coopV234: { partnerId: 'runner', protocolId: 'xth186-incoming-1' } });
  for (let tick = 0; tick < 120 * 400 && !idle.result; tick++) ticks(idle, 1);
  assert.equal(idle.result?.winner, 'opponent'); assert.equal(idle.result.reason, 'coop-ko');
  assert.equal(view(idle).alive, 0); assert.equal(idle.events.filter(event => event.type === 'match-end').length, 1);
});

test('the second operator’s native projectile and both heavy commands spare the adjacent friendly body during a real finale', () => {
  const entry = finales[0], match = finaleFixture(entry, 'spitter');
  // Actor/position/grace fixtures expose friendly contact. The attacks and
  // projectiles themselves are accepted, emitted and stepped by the engine.
  const { player, partner, enemies } = actors(match);
  player.x = -600; partner.x = -590; player.facing = partner.facing = 1;
  for (const enemy of enemies) { enemy.x = 1750; enemy.spawnTickV180 = match.tick + 1000; }
  const before = [player.hp, partner.hp];
  ticks(match, 1, { heavy: true }, { special: true });
  ticks(match, 80);
  assert.ok(match.projectiles.some(projectile => projectile.ownerInstanceV180 === 'coop-p2'));
  assert.deepEqual([player.hp, partner.hp], before);
  assert.equal(player.stats.hits, 0); assert.equal(partner.stats.hits, 0);
  ticks(match, 1, {}, { heavy: true }); ticks(match, 70);
  assert.deepEqual([player.hp, partner.hp], before);
  assert.equal(player.stats.hits, 0); assert.equal(partner.stats.hits, 0);
});

test('native boss commands, telegraphs, counters and two friendly states are deterministic at 30, 60 and 120 Hz', () => {
  const entry = finales.find(entry => entry.id === 'xth186-acid-1');
  const states = [30, 60, 120].map(rate => {
    const match = finaleFixture(entry, 'spitter');
    for (let frame = 0; frame < rate * 8; frame++) step(match, 1 / rate, { guard: true }, { special: true });
    assert.ok(match.events.some(event => event.type === 'horde-boss-telegraph-v186'));
    return snapshot(match);
  });
  assert.deepEqual(states[0], states[1]); assert.deepEqual(states[1], states[2]);
});

test('boss opt-in preserves exact serialized V234 cooperative and ordinary V186 legacy traces', () => {
  // Captured from efac6ded before editing this workstream, at the stated inputs.
  const baselines = [
    [{ playerId: 'warrior', coopV234: { partnerId: 'runner', protocolId: 'xth180-incoming-1' } }, '4410d91b520eccd120c0a90482dbec3e948450001e3783f9dc82d1cb46b299dc'],
    [{ playerId: 'spitter', coopV234: { partnerId: 'warrior', protocolId: 'xth180-blackout-3' } }, '4fd5015275c2316335ac609c29a13219ad7589e28153ea4e920b3c951bdfe03f'],
    [{ playerId: 'warrior', hordeV180: { protocolId: 'xth186-incoming-1' } }, '2de8041052b863bfef84347375344190917d24cd6804c9fd971ec46b949b7508'],
  ];
  for (const [config, expected] of baselines) {
    const match = create({ ...config, seed: 235, introSeconds: 0 });
    for (let tick = 0; tick < 600; tick++) step(match, 1 / 120,
      { right: tick < 60, heavy: tick % 180 === 0 }, config.coopV234 ? { left: tick < 30, light: tick % 180 === 80 } : null);
    assert.equal(createHash('sha256').update(JSON.stringify(match)).digest('hex'), expected);
    if (config.coopV234) assert.deepEqual(view(match), getXenoTrialsCoopViewV234(match));
  }
});
