// Bible §38.7: the working clothes are complete, translated, saved under their own ids, and drawn from admitted pieces.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORK_OUTFIT_ITEMS_V188, WORK_OUTFIT_PRESETS_V188, WORK_OUTFIT_VARIANTS_V188, WORK_OUTFIT_PAIRS_V188, playerRigSlotsV188, workOutfitV188 } from '../src/player-work-outfits-v188.js';
import { workOutfitDyeV188, dyePixelsV188 } from '../src/player-outfit-dyes-v188.js';
import { PLAYER_APPEARANCE_ITEMS_V126, equipPlayerAppearancePresetV129, getPlayerAppearanceItemV126, getPlayerAppearanceSelectedPresetV129, normalizePlayerAppearanceV126 } from '../src/player-appearance-v126.js';
import { PORT_RESIDENT_LOOKS_V188, dressResidentV188 } from '../src/port-resident-looks-v188.js';
import { PORT_RESIDENTS_V188 } from '../src/port-life-v188.js';
import { ARCHIVE_PERSONAS_V188 } from '../src/archive-persona-looks-v188.js';

test('every working outfit is complete, wearable, and survives a save', () => {
  assert.equal(WORK_OUTFIT_PRESETS_V188.length, 10);
  assert.equal(new Set(PLAYER_APPEARANCE_ITEMS_V126.map(entry => entry.id)).size, PLAYER_APPEARANCE_ITEMS_V126.length);
  for (const preset of WORK_OUTFIT_PRESETS_V188) {
    const save = { player: {} }; equipPlayerAppearancePresetV129(save, { presetId: preset.id });
    const back = normalizePlayerAppearanceV126(JSON.parse(JSON.stringify(save.player.appearanceV126)));
    assert.deepEqual(back.slots, { ...preset.slots }); assert.equal(getPlayerAppearanceSelectedPresetV129(back).id, preset.id);
  }
});
test('a dyed piece keeps the cut of its original, which the body rigs already know', () => {
  for (const item of WORK_OUTFIT_ITEMS_V188) {
    const look = WORK_OUTFIT_VARIANTS_V188[item.id], base = getPlayerAppearanceItemV126(look.base);
    assert.equal(base?.slot, item.slot, item.id); assert.match(look.cloth, /^#[0-9a-f]{6}$/);
    assert.equal(playerRigSlotsV188({ [item.slot]: item.id })[item.slot], look.base);
  }
  const plain = normalizePlayerAppearanceV126().slots; assert.equal(playerRigSlotsV188(plain), plain); assert.equal(workOutfitDyeV188(plain), null);
});
test('only the pieces worn are dyed: never the hands, nor another piece', () => {
  const slots = workOutfitV188('outfit-port-rain-v188').slots, dye = workOutfitDyeV188(slots);
  assert.equal(dye({ slot: 'arms', itemId: WORK_OUTFIT_VARIANTS_V188[slots.arms].base, part: 'near-grip' }, null), null);
  assert.equal(dye({ slot: 'torso', itemId: 'torso-marine-v126', part: 'upright' }, null), null);
  const px = new Uint8ClampedArray([200, 140, 100, 255, 120, 120, 120, 255]); dyePixelsV188(px, '#2040a0', 'keep');
  assert.deepEqual([...px.slice(0, 3)], [200, 140, 100]); assert.ok(px[6] > px[4]);
});
test('both languages, and no production note on a player screen', () => {
  for (const [fr, en] of WORK_OUTFIT_PAIRS_V188) { assert.ok(fr && en); assert.doesNotMatch(`${fr} ${en}`, /PROPOSÉ|V188|placeholder|sprite/i); }
  assert.match(readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), /registerCatalogPairsV188\(\[[^\]]*WORK_OUTFIT_PAIRS_V188/);
  for (const persona of Object.values(ARCHIVE_PERSONAS_V188)) if (persona.outfit) assert.ok(workOutfitV188(persona.outfit));
});
test('a character of an archive has their own hands: the skin of the face, on every sleeve', () => {
  const made = []; globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, putImageData() {}, getImageData: () => ({ data: made[made.push(new Uint8ClampedArray([200, 140, 100, 255])) - 1] }) }) }) };
  try {
    for (const itemId of ['arms-rain-jacket-v165', 'arms-bishop-utility-v165']) {
      const dye = workOutfitDyeV188({ arms: itemId }, '#4c3123');
      assert.ok(dye({ slot: 'arms', itemId, part: 'near-service', imageKey: itemId, sourceRect: { x: 0, y: 0, width: 1, height: 1 } }, {}));
      assert.ok(made.at(-1)[0] < 90 && made.at(-1)[0] > made.at(-1)[2], `${itemId}: ${made.at(-1)}`);
    }
  } finally { delete globalThis.document; }
});
test('no two named residents of the port look the same, and passers-by are none of them', () => {
  const seen = PORT_RESIDENTS_V188.map(entry => `${entry.art}|${JSON.stringify(PORT_RESIDENT_LOOKS_V188[entry.id] || null)}`);
  assert.equal(new Set(seen).size, seen.length);
  for (const art of new Set(PORT_RESIDENTS_V188.map(entry => entry.art).filter(id => id.startsWith('asph-npc-')))) assert.ok(PORT_RESIDENT_LOOKS_V188[art], art);
  for (const id of Object.keys(PORT_RESIDENT_LOOKS_V188)) assert.ok(id.startsWith('asph-npc-') || PORT_RESIDENTS_V188.some(entry => entry.id === id), id);
  // One column of ten pixels, head to boots: the boots (last) stay as painted, transparent stays transparent.
  const data = new Uint8ClampedArray(48); for (let i = 0; i < 44; i += 4) data.set([90, 88, 80, 255], i);
  dressResidentV188(data, 1, 12, PORT_RESIDENT_LOOKS_V188['samuel-crane']);
  assert.deepEqual([...data.slice(-4)], [0, 0, 0, 0]); assert.notDeepEqual([...data.slice(16, 19)], [90, 88, 80]); assert.deepEqual([...dressResidentV188(new Uint8ClampedArray([90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255, 90, 88, 80, 255]), 1, 12, PORT_RESIDENT_LOOKS_V188['samuel-crane']).slice(-4)], [90, 88, 80, 255]);
});
