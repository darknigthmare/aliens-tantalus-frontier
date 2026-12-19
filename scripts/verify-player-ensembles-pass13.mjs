import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PUBLIC_PLAYER_ENSEMBLES_PASS13 as images, publicPlayerEnsemblesPathAdmissionPass13 as admit,
  verifyPublicPlayerEnsemblesPass13 } from './public-player-ensembles-pass13.mjs';
import { PLAYER_FIELD_PRESETS_PASS13 as field, PLAYER_PACK_ITEMS_PASS13, STEWARD_ITEMS_PASS13,
  STEWARD_PRESET_PASS13 as steward, getPlayerPackPass13, PLAYER_ENSEMBLE_ASSETS_PASS13 as assets } from '../src/player-ensembles-pass13.js';
import { getCostumeV119, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119, renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { equipPlayerAppearancePresetV129, equipPlayerAppearanceV126, getPlayerAppearanceSelectionV126,
  getPlayerAppearanceSelectedPresetV129 } from '../src/player-appearance-v126.js';
import { createPlayerAppearancePreviewV126, PLAYER_APPEARANCE_PREVIEW_MODES_V128 } from '../src/player-appearance-preview-v126.js';
import { createDefaultSave, migrateSave } from '../src/save.js';

const outfits = [...field, steward];
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL('.' + path, root));

test('PASS13 original RGBA sheets, signed set and source-only evidence', async () => {
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass13(fileURLToPath(root), { strict: true }), { originals: 3, approved1to1: 0 });
  for (const image of images) {
    assert.equal(admit(image, { built: true }), true);
    for (const path of [image + '.bak', image.toUpperCase(), '../' + image]) assert.equal(admit(path), false);
  }
  assert.equal(admit('scripts/qa-player-ensembles-pass13.py', { built: true }), false);
  assert.deepEqual(assets.map(row => row.path.slice(1)).sort(), [...images].sort());
  assert.equal(getPlayerPackPass13('__proto__'), null);
  for (const item of PLAYER_PACK_ITEMS_PASS13) {
    const { part: { mount, source, scaleX, scaleY } } = getPlayerPackPass13(item.id);
    assert.equal(scaleX, scaleY);
    for (const [coord, size] of [['x', 'width'], ['y', 'height']]) {
      assert.ok(source[coord] > 0 && source[coord] + source[size] <= 1254);
      assert.ok(mount[coord] > source[coord] && mount[coord] < source[coord] + source[size]);
    }
  }
});

