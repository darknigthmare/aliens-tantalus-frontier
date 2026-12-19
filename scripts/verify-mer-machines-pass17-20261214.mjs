/* La Mer des Chagrins 0.10.15. Check the recorded Chromium states against
 * current campaign data. Recreate the visits independently in the engine. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { Game, ROOMS } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const bytes = path => readFileSync(new URL('../' + path, import.meta.url));
const digest = path => createHash('sha256').update(bytes(path)).digest('hex');
const docs = name => JSON.parse(bytes('docs/mer-des-chagrins-20261126/' + name + '.json'));
const bible = docs('BIBLE_COMPLETION_20261126');
const receipt = docs('VALIDATION_0_10_15');
const generation = docs('GENERATION_0_10_15');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const { browser } = receipt;

const commands = {
  s02: ['o01-01', 'drill', 'reel'],
  s14: ['o05-03', 'hoist-drive', 'winch'],
  s18: ['o06-02', 'generator', 'pump'],
  s35: ['o15-01', 'winch'],
  s42: ['device-pumps', 'pump', 'generator'],
  s44: ['device-vent', 'valve'],
};
const modes = ['HYBRID', 'CLASSIC'];
const rotorId = name => 'decor/' + name + '-rotor';

test('Mer · original machine parts retain their source pixels, scene bindings and verified hosts', () => {
  assert.equal(receipt.canonicalOneToOneCertified, false);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.equal(generation.pixelEditing, false);
  assert.deepEqual(browser.errors, []);
  // The recovery test independently reconstructs those two historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', 'caa3c0d4909b20e0890f70775f0b6a8f62fe2ee8667c35e50185d8b0b703c5f6'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', '3c004b6ba083349b01145f8e17fa13dfb2186fcbaa5e0b88b845d16488cb15a5'],
  ]);
  for (const input of [...receipt.inputs, ...generation.projectSources]) {
    assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  }
  assert.equal(manifest.priorEdition0_10_15Integrity.uniquePng, 226);
  const parts = [...new Set(Object.values(commands).flatMap(([, ...parts]) => parts.map(rotorId)))];
  assert.deepEqual(generation.assets.map(a => a.id).sort(), [...parts, 'decor/survey-flag'].sort());
  for (const image of generation.assets) {
    const entry = assets.get(image.id);
    assert.equal(image.sha256, digest(entry.path));
    assert.equal(image.sha256, entry.sha256);
    assert.equal(entry.provenance.referenceSourcePath, image.referenceSourcePath);
    assert.equal(image.originalBytesPreserved, true);
    assert.ok(entry.runtimeSurfaces.includes('map') && entry.runtimeSurfaces.includes('gallery'));
    if (image.id === 'decor/survey-flag') continue;
    const part = entry.metadata, host = assets.get(image.id.replace(/-rotor$/, ''));
    assert.equal(host.path, image.referenceSourcePath);
    assert.deepEqual(part.hostSize, [host.width, host.height]);
    const [x, y] = part.hostCenter;
    assert.ok(x > 0 && x < host.width && y > 0 && y < host.height);
    const rooms = Object.entries(commands).filter(([, [, ...kinds]]) => kinds.some(k => rotorId(k) === image.id));
    assert.deepEqual(part.operations, Object.fromEntries(rooms.map(([room, [id]]) => [room, id])));
    for (const [room] of rooms) {
      assert.ok(ROOMS[room].dressing.some(d => 'decor/' + d.kind === host.id));
    }
  }
});

for (const mode of modes) {
  test('Mer · ' + mode + ' · time, speed and position survive release, save and reload for every intervention', () => {
    const trace = new Map();
    const run = traverse(mode, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true,
      pursuitTour: true, sensorTour: true, lightingTour: true, storageTour: true,
      observe(g) {
        const command = commands[g.room.id];
        if (!command || trace.has(command[0])) return;
        if (g.nearby()?.id === command[0] && g.validate(g.state)) trace.set(command[0], g.exportSave());
      },
    });
    const journey = receipt.engineJourneys.find(row => row.presentation === mode);
    assert.ok(run.passed && journey.passed);
    assert.equal(run.objectives, 33);
    assert.equal(run.rooms.length, 50);
    assert.deepEqual(run.rooms, journey.rooms);
    assert.equal(trace.size, 6);
    const visible = new Set();
    for (const [room, [id, ...kinds]] of Object.entries(commands)) {
      const data = browser.runs.find(a => a.mode === mode && a.id === id);
      assert.ok(data.completed && data.valid && !data.failed);
      assert.equal(data.guide, id);
      assert.equal(data.selected, null);
      assert.ok(data.pathPoints > 0);
      assert.deepEqual(data.pictures.sort(), kinds.map(k => k + '-rotor').sort());
      const g = new Game();
      g.importSave(trace.get(id));
      const n = g.nearby();
      assert.equal(n.id, id);
      const { duration } = g.operation(n);
      assert.equal(duration, data.duration);
      const step = (ticks, use) => {
        for (let i = 0; i < ticks; i++) g.step(.05, { use });
      };
      const check = name => {
        const phase = data[name];
        assert.equal(phase.room, g.room.id);
        assert.equal(phase.active, g.activeWork?.id ?? null);
        assert.equal(phase.elapsed, g.rs.work[id] || 0);
        assert.equal(phase.rotors.length, kinds.length);
        for (const kind of kinds) {
          const part = assets.get(rotorId(kind)).metadata;
          const wheel = phase.rotors.find(a => a.name === kind + '-rotor');
          assert.ok(wheel.error < .001, id + ' / ' + name + ' / ' + kind);
          const angle = name === 'still' ? 0 : part.turns * 2 * Math.PI * phase.elapsed / duration;
          assert.ok(Math.abs(Math.sin(angle) - Math.sin(wheel.angle)) < .00001);
          assert.ok(Math.abs(Math.cos(angle) - Math.cos(wheel.angle)) < .00001);
          if (name === 'turning' && wheel.inside) visible.add(kind);
        }
      };
      check('before');
      step(9, true);
      check('turning');
      step(1, false);
      check('halted');
      check('still');
      g.importSave(g.exportSave());
      check('reloaded');
      step(6, true);
      check('restarted');
      for (let i = 0; i < 180 && g.rs.work[id] < duration - 1e-7; i++) g.step(.05, { use: true });
      check('end');
      assert.ok(g.validate(g.state) && !g.state.failed);
      assert.ok(n.action === 'device' ? g.state.optional[id] : g.state.flags[n.flag]);
    }
    assert.equal(visible.size, 7);
  });
}

test('Mer · the optional audio note stays folded until requested, unrelated rooms have no controls', () => {
  const image = assets.get('decor/survey-flag');
  assert.equal(image.metadata.continuity, 'audio_dirk_maggs_optional');
  assert.ok(image.metadata.mapNoteOnly && !image.runtimeSurfaces.includes('world-renderer'));
  assert.equal(receipt.audioReview.sourceId, 'AUDIO-SAMPLE');
  assert.equal(receipt.audioReview.printedPage, 12);
  assert.equal(browser.notes.length, 4);
  assert.equal(browser.otherRooms.length, 4);
  for (const mode of modes) {
    for (const room of ['s01', 's02']) {
      const note = browser.notes.find(v => v.room === room && v.mode === mode);
      assert.ok(note.hidden && note.display > 0 && note.width === image.width);
      assert.equal(note.source, image.id);
      assert.match(note.text, /Variante audio/);
    }
    for (const room of ['s15', 's31']) {
      const result = browser.otherRooms.find(r => r.mode === mode && r.scene.room === room);
      assert.equal(result.survey, false);
      assert.equal(result.machines, 0);
      assert.deepEqual(result.scene.rotors, []);
    }
  }
});

test('Mer · the local guide coexists with contacts and fits desktop and mobile maps', () => {
  assert.equal(browser.responsive.length, 12);
  for (const width of [390, 2560]) {
    for (const [room, [id]] of Object.entries(commands)) {
      const row = browser.responsive.find(a => a.id === id && a.viewport[0] === width);
      assert.equal(row.inside, true);
      assert.equal(row.scene.room, room);
      if (room === 's02') assert.equal(row.switched, true);
    }
  }
});

test('Mer · the historical work register retains all 576 identifiers and reviews', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.15').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.14').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.15') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 8);
  assert.equal(old.counts.open - counts.open, 8);
});
