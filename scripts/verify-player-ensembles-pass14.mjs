import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PUBLIC_PLAYER_ENSEMBLES_PASS14 as images, publicPlayerEnsemblesPathAdmissionPass14 as admit,
  verifyPublicPlayerEnsemblesPass14 } from './public-player-ensembles-pass14.mjs';
import { PLAYER_ENSEMBLE_PRESETS_PASS14 as outfits, PLAYER_ENSEMBLE_ITEMS_PASS14 as items,
  PLAYER_ENSEMBLE_ASSETS_PASS14 as assets, getEnsembleByArchivePass14 } from '../src/player-ensembles-pass14.js';
import { getPlayerCostumeArmsV165, getPlayerCostumeTorsoV165, PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from '../src/player-costume-parts-v165.js';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { getCostumeV119, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119, renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { equipPlayerAppearancePresetV129, equipPlayerAppearanceV126, getPlayerAppearanceSelectionV126,
  getPlayerAppearanceSelectedPresetV129 } from '../src/player-appearance-v126.js';
import { createPlayerAppearancePreviewV126, PLAYER_APPEARANCE_PREVIEW_MODES_V128 } from '../src/player-appearance-preview-v126.js';
import { createDefaultSave, migrateSave } from '../src/save.js';

const plain = outfits.filter(kit => !kit.slots.back);
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL('.' + path, root));

test('PASS14 original RGBA sheets, signed set and source-only evidence', async () => {
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass14(fileURLToPath(root), { strict: true }), { originals: 8, approved1to1: 0 });
  for (const image of images) {
    assert.equal(admit(image, { built: true }), true);
    for (const path of [image + '.bak', image.toUpperCase(), '../' + image]) assert.equal(admit(path), false);
  }
  assert.equal(admit('scripts/qa-player-ensembles-pass14.py', { built: true }), false);
  assert.deepEqual(assets.map(row => row.path.slice(1)).sort(), [...images].sort());
  for (const asset of assets) {
    assert.equal(asset.pixelEditsAfterGeneration, false);
    assert.equal(asset.sha256, createHash('sha256').update(read(asset.path)).digest('hex'));
  }
  assert.equal(getEnsembleByArchivePass14('__proto__'), null);
});

test('PASS14 four adaptations with optional packs keep their own archive IDs and preparation labels', () => {
  const { readyCount, franchiseCount } = buildCostumeArchivesModelV119();
  assert.deepEqual([readyCount, franchiseCount], [27, 31]);
  assert.deepEqual([outfits.length, items.length], [8, 12]);
  assert.equal(new Set(outfits.map(kit => JSON.stringify(kit.slots))).size, 8);
  for (const item of [...outfits, ...items]) assert.ok(item.cosmeticOnly && item.exact === false);
  for (const kit of plain) {
    const id = kit.archiveId, packed = getEnsembleByArchivePass14(id, true);
    assert.equal(getEnsembleByArchivePass14(id), kit);
    assert.equal(canEquipCostumeV119(id), false);
    assert.ok(packed.slots.back);
    assert.deepEqual({ ...packed.slots, back: null }, kit.slots);
    const html = renderCostumeArchiveCardV119(getCostumeV119(id), {
      appearanceSlots: kit.slots, coopAppearanceSlots: packed.slots
    });
    assert.ok(html.includes('data-ensemble-alternate-pass14'));
    assert.ok(html.includes('data-prepared-pass12="player">' + kit.name + '<'));
    assert.ok(html.includes('data-prepared-pass12="coop">' + packed.name + '<'));
    const filters = { availability: 'ensemble', query: kit.name };
    assert.deepEqual(buildCostumeArchivesModelV119({ filters }).entries.map(row => row.id), [id]);
  }
});

test('PASS14 a preset and each individual piece are cosmetic, survive reload and obey operation locks for both owners', () => {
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
      const changed = getPlayerAppearanceSelectedPresetV129(getPlayerAppearanceSelectionV126(restored, owner));
      if (changed) {
        assert.equal(slot, 'back');
        assert.equal(changed.key, kit.key);
        assert.notEqual(changed.id, kit.id);
      }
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

test('PASS14 both sides, every archive gesture, two manual samples per outfit without replay', async t => {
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
        const order = state.layers.map(layer => layer.id);
        assert.equal(order.filter(id => id === 'near-upper').length, 1, label);
        assert.equal(order.indexOf('near-upper') > order.indexOf('torso'),
          ['rescue', 'relay'].includes(kit.key), label);
        for (const slot of ['torso', 'arms', 'legs', 'back']) {
          const layer = state.layers.find(l => l.slot === slot);
          assert.equal(layer?.itemId ?? null, kit.slots[slot], label);
        }
        assert.equal(canvas.getContext().depth, 0);
        samples++;
      } finally { preview.dispose(); }
    }
  }
  assert.equal(samples, 256);
});