test('PASS13 five outfits and seven interchangeable pieces never grant historical availability', () => {
  const { readyCount, franchiseCount } = buildCostumeArchivesModelV119();
  assert.deepEqual([readyCount, franchiseCount], [27, 31]);
  const items = [...PLAYER_PACK_ITEMS_PASS13, ...STEWARD_ITEMS_PASS13];
  assert.deepEqual([outfits.length, items.length], [5, 7]);
  for (const item of [...outfits, ...items]) assert.ok(item.cosmeticOnly && item.exact === false);
  for (const kit of field) {
    assert.equal(canEquipCostumeV119(kit.archiveId), false);
    const html = renderCostumeArchiveCardV119(getCostumeV119(kit.archiveId));
    assert.ok(html.includes(kit.pack) && html.includes('data-ensemble-time-pass13'));
    assert.equal(html.includes('data-ensemble-steward-pass13'), kit.archiveId === steward.archiveId);
  }
});
test('PASS13 a preset and each individual piece are cosmetic, survive reload and obey operation locks for both owners', () => {
  for (const kit of outfits) for (const owner of ['player', 'coop']) {
    const save = createDefaultSave(), original = structuredClone(save);
    const { appearance } = equipPlayerAppearancePresetV129(save, { owner, presetId: kit.id });
    assert.deepEqual(appearance.slots, kit.slots);
    original.player[owner === 'player' ? 'appearanceV126' : 'coopAppearanceV126'] = appearance;
    assert.deepEqual(save, original);
    const restored = migrateSave(JSON.parse(JSON.stringify(save)));
    assert.equal(getPlayerAppearanceSelectedPresetV129(getPlayerAppearanceSelectionV126(restored, owner)), kit);
    for (const slot of ['torso', 'arms', 'legs', 'back']) {
      const change = itemId => equipPlayerAppearanceV126(restored, { owner, slot, itemId });
      change(outfits.find(other => other.slots[slot] !== kit.slots[slot]).slots[slot]);
      assert.equal(getPlayerAppearanceSelectedPresetV129(getPlayerAppearanceSelectionV126(restored, owner)), null);
      change(kit.slots[slot]);
      assert.deepEqual(getPlayerAppearanceSelectionV126(restored, owner), appearance);
    }
    restored.strategy.currentOperation = { id: 'active' };
    const locked = structuredClone(restored);
    assert.throws(() => equipPlayerAppearancePresetV129(restored, { owner, presetId: kit.id }), /verrouillée/);
    assert.deepEqual(restored, locked);
  }
});
// Let the real preview resolve its own dependencies. The simulated image
// loader reports dimensions from source PNG headers. Actual rasterization
// and the complete hub/mission UI journey are checked by Playwright.
const dimensions = new Map();
function previewCanvas(t) {
  const canvas = { width: 600, height: 480, dataset: {}, unavailable: null };
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'Image');
  t.after(() => descriptor ? Object.defineProperty(globalThis, 'Image', descriptor) : delete globalThis.Image);
  globalThis.Image = class {
    set src(path) {
      this.path = path;
      this.complete = true;
      if (!path || path === canvas.unavailable) return;
      if (!dimensions.has(path)) {
        const png = read(path);
        assert.equal(png.toString('ascii', 1, 4), 'PNG');
        dimensions.set(path, [png.readUInt32BE(16), png.readUInt32BE(20)]);
      }
      [this.naturalWidth, this.naturalHeight] = dimensions.get(path);
    }
    get src() { return this.path; }
  };
  const ctx = {
    depth: 0, save() { this.depth++; }, restore() { assert.ok(this.depth-- > 0); },
    transform(...args) { assert.ok(args.every(Number.isFinite)); },
    drawImage(image, ...args) { assert.ok(image.complete && args.every(Number.isFinite)); },
    clearRect() {}, fillRect() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {}, stroke() {}
  };
  canvas.getContext = () => ctx;
  return canvas;
}

test('PASS13 both sides, every archive gesture, two manual samples per outfit without replay', async t => {
  const canvas = previewCanvas(t);
  let samples = 0;
  for (const kit of outfits) for (const facing of [-1, 1]) for (const mode of PLAYER_APPEARANCE_PREVIEW_MODES_V128.filter(entry =>
    ['idle', 'walk', 'crouch', 'medical', 'interact', 'climb-up', 'climb-down', 'revive'].includes(entry.id))) {
    for (const stillSeconds of [.1, .85]) {
      const preview = createPlayerAppearancePreviewV126(canvas, {
        appearance: { schema: 126, slots: kit.slots }, stillSeconds, animation: mode.id, facing
      });
      try {
        const drawn = await preview.ready, state = preview.getSnapshot();
        const label = [kit.key, facing, mode.id, state.reason].join('/');
        assert.ok(drawn && state.animation === mode.id && state.facing === facing, label);
        assert.deepEqual(state.effectiveSlots, kit.slots, label);
        if (mode.id === 'walk') assert.equal(state.timeSeconds, stillSeconds);
        for (const slot of ['torso', 'arms', 'legs', 'back']) {
          const layer = state.layers.find(l => l.slot === slot);
          assert.equal(layer?.itemId ?? null, kit.slots[slot], label);
        }
        assert.equal(canvas.getContext().depth, 0);
        samples++;
      } finally { preview.dispose(); }
    }
  }
  assert.equal(samples, 160);
});

test('PASS13 a failed sheet leaves no half-dressed preview', async t => {
  const canvas = previewCanvas(t);
  for (const [index, asset] of assets.entries()) {
    canvas.unavailable = asset.path;
    const preview = createPlayerAppearancePreviewV126(canvas, {
      appearance: { schema: 126, slots: (index ? steward : field[0]).slots }, stillSeconds: 0
    });
    try {
      assert.equal(await preview.ready, false, asset.path);
      assert.equal(preview.getSnapshot().layers.length, 0);
    } finally { preview.dispose(); }
  }
});
