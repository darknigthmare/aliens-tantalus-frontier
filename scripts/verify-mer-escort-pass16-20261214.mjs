/* La Mer des Chagrins 0.10.14. Check the recorded Chromium states against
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
const receipt = docs('VALIDATION_0_10_14');
const generation = docs('GENERATION_0_10_14');
const manifest = JSON.parse(bytes('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json'));
const assets = new Map(manifest.assets.map(a => [a.id, a]));
const rooms = Object.values(ROOMS);
const { browser } = receipt;

function traceEscort(mode, options, snapshot) {
  const seen = new Set(), transitions = [], health = new Map();
  let last;
  const run = traverse(mode, false, options.difficulty, {
    defensive: true, resumeEach: true, fullTour: options.tour,
    observe(g) {
      const id = g.room.id, rescue = g.state.rescue;
      const capture = key => {
        if (seen.has(key) || !g.validate(g.state)) return;
        seen.add(key);
        snapshot?.(key, g.exportSave());
      };
      for (const h of g.room.hazards) {
        const state = g.hazardStatus(h);
        capture(id + '-' + state.phase);
      }
      if (!rescue.active && !rescue.aboard) {
        if (id === 's34') capture('before-' + g.state.objectiveIndex);
        return;
      }
      if (rescue.active) {
        capture('room-' + id);
        if (rescue.actors.every(a => a.moving)) capture('moving');
        if (rescue.order === 'hold' && rescue.actors.every(a => !a.moving)) capture('holding');
        if (last && id !== last) transitions.push(last + '-' + id);
        last = id;
        const door = g.nearby();
        if (door?.action === 'door' && g.doorStatus(door).open) capture('cross-' + door.id);
        if (g.activeWork?.id.startsWith('repair-')) capture(g.activeWork.id);
        if (g.activeWork && id === 's37') capture('operation-' + g.activeWork.id);
        for (const actor of rescue.actors) {
          const prev = health.get(actor.id);
          if (prev > actor.integrity) capture('damage-' + actor.id);
          if (prev < actor.integrity) capture('recover-' + actor.id);
          health.set(actor.id, actor.integrity);
        }
      } else if (rescue.aboard) {
        capture('secured-' + id);
        if (id === 's38' && g.state.flags.specimens_delivered) capture('stasis');
        if (id === 's37' && g.state.flags.live_capture) capture('loaded');
      }
    },
  });
  return { run, transitions, seen };
}

function repair(g, index, observe) {
  const actor = g.state.rescue.actors[index], hazard = g.room.hazards[0];
  const step = (count, input = {}) => {
    for (let i = 0; i < count; i++) g.step(.05, input);
  };
  const target = hazard.x + (index + 1) * g.formation().gap;
  for (let i = 0; i < 125 && g.p.x < target; i++) step(1, {right:true});
  step(10);
  observe('moving', g, actor);
  for (let i = 0; i < 90 && !g.inHazard(actor, hazard); i++) step(1);
  g.toggleConvoy();
  step(1);
  observe('held', g, actor);
  for (let i = 0; i < 210 && g.rs.localTime < 10.2; i++) step(1);
  for (let i = 0; i < 65 && g.distance(g.p, actor) > 48; i++) step(1, {left:true});
  observe('damaged', g, actor);
  step(20, {repair:true});
  observe('repairing', g, actor);
  step(1);
  observe('interrupted', g, actor);
  step(41, {repair:true});
  observe('restored', g, actor);
  g.toggleConvoy();
  step(3, {right:true});
  observe('resumed', g, actor);
}

test('Mer · original chassis accessories and industrial displays keep all eight generated files intact', () => {
  assert.equal(receipt.canonicalOneToOneCertified, false);
  assert.equal(receipt.fullNovelCompared, false);
  assert.equal(receipt.browserFullCampaignPlayed, false);
  assert.deepEqual(browser.errors, []);
  // The recovery test independently reconstructs those two historical files.
  const archived = new Map([
    ['dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json', '5e7b5fb5f018f28c4a2813060a202b2468c2c33dfa8c39a16100b187b11ebffe'],
    ['dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', 'fb82a1d15e5adc5f0fb83e5ac362651c5beb20497d8e8e54dda7aae2f0b63031'],
  ]);
  for (const input of [...receipt.inputs, ...generation.projectSources]) {
    assert.equal(archived.get(input.path) || digest(input.path), input.sha256, input.path);
  }
  assert.equal(manifest.priorEdition0_10_14Integrity.uniquePng, 218);
  assert.equal(generation.assets.length, 8);
  assert.equal(new Set(generation.assets.map(a => a.id)).size, 8);
  for (const a of generation.assets) {
    const sprite = assets.get(a.id);
    const panel = a.id.startsWith('equipment/');
    const reference = assets.get(panel ? 'equipment/light-panel' : 'stretchers/adams');
    assert.equal(reference.path, a.referenceSourcePath);
    assert.equal(sprite.path, a.path);
    assert.equal(sprite.sha256, a.sha256);
    assert.equal(digest(a.path), a.sha256);
    assert.ok(sprite.transparentPixelCount && sprite.visiblePixelCountAlpha8);
    assert.equal(sprite.provenance.referenceSourcePath, reference.path);
    assert.equal(sprite.completeAnimationCycle, false);
    assert.deepEqual(sprite.metadata.sceneScope, a.roomIds);
    if (panel) {
      assert.deepEqual(a.roomIds, rooms.filter(r => r.hazards.length).map(r => r.id));
      assert.equal(sprite.metadata.phase, a.id.slice('equipment/hazard-'.length));
    } else {
      assert.deepEqual(Object.keys(sprite.metadata.hostMounts), ['adams', 'elway']);
      assert.equal(sprite.metadata.chassisState, a.id.slice('stretchers/'.length));
    }
    const file = a.path.split('/').at(-1);
    assert.match(browser.captures[file], /^[a-f0-9]{64}$/);
  }
});

function checkPair(frame) {
  assert.deepEqual(new Set(frame.hosts.map(h => h.id)), new Set(['adams', 'elway']));
  assert.equal(frame.hosts.length, 2);
  for (const host of frame.hosts) {
    assert.equal(host.parasite, host.id === 'adams' ? 'parasites/royal' : 'parasites/normal');
    assert.ok(Number.isFinite(host.faceError) && host.faceError < .01);
    assert.ok(Number.isFinite(host.maxMountError) && host.maxMountError < .01);
    const expected = ['hub', 'hub'];
    if (['brake', 'service'].includes(host.phase)) expected.push('brake', 'brake');
    if (host.phase === 'service') expected.push('service');
    if (host.phase === 'dock') expected.push('dock', 'dock');
    assert.deepEqual(host.parts, expected);
  }
}

for (const mode of ['HYBRID', 'CLASSIC']) {
  const forMode = rows => rows.filter(r => r.mode === mode);
  const repairRows = forMode(browser.repairs);
  const transfers = forMode(browser.transfers);
  const arrivals = forMode(browser.arrivals);
  const signs = forMode(browser.hazards);
  test('Mer · ' + mode + ' · nine industrial installations follow the native four-phase clock', () => {
    assert.equal(signs.length, 36);
    for (const room of rooms.filter(r => r.hazards.length)) {
      const rows = signs.filter(r => r.room === room.id);
      const hazard = room.hazards[0];
      assert.deepEqual(new Set(rows.map(r => r.phase)), new Set(['safe', 'warning', 'active', 'stopped']));
      for (const row of rows) {
        assert.equal(row.id, hazard.id);
        assert.equal(row.kind, hazard.kind);
        assert.ok(row.valid && row.requested === row.phase && row.ui === row.phase);
        assert.equal(row.picture, 'equipment/hazard-' + row.phase);
        assert.deepEqual(row.signs, [row.picture]);
        assert.equal(row.cycle, row.phase === 'stopped' ? 0 : 3);
        assert.equal(row.current, row.phase === 'stopped' ? 0 : 1);
        assert.ok(row.phase === 'stopped' ? row.remaining === 0 : row.remaining > 0);
        assert.ok(row.caption.includes(hazard.label));
      }
    }
  });

  test('Mer · ' + mode + ' · brakes, repair hatch, travel, grouped arrivals and stasis keep all attachments', () => {
    assert.equal(repairRows.length, 2);
    for (const row of repairRows) {
      assert.ok(row.valid);
      assert.deepEqual(row.reduced, [0, 0]);
      assert.equal(new Set(row.angles).size, 3);
      assert.deepEqual(row.phases.map(p => p.key), ['moving', 'held', 'damaged', 'repairing', 'interrupted', 'restored', 'resumed']);
      assert.deepEqual(row.phases.map(p => p.hosts.find(a => a.id === p.subject).phase),
        ['hub', 'brake', 'brake', 'service', 'brake', 'brake', 'hub']);
      for (const p of row.phases) checkPair(p);
      const [, hold, damaged, service, paused, fixed] = row.phases;
      assert.equal(service.picture, 'stretchers/service');
      assert.equal(paused.picture, service.picture);
      assert.match(paused.caption, /Réparation suspendue/);
      assert.equal(hold.parts, paused.parts);
      assert.equal(fixed.parts, damaged.parts - 1);
    }
    const extra = forMode(browser.storageArrivals);
    const storage = receipt.engineJourneys.find(r => r.presentation === mode && r.storageTour);
    assert.ok(storage.passed && storage.objectives === 33);
    assert.deepEqual(new Set(storage.rooms), new Set(Object.keys(ROOMS)));
    assert.deepEqual(extra.map(r => r.id), ['link-57-a', 'link-58-a', 'link-58-b', 'link-57-b']);
    assert.equal(arrivals.length, 8);
    assert.equal(new Set(arrivals.map(a => a.id)).size, 8);
    for (const arrival of [...arrivals, ...extra]) {
      checkPair(arrival.start);
      checkPair(arrival.end);
      assert.deepEqual(arrival.assembly, ['true', 'true']);
      assert.ok(arrival.same && arrival.crossed && arrival.id === arrival.near);
      assert.equal(arrival.end.room, ROOMS[arrival.start.room].doors.find(d => d.id === arrival.id).to);
      assert.equal(arrival.end.room, arrival.reloaded);
      assert.ok(arrival.end.hosts.every(a => a.angle === 0));
    }
    const get = key => transfers.find(r => r.key === key);
    for (const key of ['before-24', 'before-25', 'operation-device-embark', 'secured-s37', 'loaded', 'stasis']) {
      checkPair(get(key).scene);
    }
    assert.equal(get('operation-device-embark').start, false);
    checkPair(get('operation-device-embark').after);
    assert.deepEqual(get('operation-device-embark').ui, ['dock', 'dock']);
    assert.deepEqual(get('secured-s37').subject.slice(0, 3), get('loaded').subject.slice(0, 3));
    assert.equal(get('loaded').subject[3], 'captured');
    assert.ok(get('loaded').subject[2] > 0);
    assert.ok(get('stasis').delivered && get('stasis').scene.hosts.every(h => h.phase === 'dock'));
  });

  test('Mer · ' + mode + ' · replay access checks and both repair interruptions from a full native journey', () => {
    const snapshots = new Map();
    const { run, transitions } = traceEscort(mode, { difficulty: 'exploration', tour: true },
      (key, raw) => snapshots.set(key, raw));
    assert.ok(run.passed && run.objectives === 33);
    assert.deepEqual(new Set(run.rooms), new Set(receipt.engineJourneys.find(r => r.presentation === mode).rooms));
    assert.equal(new Set(run.rooms).size, 46);
    assert.deepEqual(transitions, arrivals.map(r => r.start.room + '-' + r.end.room));
    const restore = key => {
      const game = new Game();
      game.importSave(snapshots.get(key));
      return game;
    };
    const start = restore('room-s35');
    assert.ok(start.room.doors.every(door => !start.convoyNear(door, 420) && !start.doorStatus(door).open));
    for (const arrival of arrivals) {
      const g = restore('cross-' + arrival.id);
      for (let n = 0; n < 11; n++) g.step(.05, {});
      assert.equal(g.nearby().id, arrival.id);
      assert.ok(g.convoyNear(g.nearby(), 420) && g.interact());
      assert.equal(g.room.id, arrival.end.room);
      for (const a of g.state.rescue.actors) {
        const observed = arrival.end.hosts.find(h => h.id === a.id);
        assert.equal(a.room, g.room.id);
        assert.ok(!g.blocked(a.x, a.z));
        assert.ok(Math.hypot(observed.x - a.x, observed.z - a.z) < .001);
      }
    }
    for (const row of repairRows) {
      const g = restore('s35-safe');
      repair(g, row.index, (key, game, actor) => {
        const recorded = row.phases.find(p => p.key === key);
        const host = recorded.hosts.find(h => h.id === actor.id);
        assert.equal(actor.integrity, host.hp);
        assert.equal(game.p.parts, recorded.parts);
        assert.equal(actor.moving, host.moving);
        assert.equal(game.activeWork?.id === 'repair-' + actor.id, key === 'repairing');
        if (key === 'interrupted') assert.ok(game.state.repair.progress > 0);
      });
      assert.equal(g.state.stats.repairs, 1);
      assert.ok(g.validate(g.state));
    }
    // Independent negative unit case. The display alias must never make
    // a lost specimen count as a successful boarding.
    const negative = restore('secured-s37');
    const specimen = negative.rs.enemies.find(e => e.kind === 'captureAdult');
    const id = specimen.id;
    negative.hurtEnemy(specimen, specimen.hp);
    assert.equal(specimen.id, id);
    assert.equal(specimen.kind, 'captureAdult');
    assert.match(negative.state.failed, /capture vivante/);
    assert.ok(!negative.state.flags.live_capture);
    const loaded = restore('loaded');
    const living = loaded.rs.enemies.find(e => e.id === id);
    assert.ok(living.kind === 'captureAdult' && living.hp > 0 && living.mode === 'captured');
    assert.ok(loaded.state.flags.live_capture && loaded.state.rescue.aboard);
  });
}

test('Mer · the historical work register retains all 576 identifiers and reviews', () => {
  const now = bible.editionHistory.find(e => e.version === '0.10.14').currentWorkLedger;
  const old = bible.editionHistory.find(e => e.version === '0.10.13').currentWorkLedger;
  assert.equal(now.items.length, 576);
  const counts = {};
  for (const [i, row] of now.items.entries()) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    const prior = old.items[i];
    assert.equal(row.id, prior.id);
    if (row.evidenceVersion !== '0.10.14') assert.deepEqual(row, prior);
    else {
      const { evidenceHistory, ...saved } = prior;
      assert.deepEqual(row.evidenceHistory, [...(evidenceHistory || []), saved]);
      assert.ok(row.assetIds.every(k => assets.has(k)));
    }
  }
  assert.deepEqual(counts, now.counts);
  assert.deepEqual(counts, receipt.workLedger.counts);
  assert.equal(counts['resolved-for-declared-scope'] - old.counts['resolved-for-declared-scope'], 7);
  assert.equal(old.counts.open - counts.open, 4);
});
