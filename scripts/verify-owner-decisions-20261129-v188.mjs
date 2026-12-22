// V188 — owner decisions of 2026-11-29: LD-4 (the horde event always in Act I), LD-5 (finish prices = base price
// + 10 / 20 / 30 %), Q-M7 (M56 smartgun on a hip harness) and Q-M8 (one-handed pistol grip). LD-1 (the « Rampant »
// caste) has its own suite: scripts/verify-crawler-caste-v188.mjs; LD-2 and LD-3: no change.
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs); the default save for the armoury.
// Declared injections: none beyond the seeds and the weapon given to `start`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, WORLDS, WEAPONS, LEVEL_SEEDS } from '../src/content.js';
import { WEAPON_FINISH_PRICE_BONUS_V188 } from '../src/content-core-v50.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { createDefaultSave, getProcurementQuote } from '../src/save.js';
import { validateHordeDirectorV132 } from '../src/horde-director-v132.js';
import { resolveHeldWeaponProfileV125, HELD_WEAPON_PROFILES_V125 } from '../src/held-weapon-profiles-v125.js';
import { translateHeldWeaponPoseV125 } from '../src/held-weapon-renderer-v125.js';
import { resolvePlayerArmPoseV125 } from '../src/player-body-rig-v125.js';
import { heldGripStyleV188, drawHipHarnessV188, M56_HARNESS_SLOT_V188 } from '../src/held-grip-styles-v188.js';
import { fixture, tick, prepare } from './engine-host-v188.mjs';

const campaign = id => CAMPAIGNS.find(entry => entry.id === id);
async function mission(item, seed) {
  const world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0];
  const options = { world, campaign: item, seed, levelSeeds: LEVEL_SEEDS };
  options.missionLevel = buildMissionLevelV52({ ...options, templateId: 'ship-interior-vertical', levelSeeds: LEVEL_SEEDS });
  return fixture({ campaign: item, seed, options, keepEnemies: true });
}

// —— LD-4 ——
test('LD-4: Act I always draws its horde event, even for an identity the V132 draw skips; generic missions keep the draw', async () => {
  const qz17 = campaign('special-narrative-qz17');
  let skipped = null;
  for (let seed = 1; seed <= 40 && !skipped; seed++) {
    const { engine } = await mission(qz17, seed);
    const state = engine.hordeDirectorV132;
    assert.equal(state.alwaysV188, true); assert.equal(state.eventSelected, true, `seed ${seed}`);
    if (Number.parseInt(state.stamp, 16) % 5 === 0) skipped = { seed, state: structuredClone(state), context: engine.hordeContextV132(engine.captureResumeState()) };
    engine.stop();
  }
  assert.ok(skipped, 'an Act I identity that the V132 draw would have skipped was found');
  assert.equal(skipped.state.phase, 'waiting', 'it waits for its first wave instead of being exhausted');
  assert.equal(validateHordeDirectorV132(skipped.state, skipped.context).valid, true, 'and saves and validates');
  // A forged flag is refused; a story save written before the decision (no flag) keeps its own draw.
  assert.equal(validateHordeDirectorV132({ ...skipped.state, alwaysV188: false }, skipped.context).valid, false);
  const before = { ...skipped.state, eventSelected: false, phase: 'exhausted' }; delete before.alwaysV188;
  assert.equal(validateHordeDirectorV132(before, skipped.context).valid, true, 'older Act I saves still resume');
  // Generic missions: no flag, the one-in-five draw by identity is unchanged.
  let draws = 0, none = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const { engine } = await mission(CAMPAIGNS.find(entry => entry.id.startsWith('pair-002')), seed);
    const state = engine.hordeDirectorV132; if (!state) { engine.stop(); continue; }
    assert.equal(state.alwaysV188, undefined); assert.equal(state.eventSelected, Number.parseInt(state.stamp, 16) % 5 !== 0);
    draws++; if (!state.eventSelected) none++;
    const context = engine.hordeContextV132(engine.captureResumeState());
    assert.equal(validateHordeDirectorV132({ ...state, alwaysV188: true, eventSelected: true }, context).valid, false, 'never forced in a generic mission');
    engine.stop();
  }
  assert.ok(draws > 10 && none > 0, `generic draws ${draws}, without event ${none}`);
});

