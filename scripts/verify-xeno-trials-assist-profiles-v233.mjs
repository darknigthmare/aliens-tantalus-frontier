import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  releaseXenoTrialsControlsV150 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsFighterV96 } from '../src/xeno-trials-data-v96.js';
import { getXenoTrialsAttackV147, getXenoTrialsAttackStyleV147 } from '../src/xeno-trials-signatures-v147.js';
import { XENO_TRIALS_ATTACKS_V96 } from '../src/xeno-trials-combat-contract-v186.js';
import { XENO_TRIALS_ASSIST_PROFILES_V233 as profiles, getXenoTrialsAssistProfilesV233,
  normalizeXenoTrialsAssistProfilesV233, validateXenoTrialsAssistProfilesV233 } from '../src/xeno-trials-assist-profiles-v233.js';
import { getXenoTrialsAssistReadinessV232, getXenoTrialsAssistViewV232,
  getXenoTrialsAssistActorsV232 } from '../src/xeno-trials-assists-v232.js';

// Explicit fixtures: admitted teams, initial meter and floor positions only.
// Commands, stamina, projectiles, guard, parry, damage, KO and withdrawal all
// pass through the real public 120 Hz engine. No combat callback is injected.
const sides = ['player', 'opponent'];
function fixture(profile = 'heavy', slot = 0, reserveId = 'warrior', extension = true) {
  const side = sides[slot], exhibitionV232 = { mode: 'tag', assists: true, controls: 'local',
    playerTeam: [{ id: 'warrior' }, { id: 'warrior' }],
    opponentTeam: [{ id: 'warrior' }, { id: 'warrior' }],
    ...(extension ? { assistProfilesV233: { player: 'light', opponent: 'light', [side]: profile } } : {}) };
  exhibitionV232[`${side}Team`][1] = { id: reserveId };
  const match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior', introSeconds: 0,
    roundsToWin: 2, roundSeconds: 180, holdRoundTransition: true, seed: 233, exhibitionV232 });
  const owner = match.fighters[slot], enemy = match.fighters[1 - slot];
  owner.x = slot ? 710 : 290; enemy.x = owner.x + (slot ? -1 : 1) * 210;
  owner.facing = slot ? -1 : 1; enemy.facing = -owner.facing; owner.superMeterV148 = 100;
  const actor = match.tagV232.teams[side].members[1], state = match.assistsV232.sides[side];
  const step = (own = {}, other = {}) => stepXenoTrialsMatchV96(match, 1 / 120, ...(slot ? [other, own] : [own, other]));
  const advance = (ticks, own = {}, other = {}) => { for (let n = 0; n < ticks; n++) step(own, other); };
  const finish = (other = {}) => {
    let budget = 700;
    while (getXenoTrialsAssistActorsV232(match).length && budget-- > 0) step({}, other);
    assert.ok(budget > 0, 'the native deployment must finish within its bounded lifetime');
  };
  return { match, owner, enemy, actor, side, state, step, advance, finish };
}

test('V233 choices validate strictly and admit special only from each exact native projectile kit', () => {
  assert.equal(validateXenoTrialsAssistProfilesV233({ player: 'heavy', opponent: 'special' }), true);
  for (const value of [null, [], {}, { player: 'heavy' }, { player: 'laser', opponent: 'light' },
    { player: 'heavy', opponent: 'light', extra: true }]) assert.equal(validateXenoTrialsAssistProfilesV233(value), false);
  assert.equal(normalizeXenoTrialsAssistProfilesV233({ mode: 'tag', assists: true }), null);
  assert.equal(normalizeXenoTrialsAssistProfilesV233({ mode: 'duel', assists: true, assistProfilesV233: {} }), null);
  assert.deepEqual(normalizeXenoTrialsAssistProfilesV233({ mode: 'tag', assists: true,
    assistProfilesV233: { player: 'laser' } }), { player: 'light', opponent: 'light' });
  const before = JSON.stringify(XENO_TRIALS_FIGHTERS_V96), allowed = new Set(['acid', 'pulse', 'aimed-acid', 'acid-cluster', 'ground-wave']);
  for (const definition of XENO_TRIALS_FIGHTERS_V96) {
    const options = getXenoTrialsAssistProfilesV233(definition);
    assert.deepEqual(options.slice(0, 2).map(option => option.id), ['light', 'heavy'], definition.id);
    assert.equal(options.some(option => option.id === 'special'), allowed.has(getXenoTrialsAttackStyleV147(definition, 'special')), definition.id);
    assert.ok(options.every(option => option.canonExact === false));
  }
  assert.equal(getXenoTrialsAssistProfilesV233({ ...getXenoTrialsFighterV96('warrior'), id: 'foreign', special: 'pulse' }).length, 0);
  assert.equal(getXenoTrialsAssistProfilesV233({ ...getXenoTrialsFighterV96('warrior'), special: 'pulse' }).some(option => option.id === 'special'), false);
  assert.equal(JSON.stringify(XENO_TRIALS_FIGHTERS_V96), before);
  assert.equal(XENO_TRIALS_FIGHTERS_V96.length, 202);
});

