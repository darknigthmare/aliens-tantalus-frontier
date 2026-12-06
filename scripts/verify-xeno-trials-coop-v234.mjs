import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  getXenoTrialsSnapshotV96 as snapshot, setXenoTrialsPausedV96 as pause,
  releaseXenoTrialsControlsV150 as release, restoreXenoTrialsHordeMatchV180 as restore,
  nextXenoTrialsRoundV96 as nextRound, XENO_TRIALS_ATTACKS_V96 as attacks } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_COOP_PROTOCOLS_V234 as protocols, normalizeXenoTrialsCoopV234 as normalize,
  getXenoTrialsCoopActorsV234 as actors, getXenoTrialsCoopViewV234 as view } from '../src/xeno-trials-coop-v234.js';
import { createXenoTrialsLocalInputV232 as localInput } from '../src/xeno-trials-local-input-v232.js';
import { getXenoTrialsBodyBoundsV105 as body } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 as attackSpec } from '../src/xeno-trials-signatures-v147.js';
import { getXenoTrialsParryReceiptV208 as parryReceipt, getXenoTrialsParryOpeningV208 as parryOpening,
  validXenoTrialsParryEventV208 as validParry } from '../src/xeno-trials-defense-v208.js';

const config = { playerId: 'warrior', seed: 234, introSeconds: 0,
  coopV234: { partnerId: 'warrior', protocolId: 'xth180-incoming-1' } };
const coop = (extra = {}) => create({ ...config, ...extra });
const ticks = (match, count, p1 = {}, p2 = {}) => {
  for (let tick = 0; tick < count; tick++) step(match, 1 / 120, p1, p2);
};
const approach = (player, enemy, gap = 12) => {
  player.facing = 1; enemy.facing = -1;
  enemy.x += body(player).right + gap - body(enemy).left;
};

test('free opt-in admits forty bounded weak-contact protocols and two distinct friendly native actors', () => {
  assert.equal(protocols.length, 40);
  for (const protocol of protocols) {
    const match = coop({ coopV234: { partnerId: 'runner', protocolId: protocol.id } });
    const { player, partner, enemies } = actors(match);
    assert.equal(player.side, 'player'); assert.equal(partner.side, 'player');
    assert.equal(player.controlSideV234, 'player'); assert.equal(partner.controlSideV234, 'opponent');
    assert.notEqual(player.instanceIdV180, partner.instanceIdV180);
    assert.equal(partner.hp, definition(partner.id).hp);
    assert.equal(match.config.activityV119, undefined);
    assert.equal(enemies.length, protocol.waves[0].concurrent);
    assert.ok(enemies.every(enemy => enemy.hp >= 15 && enemy.hp <= 35));
    assert.equal(match.config.hordeV180.protocolId, protocol.id);
    assert.equal(view(match).alive, 2); assert.equal(view(match).friendlyFire, false);
  }
  for (const blocked of [{ activityV119: { branch: 'horde', id: protocols[0].id } },
    { activityV119: { branch: 'campaign', id: 'xt-campaign-1' } }, { operationV188: { id: 'anything' } },
    { practice: true }, { practiceV207: true }, { practiceSandboxV208: true }, { training: true },
    { resumeSnapshot: {} }, { resumeDuelSnapshot: {} }, { exhibitionV232: { mode: 'tag' } }]) {
    assert.equal(normalize({ ...config, ...blocked }), null);
    assert.equal(coop(blocked).coopV234, undefined);
  }
  for (const invalid of [{ partnerId: 'unknown', protocolId: protocols[0].id },
    { partnerId: 'warrior', partnerVariant: 'invented', protocolId: protocols[0].id },
    { partnerId: 'warrior', protocolId: 'xth186-boss-finale' }]) assert.equal(normalize({ coopV234: invalid }), null);
});

test('two independent controller pads move both humans directly while enemies retain their native brains', t => {
  const match = coop();
  const pads = [0, 1].map(index => ({ index, id: `fixture-${index}`, connected: true, mapping: 'standard',
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })) }));
  // Injected standard gamepads exercise the production input adapter; no claim
  // is made about a physical device or browser here.
  const controller = localInput({ readGamepads: () => pads,
    onRelease: (side, controls) => release(match, side, controls) });
  t.after(() => controller.stop()); controller.poll();
  const before = match.fighters.slice(0, 2).map(actor => actor.x);
  pads[0].axes[0] = 1; pads[1].axes[0] = 1; controller.poll();
  for (let tick = 0; tick < 30; tick++) step(match, 1 / 120, controller.getPlayerInput(), controller.getOpponentInput());
  assert.ok(match.fighters[0].x > before[0]); assert.ok(match.fighters[1].x > before[1]);
  assert.ok(actors(match).enemies.every(enemy => enemy.aiV180.decisions > 0));
  assert.equal(match.opponentInputSourceV163, 'cpu'); assert.equal(match.partnerInputSourceV234, 'direct');
  pads[0].axes[0] = 0; pads[1].axes[0] = 0; controller.poll();
  pads[0].buttons[2] = { value: 1, pressed: true }; pads[1].buttons[3] = { value: 1, pressed: true }; controller.poll();
  step(match, 1 / 120, controller.getPlayerInput(), controller.getOpponentInput());
  assert.equal(match.fighters[0].attack?.kind, 'light'); assert.equal(match.fighters[1].attack?.kind, 'heavy');
});

