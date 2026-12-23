// V188 spec 022 — the magazines of the franchise, laid over the untouched core catalogue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS as CORE, WEAPON_FINISH_BONUS_V188 } from '../src/content-core-v50.js';
import { WEAPONS } from '../src/content.js';
import { WEAPON_DOCUMENTED_FIGURES_V188 as FIGURES } from '../src/weapons-v188.js';
import { getArsenalProfileV188 } from '../src/weapon-arsenal-v188.js';
import { heldWeaponStandinV188 } from '../src/held-weapon-standins-v188.js';
import { resolveHeldWeaponProfileV125 } from '../src/held-weapon-profiles-v125.js';
import { createDefaultSave, getProcurementQuote } from '../src/save.js';

const byId = id => WEAPONS.find(weapon => weapon.id === id);

test('same weapons, same order, same identity: only the figures move', () => {
  assert.deepEqual(WEAPONS.slice(0, CORE.length).map(weapon => weapon.id), CORE.map(weapon => weapon.id)); // lot D follows (spec 023)
  WEAPONS.slice(0, CORE.length).forEach((weapon, index) => { for (const key of ['name', 'family', 'mark', 'rarity', 'penetration', 'manufacturer']) assert.deepEqual(weapon[key], CORE[index][key], weapon.id + ' ' + key); });
  assert.equal(byId('weapon-001-m41a-pulse-rifle'), CORE[0], 'the reviewed M41A is untouched');
});

test('the magazine a player loads is the published one, on the base model and its finishes', () => {
  const expected = { 'weapon-002-m41a2-pulse-rifle': 69, 'weapon-003-m4a3-service-pistol': 12, 'weapon-004-vp70-combat-pistol': 18, 'weapon-005-m56-smartgun': 200,
    'weapon-008-m39-submachine-gun': 48, 'weapon-009-m42a-scope-rifle': 15,
    'weapon-015-ua-571-c-sentry-gun': 500, 'weapon-017-f44aa-pulse-rifle': 400 };
  for (const [id, magazine] of Object.entries(expected)) {
    const index = CORE.findIndex(weapon => weapon.id === id);
    for (let at = index; at < 146; at += 40) { assert.equal(WEAPONS[at].magazine, magazine, WEAPONS[at].id); assert.equal(getArsenalProfileV188(WEAPONS[at]).feed.runtimeCapacity, magazine, WEAPONS[at].id); }
  }
  // Owner RN-9 (2026-12-23): VP70 at 18 (above), one bolt at a time on every finish. Earlier decisions stand: one rocket per tube, six chambers.
  for (let at = 21; at < 146; at += 40) { const profile = getArsenalProfileV188(WEAPONS[at]); assert.match(WEAPONS[at].id, /bolt-gun/); assert.deepEqual([profile.feed.runtimeCapacity, profile.feed.nativeBridge], [1, 'single']); }
  for (const [id, runtime] of [['weapon-011-m83-sadar', 1], ['weapon-021-357-magnum-revolver', 6]]) { assert.equal(byId(id).documentedV188, undefined, id); assert.equal(getArsenalProfileV188(byId(id)).feed.runtimeCapacity, runtime, id); }
  const tank = byId('weapon-006-m240-incinerator-unit'); assert.ok(Math.abs(tank.magazine / tank.fireRate - 20) < 1, 'about twenty seconds of fire');
});

test('every correction says where its figure comes from and never calls it exact', () => {
  for (const [id, figures] of Object.entries(FIGURES)) {
    assert.ok(CORE.some(weapon => weapon.id === id), id); assert.ok(figures.note, id);
    assert.ok(figures.url === null || /^https:\/\//.test(figures.url), id);
    assert.equal(byId(id).statsPolicy, 'documented-magazine-v188');
  }
});

test('finishes stay their base plus 5, 10 or 15 percent, and prices do not move', () => {
  const save = createDefaultSave();
  for (const [index, weapon] of WEAPONS.entries()) {
    if (!weapon.documentedV188) continue;
    if (index < 40) { assert.equal(getProcurementQuote(save, 'weapon', weapon).credits, getProcurementQuote(save, 'weapon', CORE[index]).credits, weapon.id); continue; }
    const base = WEAPONS[index % 40]; assert.equal(weapon.fireRate, base.fireRate); assert.ok(weapon.damage >= base.damage && weapon.damage <= Math.round(base.damage * (1 + WEAPON_FINISH_BONUS_V188[weapon.mark])), weapon.id);
  }
});

test('a weapon without its own plate is held with the plate of a relative, and keeps its identity', () => {
  let count = 0;
  for (const weapon of WEAPONS) {
    const like = heldWeaponStandinV188(weapon);
    assert.equal(Boolean(like), Boolean(weapon.placeholderCategoryV188), weapon.id);
    if (!like) continue;
    count++; assert.equal(resolveHeldWeaponProfileV125(weapon), null, weapon.id); assert.equal(resolveHeldWeaponProfileV125(like)?.portable, true, weapon.id);
  }
  assert.equal(count, 130); // 105 + lot D
});