// —— LD-5 ——
test('LD-5: a finish costs its base model price + 10 / 20 / 30 %; every other weapon keeps its price', () => {
  assert.deepEqual({ ...WEAPON_FINISH_PRICE_BONUS_V188 }, { Field: .1, Veteran: .2, Prototype: .3 });
  const save = createDefaultSave(), report = JSON.parse(readFileSync(new URL('../docs/development/stand-de-tir-reglages-v188.json', import.meta.url), 'utf8'));
  const ld5 = report.finishesV188.pricesLd5V188;
  assert.equal(ld5.total, 106); assert.equal(ld5.rows.length, 106);
  for (const weapon of WEAPONS) {
    const quote = getProcurementQuote(save, 'weapon', weapon).credits;
    const row = report.finishesV188.rows.find(entry => entry.id === weapon.id);
    if (!weapon.finishV188) { assert.equal(quote, row.price.after, `${weapon.id}: unchanged`); continue; }
    const base = WEAPONS.find(entry => entry.id === weapon.finishV188.baseId);
    const basis = base.priceBasisV188 || base; // spec 022: a corrected magazine does not move the price
    const raw = (140 + basis.damage * 8 + basis.magazine * 2 + basis.penetration * 3) * ({ common: 1, uncommon: 1.22, rare: 1.58, epic: 2, legendary: 2.6 }[base.rarity] || 1.15);
    assert.equal(quote, Math.ceil(raw * (1 + WEAPON_FINISH_PRICE_BONUS_V188[weapon.mark]) / 10) * 10, weapon.id);
    const basePrice = getProcurementQuote(save, 'weapon', base).credits;
    assert.ok(quote >= basePrice * (1 + WEAPON_FINISH_PRICE_BONUS_V188[weapon.mark]) - 10 && quote <= basePrice * (1 + WEAPON_FINISH_PRICE_BONUS_V188[weapon.mark]) + 10, weapon.id);
    const change = ld5.rows.find(entry => entry.id === weapon.id);
    assert.equal(change.after, quote); assert.equal(change.base, basePrice); assert.equal(row.price.lotD, change.lotD);
  }
  // The research discount still applies once.
  save.strategy.unlockedResearchIds.push('ship-logistics');
  const field = WEAPONS.find(entry => entry.id === 'weapon-041-m41a-pulse-rifle-field');
  assert.ok(getProcurementQuote(save, 'weapon', field).credits < getProcurementQuote(createDefaultSave(), 'weapon', field).credits);
});

// —— Q-M7 / Q-M8 ——
test('grip styles: every one-handed pistol profile and the four M56 smartgun ids; rifles unchanged', () => {
  const pistols = HELD_WEAPON_PROFILES_V125.filter(profile => profile.type === 'pistol');
  assert.ok(pistols.length >= 30 && pistols.every(profile => heldGripStyleV188(profile) === 'one-hand'));
  const m56 = HELD_WEAPON_PROFILES_V125.filter(profile => heldGripStyleV188(profile) === 'hip-harness').map(profile => profile.weaponId).sort();
  assert.deepEqual(m56, ['weapon-005-m56-smartgun', 'weapon-045-m56-smartgun-field', 'weapon-085-m56-smartgun-veteran', 'weapon-125-m56-smartgun-prototype']);
  for (const id of ['weapon-001-m41a-pulse-rifle', 'weapon-007-m37a2-pump-shotgun']) assert.equal(heldGripStyleV188(resolveHeldWeaponProfileV125(id)), null, id);
});