test('P1 and P2 independently kill physical targets and team attacks never damage a teammate', () => {
  const match = coop(), { player, partner, enemies } = actors(match);
  // Spatial fixtures only: native attacks, active frames, contact and damage.
  player.x = -400; partner.x = 500;
  for (const enemy of enemies) enemy.x = 1750;
  approach(player, enemies[0]); approach(partner, enemies[1]);
  const hp = [player.hp, partner.hp]; ticks(match, 60, { heavy: true }, { heavy: true });
  assert.ok(player.stats.hits > 0); assert.ok(partner.stats.hits > 0);
  assert.equal(match.hordeV180.totalKills, 2);
  assert.deepEqual(view(match).stats, { hits: player.stats.hits + partner.stats.hits,
    damage: player.stats.damage + partner.stats.damage, blocks: 0, specials: 0 });
  assert.equal(player.hp, hp[0]); assert.equal(partner.hp, hp[1]);
  const friends = coop(), team = actors(friends);
  team.player.x = 500; team.partner.x = 510;
  for (const enemy of team.enemies) enemy.x = 1750;
  ticks(friends, 60, { heavy: true }, { heavy: true });
  assert.equal(team.player.hp, definition(team.player.id).hp);
  assert.equal(team.partner.hp, definition(team.partner.id).hp);
  assert.equal(view(friends).stats.damage, 0);
});

test('enemies choose the nearest living human; null P2 stays neutral and one KO leaves the other fighting', () => {
  const match = coop({ coopV234: { partnerId: 'runner', protocolId: 'xth180-incoming-1' } });
  const { player, partner, enemies } = actors(match);
  player.x = -650; partner.x = 650; enemies[0].x = -450; enemies[1].x = 850;
  step(match, 1 / 120, {}, null);
  assert.ok(match.fighters.every(actor => Number.isFinite(actor.x) && Number.isFinite(actor.y)));
  assert.equal(enemies[0].targetInstanceV234, player.instanceIdV180);
  assert.equal(enemies[1].targetInstanceV234, partner.instanceIdV180);
  assert.equal(partner.attack, null); assert.equal(partner.stats.hits, 0);
  for (let tick = 0; tick < 120 * 100 && view(match).alive === 2; tick++) step(match, 1 / 120, {}, {});
  assert.equal(view(match).alive, 1); assert.equal(match.result, null);
  const eliminated = [player, partner].find(actor => actor.hp <= 0), survivor = [player, partner].find(actor => actor.hp > 0);
  step(match, 1 / 120, { heavy: true }, { heavy: true });
  assert.ok(actors(match).enemies.every(enemy => enemy.targetInstanceV234 === survivor.instanceIdV180));
  assert.equal(eliminated.attack, null); assert.equal(eliminated.eliminatedV234, true);
  for (let tick = 0; tick < 120 * 100 && !match.result; tick++) step(match, 1 / 120, {}, {});
  assert.equal(match.result?.winner, 'opponent'); assert.equal(match.result.reason, 'coop-ko');
  assert.equal(player.hp, 0); assert.equal(partner.hp, 0);
  assert.ok(match.result.opponentStats.damage >= definition(player.id).hp + definition(partner.id).hp);
  assert.equal(match.events.filter(event => event.type === 'match-end').length, 1);
  assert.equal(nextRound(match), false);
});

