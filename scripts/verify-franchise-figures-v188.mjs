// Spec 023 — creatures, vehicles and equipment follow the works; the 25 missing weapons of lot D.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENEMIES, VEHICLES, EQUIPMENT, WEAPONS, SHIP_MODULES, NEURO_XENO_PROFILES, CONTENT_COUNTS, validateContent } from '../src/content.js';
import { ENEMIES as CORE_ENEMIES, VEHICLES as CORE_VEHICLES, EQUIPMENT as CORE_EQUIPMENT, WEAPONS as CORE_WEAPONS } from '../src/content-core-v50.js';
import * as CORE from '../src/content-core-v50.js';
import { ENEMY_BASE_FIGURES_V188, ENEMY_VARIANT_FACTORS_V188 } from '../src/enemies-v188.js';
import { VEHICLE_BASE_FIGURES_V188 } from '../src/vehicles-v188.js';
import { WEAPON_CATALOG_LOT_D_V188 as LOT, WEAPON_LOT_D_IDS_V188 as IDS, WEAPON_LOT_D_LEDGER_V188, WEAPON_LOT_D_PAIRS_V188 } from '../src/weapon-catalog-lot-d-v188.js';
import { listArsenalProfilesV188, ARSENAL_THROWN_DEVICES_V188, ARSENAL_LOT_D_IDS_V188 } from '../src/weapon-arsenal-v188.js';
import { WEAPON_SECONDARY_MODES_V188 } from '../src/weapon-secondary-fire-v188.js';
import { heldWeaponStandinV188 } from '../src/held-weapon-standins-v188.js';
import { resolveWeaponReferenceCoverageV122 } from '../src/weapon-reference-coverage-v122.js';
import { buildVehicleRuntime } from '../src/game-runtime.js';
import { getProcurementQuote } from '../src/save.js';
import { WEAPON_RESEARCH_INDEX_V171 } from '../src/weapon-research-index-v171.js';

const strip = (item, ...keys) => Object.fromEntries(Object.entries(item).filter(([key]) => !keys.includes(key)));
const creature = name => ENEMIES.find(enemy => enemy.name === name);

