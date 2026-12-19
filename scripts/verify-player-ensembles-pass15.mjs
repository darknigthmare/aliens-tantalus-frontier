import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PUBLIC_PLAYER_ENSEMBLES_PASS15 as images, publicPlayerEnsemblesPathAdmissionPass15 as admit,
  verifyPublicPlayerEnsemblesPass15 } from './public-player-ensembles-pass15.mjs';
import { PLAYER_ENSEMBLE_PRESETS_PASS15 as outfits, PLAYER_ENSEMBLE_ITEMS_PASS15 as items,
  PLAYER_ENSEMBLE_ASSETS_PASS15 as assets, getEnsembleByArchivePass15 } from '../src/player-ensembles-pass15.js';
import { getPlayerCostumeHelmetV165 } from '../src/player-costume-parts-v165.js';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { getCostumeV119, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119, renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { equipPlayerAppearancePresetV129, equipPlayerAppearanceV126, getPlayerAppearanceSelectionV126,
  getPlayerAppearanceSelectedPresetV129 } from '../src/player-appearance-v126.js';
import { createPlayerAppearancePreviewV126, PLAYER_APPEARANCE_PREVIEW_MODES_V128,
  PLAYER_ARCHIVE_MOTIONS_PASS15, samplePlayerAppearancePreviewV128 } from '../src/player-appearance-preview-v126.js';
import { createDefaultSave, migrateSave } from '../src/save.js';

const plain = outfits.filter(kit => !kit.slots.back);
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL('.' + path, root));

test('PASS15 original RGBA sheets, signed set and source-only evidence', async () => {
  assert.deepEqual(await verifyPublicPlayerEnsemblesPass15(fileURLToPath(root), { strict: true }), { originals: 4, approved1to1: 0 });
  for (const image of images) {
    assert.equal(admit(image, { built: true }), true);
    for (const path of [image + '.bak', image.toUpperCase(), '../' + image]) assert.equal(admit(path), false);
  }
  assert.equal(admit('scripts/qa-player-ensembles-pass15.py', { built: true }), false);
  assert.deepEqual(assets.map(row => row.path.slice(1)).sort(), [...images].sort());
  for (const asset of assets) {
    assert.equal(asset.pixelEditsAfterGeneration, false);
    assert.equal(asset.sha256, createHash('sha256').update(read(asset.path)).digest('hex'));
  }
  assert.equal(getEnsembleByArchivePass15('__proto__'), null);
});

test('PASS15 four adaptations with optional packs keep their own archive IDs and preparation labels', () => {
  const { readyCount, franchiseCount } = buildCostumeArchivesModelV119();
  assert.deepEqual([readyCount, franchiseCount], [27, 31]);
  assert.deepEqual([outfits.length, items.length], [8, 4]);
  assert.equal(new Set(outfits.map(kit => JSON.stringify(kit.slots))).size, 8);
  for (const item of [...outfits, ...items]) assert.ok(item.cosmeticOnly && item.exact === false);
  for (const kit of plain) {
    const id = kit.archiveId, packed = getEnsembleByArchivePass15(id, true);
    assert.equal(getEnsembleByArchivePass15(id), kit);
    assert.equal(canEquipCostumeV119(id), false);
    assert.ok(packed.slots.back);
    assert.deepEqual({ ...packed.slots, back: null }, kit.slots);
    const html = renderCostumeArchiveCardV119(getCostumeV119(id), {
      appearanceSlots: kit.slots, coopAppearanceSlots: packed.slots
    });
    assert.ok(html.includes('data-ensemble-head-pass15'));
    for (const mode of ['run', 'crouch-walk', 'jump', 'climb-hold', 'downed', 'death'])
      assert.ok(html.includes('<option value="' + mode + '">'), mode);
    assert.ok(html.includes('data-prepared-pass12="player">' + kit.name + '<'));
    assert.ok(html.includes('data-prepared-pass12="coop">' + packed.name + '<'));
    const filters = { availability: 'ensemble', query: kit.headLabel };
    assert.deepEqual(buildCostumeArchivesModelV119({ filters }).entries.map(row => row.id), [id]);
  }
});