test('two sets of legal human controls clear all waves against native CPUs with persistent HP and one team result', () => {
  const match = coop(); let previousWave = 1, hp = match.fighters.slice(0, 2).map(actor => actor.hp), maxEnemies = 0;
  for (let tick = 0; tick < 120 * 240 && !match.result; tick++) {
    const { player, partner, enemies } = actors(match);
    const controls = [player, partner].map((actor, index) => {
      const target = [...enemies].sort((a, b) => Math.abs(a.x - actor.x) - Math.abs(b.x - actor.x))[0];
      return { left: target?.x < actor.x, right: target?.x > actor.x,
        heavy: tick % 180 === index * 50, light: tick % 180 === 90 + index * 50 };
    });
    if (match.hordeV180.wave !== previousWave) {
      assert.ok(player.hp <= hp[0] && partner.hp <= hp[1], 'waves do not heal either human');
      previousWave = match.hordeV180.wave;
    }
    hp = [player.hp, partner.hp]; maxEnemies = Math.max(maxEnemies, enemies.length);
    assert.ok(enemies.length <= 8); assert.ok(match.fighters.length <= 10);
    step(match, 1 / 120, ...controls);
  }
  assert.ok(maxEnemies >= 3);
  assert.equal(match.result?.winner, 'player'); assert.equal(match.result.reason, 'coop-cleared');
  assert.equal(match.hordeV180.totalKills, match.hordeV180.totalEnemies);
  assert.equal(match.hordeV180.wavesCleared, match.hordeV180.waveCount);
  assert.equal(actors(match).enemies.length, 0, 'dead enemies are retired');
  assert.ok(match.result.coopV234.players.every(player => player.stats.damage > 0));
  assert.deepEqual(match.result.playerStats, view(match).stats);
  assert.equal(match.result.activityV119, undefined); assert.equal(match.config.activityV119, undefined);
  assert.equal(match.events.filter(event => event.type === 'match-end').length, 1);
  const terminal = snapshot(match); ticks(match, 120, { special: true }, { special: true });
  assert.deepEqual(snapshot(match), terminal);
});

test('pause freezes state, clears live projectiles, gates both held attacks and releases P2 without touching CPUs', () => {
  const match = coop(); ticks(match, 4, { heavy: true }, { heavy: true });
  assert.equal(match.fighters[0].attack.kind, 'heavy'); assert.equal(match.fighters[1].attack.kind, 'heavy');
  pause(match, true); const paused = snapshot(match); ticks(match, 120, { heavy: true }, { heavy: true });
  assert.deepEqual(snapshot(match), paused);
  assert.ok(match.fighters.slice(0, 2).every(actor => actor.attack === null && actor.rearmControls.heavy));
  const cpuEdges = actors(match).enemies.map(enemy => structuredClone(enemy.previousInput));
  release(match, 'opponent', {});
  assert.equal(match.fighters[1].rearmControls.heavy, false);
  assert.equal(match.fighters[0].rearmControls.heavy, true);
  assert.deepEqual(actors(match).enemies.map(enemy => enemy.previousInput), cpuEdges);
  pause(match, false); ticks(match, 3, { heavy: true }, {});
  assert.equal(match.fighters[0].attack, null); assert.equal(match.fighters[1].attack, null);
  release(match, 'player', {}); ticks(match, 1); ticks(match, 1, { heavy: true }, { heavy: true });
  assert.equal(match.fighters[0].attack?.kind, 'heavy'); assert.equal(match.fighters[1].attack?.kind, 'heavy');
  const ranged = coop({ playerId: 'spitter', coopV234: { partnerId: 'spitter', protocolId: 'xth180-incoming-1' } });
  ticks(ranged, 50, { special: true }, { special: true });
  assert.ok(ranged.projectiles.length > 0);
  assert.ok(ranged.projectiles.every(shot => ['player', 'coop-p2'].includes(shot.ownerInstanceV180)));
  pause(ranged, true); assert.equal(ranged.projectiles.length, 0);
  assert.equal(restore(snapshot(ranged)), null, 'cooperative free play cannot enter a progression checkpoint');
});

test('P2 parries a real native CPU attack and its riposte targets that instance among two nearby enemies', () => {
  const match = coop({ coopV234: { partnerId: 'import-game-afe2-warden', protocolId: 'xth180-incoming-1' } });
  const { player, partner, enemies } = actors(match), [target, other] = enemies;
  // Positions isolate the native CPU contact; no CPU input or attack is injected.
  player.x = -700; partner.x = 500;
  for (const enemy of enemies) { enemy.x = 1700; enemy.facing = -1; }
  approach(partner, target);
  for (let tick = 0; tick < 1000 && !parryReceipt(match, partner); tick++) {
    const spec = target.attack && attackSpec(definition(target.id), target.attack.kind, attacks[target.attack.kind]);
    const imminent = spec && target.attack.age + 1 / 120 >= spec.startup && target.attack.age < spec.startup + spec.active;
    step(match, 1 / 120, {}, imminent ? { parry: true } : {});
  }
  const receipt = parryReceipt(match, partner); assert.ok(receipt); assert.equal(validParry(match, receipt), true);
  assert.equal(receipt.targetInstanceV180, 'coop-p2'); assert.equal(parryOpening(match, partner), target);
  assert.equal(parryReceipt(match, player), null);
  // Explicit full-meter precondition fixture, as in the native riposte suite.
  partner.superMeterV148 = 100; step(match, 1 / 120, {}, { guard: true, super: true });
  assert.equal(partner.attack?.kind, 'super-riposte'); assert.equal(partner.attack.riposteV208.target, target.instanceIdV180);
  approach(partner, other, 25); other.spawnTickV180 = match.tick; // Spatial/grace fixture prevents an interruption.
  const hp = other.hp; ticks(match, 45);
  assert.equal(target.hp, 0); assert.equal(other.hp, hp); assert.equal(partner.stats.hits, 1);
  assert.equal(partner.superMeterV148, 0);
  const legacyView = { ...match }; delete legacyView.coopV234;
  assert.equal(validParry(legacyView, receipt), false, 'P2 identity is admitted only with cooperative opt-in');
});