test('PASS14 a failed sheet leaves no half-dressed preview', async t => {
  const canvas = previewCanvas(t);
  for (const [index, asset] of assets.entries()) {
    canvas.unavailable = asset.path;
    const preview = createPlayerAppearancePreviewV126(canvas, {
      appearance: { schema: 126, slots: plain[Math.floor(index / 2)].slots }, stillSeconds: 0
    });
    try {
      assert.equal(await preview.ready, false, asset.path);
      assert.equal(preview.getSnapshot().layers.length, 0);
    } finally { preview.dispose(); }
  }
});

// These pinned PNGs are non-interlaced RGBA8. Decode their alpha byte in
// isolation, as every PNG predictor uses only the corresponding channel.
function alphaAt(asset) {
  const b = read(asset.path), w = asset.width, h = asset.height, chunks = [];
  for (let at = 8; at < b.length;) {
    const n = b.readUInt32BE(at);
    if (b.toString('ascii', at + 4, at + 8) === 'IDAT') chunks.push(b.subarray(at + 8, at + 8 + n));
    at += n + 12;
  }
  const raw = inflateSync(Buffer.concat(chunks)), alpha = new Uint8Array(w * h);
  assert.equal(raw.length, (w * 4 + 1) * h);
  for (let y = 0; y < h; ++y) {
    const row = y * (w * 4 + 1), f = raw[row];
    assert.ok(f <= 4);
    for (let x = 0; x < w; ++x) {
      const i = y * w + x, l = x ? alpha[i - 1] : 0, u = y ? alpha[i - w] : 0, c = x && y ? alpha[i - w - 1] : 0;
      const p = l + u - c, dl = Math.abs(p - l), du = Math.abs(p - u), dc = Math.abs(p - c);
      const predictor = f === 0 ? 0 : f === 1 ? l : f === 2 ? u : f === 3 ? (l + u) >> 1
        : dl <= du && dl <= dc ? l : du <= dc ? u : c;
      alpha[i] = raw[row + 4 * (x + 1)] + predictor;
    }
  }
  return (x, y) => alpha[y * w + x];
}

test('PASS14 measures all 100 source windows, openings and sole contacts', () => {
  const cells = new Set();
  function inspect(asset, parts) {
    const alpha = alphaAt(asset);
    for (const part of parts) {
      const s = part.source;
      assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.width <= asset.width && s.y + s.height <= asset.height);
      const bounds = [Infinity, Infinity, -Infinity, -Infinity];
      for (let y = s.y; y < s.y + s.height; y++) for (let x = s.x; x < s.x + s.width; x++) {
        if (alpha(x, y) < 128) continue;
        bounds[0] = Math.min(bounds[0], x);
        bounds[1] = Math.min(bounds[1], y);
        bounds[2] = Math.max(bounds[2], x + 1);
        bounds[3] = Math.max(bounds[3], y + 1);
      }
      assert.deepEqual(bounds, part.alphaBounds, asset.path);
      cells.add(asset.path + bounds.join(','));
      for (const { x, y } of Object.values(part.apertures || {}))
        for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) assert.ok(alpha(x + i, y + j) <= 16);

      if (part.sole) {
        assert.equal(part.sole.y, bounds[3] - 1);
        assert.ok(alpha(part.sole.x, part.sole.y) >= 128);
        assert.equal(Math.sign(part.toe.x - part.heel.x), part.sourceFacing);
        // Heel-only registration turns both Chelsea boots upwards by 36°.
        // Echo9's standing ankle is 9 units behind and 11 above the forefoot.
        const lean = Math.atan2(part.sourceFacing * (part.sole.x - part.ankle.x), part.sole.y - part.ankle.y);
        assert.ok(Math.abs(lean - Math.atan2(9, 11)) < Math.PI / 12, asset.path);
      }
    }
  }
  for (const { slots } of plain) {
    const legs = PLAYER_COSTUME_LEG_DEFINITIONS_V165[slots.legs];
    assert.deepEqual([legs.parts.near.boot.sourceFacing, legs.partsLeft.near.boot.sourceFacing], [1, -1]);
    inspect(legs.asset, [legs.parts, legs.partsLeft].flatMap(p => [p.pelvis, ...Object.values(p.near), ...Object.values(p.far)]));
    const arms = getPlayerCostumeArmsV165(slots.arms);
    const torsos = ['upright', 'forward', 'compact'].map(f => getPlayerCostumeTorsoV165(slots.torso, 1, f).part);
    inspect(arms.asset, [...torsos, ...Object.values(arms.parts).flatMap(Object.values)]);
  }
  assert.equal(cells.size, 100);
});
