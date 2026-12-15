import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { FRANCHISE_COSTUMES_V119 as catalog, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { ensembleChoicesPass20 } from '../src/player-ensembles-pass20.js';
import {
  createPlayerAppearancePreviewV126, PLAYER_APPEARANCE_PREVIEW_MODES_V128, PLAYER_ARCHIVE_MOTIONS_PASS15
} from '../src/player-appearance-preview-v126.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const open = catalog.filter(entry => !canEquipCostumeV119(entry.id));
const presets = open.flatMap(entry => ensembleChoicesPass20(entry.id).map(({ preset }) => preset));
const gestures = [
  ...PLAYER_APPEARANCE_PREVIEW_MODES_V128.filter(mode =>
    ['idle', 'walk', 'crouch', 'medical', 'interact', 'climb-up', 'climb-down', 'revive', 'downed', 'death'].includes(mode.id)),
  ...PLAYER_ARCHIVE_MOTIONS_PASS15
];

// The Node checks exercise rig geometry, the source image headers and the
// lifetime of the previews. Actual pixels are checked by the Chromium pilot.
function stage(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'Image');
  t.after(() => original ? Object.defineProperty(globalThis, 'Image', original) : delete globalThis.Image);
  const dimensions = new Map();
  const canvas = { width: 600, height: 480, dataset: {}, loads: 0 };
  globalThis.Image = class {
    set src(path) {
      this.path = path;
      this.complete = true;
      if (!path) return;
      ++canvas.loads;
      if (!dimensions.has(path)) {
        const png = read(path.slice(1));
        assert.equal(png.toString('ascii', 1, 4), 'PNG');
        dimensions.set(path, [png.readUInt32BE(16), png.readUInt32BE(20)]);
      }
      [this.naturalWidth, this.naturalHeight] = dimensions.get(path);
    }
    get src() { return this.path; }
  };
  const ctx = {
    depth: 0,
    save() { ++this.depth; }, restore() { assert.ok(this.depth-- > 0); },
    transform(...values) { assert.ok(values.every(Number.isFinite)); },
    drawImage(img, ...values) { assert.ok(img.complete && values.every(Number.isFinite)); },
    clearRect() {}, fillRect() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {}, stroke() {}
  };
  canvas.getContext = () => ctx;
  return canvas;
}

test('PASS25 les 25 variantes gardent leurs pièces pendant les 14 gestes dans les deux sens', async t => {
  const canvas = stage(t);
  assert.equal(gestures.length, 14);
  assert.equal(new Set(presets.map(p => p.id)).size, 25);
  let cases = 0;
  for (const preset of presets) for (const facing of [-1, 1]) for (const gesture of gestures) {
    const preview = createPlayerAppearancePreviewV126(canvas, {
      appearance: { schema: 126, slots: preset.slots }, animation: gesture.id, facing, stillSeconds: .3
    });
    const key = [preset.id, gesture.id, facing].join('/');
    try {
      assert.equal(await preview.ready, true, key);
      const initial = preview.getSnapshot(), count = canvas.loads;
      for (const seconds of [.55, 3, 0, .3]) {
        assert.ok(preview.seekStill(seconds), key);
        const state = preview.getSnapshot();
        assert.equal(state.facing, facing, key);
        assert.equal(state.animation, gesture.id, key);
        assert.deepEqual(state.effectiveSlots, preset.slots, key);
        assert.equal(canvas.getContext().depth, 0, key);
        if (gesture.id === 'walk') assert.equal(state.timeSeconds, seconds, key);
      }
      assert.deepEqual(preview.getSnapshot(), initial, key);
      assert.equal(canvas.loads, count, key);
      cases++;
    } finally { preview.dispose(); }
  }
  assert.equal(cases, 700);
});

test('PASS25 une recherche invalide, anticipée ou tardive laisse l’aperçu intact', async t => {
  const canvas = stage(t);
  for (const options of [{}, { stillSeconds: .5 }, { stillSeconds: .5, reducedMotion: true }]) {
    const preview = createPlayerAppearancePreviewV126(canvas, {
      appearance: { schema: 126, slots: presets[0].slots }, animation: 'walk', ...options
    });
    assert.equal(preview.seekStill(0), false);
    assert.ok(await preview.ready);
    const baseline = preview.getSnapshot();
    for (const invalid of [NaN, Infinity, -1, '.5', null]) assert.equal(preview.seekStill(invalid), false);
    if (options.reducedMotion || options.stillSeconds == null) assert.equal(preview.seekStill(1), false);
    assert.deepEqual(preview.getSnapshot(), baseline);
    preview.dispose();
    assert.equal(preview.seekStill(0), false);
    assert.equal(preview.getSnapshot().disposed, true);
  }
  const absent = createPlayerAppearancePreviewV126(null);
  assert.equal(await absent.ready, false);
  assert.equal(absent.seekStill(.5), false);
});

test('PASS25 les comparaisons Chromium comptent une seule fois chaque tenue dans chaque sens', () => {
  const data = JSON.parse(read('docs/development/PLAYER_ENSEMBLES_PASS25_20261215.json'));
  assert.equal(data.base, '6bf49e217a431994c44e5ae1771ba79a31555b0c');
  assert.equal(data.approved1to1, 0);
  assert.deepEqual(data.errors, []);
  assert.equal(catalog.length - open.length, 27);
  assert.equal(open.length, 4);
  assert.deepEqual(data.views.map(v => [v.width, v.height, v.touch]),
    [[1440, 1024, false], [390, 844, true], [320, 568, true], [844, 390, false]]);
  for (const view of data.views) {
    assert.ok(view.paused && view.closed && view.selectedTime === 3);
    assert.match(view.sha256, /^[0-9a-f]{64}$/);
  }
  assert.deepEqual(Object.keys(data.files).sort(), ['crew-v85.css', 'src/costume-ui-v119.js',
    'src/player-appearance-preview-v126.js', 'src/player-ensembles-pass20.js']);
  for (const [file, pin] of Object.entries(data.files)) {
    assert.notEqual(pin.before, pin.after);
    assert.equal(pin.after, createHash('sha256').update(read(file)).digest('hex'));
  }
  let before = 0, after = 0;
  const consumed = new Set();
  for (const archive of open) {
    const variants = ensembleChoicesPass20(archive.id).map(choice => choice.preset);
    for (const [i, preset] of variants.entries()) for (const facing of [1, -1]) {
      const row = data.rows.find(r => r.presetId === preset.id && r.facing === facing);
      assert.ok(row && !consumed.has(row));
      consumed.add(row);
      assert.deepEqual([row.archiveId, row.archiveName, row.presetName, row.peerId],
        [archive.id, archive.name, preset.name, variants[(i + 1) % variants.length].id]);
      for (const side of ['start', 'end', 'duringBefore', 'duringAfter']) {
        assert.equal(row[side].length, 2);
        for (const digest of row[side]) assert.match(digest, /^[0-9a-f]{64}$/);
      }
      for (const i of [0, 1]) assert.notEqual(row.start[i], row.end[i]);
      assert.deepEqual(row.duringBefore, row.start);
      assert.deepEqual(row.duringAfter, row.end);
      const matches = samples => samples.every((value, i) => value === row.end[i]);
      assert.equal(row.before, matches(row.duringBefore));
      assert.equal(row.after, matches(row.duringAfter));
      before += Number(row.before);
      after += Number(row.after);
    }
  }
  assert.equal(consumed.size, data.rows.length);
  assert.deepEqual(data.coverage, { before, after, total: consumed.size });
  assert.deepEqual(data.coverage, { before: 0, after: 50, total: 50 });
});
