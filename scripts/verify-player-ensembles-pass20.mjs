import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ensembleChoicesPass20, changedPiecesPass20 } from '../src/player-ensembles-pass20.js';
import { FRANCHISE_COSTUMES_V119 as catalogue, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119, renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { applyCostume, createDefaultSave } from '../src/save.js';
import { equipPlayerAppearancePresetV129, getPlayerAppearancePresetV129 } from '../src/player-appearance-v126.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const json = path => JSON.parse(read(path));
const receipt = json('docs/development/PLAYER_ENSEMBLES_PASS20_20261214.json');
const verifyFile = ({ path, sha256 }) => {
  assert.match(path, /^(?:archives|assets|docs)\//);
  assert.ok(!path.includes('..'));
  assert.equal(createHash('sha256').update(read(path)).digest('hex'), sha256, path);
};

test('PASS20 separates all incomplete historical costumes from playable Tantalus presets', () => {
  assert.equal(receipt.approved1to1, 0);
  const model = buildCostumeArchivesModelV119({ operationLocked: true });
  assert.equal(model.franchiseCount, 31);
  assert.equal(model.readyCount, 27);
  assert.equal(model.modularReadyCount, 26);
  assert.deepEqual(catalogue.filter(entry => !canEquipCostumeV119(entry.id)).map(entry => entry.id).sort(),
    receipt.history.open.map(item => item.id).sort());
  assert.deepEqual(receipt.history.open.map(item => item.rowV190), [15, 17, 28, 32]);
  for (const entry of catalogue) {
    const html = renderCostumeArchiveCardV119(entry, model);
    const dossier = receipt.history.open.find(item => item.id === entry.id);
    assert.equal(html.includes('data-compare-pass20'), Boolean(dossier), entry.id);
    if (!dossier) {
      assert.deepEqual(ensembleChoicesPass20(entry.id), []);
      continue;
    }
    assert.equal(dossier.name, entry.name);
    assert.equal(dossier.work, entry.sourceWork);
    assert.ok(dossier.missing && dossier.available && dossier.reviewed.length >= 2);
    assert.equal(entry.exact, false);
    assert.equal(entry.visualStatus, 'missing');
    assert.equal(entry.outfitId, null);
    assert.equal(entry.skinId, null);
    assert.doesNotMatch(html, /data-costume-id=/);
    assert.match(html, /data-costume-appearance-v129=[^>]+ disabled/);
    assert.match(html, /data-ensemble-coop-pass12=[^>]+ disabled/);
    const save = createDefaultSave(), previous = structuredClone(save.player);
    assert.throws(() => applyCostume(save, entry.id), /atlas/);
    assert.deepEqual(save.player, previous);
    dossier.reviewed.forEach(verifyFile);
  }
  for (const unknown of [null, '', 'franchise-david8-variant', '__proto__']) assert.deepEqual(ensembleChoicesPass20(unknown), []);
});

test('PASS20 all 25 choices exist in the armory and respect each operator and active operations', () => {
  const seen = new Set();
  let pairs = 0;
  for (const { id, presets } of receipt.history.open) {
    const choices = ensembleChoicesPass20(id);
    assert.equal(choices.length, id === 'franchise-david8' ? 7 : 6);
    assert.deepEqual(choices.map(({ preset }) => preset.id), presets);
    for (const { preset, field, alternate, head, steward } of choices) {
      assert.equal(preset.archiveId, id);
      assert.equal(seen.has(preset.id), false);
      seen.add(preset.id);
      assert.deepEqual(getPlayerAppearancePresetV129(preset.id).slots, preset.slots);
      assert.equal(Boolean(field), Boolean(preset.slots.back));
      assert.equal(Boolean(head), Boolean(preset.slots.helmet));
      assert.equal(Boolean(alternate), preset.slots.torso === choices[2].preset.slots.torso);
      assert.equal(Boolean(steward), preset.id === 'tantalus-steward-pass13');
      for (const owner of ['player', 'coop']) {
        const save = createDefaultSave();
        const other = owner === 'player' ? 'coopAppearanceV126' : 'appearanceV126';
        const previous = structuredClone(save.player[other]);
        const select = () => equipPlayerAppearancePresetV129(save, { owner, presetId: preset.id });
        assert.deepEqual(select().appearance.slots, preset.slots);
        assert.deepEqual(save.player[other], previous);
        save.strategy.currentOperation = { id: 'test' };
        assert.throws(select, /verrouillée/);
      }
      for (const { preset: peer } of choices) {
        const changes = changedPiecesPass20(preset, peer);
        assert.deepEqual(changes, changedPiecesPass20(peer, preset));
        assert.equal(changes.length === 0, preset.id === peer.id);
        assert.equal(changes.length, Object.keys(preset.slots).filter(s => preset.slots[s] !== peer.slots[s]).length);
        pairs++;
      }
    }
    assert.deepEqual(changedPiecesPass20(choices[0].preset, choices[1].preset), ['paquetage']);
    assert.deepEqual(changedPiecesPass20(choices[2].preset, choices[4].preset), ['coiffe']);
  }
  assert.equal(seen.size, 25);
  assert.equal(pairs, 157);
  assert.equal(receipt.comparison.orderedPairs, pairs);
});

test('PASS20 provenance of six historical refusals and the prepared Romulus pose is preserved', () => {
  const prior = json('docs/development/PLAYER_ENSEMBLES_PASS19_20261214.json');
  assert.equal(receipt.refusals.length, 6);
  assert.deepEqual(receipt.refusals.map(r => r.id), prior.refusals.map(r => r.id));
  assert.ok(receipt.refusals.every(r => r.comparison && r.evidence && r.statusChanged === false));
  receipt.history.workbooks.forEach(verifyFile);
  verifyFile(receipt.rook);
  assert.match(read(receipt.rook.path).toString(), /"name": "Rook",\s*"reference": "Synthétique endommagé/);
  assert.equal(receipt.archiveMembers.length, 6);
  for (const [group, { parts, index }] of Object.entries(receipt.archives)) {
    parts.forEach(verifyFile);
    if (!index) continue;
    verifyFile(index);
    const images = json(index.path).images;
    for (const member of receipt.archiveMembers.filter(item => item.group === group)) {
      assert.ok(images.some(asset => asset.path === member.path && asset.bytes === member.bytes));
      assert.match(member.sha256, /^[0-9a-f]{64}$/);
    }
  }
  const cycles = json('docs/development/COVENANT_PASS13_20261213.json').assets;
  for (const id of ['daniels-run', 'daniels-work-run', 'lope-walk']) verifyFile(cycles.find(asset => asset.id === id));
  assert.equal(receipt.checks.states, 50);
  assert.equal(Object.keys(receipt.checks.selections).length, 8);
  assert.equal(Object.keys(receipt.checks.captured).length, 8);
  assert.deepEqual(receipt.checks.errors, []);
});