test('P2 native acid owns its settled residue, spares P1 and gives every enemy its own contact cadence', () => {
  const match = coop({ coopV234: { partnerId: 'drive-v123-fte-pathogen-queen-right-v13', protocolId: 'xth180-incoming-1' } });
  const { player, partner } = actors(match); player.x = -700; partner.x = 0;
  ticks(match, 145, {}, { special: true });
  assert.ok(match.acidPoolsV152.length > 0, 'actual native signature projectiles settle into armed pools');
  assert.ok(match.acidPoolsV152.every(pool => pool.ownerInstanceV234 === 'coop-p2'));
  const pool = match.acidPoolsV152[0], enemies = actors(match).enemies;
  // Spatial fixtures expose the actors to residue produced by the actual shot.
  for (const enemy of enemies) enemy.x = 1750;
  partner.x = 1200; player.x += pool.x - body(player).center;
  const friendlyHp = player.hp; ticks(match, 1); assert.equal(player.hp, friendlyHp);
  player.x = -700;
  for (const enemy of enemies) { enemy.x += pool.x - body(enemy).center; enemy.spawnTickV180 = match.tick; }
  const hp = enemies.map(enemy => enemy.hp), damage = partner.stats.damage;
  ticks(match, 1);
  assert.ok(enemies.every((enemy, index) => enemy.hp < hp[index]));
  assert.equal(partner.stats.acidTicksV152, enemies.length);
  assert.equal(partner.stats.damage - damage, hp.reduce((sum, value, index) => sum + value - enemies[index].hp, 0));
  assert.equal(player.stats.acidTicksV152, undefined);
  assert.equal(new Set(enemies.map(enemy => match.coopV234.acidNextHitByInstance[enemy.instanceIdV180])).size, 1);
  pause(match, true); assert.equal(match.acidPoolsV152, undefined);
});

test('the deadline is a team defeat and 30/60/120 Hz produce identical complete simulation snapshots', () => {
  const timeout = coop(); timeout.timeRemaining = 1 / 120; ticks(timeout, 1);
  assert.equal(timeout.result.winner, 'opponent'); assert.equal(timeout.result.reason, 'coop-time');
  const states = [30, 60, 120].map(rate => {
    const match = coop({ coopV234: { partnerId: 'spitter', protocolId: 'xth180-blackout-5' } });
    for (let frame = 0; frame < rate * 8; frame++) step(match, 1 / rate, { guard: true }, { special: true });
    assert.ok(match.projectiles.length <= 64); assert.ok(actors(match).enemies.length <= 8);
    return snapshot(match);
  });
  assert.deepEqual(states[0], states[1]); assert.deepEqual(states[1], states[2]);
});

test('non-opt-in V233 duel, free horde, activity horde and tag snapshots remain byte-identical to cb2bbc7f', () => {
  // Captured before editing the engine at the stated baseline, from the exact
  // configs/input stream below. This checks serialized bytes, including events.
  const baselines = [
    [{}, '2e69b36c1b6d1525275b6372b9a7bcef74a77dce72c9e52f3efd71f4f4e6d7a7'],
    [{ hordeV180: { protocolId: 'xth180-incoming-1' } }, 'd75a47e9017c4a4a719cb9b50ee667ae44278735a05471bbb13dc1fa7f16ed28'],
    [{ activityV119: { branch: 'horde', id: 'xth180-blackout-2' } }, 'e9de8485553993e6a6b5836120f195c7325a4f43fc2232d1a2b87b55c5ff1e44'],
    [{ exhibitionV232: { mode: 'tag', playerTeam: [{ id: 'warrior' }, { id: 'runner' }],
      opponentTeam: [{ id: 'arachnoid' }, { id: 'prowler' }] } }, '706b2693d119f8fb2765e875cac26e5b74fe55bfb8edda0f0220e0ff155b20db'],
  ];
  for (const [extra, expected] of baselines) {
    const match = create({ seed: 234, introSeconds: 0, ...extra });
    for (let tick = 0; tick < 600; tick++) step(match, 1 / 120,
      { right: tick < 90, heavy: tick % 180 === 0 }, extra.exhibitionV232 ? {} : null);
    assert.equal(createHash('sha256').update(JSON.stringify(match)).digest('hex'), expected);
    assert.equal(match.coopV234, undefined);
  }
});