test('only the figures of a creature change; reviewed entries and the range target keep theirs', () => {
  assert.equal(ENEMIES.length, CORE_ENEMIES.length);
  ENEMIES.forEach((enemy, i) => assert.deepEqual(strip(enemy, 'health', 'armor', 'damage', 'speed', 'figuresV188', 'bossBasisV188'), strip(CORE_ENEMIES[i], 'health', 'armor', 'damage', 'speed')));
  assert.deepEqual(ENEMIES.filter(enemy => !enemy.figuresV188).map(enemy => enemy.name), ['Ceto Reef Predator', 'Newborn', 'Offspring', 'Predalien', 'Crawler']);
  for (const enemy of CORE_ENEMIES) if (enemy.biologicalBase && enemy.name !== 'Crawler') assert.ok(ENEMY_BASE_FIGURES_V188[enemy.biologicalBase], enemy.name);
  assert.equal(creature('Warrior').health, 137);
});
test('the order of the life cycle and of the castes holds for every variant', () => {
  const order = ['Facehugger', 'Chestburster', 'Runner', 'Drone / Big Chap', 'Warrior', 'Praetorian', 'Queen'];
  for (const variant of Object.keys(ENEMY_VARIANT_FACTORS_V188)) {
    const row = order.map(base => ENEMIES.find(enemy => enemy.biologicalBase === base && enemy.modifier === variant).health);
    row.slice(1).forEach((health, i) => assert.ok(health > row[i], `${variant}: ${order[i + 1]} ${health} > ${order[i]} ${row[i]}`));
  }
  assert.ok(creature('Runner').speed > creature('Warrior').speed && creature('Ovomorph').speed <= .1 && creature('Working Joe').speed < 1);
  const queen = creature('Queen'); for (const enemy of ENEMIES) if (enemy.biology === 'human') assert.ok(enemy.health < 137 && enemy.health < queen.health / 3, enemy.name);
  assert.ok(ENEMIES.every(enemy => enemy.health > 0 && enemy.damage > 0 && enemy.speed > 0 && enemy.armor >= 0));
});
test('vehicles keep identity, seats and price; published figures are cited', () => {
  assert.equal(VEHICLE_BASE_FIGURES_V188.length, 36);
  VEHICLES.forEach((vehicle, i) => {
    assert.deepEqual(strip(vehicle, 'hull', 'speed', 'cargo', 'armor', 'stowageV188', 'documentedV188', 'priceBasisV188'), strip(CORE_VEHICLES[i], 'hull', 'speed', 'cargo', 'armor'));
    assert.deepEqual(getProcurementQuote({ strategy: { unlockedResearchIds: [] } }, 'vehicle', vehicle), getProcurementQuote({ strategy: { unlockedResearchIds: [] } }, 'vehicle', CORE_VEHICLES[i]));
    if (vehicle.documentedV188) assert.match(vehicle.documentedV188.url, /^https:/);
  });
  const [apc, , , tank, ridgeway, , loader, , dropship] = VEHICLES;
  assert.equal(apc.speed, 150); assert.equal(dropship.cargo, 16); assert.equal(loader.cargo, 4);
  assert.ok(ridgeway.armor > tank.armor && tank.armor > apc.armor && loader.speed < tank.speed && tank.speed < apc.speed);
  for (const vehicle of VEHICLES) { const runtime = buildVehicleRuntime(vehicle); assert.ok(runtime.cargo >= 30 && runtime.cargo <= 50); }
});
test('equipment is filed by its use: no more medkits from a torch or a scanner; charges and prices unchanged', () => {
  EQUIPMENT.forEach((item, i) => {
    assert.equal(item.charges, CORE_EQUIPMENT[i].charges); assert.equal(item.id, CORE_EQUIPMENT[i].id);
    assert.deepEqual(getProcurementQuote({ strategy: { unlockedResearchIds: [] } }, 'equipment', item), getProcurementQuote({ strategy: { unlockedResearchIds: [] } }, 'equipment', CORE_EQUIPMENT[i]));
    assert.equal(item.utility === 'medical', /^(Medkit|Trauma Kit)/.test(item.name), item.name);
    assert.equal(item.utility === 'defense', /^(M3 Personnel Armor|APE Suit|Ripper Xenoarmor)/.test(item.name), item.name);
  });
});
test('a ship module does what its name says; a queen is the hardest creature to control', () => {
  const core = CORE.SHIP_MODULES; assert.equal(SHIP_MODULES.length, core.length);
  SHIP_MODULES.forEach((module, i) => assert.deepEqual(strip(module, 'category', 'effects'), strip(core[i], 'category', 'effects')));
  const effects = kind => new Set(SHIP_MODULES.filter(module => module.name.startsWith(kind)).flatMap(module => module.effects));
  for (const [kind, effect] of [['Medical', 'healing'], ['Sensor', 'detection'], ['Science', 'research'], ['Crew', 'morale'], ['Armory', 'security']]) assert.deepEqual([...effects(kind)], [effect]);
  assert.deepEqual([...new Set(SHIP_MODULES.flatMap(module => module.effects))].sort(), ['detection', 'healing', 'morale', 'repair', 'research', 'security']);
  NEURO_XENO_PROFILES.forEach((profile, i) => assert.deepEqual(strip(profile, 'controlDifficulty'), strip(CORE.NEURO_XENO_PROFILES[i], 'controlDifficulty')));
  const hold = id => NEURO_XENO_PROFILES.find(profile => profile.enemyId === id).controlDifficulty;
  assert.ok(hold('enemy-002-facehugger') < hold('enemy-005-warrior') && hold('enemy-005-warrior') < hold('enemy-007-praetorian') && hold('enemy-007-praetorian') < hold('enemy-008-queen'));
});
test('lot D: 25 weapons, purchasable, profiled, sourced, held with a plate, in both languages', () => {
  assert.equal(LOT.length, 25); assert.deepEqual(IDS.map(id => Number(id.slice(7, 10))), Array.from({ length: 25 }, (_, i) => 302 + i));
  assert.deepEqual(WEAPONS.map(weapon => weapon.id), [...CORE_WEAPONS.map(weapon => weapon.id), ...IDS]);
  assert.equal(CONTENT_COUNTS.weapons, 308); assert.equal(validateContent().ok, true);
  assert.deepEqual(ARSENAL_LOT_D_IDS_V188, IDS); assert.deepEqual(listArsenalProfilesV188({ lotD: true }).map(profile => profile.weaponId), IDS);
  const names = CORE_WEAPONS.map(weapon => weapon.name.toLowerCase()), index = new Set(WEAPON_RESEARCH_INDEX_V171.map(row => row.id));
  for (const weapon of LOT) {
    assert.ok(!names.includes(weapon.name.toLowerCase()), weapon.name); assert.ok(!index.has(weapon.researchId));
    assert.equal(weapon.canonExact, false); assert.equal(weapon.identityVerified, false); assert.match(weapon.sourceUrl, /^https:/);
    assert.doesNotMatch(JSON.stringify(weapon), /1:1/); assert.ok(heldWeaponStandinV188(weapon), weapon.id);
    assert.ok(resolveWeaponReferenceCoverageV122(weapon.id), weapon.id); assert.ok(getProcurementQuote({ strategy: { unlockedResearchIds: [] } }, 'weapon', weapon).credits > 0);
  }
  for (const row of WEAPON_LOT_D_LEDGER_V188) assert.ok(row.documented.length && row.adapted.every(text => text.endsWith('[PROPOSÉ]')) && row.toDefine.includes('plaque native'));
  assert.deepEqual(LOT.filter(weapon => weapon.feedV188.capacityDocumented).map(weapon => [weapon.id.slice(7, 10), weapon.magazine]), [['302', 300], ['303', 30], ['304', 1]]);
  assert.deepEqual(Object.keys(ARSENAL_THROWN_DEVICES_V188).filter(id => IDS.includes(id)), IDS.slice(-2));
  const hosts = WEAPON_SECONDARY_MODES_V188.flatMap(mode => mode.hosts || []); for (const n of [308, 310, 312, 313]) assert.ok(hosts.some(id => id.startsWith(`weapon-${n}-`)));
  assert.ok(WEAPON_LOT_D_PAIRS_V188.every(([fr, en]) => fr.endsWith('Plaque provisoire dessinée.') && en.endsWith('Provisional drawn plaque.')));
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const file of ['enemies-v188', 'vehicles-v188', 'equipment-v188', 'ship-neuro-figures-v188', 'weapon-catalog-lot-d-v188']) assert.ok(sw.includes(`'/src/${file}.js'`), file);
});