test('PASS15 a preset and each individual piece are cosmetic, survive reload and obey operation locks for both owners', () => {
  for (const kit of outfits) for (const owner of ['player', 'coop']) {
    const save = createDefaultSave(), original = structuredClone(save);
    const { appearance } = equipPlayerAppearancePresetV129(save, { owner, presetId: kit.id });
    assert.deepEqual(appearance.slots, kit.slots);
    original.player[owner === 'player' ? 'appearanceV126' : 'coopAppearanceV126'] = appearance;
    assert.deepEqual(save, original);
    const restored = migrateSave(JSON.parse(JSON.stringify(save)));
    assert.equal(getPlayerAppearanceSelectedPresetV129(getPlayerAppearanceSelectionV126(restored, owner)), kit);
    for (const slot of ['torso', 'arms', 'legs', 'back', 'helmet']) {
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

test('PASS15 both sides, every archive gesture, two manual samples per outfit without replay', async t => {
  const canvas = previewCanvas(t);
  const modes = [...PLAYER_APPEARANCE_PREVIEW_MODES_V128.filter(entry =>
    ['idle', 'walk', 'crouch', 'medical', 'interact', 'climb-up', 'climb-down', 'revive', 'death', 'downed'].includes(entry.id)),
    ...PLAYER_ARCHIVE_MOTIONS_PASS15];
  let samples = 0;
  for (const kit of outfits) for (const facing of [-1, 1]) for (const mode of modes) {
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
        const head = state.layers.find(layer => layer.slot === 'helmet');
        const { part, asset } = getPlayerCostumeHelmetV165(kit.slots.helmet, facing);
        assert.equal(head.imageKey, asset.imageKey);
        assert.deepEqual(head.sourceRect, part.source);
        if (mode.id === 'climb-hold') {
          assert.ok(state.previewActor.climbing && state.transitContacts && state.previewLadder, label);
          assert.equal(state.travel.vy, 0);
        }
        const order = state.layers.map(layer => layer.id);
        assert.equal(order.filter(id => id === 'near-upper').length, 1, label);
        assert.equal(order.indexOf('near-upper') > order.indexOf('torso'),
          ['rescue', 'relay'].includes(kit.key), label);
        for (const slot of ['torso', 'arms', 'legs', 'back', 'helmet']) {
          const layer = state.layers.find(l => l.slot === slot);
          assert.equal(layer?.itemId ?? null, kit.slots[slot], label);
        }
        assert.equal(canvas.getContext().depth, 0);
        samples++;
      } finally { preview.dispose(); }
    }
  }
  assert.equal(samples, 448);
});

test('PASS15 a failed sheet leaves no half-dressed preview', async t => {
  const canvas = previewCanvas(t);
  for (const [index, asset] of assets.entries()) {
    canvas.unavailable = asset.path;
    const preview = createPlayerAppearancePreviewV126(canvas, {
      appearance: { schema: 126, slots: plain[index].slots }, stillSeconds: 0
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

test('PASS15 eight independent painted profiles cover exactly the measured opaque bounds', () => {
  for (const kit of plain) {
    const get = facing => getPlayerCostumeHelmetV165(kit.slots.helmet, facing);
    const { asset } = get(1), alpha = alphaAt(asset);
    for (const facing of [1, -1]) {
      const { part } = get(facing);
      assert.equal(part.sourceFacing, facing);
      assert.equal(get(facing).asset, asset);
      assert.ok(Number.isFinite(part.ear.x) && Number.isFinite(part.ear.y));
      assert.ok(part.fitScale > .2 && part.fitScale < .5);
      let x0 = Infinity, x1 = 0, y0 = Infinity, y1 = 0;
      const top = facing > 0 ? 0 : asset.height / 2;
      for (let y = top; y < top + asset.height / 2; y++) {
        for (let x = 0; x < asset.width; x++) if (alpha(x, y) >= 128) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x + 1);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y + 1);
        }
      }
      assert.deepEqual(part.source, { x: x0 - 4, y: y0 - 4, width: x1 - x0 + 8, height: y1 - y0 + 8 });
    }
  }
});

test('PASS15 nominal motion in both directions, jump impulse, apex, landing and stationary climb', () => {
  for (const facing of [1, -1]) {
    const actor = (animation, timeSeconds, reducedMotion = false) =>
      samplePlayerAppearancePreviewV128({ animation, facing, timeSeconds, reducedMotion }).actor;
    for (const [id, speed] of [['run', 245], ['crouch-walk', 105]]) {
      const a = actor(id, .5);
      assert.deepEqual([a.x, a.vx, a.crouching, a.grounded], [facing * speed / 2, facing * speed, speed === 105, true]);
    }
    const start = actor('jump', 0), up = actor('jump', .1), apex = actor('jump', .35), down = actor('jump', .6);
    assert.equal(start.vy, -665);
    const { motionState } = samplePlayerAppearancePreviewV128({ animation: 'jump', facing, timeSeconds: .35 });
    assert.ok(!motionState.grounded && motionState.airborneAt < motionState.time);
    assert.equal(motionState.vx, facing * 245);
    assert.equal(apex.vy, 0);
    assert.ok(Math.abs(apex.y + 116.375) < 1e-8);
    assert.ok(!apex.grounded && up.vy < 0 && down.vy > 0 && Math.abs(up.y - down.y) < 1e-8);
    assert.deepEqual(actor('jump', .9, true), apex);
    const landing = actor('jump', .7);
    assert.deepEqual([landing.y, landing.vy, landing.grounded], [0, 0, true]);
    for (const seconds of [.15, .55, 2.7]) {
      const hold = actor('climb-hold', seconds);
      assert.ok(hold.climbing && !hold.grounded);
      assert.deepEqual([hold.y, hold.vy], [0, 0]);
    }
  }
});
