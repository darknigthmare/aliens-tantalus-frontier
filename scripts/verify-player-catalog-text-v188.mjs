// V188 (RM-5) — the description the player reads on a weapon sheet: about the weapon, never about the research.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS } from '../src/weapons-v188.js';
import { EN_CATALOG_V185 } from '../src/i18n-en-catalog-v185.js';
import { WEAPON_LOT_D_PAIRS_V188 } from '../src/weapon-catalog-lot-d-v188.js';
import { playerCatalogPairsV188, playerCatalogTextV188 } from '../src/player-catalog-text-v188.js';

test('no research or production note survives, in either language', () => {
  const own = new Map(WEAPON_LOT_D_PAIRS_V188), pairs = playerCatalogPairsV188(WEAPONS, fr => own.get(fr) || EN_CATALOG_V185[fr]);
  assert.equal(pairs.length, WEAPONS.filter(weapon => weapon.description).length);
  for (const [fr, en] of pairs) {
    assert.doesNotMatch(fr, /provisoire|jouable|\bici\b|suivi\b|recoup|relue|\blue?s?\b|IMFDB|wiki|1:1|proposée?s?(?![a-zé])|vue de production|liste du jeu/i, fr);
    assert.doesNotMatch(en, /provisional|playable|backlog|re-read|\bread\b|IMFDB|wiki|1:1|proposed|production view|game list/i, en);
    assert.ok(fr.length > 7 && /[.»]$/.test(fr) && /[.”"]$/.test(en), `${fr} / ${en}`);
  }
});
test('the sheets that predate placed mines and the M59/B switch say what the weapon does now', () => {
  const of = part => playerCatalogTextV188(WEAPONS.find(weapon => weapon.id.includes(part)).description);
  assert.match(of('m20-claymore'), /se pose au sol.*cône/); assert.match(of('gem-80'), /projette ses éclats/); assert.match(of('m59-b'), /visée automatique et tir libre/); assert.match(of('emp-mine'), /fige les machines/);
});

test('the forty weapons of the first armoury have a sheet, shared by their grades, that no cleaning rule cuts', async () => {
  const { CORE_WEAPON_SHEETS_V188, coreWeaponSheetV188 } = await import('../src/core-weapon-sheets-v188.js'), { WEAPONS } = await import('../src/weapons-v188.js'), { playerCatalogTextV188 } = await import('../src/player-catalog-text-v188.js');
  assert.equal(CORE_WEAPON_SHEETS_V188.length, 40);
  for (const weapon of WEAPONS.filter(entry => !entry.description)) { const sheet = coreWeaponSheetV188(weapon.id); assert.ok(sheet && weapon.id.includes(sheet.id), `${weapon.id} -> ${sheet?.id}`); assert.equal(playerCatalogTextV188(sheet.fr), sheet.fr); assert.ok(sheet.en.length > 40); }
});
test('the armoury module links in full (its imports exist)', async () => { assert.ok((await import('../src/catalog-ui-v62.js')).createCatalogWorkbenchV62); });
