import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { PUBLIC_PLAYER_ENSEMBLES_PASS11, publicPlayerEnsemblesPathAdmissionPass11,
  verifyPublicPlayerEnsemblesPass11 } from './public-player-ensembles-pass11.mjs';
import { PLAYER_ENSEMBLE_ASSETS_PASS11, PLAYER_ENSEMBLE_PRESETS_PASS11 as outfits,
  PLAYER_ENSEMBLE_ITEMS_PASS11, getEnsembleByArchivePass11 } from '../src/player-ensembles-pass11.js';
import { getPlayerCostumeTorsoV165, getPlayerCostumeArmsV165,
  PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from '../src/player-costume-parts-v165.js';
import { getCostumeV119, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119, renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { equipPlayerAppearancePresetV129, equipPlayerAppearanceV126, getPlayerAppearanceSelectionV126,
  getPlayerAppearanceSelectedPresetV129 } from '../src/player-appearance-v126.js';
import { playerAppearancePanelHtmlV126 } from '../src/player-appearance-ui-v126.js';
import { createPlayerAppearancePreviewV126, PLAYER_APPEARANCE_PREVIEW_MODES_V128 } from '../src/player-appearance-preview-v126.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { WEAPONS } from '../src/content.js';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL('.' + path, root));
const evidence = JSON.parse(read('/docs/development/PLAYER_ENSEMBLES_PASS11_20261212.json'));
const names = ['franchise-walter', 'franchise-david8', 'franchise-fireteam-specialist', 'franchise-dark-descent-technician'];

test('PASS11 admits the seven immutable source sheets and excludes the private evidence', async () => {
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass11(fileURLToPath(root), { strict: true }),
    { originals: 7, approved1to1: 0 });
  assert.deepEqual(PLAYER_ENSEMBLE_ASSETS_PASS11.map(a => a.path.slice(1)).sort(), PUBLIC_PLAYER_ENSEMBLES_PASS11);
  assert.deepEqual(Object.values(evidence.art).map(row => row.path).sort(), PUBLIC_PLAYER_ENSEMBLES_PASS11);
  for (const row of [...evidence.sourceRecords, ...Object.values(evidence.art).flatMap(a => [a, ...a.references])]) {
    const bytes = read('/' + row.path);
    assert.equal(bytes.length, row.bytes, row.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), row.sha256, row.path);
  }
  for (const asset of PLAYER_ENSEMBLE_ASSETS_PASS11) {
    assert.equal(publicPlayerEnsemblesPathAdmissionPass11(asset.path.slice(1), { built: true }), true);
    assert.equal(asset.pixelEditsAfterGeneration, false);
    assert.equal(asset.exact, false);
    assert.equal(createHash('sha256').update(read(asset.path)).digest('hex'), asset.sha256);
  }
  for (const file of ['scripts/qa-player-ensembles-pass11.py', 'docs/development/PLAYER_ENSEMBLES_PASS11_20261212.json',
    'assets/story/ensembles-pass11/unlisted.png', 'assets/story/ensembles-pass11/../watch-legs.png'])
    assert.equal(publicPlayerEnsemblesPathAdmissionPass11(file, { built: true }), false);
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

test('PASS11 89 registered pieces stay within their measured alpha bounds, with open collars, shoulders and planted soles', () => {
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
      if (part.joints) assert.ok(part.apertures.neck.x > part.apertures.arm.x + 55);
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
  for (const { key, slots } of outfits) {
    const legs = PLAYER_COSTUME_LEG_DEFINITIONS_V165[slots.legs];
    assert.deepEqual([legs.parts.near.boot.sourceFacing, legs.partsLeft.near.boot.sourceFacing], [1, -1]);
    inspect(legs.asset, [legs.parts, legs.partsLeft].flatMap(p => [p.pelvis, ...Object.values(p.near), ...Object.values(p.far)]));
    if (key === 'watch') continue;
    const arms = getPlayerCostumeArmsV165(slots.arms);
    const torsos = ['upright', 'forward', 'compact'].map(f => getPlayerCostumeTorsoV165(slots.torso, 1, f).part);
    inspect(arms.asset, [...torsos, ...Object.values(arms.parts).flatMap(Object.values)]);
  }
  assert.equal(cells.size, 89);
});

test('PASS11 each incomplete archive links only to its own distinct Tantalus preview and armory preset', () => {
  assert.equal(buildCostumeArchivesModelV119().readyCount, 27);
  assert.deepEqual(outfits.map(p => p.archiveId), names);
  assert.equal(PLAYER_ENSEMBLE_ITEMS_PASS11.length, 10);
  assert.equal(getEnsembleByArchivePass11(names[0] + '-extra'), null);
  const panel = playerAppearancePanelHtmlV126(createDefaultSave());
  for (const kit of outfits) {
    assert.equal(getEnsembleByArchivePass11(kit.archiveId), kit);
    assert.equal(kit.exact, false);
    assert.equal(canEquipCostumeV119(kit.archiveId), false);
    const entry = getCostumeV119(kit.archiveId);
    const record = evidence.archives[kit.archiveId];
    assert.equal(record.preset, kit.id);
    assert.equal(record.name, kit.name);
    assert.deepEqual(record.slots, kit.slots);
    assert.equal(record.sourceWork, entry.sourceWork);
    assert.equal(record.sourceCharacter, entry.sourceCharacter);
    assert.deepEqual(record.archiveLayers, entry.layers);
    assert.equal(record.sourceUniformComplete, false);
    assert.equal(record.humanApproval, false);
    assert.ok(record.needed.length >= 2 && record.excluded.length >= 2);
    const html = renderCostumeArchiveCardV119(entry);
    assert.doesNotMatch(html, /data-costume-id=|data-costume-pose=/);
    assert.match(html, new RegExp('data-ensemble-pass11="' + kit.id + '"'));
    assert.match(html, new RegExp('data-costume-appearance-v129="' + kit.id + '"'));
    assert.match(renderCostumeArchiveCardV119(entry, { locked: true }), /data-costume-appearance-v129="[^"]+"[^>]+ disabled/);
    assert.equal(panel.split('data-appearance-preset-v129="' + kit.id + '"').length, 2);
    assert.deepEqual(buildCostumeArchivesModelV119({ filters: { query: kit.name } }).entries.map(e => e.id), [kit.archiveId]);
  }
});

test('PASS11 a preset and each individual piece are cosmetic, survive reload and obey operation locks for both owners', () => {
  for (const kit of outfits) for (const owner of ['player', 'coop']) {
    const save = createDefaultSave(), original = structuredClone(save);
    const { appearance } = equipPlayerAppearancePresetV129(save, { owner, presetId: kit.id });
    assert.deepEqual(appearance.slots, kit.slots);
    original.player[owner === 'player' ? 'appearanceV126' : 'coopAppearanceV126'] = appearance;
    assert.deepEqual(save, original);
    const restored = migrateSave(JSON.parse(JSON.stringify(save)));
    assert.equal(getPlayerAppearanceSelectedPresetV129(getPlayerAppearanceSelectionV126(restored, owner)), kit);
    for (const slot of ['torso', 'arms', 'legs']) {
      const change = itemId => equipPlayerAppearanceV126(restored, { owner, slot, itemId });
      change(outfits.find(other => other !== kit).slots[slot]);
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

test('PASS11 112 native preview combinations use the selected upper, arms and articulated legs on both sides', async t => {
  const canvas = previewCanvas(t);
  let observations = 0;
  for (const kit of outfits) for (const facing of [-1, 1]) for (const mode of PLAYER_APPEARANCE_PREVIEW_MODES_V128) {
    const preview = createPlayerAppearancePreviewV126(canvas, { appearance: { schema: 126, slots: kit.slots },
      reducedMotion: true, animation: mode.id, facing, weaponDescriptor: WEAPONS[0] });
    try {
      const drawn = await preview.ready, state = preview.getSnapshot();
      const label = [kit.key, facing, mode.id, state.reason].join('/');
      assert.equal(state.animation, mode.id, label);
      assert.equal(state.facing, facing, label);
      assert.equal(drawn, true, label);
      assert.deepEqual(state.effectiveSlots, kit.slots, label);
      for (const slot of ['torso', 'arms', 'legs'])
        assert.ok(state.layers.some(l => l.slot === slot && l.itemId === kit.slots[slot]), label);
      assert.equal(canvas.getContext().depth, 0);
      observations++;
    } finally { preview.dispose(); }
  }
  assert.equal(observations, 112);
});

test('PASS11 an unavailable sheet never produces a partial archive preview', async t => {
  const canvas = previewCanvas(t);
  for (const kit of outfits) for (const asset of [getPlayerCostumeTorsoV165(kit.slots.torso).asset,
    PLAYER_COSTUME_LEG_DEFINITIONS_V165[kit.slots.legs].asset]) {
    canvas.unavailable = asset.path;
    const preview = createPlayerAppearancePreviewV126(canvas,
      { appearance: { schema: 126, slots: kit.slots }, reducedMotion: true });
    try {
      assert.equal(await preview.ready, false, asset.path);
      assert.equal(preview.getSnapshot().layers.length, 0);
    } finally { preview.dispose(); }
  }
});
