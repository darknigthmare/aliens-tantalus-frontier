/* La Mer des Chagrins 0.10.12. Check the recorded Chromium states against
 * current campaign data. Recreate the visits independently in the engine. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { ROOMS } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const digest = path => createHash('sha256').update(bytes(path)).digest('hex');
const docs = name => JSON.parse(bytes('docs/mer-des-chagrins-20261126/' + name + '.json'));
const bible = docs('BIBLE_COMPLETION_20261126');
const receipt = docs('VALIDATION_0_10_12');
const generation = docs('GENERATION_0_10_12');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const rooms = Object.values(ROOMS);
const { browser } = receipt;

test('Mer · four travel illustrations and two calibrated control states retain source bytes', () => {
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.deepEqual(browser.errors, []);
  // The recovery test independently reconstructs those two exact historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', '0d931dfee413f8add64ebb3894dd5178dad1772aafe4c90f6736036d0fa456fa'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', '6b0f324d2952e1d93a7fb37541e799215ca765f3324cc028d8b03523a26a6508'],
  ]);
  for (const input of receipt.inputs) assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  assert.equal(manifest.priorEdition0_10_12Integrity.uniquePng, 199);
  assert.equal(generation.assets.length, 6);
  const states = receipt.canvas.samples.filter(s => s.id.startsWith('shutter/'));
  assert.equal(new Set(states.map(x => x.pixelSha256)).size, 3);
  for (const state of states) {
    const name = state.id.split('/')[1];
    assert.deepEqual(state.drawn, ['equipment/shutter-' + (name === 'open' ? 'control' : name)]);
    assert.ok(state.saveUnchanged);
  }
  for (const a of generation.assets) {
    const asset = assets.get(a.id);
    assert.equal(asset.sha256, a.sha256);
    assert.equal(asset.path, a.path);
    assert.equal(digest(asset.path), asset.sha256);
    assert.ok(asset.transparentPixelCount > 0 && asset.visiblePixelCountAlpha8 > 0);
    if (a.id.startsWith('equipment/')) {
      assert.deepEqual(asset.metadata.sceneScope, rooms.filter(r => r.shutters.length).map(r => r.id));
      assert.equal(asset.metadata.shutterState, a.id.slice('equipment/shutter-'.length));
    } else {
      assert.deepEqual(asset.metadata.travelScope, a.roomIds);
      assert.ok(asset.runtimeSurfaces.includes('travel-log'));
    }
  }
});

for (const mode of ['HYBRID', 'CLASSIC']) {
  test('Mer · ' + mode + ' · 113 crossings, supply previews, returns and one-way landings', () => {
    const data = browser.crossings.filter(f => f.mode === mode);
    assert.equal(new Set(data.map(d => d.id)).size, 113);
    assert.equal(data.length, 113);
    assert.equal(new Set(data.map(d => d.type)).size, 12);
    assert.equal(data.filter(d => d.arrival === 'arrival').length, 5);
    assert.ok(data.some(d => d.links.some(l => l.supply)));
    for (const d of data) {
      const source = ROOMS[d.from], target = ROOMS[d.to];
      const door = source.doors.find(e => e.id === d.id);
      assert.equal(door.to, d.to);
      assert.equal(door.portal.type, d.type);
      assert.equal(door.portal.mount, d.departure);
      const back = target.doors.find(e => e.pair === door.pair);
      if (back) assert.equal(back.portal.mount, d.arrival);
      else assert.ok(target.arrivalAnchors.some(a => a.pair === door.pair && a.x === d.x));
      assert.ok(d.near === d.id && d.open && d.legible && d.unknownHidden && d.previewOnly);
      assert.ok(d.marked && d.crossed && d.reloaded === d.to && d.safe);
      for (const link of d.links) assert.ok(link.ok && (!link.supply || ROOMS[link.target].supply));
    }
  });

  test('Mer · ' + mode + ' · travel log, dossier search, escort anchors and finite stocks', () => {
    const panels = browser.panels.filter(f => f.mode === mode);
    assert.equal(panels.length, 35);
    assert.ok(panels.every(p => p.unchanged));
    const find = (room, panel) => panels.find(p => p.room === room && p.panel === panel);
    assert.deepEqual(find('s01', 'Map').log, []);
    assert.deepEqual(find('s01', 'Codex').profiles, []);
    assert.deepEqual(find('s38', 'Codex').profiles, ['silas', 'muller', 'dave', 'pritchett']);
    const map = find('s38', 'Map');
    assert.deepEqual(map.log, ['link-02', 'link-03', 'link-04', 'link-06', 'link-10', 'link-43']);
    for (const src of generation.assets.slice(0, 4)) {
      assert.ok(map.imgs.some(([id, w, h, state]) => id === src.id && w > 0 && h > 0 && state === 'ready'));
    }
    for (const room of ['s34', 's37', 's38']) {
      const patients = find(room, 'Escort').patients;
      assert.deepEqual(patients.map(p => [p.id, p.kind]), [['adams', 'royal'], ['elway', 'normal']]);
      assert.ok(patients.every(p => p.error < 1 && p.visible));
    }
    const sensors = browser.sensorSwitches.find(s => s.mode === mode).states;
    assert.equal(new Set(sensors.map(s => s.charge)).size, 1);
    assert.deepEqual(sensors.map(s => s.powered), [true, false, true, false]);
    assert.ok(sensors.every(s => s.key === (s.powered ? 'equipment/sensor' : 'equipment/sensor-off')));
    const stock = browser.decoyStocks.find(s => s.mode === mode).states;
    assert.deepEqual(stock.map(s => [s.number, s.shown]), [[3, true], [2, true], [1, true], [0, false]]);
  });

  test('Mer · ' + mode + ' · campaign, action phases, rescue continuity and territorial scope', () => {
    const observed = browser.renderStates.filter(s => s.mode === mode);
    assert.ok(observed.every(s => s.same));
    const matching = (type, id) => observed.filter(s => s.type === type && s.id === id);
    const active = new Set();
    for (const r of rooms) {
      for (const d of r.devices) {
        const rows = matching('device', d.id);
        assert.deepEqual(rows.map(x => x.phase), ['start', 'during', 'done']);
        assert.ok(rows[1].progress > 0);
        assert.deepEqual(rows[0].shown, rows[1].shown);
        const end = { parts: 'parts-empty', isolation: 'isolation-closed' }[d.kind] || 'console-complete';
        assert.deepEqual(rows[2].shown, ['devices/' + end]);
      }
      for (const l of r.lockers) {
        assert.deepEqual(matching('locker', l.id).map(s => s.shown),
          [['equipment/locker'], [], ['equipment/locker-stocked']]);
      }
      for (const o of r.interactables) {
        const rows = matching('objective', o.id);
        assert.equal(rows[0].phase, 'start');
        assert.equal(rows.at(-1).phase, 'done');
        assert.deepEqual(rows.at(-1).shown, []);
        if (o.type === 'transfer') for (const row of rows) {
          assert.deepEqual(row.patients, ['stretchers/adams', 'parasites/royal', 'equipment/stasis-canopy',
            'stretchers/elway', 'parasites/normal', 'equipment/stasis-canopy']);
        }
      }
    }
    const supply = matching('supply', 'supply');
    assert.equal(supply.length, mode === 'HYBRID' ? 16 : 15);
    for (const s of supply) assert.deepEqual(s.shown, [s.phase === 'done' ? 'equipment/supply-empty' : 'equipment/supply']);
    const [start, end] = matching('objective', 'o16-01').map(s => s.capture);
    assert.ok(start.active && !start.live && end.live && end.aboard);
    assert.equal(start.subject[0], end.subject[0]);
    assert.equal(end.subject[2], 'captured');
    assert.ok(end.subject[3] > 0);
    assert.deepEqual(end.patients, [['adams', 'aboard'], ['elway', 'aboard']]);
    assert.deepEqual(matching('objective', 'o13-01').map(s => s.queen.remaining), [3, 0]);
    const run = traverse(mode, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true, pursuitTour: true,
      sensorTour: true, lightingTour: true, storageTour: true,
      observe(g) {
        for (const d of g.room.devices) if (g.state.optional[d.id]) active.add(d.id);
      },
    });
    assert.ok(run.passed && run.objectives === 33);
    assert.deepEqual(new Set(run.rooms), new Set(Object.keys(ROOMS)));
    assert.deepEqual(active, new Set(rooms.flatMap(r => r.devices.map(d => d.id))));
  });
}

test('Mer · preserve the prior ledger and six silhouette references, reconcile scoped updates', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.12').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.11').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.12') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 60);
  const prior = docs('VALIDATION_0_10_11');
  assert.equal(Object.keys(receipt.staticProps).length, 6);
  for (const [key, row] of Object.entries(receipt.staticProps)) {
    assert.deepEqual(row.reference, prior.staticProps[key]);
    assert.equal(row.reference.referenceSha256, assets.get(row.assetId).sha256);
    assert.ok(row.displayBoxes.every(([w, h]) => w > 0 && h > 0));
  }
});
