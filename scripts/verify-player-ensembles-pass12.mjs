import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLAYER_ENSEMBLE_PRESETS_PASS11 as outfits, PLAYER_ENSEMBLE_LEGS_PASS11 as legs } from '../src/player-ensembles-pass11.js';
import { canEquipCostumeV119, getCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119 as archives, renderCostumeArchiveCardV119 as card,
  CostumeArchivesUiV119 } from '../src/costume-ui-v119.js';
import { createDefaultSave } from '../src/save.js';
import { equipPlayerAppearancePresetV129, equipPlayerAppearanceV126 } from '../src/player-appearance-v126.js';

test('PASS12 the alternate filter finds exactly four separate outfits without changing the historical catalogue', () => {
  const { franchiseCount, readyCount } = archives();
  assert.equal(franchiseCount, 31);
  assert.equal(readyCount, 27);
  const find = filters => archives({ filters }).entries.map(item => item.id).sort();
  assert.deepEqual(find({ availability: 'ensemble' }), outfits.map(item => item.archiveId).sort());
  assert.deepEqual(find({ availability: 'missing' }), find({ availability: 'ensemble' }));
  for (const [index, query] of ['Madame Tussauds', 'AVP Galaxy', 'Specialist Élite', 'Tecker'].entries()) {
    const id = outfits[index].archiveId;
    assert.deepEqual(find({ query, availability: 'ensemble' }), [id]);
    assert.deepEqual(find({ query, availability: 'ready' }), []);
    assert.equal(canEquipCostumeV119(id), false);
    const html = card(getCostumeV119(id));
    assert.match(html, /<details class="costume-dossier-pass12">/);
    assert.match(html, /<a href="https:\/\/[^"]+" target="_blank" rel="noopener noreferrer">/);
    assert.doesNotMatch(html, /data-costume-id=|data-costume-pose=/);
    assert.equal(html.match(/<option value=/g).length, 10);
    assert.equal(html.match(/data-costume-appearance-v129=/g).length, 1);
    assert.equal(html.match(/data-ensemble-coop-pass12=/g).length, 1);
  }
  assert.deepEqual(find({ query: 'Walter' }), ['franchise-walter']);
});

test('PASS12 exact, mixed and accessorized selections are reported independently and read only', () => {
  const save = createDefaultSave();
  for (let i = 0; i < outfits.length; i++) {
    const outfit = outfits[i], other = outfits[(i + 1) % outfits.length];
    const entry = getCostumeV119(outfit.archiveId);
    const view = () => card(entry, archives({ save }));
    equipPlayerAppearancePresetV129(save, { owner: 'player', presetId: outfit.id });
    equipPlayerAppearancePresetV129(save, { owner: 'coop', presetId: other.id });
    const before = structuredClone(save);
    assert.match(view(), /data-prepared-pass12="player">ensemble complet</);
    assert.match(view(), /data-prepared-pass12="coop">aucune pièce</);
    assert.deepEqual(save, before);
    equipPlayerAppearanceV126(save, { owner: 'coop', slot: 'arms', itemId: outfit.slots.arms });
    assert.match(view(), /data-prepared-pass12="coop">manches</);
    equipPlayerAppearanceV126(save, { owner: 'player', slot: 'legs', itemId: other.slots.legs });
    assert.match(view(), /data-prepared-pass12="player">haut · manches</);
    const model = { appearanceSlots: { ...outfit.slots, mask: 'accessory' } };
    assert.match(card(entry, model), /data-prepared-pass12="player">ensemble avec accessoires</);
  }
});

test('PASS12 navigation enforces archive, operator and active operation, including stale controls', () => {
  const listeners = new Map(), fields = new Map(), calls = [];
  const root = {
    querySelector(selector) {
      if (!fields.has(selector)) fields.set(selector, { addEventListener() {}, removeEventListener() {} });
      return fields.get(selector);
    },
    contains: button => button.connected,
    addEventListener: (type, fn) => listeners.set(type, fn),
    removeEventListener: type => listeners.delete(type)
  };
  const save = createDefaultSave();
  const ui = new CostumeArchivesUiV119({ root, save, onOpenAppearance: (...args) => calls.push(args) });
  const click = (archive, dataset, connected = true) => {
    const button = { dataset, connected, closest: () => ({ dataset: { archiveCostume: archive } }) };
    listeners.get('click')({ target: { closest: () => button } });
  };
  for (const { archiveId, id } of outfits) {
    const player = { costumeAppearanceV129: id }, coop = { ensembleCoopPass12: id };
    click(archiveId, player);
    click(archiveId, coop);
    click(archiveId, coop, false);
    click('franchise-hicks-combat', coop);
    click(archiveId, { ensembleCoopPass12: id + '-extra' });
    assert.deepEqual(calls.splice(0), [[id], [id, 'coop']]);
    save.strategy.currentOperation = { id: 'flight' };
    click(archiveId, player);
    click(archiveId, coop);
    assert.deepEqual(calls, []);
    const locked = card(getCostumeV119(archiveId), archives({ save }));
    for (const selector of ['data-costume-appearance-v129', 'data-ensemble-coop-pass12']) {
      assert.match(locked, new RegExp(selector + '="' + id + '"[^>]+ disabled'));
    }
    save.strategy.currentOperation = null;
  }
  ui.destroy();
  assert.equal(listeners.size, 0);
});

test('PASS12 all sixteen measured footwear anchors are aligned to the stationary V128/V129 sole', () => {
  let count = 0;
  for (const kit of outfits) {
    const lower = legs[kit.slots.legs];
    for (const facing of [-1, 1]) for (const side of ['near', 'far']) {
      const { boot } = (facing < 0 ? lower.partsLeft : lower.parts)[side];
      const { ankle, sole, alphaBounds: [left, top, right, bottom] } = boot;
      assert.equal(boot.sourceFacing, facing);
      assert.ok(ankle.x > left && ankle.x < right && ankle.y > top && ankle.y < bottom);
      assert.equal(sole.y, bottom - 1);
      assert.ok(Math.abs(facing * (sole.x - ankle.x) * 11 - (sole.y - ankle.y) * 9) < 1e-8, kit.key);
      count++;
    }
  }
  assert.equal(count, 16);
});

test('PASS12 dossier evidence is scoped per outfit, with no historical certification', () => {
  const evidence = JSON.parse(readFileSync(new URL('../docs/development/PLAYER_ENSEMBLES_PASS12_20261213.json', import.meta.url)));
  assert.equal(evidence.approved1to1, 0);
  for (const kit of outfits) {
    const record = evidence.archives[kit.archiveId];
    assert.equal(record.preset, kit.id);
    assert.equal(record.historicalUniformComplete, false);
    assert.ok(record.open.length);
    const html = card(getCostumeV119(kit.archiveId));
    for (const ref of record.sources) {
      const source = evidence.sources[ref];
      assert.equal(source.status, 200);
      assert.match(source.sha256, /^[a-f0-9]{64}$/);
      assert.ok(html.includes(source.link));
    }
  }
});
