/* Validate 0.10.11 against the native campaign and the captured Chromium
 * observations. Browser frames are receipts, not simulated by this test. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { Game, ROOMS } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const docs = 'docs/mer-des-chagrins-20261126/';
const bible = JSON.parse(read(docs + 'BIBLE_COMPLETION_20261126.json'));
const receipt = JSON.parse(read(docs + 'VALIDATION_0_10_11.json'));
const generation = JSON.parse(read(docs + 'GENERATION_0_10_11.json'));
const manifest = JSON.parse(read('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const rooms = Object.values(ROOMS);

test('Mer · 22 floor families, 50 room matches and 13 newly preserved PNGs', () => {
  assert.equal(manifest.priorEdition0_10_11Integrity.uniquePng, 193);
  assert.equal(generation.assets.length, 13);
  const covered = new Set();
  for (const row of generation.assets) {
    const asset = assets.get(row.id);
    assert.equal(asset.path, row.path);
    assert.equal(asset.sha256, createHash('sha256').update(read(row.path)).digest('hex'));
    assert.equal(asset.sha256, row.sha256);
    assert.equal(asset.mode, 'RGBA');
    assert.ok(asset.transparentPixelCount > 0);
    assert.ok(asset.visiblePixelCountAlpha8 > 0);
    assert.deepEqual(asset.metadata.sceneScope, row.roomIds);
    for (const id of row.roomIds) {
      assert.ok(!covered.has(id));
      assert.equal(row.id, 'terrain/' + ROOMS[id].kind);
      covered.add(id);
    }
  }
  assert.equal(covered.size, 20);
  assert.equal(new Set(rooms.map(r => r.kind)).size, 22);
  for (const r of rooms) {
    assert.deepEqual(assets.get('terrain/' + r.kind).metadata.terrainScope, [r.kind]);
    assert.ok(assets.get('backdrop/' + r.kind).metadata.sceneScope.includes(r.id));
  }
});

for (const presentation of ['HYBRID', 'CLASSIC']) {
  test('Mer · ' + presentation + ' · resume the original medical report and retain its two-second action', () => {
    // Stop at the first actionable moment reached from the start. No
    // assignment of coordinates, story flags or operations is involved.
    const stop = new Error('reached report');
    let raw;
    assert.throws(() => traverse(presentation, false, 'exploration', { observe(game) {
      if (game.room.id === 's03' && game.nearby()?.id === 'o02-01' && game.validate(game.state)) {
        raw = game.exportSave();
        throw stop;
      }
    } }), e => e === stop);
    const g = new Game();
    g.importSave(raw);
    assert.equal(g.current.id, 'o02-01');
    assert.ok(!g.state.flags.report_sent);
    const counter = g.state.stats.operations;
    for (let i = 0; i < 12; i++) g.step(.05, {});
    for (let i = 0; i < 20; i++) g.step(.05, { use: true });
    assert.equal(g.activeWork.id, 'o02-01');
    assert.ok(Math.abs(g.activeWork.progress - .5) < 1e-6);
    g.importSave(g.exportSave());
    for (let i = 0; i < 19; i++) g.step(.05, { use: true });
    assert.ok(!g.state.flags.report_sent);
    g.step(.05, { use: true });
    g.importSave(g.exportSave());
    assert.equal(g.current.id, 'o03-01');
    assert.equal(g.rs.work['o02-01'], 2);
    assert.equal(g.state.flags.report_sent, true);
    assert.equal(g.state.stats.operations, counter + 1);
    const { before, middle, after, restored } = receipt.medical[presentation];
    assert.equal(before.progress, 0);
    assert.ok(before.drawn.includes('objectives/icc-handheld'));
    assert.ok(middle.drawn.includes('characters/decker-medical-report'));
    assert.ok(!middle.drawn.includes('objectives/icc-handheld'));
    assert.ok(after.flag && after.progress === 2);
    assert.deepEqual(after, restored);
    for (const state of [before, middle, after, restored]) {
      assert.ok(state.drawn.includes('characters/carlyle-physician'));
      assert.equal(state.drawn.includes('characters/decker-medical-gown'), state !== middle);
    }
  });

  test('Mer · ' + presentation + ' · marked routes and motion on each scene', () => {
    const frames = receipt.browser.frames.filter(f => f.presentation === presentation);
    assert.deepEqual(new Set(frames.map(f => f.room)), new Set(Object.keys(ROOMS)));
    assert.equal(frames.length, 113);
    assert.equal(new Set(frames.map(f => f.door)).size, 113);
    assert.ok(frames.some(f => f.previewSteps > 1));
    for (const f of frames) {
      const r = ROOMS[f.room];
      assert.ok(r.doors.some(d => d.id === f.door));
      assert.equal(f.projection, presentation === 'CLASSIC' ? 'SIDE' : r.mode);
      assert.ok(f.moved && f.hud && f.visible && f.markers > 0 && f.floor && f.backdrop, f.door);
      assert.ok(f.scale > 0 && f.foot[0] > 0 && f.foot[0] < 1600 && f.foot[1] > 0 && f.foot[1] < 820);
    }
  });
}

test('Mer · silhouette measurements preserve the 56 reference PNGs and all historical work items', () => {
  assert.equal(Object.keys(receipt.staticProps).length, 56);
  for (const [id, row] of Object.entries(receipt.staticProps)) {
    const asset = assets.get(row.assetId);
    assert.equal(row.referenceSha256, asset.sha256);
    assert.deepEqual(row.alpha8Bounds, asset.visibleBoundsAlpha8);
    assert.equal(row.silhouetteBands.reduce((n, band) => n + band[2], 0), asset.visiblePixelCountAlpha8);
    assert.equal(row.transparentPixelCount, asset.transparentPixelCount);
    assert.equal(row.projectWorldHeight, asset.metadata.worldHeight);
    assert.ok(bible.entries.find(e => e.id === id).visual.baselineAssetIds.includes(row.assetId));
  }
  const ledger = bible.editionHistory.find(e => e.version === '0.10.11').currentWorkLedger;
  const previous = bible.editionHistory.find(e => e.version === '0.10.10').currentWorkLedger;
  assert.equal(ledger.items.length, 576);
  assert.deepEqual(ledger.items.map(w => w.id), previous.items.map(w => w.id));
  const counts = {};
  for (const [i, item] of ledger.items.entries()) {
    counts[item.status] = (counts[item.status] || 0) + 1;
    if (item.evidenceVersion !== '0.10.11') {
      assert.deepEqual(item, previous.items[i]);
      continue;
    }
    const { evidenceHistory, ...prior } = previous.items[i];
    assert.deepEqual(item.evidenceHistory, [...(evidenceHistory || []), prior]);
    assert.ok(item.note.length > 20);
    assert.ok(item.assetIds.every(k => assets.has(k)));
  }
  assert.deepEqual(counts, ledger.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
});
