import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96 as create, stepXenoTrialsMatchV96 as step,
  setXenoTrialsPausedV96 as pause, releaseXenoTrialsControlsV150 as release,
  XENO_TRIALS_STEP_V96 as STEP, XENO_TRIALS_ATTACKS_V96 as attacks } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsCoopActorsV234 as actors } from '../src/xeno-trials-coop-v234.js';
import { getXenoTrialsBodyBoundsV105 as bounds } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsFighterV96 as definition } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147 as specFor } from '../src/xeno-trials-signatures-v147.js';

const coop = (playerId, partnerId) => create({ playerId, seed: 234, introSeconds: 0,
  coopV234: { partnerId, protocolId: 'xth180-incoming-1' } });
const tick = (match, p1 = {}, p2 = {}) => step(match, STEP, p1, p2);

for (const shooterIndex of [0, 1]) {
  test(`P${shooterIndex + 1} native acid projectile crosses its friendly body and credits only its own instance`, () => {
    const match = coop('spitter', 'spitter'), { player, partner, enemies } = actors(match);
    const [source, friend] = shooterIndex === 0 ? [player, partner] : [partner, player];
    // Declared spatial fixture: a friendly body is between the emitting actor
    // and the nearest hostile. All shots, movement and contacts are native.
    source.x = 400; friend.x = 600;
    for (const enemy of enemies) enemy.x = -700;
    const target = enemies[0]; target.x = 1000;
    const friendHp = friend.hp;
    let crossedFriend = false, emitted = false;
    for (let n = 0; n < 150 && target.hp > 0; n++) {
      const controls = n === 0 ? { special: true } : {};
      tick(match, shooterIndex === 0 ? controls : {}, shooterIndex === 1 ? controls : {});
      for (const projectile of match.projectiles.filter(shot => shot.ownerInstanceV180 === source.instanceIdV180)) {
        emitted = true;
        const body = bounds(friend);
        if (projectile.x >= body.left && projectile.x <= body.right) crossedFriend = true;
      }
    }
    assert.equal(emitted, true);
    assert.equal(crossedFriend, true);
    assert.equal(target.hp, 0);
    assert.equal(friend.hp, friendHp);
    assert.ok(source.stats.damage > 0);
    assert.equal(friend.stats.damage, 0);
    assert.ok(match.events.some(event => event.type === 'hit'
      && event.attackerInstanceV180 === source.instanceIdV180
      && event.targetInstanceV180 === target.instanceIdV180));
  });
}

test('P2 native detonation consumes P2, damages hostiles and keeps the exposed teammate alive', () => {
  const match = coop('warrior', 'synth-detonator'), { player, partner, enemies } = actors(match);
  // Spatial and spawn-grace fixture isolates the native self-consuming action
  // from an unrelated interruption; HP, attacks and verdict are not injected.
  player.x = 620; partner.x = 420;
  for (const [index, enemy] of enemies.entries()) {
    enemy.x = 700 + index * 12;
    enemy.spawnTickV180 = 1000;
  }
  const hp = player.hp;
  for (let n = 0; n < 180 && partner.hp > 0; n++) tick(match, {}, n === 0 ? { special: true } : {});
  const explosion = match.synthEffectsV110?.find(effect => effect.kind === 'detonation');
  assert.ok(explosion);
  const body = bounds(player);
  assert.ok(Math.abs(explosion.x - body.center) < explosion.radius, 'P1 was inside the blast radius');
  assert.equal(partner.hp, 0);
  assert.equal(partner.eliminatedV234, true);
  assert.equal(player.hp, hp);
  assert.ok(partner.stats.damage > 0);
  assert.equal(match.result, null, 'a surviving teammate continues through the remaining wave');
  tick(match);
  assert.ok(actors(match).enemies.every(enemy => enemy.targetInstanceV234 === player.instanceIdV180));
});

for (const fallenIndex of [0, 1]) {
  test(`P${fallenIndex + 1} Burster death burst cannot damage the adjacent survivor or end the team early`, () => {
    const match = coop(fallenIndex === 0 ? 'burster' : 'warrior', fallenIndex === 1 ? 'burster' : 'warrior');
    const { player, partner, enemies } = actors(match);
    const [fallen, survivor] = fallenIndex === 0 ? [player, partner] : [partner, player];
    // Declared low-HP and spatial precondition: one genuine hostile CPU impact
    // defeats the Burster, whose native death burst then resolves normally.
    fallen.hp = 1; fallen.x = 600; survivor.x = 490;
    for (const enemy of enemies) enemy.x = 1800;
    enemies[0].x = 730;
    const hp = survivor.hp;
    for (let n = 0; n < 1000 && fallen.hp > 0; n++) tick(match);
    assert.equal(fallen.hp, 0);
    assert.equal(fallen.deathBurstV151, true);
    assert.equal(fallen.eliminatedV234, true);
    assert.ok(fallen.stats.damage > 0, 'the burst physically hit the hostile attacker');
    assert.equal(survivor.hp, hp);
    assert.equal(match.result, null);
    tick(match);
    assert.ok(actors(match).enemies.every(enemy => enemy.targetInstanceV234 === survivor.instanceIdV180));
  });
}

