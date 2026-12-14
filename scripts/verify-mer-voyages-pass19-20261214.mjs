/* La Mer des Chagrins 0.10.17. Check the recorded Chromium states against
 * current campaign data. Recreate the visits independently in the engine. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const { Game } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const digest = path => createHash('sha256').update(bytes(path)).digest('hex');
const docs = name => JSON.parse(bytes('docs/mer-des-chagrins-20261126/' + name + '.json'));
const bible = docs('BIBLE_COMPLETION_20261126');
const receipt = docs('VALIDATION_0_10_17');
const generation = docs('GENERATION_0_10_17');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const { browser } = receipt;

const modes = ['HYBRID', 'CLASSIC'];

const plans = {
  'carlyle-section': 'carlyle', 'contractual-section': 'contractual',
  'shuttle-section': 'dropship', 'hull-section': 'carene', 'audio-kiangya': null,
};
const arrivals = {
  'link-10-a': 's11', 'link-43-a': 's38', 'link-42-a': 's37', 'link-42-b': 's11',
  'link-02-a': 's03', 'link-03-a': 's04', 'link-06-a': 's07', 'link-07-a': 's08',
  'link-20-a': 's20', 'link-20-b': 's19',
};
const flight = ['shuttle-flight', 'shuttle-descent', 'dropship'];

test('Mer · seven referenced PNGs with separate plans and shuttle animation', () => {
  assert.equal(receipt.canonicalOneToOneCertified, false);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(generation.pixelEditing, false);
  assert.deepEqual(browser.errors, []);
  // The recovery test independently reconstructs those two historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', 'd4f4445ca2f69d0424704f716bbfe465cd827b921eaeedf1fedbe93433b8163e'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', '9afb8f1d264aeabf524a8dcb7768e4ba312f4c0c442b84b077a5c91b79f0e530'],
  ]);
  for (const input of [...receipt.inputs, ...generation.projectSources]) {
    assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  }
  assert.equal(manifest.priorEdition0_10_17Integrity.uniquePng, 243);
  assert.deepEqual(generation.assets.map(a => a.id).sort(),
    [...Object.keys(plans), ...flight.slice(0, 2)].map(k => 'decor/' + k).sort());
  for (const image of generation.assets) {
    const entry = assets.get(image.id);
    assert.equal(image.sha256, digest(entry.path));
    assert.equal(image.sha256, entry.sha256);
    assert.equal(entry.provenance.referenceSourcePath, image.referenceSourcePath);
    assert.equal(image.originalBytesPreserved, true);
    assert.deepEqual(entry.metadata.sceneScope, image.roomIds);
    const map = Object.hasOwn(plans, image.id.slice(6));
    assert.deepEqual(entry.runtimeSurfaces, ['gallery', map ? 'map' : 'world-renderer']);
  }
  for (const width of [390, 768]) {
    const views = browser.responsive.filter(a => a.width === width);
    assert.deepEqual(views.map(a => a.key).sort(), Object.keys(plans).sort());
    assert.ok(views.every(a => a.section.inside && a.section.width > 200));
  }
});

// Exercise the actual visual adapter on the live engine, with a synchronous
// PNG loader. The Chromium receipt independently checks visible placement.
function renderer(game) {
  const dir = 'dlc/sea-of-sorrows-visual/src/';
  const frames = [];
  class Image {
    set src(path) {
      const row = assets.get(path.slice(8, -4));
      this.key = row.id.slice(6);
      this.naturalWidth = row.width;
      this.naturalHeight = row.height;
      this.onload();
    }
  }
  class SoSRenderer {
    draw() {}
    rect() {}
    line() {}
    text() {}
  }
  const ctx = vm.createContext({ SoSRenderer, Image });
  for (const name of ['art-pack', 'png-renderer']) vm.runInContext(bytes(dir + name + '.js').toString(), ctx);
  const r = Object.assign(new SoSRenderer(), {
    game, W: 1220, H: 780, canvas: { id: 'scene' },
    ctx: { save() {}, restore() {}, translate() {}, scale() {}, drawImage(img) { frames.push(img.key); } },
  });
  return (reduced = false) => {
    const saved = game.exportSave();
    frames.length = 0;
    r.reduced = reduced;
    r.draw(game.time, 0);
    assert.equal(saved, game.exportSave());
    return frames.slice();
  };
}

for (const mode of modes) {
  const records = key => browser[key].filter(a => a.mode === mode);
  test('Mer · ' + mode + ' · ten crossings, real approach, landing, departure and interrupted travel', () => {
    const saves = new Map();
    const run = traverse(mode, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true,
      pursuitTour: true, sensorTour: true, lightingTour: true, storageTour: true,
      observe(g) {
        const door = g.nearby();
        if (Object.hasOwn(arrivals, door?.id) && !saves.has(door.id) &&
            g.doorStatus(door).open && g.validate(g.state)) saves.set(door.id, g.exportSave());
      },
    });
    const journey = receipt.engineJourneys.find(a => a.presentation === mode);
    assert.ok(run.passed && journey.passed);
    assert.equal(run.objectives, 33);
    assert.equal(run.rooms.length, 50);
    assert.deepEqual(run.rooms, journey.rooms);
    assert.equal(saves.size, 10);
    assert.equal(records('crossings').length, 10);
    const g = new Game();
    const draw = renderer(g);
    function steps(n) { for (let i = 0; i < n; i++) g.step(.05, {}); }
    for (const [key, save] of saves) {
      const row = records('crossings').find(a => a.key === key);
      g.importSave(save);
      steps(11);
      assert.equal(row.before.room, g.room.id);
      assert.deepEqual(draw(), []);
      g.interact();
      assert.equal(g.room.id, arrivals[key]);
      assert.ok(row.valid);
      assert.equal(row.middle.room, g.room.id);
      assert.equal(row.reduced.room, g.room.id);
      assert.deepEqual(row.series[1], row.paused);
      const inbound = key === 'link-10-a', airborne = inbound || key === 'link-43-a';
      for (const [i, frame] of [row.series[0], row.middle, row.late].entries()) {
        if (i) steps(i === 1 ? 35 : 16);
        const expected = airborne ? [flight[inbound ? i : 2 - i]] : [];
        assert.deepEqual(draw(), expected);
        if (airborne) {
          assert.ok(frame.craft[0].inside);
          assert.deepEqual(frame.craft.map(a => a.name), expected);
        }
      }
      const arrival = g.exportSave();
      steps(16);
      assert.deepEqual(draw(), []);
      g.importSave(arrival);
      assert.deepEqual(draw(), []);
      if (!airborne) continue;
      for (const field of ['end', 'reloaded', 'reduced']) assert.deepEqual(row[field].craft, []);
      g.importSave(save);
      steps(11);
      draw(true);
      g.interact();
      assert.deepEqual(draw(true), []);
      assert.deepEqual(draw(), []);
    }
  });

  test('Mer · ' + mode + ' · visited decks, selectable routes and separate audio note', () => {
    const visits = records('plans');
    assert.equal(visits.length, 18);
    assert.ok(visits.find(a => a.room === 's01').hidden);
    for (const [id, exterior] of Object.entries(plans)) {
      const asset = assets.get('decor/' + id);
      const rows = visits.filter(a => a.key === id);
      assert.deepEqual([...new Set(rows.map(a => a.room))].sort(), asset.metadata.sceneScope.slice().sort());
      for (const row of rows) {
        assert.ok(row.lazy && row.section.inside);
        assert.equal(row.section.asset, asset.id);
        assert.equal(row.nav.includes('audio-kiangya'), ['s07', 's08'].includes(row.room));
        if (!exterior) {
          assert.equal(row.outside, null);
          assert.deepEqual(row.options, []);
          assert.ok(asset.metadata.mapNoteOnly);
        } else {
          assert.ok(row.outside.inside);
          assert.equal(row.outside.asset, 'decor/' + exterior);
          assert.equal(row.selected, row.options.find(a => a.enabled)?.id ?? null);
          assert.ok(row.options.every(a => !a.enabled || a.id !== row.room));
        }
      }
    }
    assert.equal(visits.find(a => a.save === 'aboard').status, 'Navette · Convoi embarqué');
    assert.equal(visits.find(a => a.save === 's20').selected, 's19');
  });
}

test('Mer · the historical work register retains all 576 identifiers and reviews', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.17').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.16').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.17') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 6);
  assert.equal(old.counts.open - counts.open, 3);
});
