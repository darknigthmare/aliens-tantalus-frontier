/* La Mer des Chagrins 0.10.18. Check the recorded Chromium states against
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
const receipt = docs('VALIDATION_0_10_18');
const generation = docs('GENERATION_0_10_18');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const { browser } = receipt;

const modes = ['HYBRID', 'CLASSIC'];
const crew = ['silas', 'muller', 'dave', 'pritchett', 'manning'];
const evidence = {
  dig_seen: [['silas'], [1]],
  lift_lost: [['silas'], [2]],
  hosts_secured: [['muller', 'dave'], [2, 1, 1]],
  beacon_lit: [['manning'], [2, 1, 1, 1]],
  aboard: [[], [2, 2, 2, 2]],
  live_capture: [['pritchett', 'muller', 'dave', 'manning'], [2, 3, 3, 2, 3]],
  specimens_delivered: [['manning'], [2, 3, 3, 2, 4]]
};
const flags = Object.keys(evidence);
const project = 'dlc/sea-of-sorrows-visual/';
const saveFlag = (state, key) => key === 'aboard' ? state.rescue.aboard : state.flags[key];

test('Mer · five documented witnesses, ten additional archive poses and 25 recorded frames', () => {
  // The recovery test independently reconstructs those two historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', '6a87f2107f1e5eecbd6745db7090471e933070bb928e293cd7b3040cd8876945'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', '951c7c4bb406ae355d6359390303fbd045a70aa6e0de90c73c8077c4dd946c8e'],
  ]);
  for (const input of [...receipt.inputs, ...generation.projectSources]) {
    assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  }
  assert.equal(generation.assets.length, 10);
  assert.equal(new Set(generation.assets.map(a => a.sha256)).size, 10);
  for (const id of crew) {
    for (const n of [1, 2]) {
      const key = 'characters/' + id + '-archive-' + n;
      const row = generation.assets.find(a => a.id === key);
      assert.equal(row.referenceSourcePath, project + 'sprites/characters/' + id + '.png');
      assert.equal(row.sha256, assets.get(key).sha256);
      assert.equal(row.sha256, digest(row.path));
      assert.equal(row.originalBytesPreserved, true);
      assert.ok(!assets.get(key).runtimeSurfaces.includes('world-renderer'));
    }
  }
  const { roles, sources, other } = receipt.chronologyReview;
  assert.equal(roles.length, 6);
  for (const row of [...roles, ...other]) {
    assert.ok(row.limits);
    for (const link of row.sources) assert.ok(sources[link.split('#')[0]]);
  }
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(Object.keys(browser.captures).length, 25);
  for (const sha of Object.values(browser.captures)) assert.match(sha, /^[a-f0-9]{64}$/);
  assert.deepEqual(browser.errors, []);
});

function checkState(g, recorded) {
  assert.equal(recorded.room, g.room.id);
  assert.equal(recorded.completed, g.state.completed.at(-1));
  assert.equal(recorded.order, g.state.companion.order);
  assert.equal(recorded.aboard, g.state.rescue.aboard);
  assert.deepEqual(recorded.hosts, g.state.rescue.actors.map(a => [a.id, a.status]));
  assert.deepEqual(recorded.roles, g.castForRoom().map(a => a.id));
  assert.ok(recorded.valid && g.validate(g.state));
  const adult = g.state.roomStates.s37?.enemies.find(e => e.kind === 'captureAdult');
  assert.deepEqual(recorded.specimen ?? null, adult ? { id: adult.id, mode: adult.mode, alive: adult.hp > 0 } : null);
}

for (const mode of modes) {
  const records = key => browser[key].filter(a => a.mode === mode);
  test('Mer · ' + mode + ' · replay seven native actions from a complete expedition route', () => {
    const before = new Map(), first = new Map();
    const run = traverse(mode, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true, pursuitTour: true,
      sensorTour: true, lightingTour: true, storageTour: true,
      observe(g) {
        const room = g.room.id, state = g.state;
        if (room === 's37' && !first.has(room) && g.validate(state)) first.set(room, g.exportSave());
        for (const flag of flags) {
          if (saveFlag(state, flag)) {
            if (!first.has(flag) && g.validate(state)) first.set(flag, g.exportSave());
          } else if (g.current?.flag === flag || (room === 's37' && flag === 'aboard')) {
            if (g.nearby() && g.validate(state)) before.set(flag, g.exportSave());
          }
        }
      }
    });
    assert.ok(run.passed);
    assert.equal(run.rooms.length, 50);
    assert.equal(run.objectives, 33);
    assert.equal(before.size, flags.length);
    assert.deepEqual(records('transitions').map(a => a.flag), flags);
    const g = new Game();
    let priorLengths = [];
    for (const row of records('transitions')) {
      g.importSave(before.get(row.flag));
      checkState(g, row.before);
      assert.ok(!saveFlag(g.state, row.flag));
      assert.equal(g.nearby().id, row.target);
      if (row.flag === 'live_capture') {
        for (let n = 0; n < 11; n++) g.step(.05, {});
        g.interact();
      } else g.step(.05, { use: true });
      assert.ok(saveFlag(g.state, row.flag));
      checkState(g, row.state);
      g.importSave(g.exportSave());
      checkState(g, row.reloaded);
      assert.deepEqual(row.reloaded, row.after);
      const [witness, lengths] = evidence[row.flag];
      assert.deepEqual(Object.keys(row.witness), witness);
      if (witness.length) assert.equal(row.shown, row.target);
      assert.deepEqual(row.before.lengths, priorLengths);
      assert.deepEqual(row.after.lengths, lengths);
      priorLengths = lengths;
      const crewPresent = crew.filter(id => id !== 'pritchett' || g.state.flags.live_capture);
      assert.deepEqual(row.after.profiles, crewPresent.slice(0, lengths.length));
      if (row.flag === 'live_capture' || row.flag === 'specimens_delivered') {
        assert.equal(row.after.specimen.id, row.before.specimen.id);
        assert.equal(row.after.specimen.mode, 'captured');
        assert.equal(row.after.specimen.alive, true);
        assert.deepEqual(row.after.hosts, [['adams', 'aboard'], ['elway', 'aboard']]);
      }
    }
    assert.deepEqual(records('orders').map(a => a.save), ['s37', 'aboard']);
    for (const row of records('orders')) {
      g.importSave(first.get(row.save));
      checkState(g, row.before);
      g.toggleCompanion();
      assert.equal(row.held.order, 'hold');
      checkState(g, row.held);
      assert.deepEqual(row.held, row.reload);
      g.importSave(g.exportSave());
      g.toggleCompanion();
      assert.equal(row.follow.order, 'follow');
      checkState(g, row.follow);
      assert.deepEqual(row.follow, row.reloadFollow);
    }
  });

  test('Mer · ' + mode + ' · the optional timeline can be retried and the map respects visits', () => {
    assert.deepEqual(records('quizzes').map(a => a.save), ['live_capture', 'specimens_delivered']);
    for (const q of records('quizzes')) {
      assert.equal(q.wrong.count, 0);
      assert.match(q.wrong.feedback, /manque une étape/);
      assert.equal(q.solved.count, q.save === 'live_capture' ? 3 : 4);
      assert.match(q.solved.feedback, /rétablie/);
      assert.deepEqual(q.restarted, { count: 0, feedback: '' });
    }
    assert.deepEqual(records('routes').map(a => a.save), ['s01', 's21', 's37', 's38']);
    for (const route of records('routes')) {
      if (route.save === 's01') assert.deepEqual(route.links, {});
      else {
        assert.match(route.links['link-03'], /47 jours/);
        assert.match(route.links['link-10'], /Trois villes/);
      }
    }
  });
}

test('Mer · the five gestures return to a fixed foot pivot in both modes and both narrow widths', () => {
  function check(rows, reduced) {
    assert.deepEqual(rows.map(r => r.id), crew);
    for (const row of rows) {
      assert.ok(row.filtered.includes(row.id));
      assert.equal(row.disabled, reduced);
      assert.deepEqual(row.series.map(p => p.phase), reduced ? [0, 1, 2, 0] : [0, 1, 2, 1, 0]);
      for (const pose of row.series) {
        assert.equal(pose.id, row.id + (pose.phase ? '-archive-' + pose.phase : ''));
        assert.ok(pose.inside);
        for (const key of ['x', 'y', 'height']) assert.ok(Math.abs(pose[key] - row.series[0][key]) < .1);
      }
    }
  }
  for (const mode of modes) check(browser.gestures.filter(a => a.mode === mode), false);
  for (const width of [320, 390]) check(browser.reduced.filter(a => a.width === width), true);
});

test('Mer · the historical work register retains all 576 identifiers and reviews', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.18').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.17').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.18') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 9);
  assert.equal(old.counts.open - counts.open, 9);
});