test('side-addressed ground grabs and paired captures remain denied in cooperative horde play', () => {
  const match = coop('dd-darwin-era-cultist', 'prowler'), { player, partner, enemies } = actors(match);
  player.x = 600; partner.x = 450;
  for (const enemy of enemies) enemy.x = 1800;
  const stamina = player.stamina, hp = player.hp;
  for (let n = 0; n < 100; n++) tick(match, { guard: true, heavy: true }, n === 0 ? { special: true } : {});
  assert.equal(match.grappleV153, undefined);
  assert.ok(!match.events.some(event => event.type === 'grapple-start-v153'));
  assert.ok(!match.events.some(event => event.grabIdV212));
  assert.equal(player.stats.specials, 0, 'a refused ground grab cannot charge a special');
  assert.equal(player.hp, hp, 'the admitted human captive cannot be caught by its friendly Prowler');
  assert.ok(partner.x > 600, 'the Prowler genuinely crossed its teammate during the native leap');
  assert.ok(player.stamina > stamina - 5, 'only ordinary guard drain was paid');
});

test('P2 native guard break and fresh get-up guard change only the P2 floor-recovery state', () => {
  const match = coop('warrior', 'warrior'), { player, partner, enemies } = actors(match);
  player.x = -700; partner.x = 500;
  for (const enemy of enemies) enemy.x = 1800;
  const target = enemies[0]; target.x = 650;
  // A low-stamina precondition is supplied immediately before a genuine native
  // CPU strike. No attack, impact, HP change, floor lock or result is injected.
  for (let n = 0; n < 1000 && !partner.groundRecoveryV211; n++) {
    const spec = target.attack && specFor(definition(target.id), target.attack.kind, attacks[target.attack.kind]);
    const imminent = spec && target.attack.age + STEP >= spec.startup
      && target.attack.age < spec.startup + spec.active;
    if (imminent) partner.stamina = 3;
    tick(match, {}, imminent ? { guard: true, ...(spec.contactBandV207 === 'low' ? { crouch: true } : {}) } : {});
  }
  const recovery = partner.groundRecoveryV211;
  assert.ok(recovery, 'the native CPU contact produced an admitted guard-break floor reaction');
  assert.equal(player.groundRecoveryV211, undefined);
  assert.ok(match.events.some(event => event.type === 'guard-break' && event.floorRecoveryV212
    && event.targetInstanceV180 === 'coop-p2' && event.id === recovery.breakId));
  // Move the crowd away after the hit to isolate the supported get-up window.
  for (const enemy of actors(match).enemies) enemy.x = 1800;
  while (match.tick - recovery.tick < 51) tick(match);
  tick(match, {}, { guard: true });
  assert.equal(partner.groundRecoveryV211.assistedAt, match.tick);
  assert.ok(partner.stun <= 8 * STEP);
  assert.equal(player.groundRecoveryV211, undefined);
  assert.ok(match.events.some(event => event.type === 'get-up-v211'
    && event.targetInstanceV180 === 'coop-p2' && event.breakIdV211 === recovery.breakId));
});

test('P2 release clears its advanced/parry gates while preserving P1 and hostile input state', () => {
  const match = coop('mire-v209-bigchap', 'mire-v209-bigchap'), { player, partner, enemies } = actors(match);
  for (const enemy of enemies) enemy.x = 1800;
  tick(match, { signature2: true }, { parry: true, signature3: true });
  pause(match, true);
  const playerGate = structuredClone(player.movesetV207), cpuInputs = enemies.map(enemy => structuredClone(enemy.previousInput));
  assert.ok(partner.parryV208.held && partner.parryV208.rearm);
  assert.ok(partner.movesetV207.held && partner.movesetV207.rearm);
  release(match, 'opponent', {});
  assert.equal(partner.parryV208.held, false);
  assert.equal(partner.parryV208.rearm, false);
  assert.equal(partner.movesetV207.held, 0);
  assert.equal(partner.movesetV207.rearm, 0);
  assert.deepEqual(player.movesetV207, playerGate);
  assert.deepEqual(enemies.map(enemy => enemy.previousInput), cpuInputs);
  pause(match, false);
  tick(match, { signature2: true }, { parry: true });
  assert.equal(player.attack, null);
  assert.equal(partner.parryV208.started, match.tick);
});