async function playerPose(weaponId, extra = {}) {
  const { engine, ctx } = await fixture({ options: { weapon: WEAPONS.find(entry => entry.id === weaponId) } });
  engine.enemies = []; engine.insertionGraceV188 = null; Object.assign(engine, extra);
  tick(engine, .5); await prepare(engine); tick(engine, .1);
  const rig = engine.resolvePlayerWeaponRigV125(engine.player), pose = engine.resolvePlayerWeaponPoseV125(engine.player);
  return { engine, rig, pose, arms: resolvePlayerArmPoseV125(rig.bodyRig, pose), ctx };
}
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test('Q-M8: a pistol is held at the end of the extended near arm; the off hand rests at the hip; the hand is on the grip', async () => {
  for (const id of ['weapon-003-m4a3-service-pistol', 'weapon-004-vp70-combat-pistol']) {
    const { engine, rig, pose, arms } = await playerPose(id);
    const shoulder = rig.bodyRig.shoulders.near, arm = rig.bodyRig.armLengths.near.upper + rig.bodyRig.armLengths.near.fore;
    assert.equal(pose.gripStyleV188, 'one-hand'); assert.equal(pose.support, null);
    assert.ok(gap(pose.grip, shoulder) > arm * .8, `${id}: extended (${gap(pose.grip, shoulder).toFixed(1)} of ${arm.toFixed(1)} px)`);
    assert.ok(gap(arms.near.hand, pose.grip) < 1e-6, `${id}: hand on the grip`);
    assert.ok(arms.far.hand.y - rig.bodyRig.shoulders.far.y > 20, `${id}: the off hand hangs at rest`);
    assert.ok(arms.far.service, 'drawn as a relaxed hand');
    engine.stop();
  }
});

test('Q-M7: the M56 at the hip on its harness slot; both hands on their contacts; the harness mount travels with the weapon', async () => {
  const { engine, rig, pose, arms } = await playerPose('weapon-005-m56-smartgun');
  assert.equal(pose.gripStyleV188, 'hip-harness');
  assert.ok(pose.grip.y - rig.bodyRig.shoulders.near.y > 15, 'the rear grip is low, at the hip');
  assert.ok(gap(arms.near.hand, pose.grip) < 1e-6 && gap(arms.far.hand, pose.support) < 1e-6, 'both hands on the weapon');
  const harness = pose.harnessV188;
  assert.equal(harness.slot, M56_HARNESS_SLOT_V188); assert.equal(harness.status, 'awaiting-final-art');
  const moved = translateHeldWeaponPoseV125(pose, 3, -2);
  assert.deepEqual(moved.harnessV188.mount, { x: harness.mount.x + 3, y: harness.mount.y - 2 }); assert.deepEqual(moved.harnessV188.hip, harness.hip);
  // Primitives only, under the weapon: no image, balanced state.
  const calls = []; let depth = 0;
  const ctx = new Proxy({ save() { depth++; }, restore() { depth--; } }, { get: (target, key) => key in target ? target[key] : (...args) => calls.push(key) });
  assert.equal(drawHipHarnessV188(ctx, pose), true); assert.equal(depth, 0);
  assert.ok(calls.includes('arc') && calls.includes('rect') && !calls.includes('drawImage'));
  // Reduced motion: no recoil and the same harness geometry.
  const reduced = await playerPose('weapon-005-m56-smartgun', { reducedMotion: true });
  // (the body differs by its secondary motion only: under a pixel)
  assert.equal(reduced.pose.recoil, 0); assert.ok(gap(reduced.pose.harnessV188.hip, harness.hip) < 1);
  reduced.engine.stop(); engine.stop();
});

test('Q-M7 / Q-M8: an accepted shot leaves from the drawn muzzle of the new grips', async () => {
  for (const id of ['weapon-003-m4a3-service-pistol', 'weapon-005-m56-smartgun']) {
    const { engine, pose } = await playerPose(id);
    const first = engine.bullets.length;
    assert.equal(engine.fire(engine.player), true, id);
    const bullet = engine.bullets.slice(first).find(entry => entry.owner === engine.player);
    const after = engine.resolvePlayerWeaponPoseV125(engine.player);
    assert.ok(bullet && gap(bullet, after.muzzle) < 1e-6, `${id}: origin ${JSON.stringify([bullet?.x, bullet?.y])} vs muzzle ${JSON.stringify(after.muzzle)}`);
    assert.ok(gap(pose.muzzle, after.muzzle) < 20, `${id}: the same grip`);
    engine.stop();
  }
});
