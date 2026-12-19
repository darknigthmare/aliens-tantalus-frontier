/* La Mer des Chagrins 0.10.16. Check the recorded Chromium states against
 * current campaign data. Recreate the visits independently in the engine. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { Game } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const digest = path => createHash('sha256').update(bytes(path)).digest('hex');
const docs = name => JSON.parse(bytes('docs/mer-des-chagrins-20261126/' + name + '.json'));
const bible = docs('BIBLE_COMPLETION_20261126');
const receipt = docs('VALIDATION_0_10_16');
const generation = docs('GENERATION_0_10_16');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const { browser } = receipt;

const modes = ['HYBRID', 'CLASSIC'];
const ids = ['medkit', 'filter', 'tracker'];
const rooms = ['s11', 's34', 's35', 's36', 's37', 's45', 's46', 's49', 's50'];
const notes = { crawler: ['s01', 's02'], hood: ['s05', 's07'], chair: ['s08'] };
const fields = { medkit: 'useMedkit', filter: 'replaceFilter', tracker: 'toggleTracker' };
const standing = 'decker-medical-gown';

test('Mer · original gesture images, inventory, patients and separate audio illustrations', () => {
  assert.equal(receipt.canonicalOneToOneCertified, false);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(generation.pixelEditing, false);
  assert.deepEqual(browser.errors, []);
  // The recovery test independently reconstructs those two historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', 'f99671b517b3c85821a65649613a8e98860e5884cdb6c92bec5b12d730ee748e'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', '772ca28bf98c41a3c689d7f7153b5738485ccdb0b8451ef0d0a64d600aabf75c'],
  ]);
  for (const input of [...receipt.inputs, ...generation.projectSources]) {
    assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  }
  assert.equal(manifest.priorEdition0_10_16Integrity.uniquePng, 236);
  assert.deepEqual(generation.assets.map(a => a.id).sort(), [
    ...ids.map(k => 'characters/decker-' + k),
    'characters/decker-medical-rising', 'characters/decker-medical-seated',
    'parasites/normal-inhale', 'parasites/royal-inhale',
    ...Object.keys(notes).map(k => 'decor/audio-' + k),
  ].sort());
  for (const image of generation.assets) {
    const entry = assets.get(image.id);
    assert.equal(image.sha256, digest(entry.path));
    assert.equal(image.sha256, entry.sha256);
    assert.equal(entry.provenance.referenceSourcePath, image.referenceSourcePath);
    assert.equal(image.originalBytesPreserved, true);
    assert.deepEqual(entry.metadata.sceneScope, image.roomIds);
    assert.equal(entry.runtimeSurfaces.includes('world-renderer'), !image.id.startsWith('decor/'));
    assert.ok(entry.runtimeSurfaces.includes('gallery'));
  }
});

for (const mode of modes) {
  const records = key => browser[key].filter(a => a.mode === mode);

  test('Mer · ' + mode + ' · inventory predictions, native consumption and gesture return during a full tour', () => {
    const saves = new Map();
    const run = traverse(mode, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true,
      pursuitTour: true, sensorTour: true, lightingTour: true, storageTour: true,
      observe(g) {
        if (!g.state.flags.equipped) return;
        const p = g.p;
        const capture = (id, condition) => {
          if (!condition || saves.has(id) || !g.validate(g.state)) return;
          saves.set(id, g.exportSave());
        };
        const door = g.nearby();
        capture('shaft', door?.id === 'link-14-a' && g.doorStatus(door).open);
        capture('disabled', !g.state.inventory.tracker && p.hp === 100 && p.filter === 100);
        if (saves.size === 5 || g.rs.enemies.some(e => e.hp > 0 && e.mode !== 'captured')) return;
        capture('medkit', p.medkits > 0 && p.hp < 100);
        capture('filter', p.filters > 0 && p.filter < 99.8);
        capture('tracker', g.state.inventory.tracker);
      },
    });
    const journey = receipt.engineJourneys.find(a => a.presentation === mode);
    assert.ok(run.passed && journey.passed);
    assert.equal(run.objectives, 33);
    assert.equal(run.rooms.length, 50);
    assert.deepEqual(run.rooms, journey.rooms);
    assert.equal(saves.size, 5);
    const g = new Game();
    const steps = (n, input = {}) => { for (let i = 0; i < n; i++) g.step(.05, input); };
    const stock = () => Object.fromEntries(['medkits', 'filters', 'hp', 'filter', 'trackerOn', 'medkitsUsed', 'filtersUsed']
      .map(k => [k, g.p[k] ?? g.state.stats[k]]));
    for (const id of ids) {
      const data = records('gear').find(a => a.id === id);
      g.importSave(saves.get(id));
      if (id === 'medkit') steps(21, { left: true });
      steps(1);
      assert.ok(data.valid && data.enabled && data.gesture.visible);
      assert.equal(data.before.room, g.room.id);
      assert.deepEqual(data.initial, stock());
      assert.ok(g[fields[id]]());
      assert.deepEqual(data.after, stock());
      assert.equal(data.source, 'characters/decker-' + id);
      for (const key of ['gesture', 'paused', 'hold']) {
        assert.equal(data[key].pose, 'decker-' + id);
        assert.ok(Math.abs(data[key].y - data.before.y) < .001);
      }
      assert.notEqual(data.before.pose, data.gesture.pose);
      assert.equal(data.end.pose, data.before.pose);
      assert.equal(data.reloaded.pose, data.before.pose);
      assert.ok(g.validate(g.state));
    }
    const [disabled] = records('disabled');
    assert.deepEqual(disabled.disabled, [true, true, true]);
    assert.ok(disabled.unchanged);
    g.importSave(saves.get('disabled'));
    const old = g.exportSave();
    for (const id of ids) assert.equal(g[fields[id]](), false);
    assert.equal(g.exportSave(), old);
    g.importSave(saves.get('shaft'));
    for (const [direction, destination] of [['down', 's15'], ['up', 's14']]) {
      if (direction === 'down') steps(11);
      else { steps(45); steps(5, { left: true }); }
      assert.equal(g.nearby().pair, 'link-14');
      assert.ok(g.interact());
      assert.equal(g.room.id, destination);
      const [ride] = records('lifts');
      const frames = direction === 'down' ? [...ride.down, ride.landing, ride.end] : ride.up;
      assert.ok(frames.every(a => a.room === destination));
      const [start, early, middle, stop, end] = frames.map(a => a.cages[1]);
      assert.ok(start.inside && early.inside && middle.inside && stop.inside && !end);
      assert.equal(start.x, stop.x);
      assert.ok(direction === 'down' ? start.y < middle.y && middle.y < stop.y : start.y > middle.y && middle.y > stop.y);
      assert.deepEqual(ride.paused.cages, ride.down[2].cages);
      assert.ok(ride.valid && ride.reloaded.cages.length === 1 && ride.reduced.cages.length === 1);
      assert.equal(ride.reduced.room, 's15');
    }
    for (const trial of records('reducedMotion')) {
      assert.ok(trial.valid && trial.success);
      assert.ok(!ids.some(id => trial.reduced.pose === 'decker-' + id));
    }
  });

  test('Mer · ' + mode + ' · medical arrival resumes before and after standing', () => {
    const [a] = records('arrivals');
    assert.ok(a.valid && a.reported);
    assert.equal(a.before.room, 's02');
    assert.equal(a.outside.room, 's04');
    assert.equal(a.seated.pose, 'decker-medical-seated');
    assert.equal(a.rising.pose, 'decker-medical-rising');
    assert.ok(a.seated.height < a.rising.height && a.rising.height < a.standing.height);
    assert.deepEqual(a.seated, a.paused);
    assert.deepEqual(a.seated, a.reloaded);
    assert.deepEqual(a.rising, a.resumed);
    assert.equal(a.reading.pose, 'decker-medical-report');
    for (const key of ['standing', 'done', 'reduced']) assert.equal(a[key].pose, standing);
    for (const key of ['seated', 'rising', 'standing']) {
      assert.ok(a[key].visible && a[key].room === 's03');
      assert.ok(Math.abs(a[key].y - a.standing.y) < .001);
    }
  });

  test('Mer · ' + mode + ' · nine active convoys keep both breathing phases fixed on each face', () => {
    assert.deepEqual(records('convoys').map(a => a.room).sort(), rooms);
    for (const { room, series, paused, resumed, reduced, failed, valid } of records('convoys')) {
      assert.ok(valid && !failed);
      assert.equal(series.length, 13);
      for (const [host, kind] of [['adams', 'royal'], ['elway', 'normal']]) {
        const frame = f => f.hosts.find(h => h.host === host);
        const alternate = assets.get('parasites/' + kind + '-inhale').metadata;
        assert.equal(alternate.hostPatient, host);
        assert.equal(alternate.worldHeight, assets.get('parasites/' + kind).metadata.worldHeight);
        assert.equal(frame(reduced).parasite, kind);
        assert.equal(frame(paused).parasite, frame(series[0]).parasite);
        assert.equal(frame(resumed).parasite, frame(series[0]).parasite);
        const phases = new Set();
        for (const shot of series) {
          assert.equal(shot.room, room);
          assert.ok(frame(shot).faceError < .001);
          phases.add(frame(shot).parasite);
        }
        assert.deepEqual(phases, new Set([kind, kind + '-inhale']));
        const card = records('patients').find(p => p.host === host);
        assert.ok(card.state && card.hidden);
        assert.equal(card.first, 'parasites/' + kind);
        assert.equal(card.second, card.first + '-inhale');
      }
    }
    const aboard = records('otherRooms').find(a => a.room === 's37');
    assert.ok(aboard.aboard && aboard.scene.hosts.length === 2);
    assert.ok(aboard.scene.hosts.every(a => !a.parasite.endsWith('-inhale')));
  });
}

test('Mer · audio adaptations stay out of the novel campaign and support narrow displays', () => {
  assert.deepEqual(receipt.audioReview.map(a => a.printedPage), [4, 3, 11]);
  for (const [key, scope] of Object.entries(notes)) {
    const image = assets.get('decor/audio-' + key);
    assert.equal(image.metadata.continuity, 'audio_dirk_maggs_optional');
    assert.ok(image.metadata.mapNoteOnly);
    for (const mode of modes) {
      const views = browser.notes.filter(a => a.key === key && a.mode === mode);
      assert.deepEqual(views.map(a => a.room), scope);
      assert.ok(views.every(a => a.hidden && a.display > 0 && a.source === image.id));
    }
  }
  assert.equal(browser.vertical.length, 6);
  for (const width of [390, 1220, 1440]) {
    const rows = browser.vertical.filter(a => a.width === width);
    assert.deepEqual(rows.map(a => a.host).sort(), ['adams', 'elway']);
    assert.ok(rows.every(a => a.imageBottom < a.buttonTop && a.right <= width));
  }
  assert.equal(browser.responsive.length, 10);
  for (const width of [1440, 390]) {
    const list = browser.responsive.filter(a => a.viewport[0] === width);
    assert.equal(list.length, 5);
    assert.ok(list.every(a => a.inside));
    assert.ok(list.find(a => a.panel === 'escort').width > 200);
  }
});

test('Mer · the historical work register retains all 576 identifiers and reviews', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.16').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.15').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.16') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 10);
  assert.equal(old.counts.open - counts.open, 10);
});