test('absent V233 opt-in retains the exact baseline 9ce0c411 V232 JSON snapshot', () => {
  const f = fixture('light', 0, 'warrior', false);
  f.advance(240, { assist: true }, { guard: true });
  // Independently obtained from git archive 9ce0c411 with the identical fixture.
  assert.equal(createHash('sha256').update(JSON.stringify(f.match)).digest('hex'),
    '5f84295df7ed293e40811575d2b2971ec63637aea199b9c54032897d3344d298');
  assert.equal(f.match.config.exhibitionV232.assistProfilesV233, undefined);
  assert.equal(getXenoTrialsAssistReadinessV232(f.match, f.side).profileV233, undefined);
  assert.equal(f.match.clashV233, undefined);
});

test('both sides execute one real native heavy with readable costs and signed ownership', () => {
  for (const slot of [0, 1]) {
    const f = fixture('heavy', slot), hp = f.enemy.hp, stamina = f.actor.stamina;
    const native = getXenoTrialsAttackV147(getXenoTrialsFighterV96(f.actor.id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
    const ready = getXenoTrialsAssistReadinessV232(f.match, f.side);
    assert.equal(ready.profileV233, 'heavy'); assert.equal(ready.meterCost, 35);
    assert.equal(ready.profileCooldownTicksV233, 600); assert.equal(ready.staminaCostV233, native.cost);
    f.step({ assist: true });
    assert.equal(f.owner.superMeterV148, 65); assert.equal(f.state.cooldown, 600);
    let minimum = f.actor.stamina;
    for (let tick = 0; tick < profiles.heavy.maximumTicks; tick++) {
      f.step({ assist: true }); minimum = Math.min(minimum, f.actor.stamina);
    }
    const damage = Math.round(native.damage * getXenoTrialsFighterV96(f.actor.id).power);
    assert.equal(f.state.stats.accepted, 1); assert.equal(f.state.stats.attacks, 1);
    assert.equal(f.state.stats.damage, damage); assert.equal(f.enemy.hp, hp - damage);
    assert.equal(f.actor.stats.hits, 1); assert.equal(f.owner.stats.hits, 0);
    assert.ok(minimum <= stamina - native.cost);
    assert.equal(f.state.lastReceipt.profileV233, 'heavy');
    assert.equal(f.state.lastReceipt.attackKindV233, 'heavy'); assert.equal(f.state.lastReceipt.meterSpent, 35);
  }
});

test('heavy guard chips native HP/stamina and native timed parry catches the reserve only', () => {
  for (const slot of [0, 1]) {
    const guarded = fixture('heavy', slot), hp = guarded.enemy.hp, stamina = guarded.enemy.stamina;
    guarded.step({ assist: true }, { guard: true }); guarded.finish({ guard: true });
    assert.equal(guarded.enemy.stats.blocks, 1); assert.equal(guarded.enemy.hp, hp - 2);
    assert.ok(guarded.enemy.stamina < stamina); assert.equal(guarded.state.stats.blocksReceived, 1);
    const f = fixture('heavy', slot), before = f.enemy.hp;
    const spec = getXenoTrialsAttackV147(getXenoTrialsFighterV96(f.actor.id), 'heavy', XENO_TRIALS_ATTACKS_V96.heavy);
    f.step({ assist: true });
    while (f.match.tick < 12 + Math.floor(spec.startup * 120) - 3) f.step();
    f.step({}, { parry: true }); f.finish({ parry: true });
    assert.equal(f.enemy.hp, before); assert.equal(f.state.stats.damage, 0);
    assert.equal(f.state.stats.parriesReceived, 1); assert.equal(f.state.lastReceipt.reason, 'parried');
    assert.equal(f.enemy.parryV208.openingId, 0);
  }
});

test('heavy entry can be counterhit and interrupted with real persistent reserve damage', () => {
  for (const slot of [0, 1]) {
    const f = fixture('heavy', slot), hp = f.actor.hp, enemyHp = f.enemy.hp;
    f.step({ assist: true }, { light: true }); f.advance(120, {}, { light: true });
    assert.ok(f.actor.hp < hp); assert.equal(f.enemy.hp, enemyHp);
    assert.equal(f.state.stats.interruptions, 1); assert.equal(f.state.stats.attacks, 0);
    assert.equal(f.state.stats.receivedDamage, hp - f.actor.hp);
    assert.equal(f.state.lastReceipt.reason, 'interrupted'); assert.equal(f.owner.superMeterV148, 65);
  }
});

test('a non-projectile reserve cannot call a configured special or spend its owner meter', () => {
  for (const slot of [0, 1]) {
    const f = fixture('special', slot, 'warrior');
    assert.equal(getXenoTrialsAssistReadinessV232(f.match, f.side).reason, 'profile-unavailable');
    f.step({ assist: true }); f.advance(500, { assist: true });
    assert.equal(f.state.stats.accepted, 0); assert.equal(f.state.stats.rejected, 1);
    assert.equal(f.owner.superMeterV148, 100); assert.deepEqual(f.match.projectiles, []);
    assert.equal(f.actor.stats.specials, 0);
  }
});

test('native special admission checks its stamina, own cooldown and exhibition restrictions before debit', () => {
  const f = fixture('special', 0, 'import-game-afe2-warden');
  assert.equal(getXenoTrialsAssistReadinessV232(f.match, f.side).meterCost, 45);
  f.actor.specialCooldown = 1;
  assert.equal(getXenoTrialsAssistReadinessV232(f.match, f.side).reason, 'special-cooldown');
  f.actor.specialCooldown = 0; f.actor.stamina = 0;
  assert.equal(getXenoTrialsAssistReadinessV232(f.match, f.side).reason, 'stamina');
  f.actor.stamina = 100; f.match.config.rulesV119.noSpecial = true;
  assert.equal(getXenoTrialsAssistReadinessV232(f.match, f.side).reason, 'special-restricted');
  f.step({ assist: true }); assert.equal(f.owner.superMeterV148, 100);
});

test('every admitted native special emits its own projectile with exact member/deployment/owner signatures', () => {
  const eligible = XENO_TRIALS_FIGHTERS_V96.filter(definition => getXenoTrialsAssistProfilesV233(definition).some(profile => profile.id === 'special'));
  assert.ok(eligible.length > 3);
  for (const definition of eligible) for (const slot of [0, 1]) {
    const f = fixture('special', slot, definition.id);
    f.enemy.x = f.owner.x + f.owner.facing * 420;
    f.step({ assist: true });
    assert.equal(f.owner.superMeterV148, 55, definition.id); assert.equal(f.state.cooldown, 720);
    let projectile = null;
    for (let tick = 0; tick < 180 && !projectile && f.state.deployment; tick++) {
      f.step(); projectile = f.match.projectiles.find(shot => shot.ownerMemberV232 === f.actor.instanceIdV232);
    }
    assert.ok(projectile, `${definition.id} must emit a real projectile on side ${slot}`);
    assert.equal(projectile.ownerAssistInstanceV233, f.state.deployment.instanceId);
    assert.equal(projectile.assistOwnerInstanceV233, f.owner.instanceIdV232);
    assert.equal(projectile.owner, f.side);
    assert.equal(f.actor.stats.specials, 1); assert.equal(f.owner.stats.specials, 0);
    f.finish();
    assert.equal(f.state.stats.attacks, 1); assert.equal(f.state.lastReceipt.attackKindV233, 'special');
    assert.equal(f.state.lastReceipt.reason, 'complete');
    assert.equal(f.match.projectiles.some(shot => shot.ownerAssistInstanceV233 === projectile.ownerAssistInstanceV233), false);
  }
});

test('signature projectile damage and guard use actual native receipts attributed to the reserve', () => {
  for (const slot of [0, 1]) for (const guard of [false, true]) {
    const f = fixture('special', slot, 'import-game-afe2-warden'), hp = f.enemy.hp;
    f.enemy.x = f.owner.x + f.owner.facing * 420;
    f.step({ assist: true }, { guard }); f.finish({ guard });
    const native = getXenoTrialsAttackV147(getXenoTrialsFighterV96(f.actor.id), 'special', XENO_TRIALS_ATTACKS_V96.special);
    const expected = Math.round(native.damage * getXenoTrialsFighterV96(f.actor.id).power * (guard ? .08 : 1));
    assert.equal(f.enemy.hp, hp - expected); assert.equal(f.state.stats.damage, expected);
    assert.equal(f.actor.stats.damage, expected); assert.equal(f.owner.stats.damage, 0);
    assert.equal(f.state.stats.blocksReceived, guard ? 1 : 0);
    const receipt = f.match.events.find(row => row.type === (guard ? 'block' : 'hit'));
    assert.equal(receipt.attackerInstanceV232, f.actor.instanceIdV232);
    assert.equal(receipt.attackerAssistInstanceV232, f.state.lastReceipt.instanceId);
  }
});

test('Queen residue keeps exact signed native ownership through falling, settling and deployment withdrawal', () => {
  for (const slot of [0, 1]) {
    const f = fixture('special', slot, 'drive-v123-fte-pathogen-queen-right-v13');
    f.enemy.x = f.owner.x + f.owner.facing * 420;
    const hp = f.enemy.hp; f.step({ assist: true });
    const id = f.state.deployment.instanceId;
    let falling = false, settled = false, budget = 450;
    while (f.state.deployment && budget-- > 0) {
      f.step();
      falling ||= Boolean(f.match.acidDropsV152?.length);
      settled ||= Boolean(f.match.acidPoolsV152?.length);
      for (const effect of [...f.match.acidDropsV152 || [], ...f.match.acidPoolsV152 || []]) {
        assert.equal(effect.ownerMemberV232, f.actor.instanceIdV232);
        assert.equal(effect.ownerAssistInstanceV233, id);
        assert.equal(effect.assistOwnerInstanceV233, f.owner.instanceIdV232);
      }
    }
    assert.ok(budget > 0); assert.equal(falling, true); assert.equal(settled, true);
    assert.ok(f.match.events.some(event => event.type === 'acid-contact-v152'));
    assert.equal(f.state.stats.damage, hp - f.enemy.hp);
    assert.equal(f.owner.stats.damage, 0); assert.equal(f.actor.stats.damage, f.state.stats.damage);
    assert.equal(f.match.acidPoolsV152.length, 0); assert.equal(f.match.acidDropsV152.length, 0);
    const after = f.enemy.hp; f.advance(120); assert.equal(f.enemy.hp, after);
  }
});

test('pause cancels signed shots and held assist cannot repeat after cooldown without physical release', () => {
  const f = fixture('special', 0, 'import-game-afe2-warden'); f.enemy.x = 1000;
  f.step({ assist: true });
  while (!f.match.projectiles.length) f.step({ assist: true });
  const id = f.state.deployment.instanceId, enemyHp = f.enemy.hp;
  setXenoTrialsPausedV96(f.match, true);
  assert.equal(f.state.deployment, null); assert.equal(f.match.projectiles.some(shot => shot.ownerAssistInstanceV233 === id), false);
  setXenoTrialsPausedV96(f.match, false); f.advance(730, { assist: true });
  assert.equal(f.state.stats.accepted, 1); assert.equal(f.enemy.hp, enemyHp);
  releaseXenoTrialsControlsV150(f.match, f.side, {}); f.step({ assist: true });
  assert.equal(f.state.stats.accepted, 2); assert.equal(f.owner.superMeterV148, 10);
});

test('profile exhibitions remain deterministic at 30/60/120 Hz and keep detached views', () => {
  for (const [profile, reserve] of [['heavy', 'warrior'], ['special', 'import-game-afe2-warden']]) {
    const snapshots = [30, 60, 120].map(hz => {
      const f = fixture(profile, 0, reserve); f.enemy.x = 710;
      for (let frame = 0; frame < hz * 4; frame++) stepXenoTrialsMatchV96(f.match, 1 / hz, { assist: true }, {});
      const view = getXenoTrialsAssistViewV232(f.match), before = JSON.stringify(f.match);
      view.sides.player.stats.damage = 9999;
      assert.equal(JSON.stringify(f.match), before);
      return JSON.stringify(f.match);
    });
    assert.equal(snapshots[0], snapshots[1]); assert.equal(snapshots[1], snapshots[2]);
  }
});

test('campaigns, horde, operations and practice remain outside every profile extension', () => {
  const exhibition = fixture('special', 0, 'import-game-afe2-warden').match.config.exhibitionV232;
  for (const extra of [{ activityV119: { branch: 'campaign', id: 'campaign-hive' } },
    { hordeV180: { protocolId: 'test' } }, { operationV188: { id: 'test' } },
    { practice: true }, { practiceV207: true }, { practiceV208: true }]) {
    const match = createXenoTrialsMatchV96({ playerId: 'warrior', opponentId: 'warrior',
      introSeconds: 0, exhibitionV232: exhibition, ...extra });
    assert.equal(match.config.exhibitionV232, undefined); assert.equal(match.assistsV232, undefined);
    assert.equal(match.clashV233, undefined);
  }
});
