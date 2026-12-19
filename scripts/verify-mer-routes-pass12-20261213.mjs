/* Replay the campaign and branch only from saves produced during play.
 * Route coverage includes walking, interaction, landing and the return trip
 * after a real save/reload. Nothing writes to the campaign QA fixtures. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { Game, ROOMS } = require('../dlc/sea-of-sorrows/src/core.js');
const { traverse } = require('../dlc/sea-of-sorrows/qa/tactical.cjs');
const rooms = Object.values(ROOMS);
const doors = rooms.flatMap(room => room.doors.map(door => ({ room, door })));
const receipt = JSON.parse(readFileSync(new URL('../docs/mer-des-chagrins-20261126/VALIDATION_0_10_10.json', import.meta.url)));

function load(raw) {
  const game = new Game();
  assert.ok(game.importSave(raw));
  return game;
}

function walk(game, door, waitForGroup = true) {
  let route = [];
  for (let i = 0; i < 1400 && !game.state.failed && game.distance(game.p, door) > 24; i++) {
    while (route.length && game.distance(game.p, route[0]) < 11) route.shift();
    if (!route.length || i % 150 === 0) route = game.pathTo(game.p, door);
    if (!route.length) return false;
    const x = route[0].x - game.p.x;
    const z = (game.zFor(route[0]) - game.p.z) * 470;
    game.step(.05, { right: x > 5, left: x < -5, down: z > 5, up: z < -5 });
  }
  for (let i = 0; i < 300 && !game.state.failed && (i < 10 || waitForGroup && !game.doorStatus(door).open); i++) {
    game.step(.05, {});
  }
  return !game.state.failed && game.distance(game.p, door) <= 24 && game.nearby()?.id === door.id;
}

function party(game) {
  const { companion, rescue } = game.state;
  if (rescue.active) {
    assert.equal(rescue.actors.length, 2);
    for (const actor of rescue.actors) assert.equal(actor.room, game.room.id);
  }
  const actors = [game.p, companion, ...(rescue.active ? rescue.actors : [])];
  for (const actor of actors) assert.ok(!game.blocked(actor.x, actor.z), game.room.id + ' landing blocked');
  return actors.map(actor => [actor.x, actor.z]);
}

function cross(game, door) {
  const from = game.room.id;
  const target = ROOMS[door.to];
  const reverse = target.doors.find(d => d.pair === door.pair);
  const anchor = target.arrivalAnchors?.find(a => a.pair === door.pair);
  assert.notEqual(Boolean(reverse), Boolean(anchor), door.id + ' has exactly one arrival kind');
  if (reverse) assert.equal(reverse.to, from);
  const { stats, completed, objectiveIndex } = game.state;
  const count = stats.doors;
  assert.ok(game.doorStatus(door).open, door.id);
  if (game.state.rescue.active) assert.ok(game.convoyNear(door, 420));
  assert.ok(game.interact(), door.id);
  assert.equal(game.room.id, target.id);
  assert.equal(stats.doors, count + 1);
  const goal = reverse ? game.portalLanding(reverse) : anchor;
  assert.deepEqual([game.p.x, game.p.z], [goal.x, game.mode === 'SIDE' ? .55 : goal.z], door.id);
  const save = game.exportSave();
  const restored = load(save);
  assert.equal(restored.room.id, target.id);
  assert.equal(restored.state.objectiveIndex, objectiveIndex);
  assert.deepEqual(restored.state.completed, completed);
  assert.deepEqual(party(restored), party(game), door.id + ' preserves the party');
  return { restored, reverse, save };
}

for (const presentation of ['HYBRID', 'CLASSIC']) {
  test('Mer · ' + presentation + ' · 33 objectives, 113 departures, 108 returns and 5 transfers', () => {
    const saves = new Map();
    const key = game => game.room.id + '-' + game.state.objectiveIndex;
    const run = traverse(presentation, false, 'exploration', {
      fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true, pursuitTour: true,
      sensorTour: true, lightingTour: true, storageTour: true,
      observe(game) {
        if (!saves.has(key(game)) && game.validate(game.state)) saves.set(key(game), game.exportSave());
      },
    });
    assert.equal(run.passed, true);
    assert.equal(run.objectives, 33);
    assert.deepEqual(new Set(run.rooms), new Set(Object.keys(ROOMS)));
    for (const raw of run.saves) saves.set(key(load(raw)), raw);

    // Some routes require a later return with restored power. Keep fresh
    // landings as branch points and retry until no new state is discovered.
    const reached = new Map();
    let progress = true;
    while (progress && reached.size < doors.length) {
      progress = false;
      for (const { room, door } of doors) {
        if (reached.has(door.id)) continue;
        const newest = [...saves].filter(([k]) => k.startsWith(room.id + '-'))
          .sort(([a], [b]) => Number(b.slice(4)) - Number(a.slice(4)));
        for (const [, raw] of newest) {
          const game = load(raw);
          if (game.state.finished || !game.doorStatus(door, room.id, false).open || !walk(game, door)) continue;
          if (!game.doorStatus(door).open) continue;
          const { restored, reverse, save } = cross(game, door);
          if (!saves.has(key(game))) saves.set(key(game), save);
          if (reverse) {
            assert.ok(walk(restored, reverse), 'return to ' + room.id + ' via ' + reverse.id);
            const returned = cross(restored, reverse);
            assert.equal(returned.restored.room.id, room.id);
          }
          reached.set(door.id, { from: room.id, to: door.to, objectiveIndex: game.state.objectiveIndex,
            convoy: game.state.rescue.active, reverse: reverse?.id ?? null });
          progress = true;
          break;
        }
      }
    }
    assert.equal(reached.size, 113);
    assert.equal([...reached.values()].filter(r => r.reverse).length, 108);
    assert.equal([...reached.values()].filter(r => r.convoy).length, 17);

    const locked = [];
    for (const { room, door } of doors) {
      for (const [id, raw] of saves) {
        if (!id.startsWith(room.id + '-')) continue;
        const game = load(raw);
        if (game.state.finished || game.doorStatus(door, room.id, false).open || !walk(game, door, false)) continue;
        const state = game.doorStatus(door);
        if (state.open) continue;
        assert.ok(state.reason.length > 0);
        const count = game.state.stats.doors;
        assert.equal(game.interact(), false, door.id);
        assert.equal(game.room.id, room.id);
        assert.equal(game.state.stats.doors, count);
        locked.push(door.id);
        break;
      }
    }
    assert.deepEqual({ crossings: Object.fromEntries(reached), locked }, receipt.routes[presentation]);
  });
}

function readJson(path) {
  return JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
}
const bible = readJson('docs/mer-des-chagrins-20261126/BIBLE_COMPLETION_20261126.json');
const manifest = readJson('dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json');

test('Mer · every keyboard crossing uses a real room, a drawn backdrop and an explicit return or transfer', () => {
  const { browser } = receipt;
  assert.equal(browser.crossings.length, 226);
  assert.deepEqual(browser.errors, []);
  for (const presentation of ['HYBRID', 'CLASSIC']) {
    const rows = browser.crossings.filter(r => r.presentation === presentation);
    assert.equal(rows.length, doors.length);
    assert.equal(new Set(rows.map(r => r.door)).size, doors.length);
    for (const { room, door } of doors) {
      const r = rows.find(row => row.door === door.id);
      assert.equal(r.room, room.id);
      assert.equal(r.arrival, door.to);
      assert.equal(r.active, receipt.routes[presentation].crossings[door.id].convoy);
      assert.equal(r.transfer, !ROOMS[door.to].doors.some(d => d.pair === door.pair));
      assert.equal(r.backdrop, 'backdrop/' + room.kind);
      assert.equal(r.projection, presentation === 'CLASSIC' ? 'SIDE' : room.mode);
      assert.ok(r.drawn && r.projected && r.visible && r.consistent && r.marked && r.cleared && r.open);
      assert.ok(r.objective && r.prompt.startsWith('E'));
      assert.ok(r.scale > 0);
      assert.equal(r.cards, room.doors.length);
      for (const [x, y] of [r.foot, r.approach]) assert.ok(x > 0 && x < 1600 && y > 0 && y < 820);
    }
  }
});

test('Mer · all 576 work identifiers survive and documentary claims point to the correct asset or room', () => {
  const ledger = bible.editionHistory.find(row => row.version === '0.10.10').currentWorkLedger;
  const previous = bible.editionHistory.find(row => row.version === '0.10.9').currentWorkLedger;
  const ids = ledger.items.map(w => w.id);
  assert.equal(ids.length, 576);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, previous.items.map(w => w.id));
  assert.deepEqual([...ids].sort(), bible.entries.flatMap(e => e.missingWork.map(w => w.id)).sort());
  const counts = {};
  for (const [index, item] of ledger.items.entries()) {
    counts[item.status] = (counts[item.status] || 0) + 1;
    const old = previous.items[index];
    if (item.evidenceVersion === '0.10.10') {
      assert.ok(item.note.length > 30, item.id);
      const { evidenceHistory, ...priorState } = old;
      assert.deepEqual(item.evidenceHistory, [...(evidenceHistory || []), priorState], item.id);
    } else assert.deepEqual(item, old);
  }
  assert.deepEqual(counts, ledger.counts);
  assert.deepEqual(counts, { open: 215, 'partially-implemented': 117, 'resolved-for-declared-scope': 244 });
  const assets = new Map(manifest.assets.map(asset => [asset.id, asset]));
  const attributed = bible.entries.filter(e => e.traitAttribution);
  assert.equal(attributed.length, 164);
  for (const entry of attributed) {
    const { sourceId, proof, trait, adaptation, canonicalOneToOneCertified } = entry.traitAttribution;
    assert.equal(canonicalOneToOneCertified, false);
    assert.ok(trait && adaptation && bible.sources.some(s => s.id === sourceId));
    if (proof.assetId) {
      const a = assets.get(proof.assetId);
      assert.equal(a.sha256, proof.sha256);
      if (proof.nativePixels) assert.deepEqual(proof.nativePixels, [a.width, a.height]);
      if (proof.terrainKey) assert.deepEqual(proof.roomIds, a.metadata.sceneScope);
    }
    if (entry.category === 'lieux') {
      const room = ROOMS[entry.roomId];
      assert.equal(proof.name, room.name);
      assert.equal(proof.widthGameUnits, room.width);
      assert.equal(proof.backdrop, 'backdrop/' + room.kind);
      if (room.optional) assert.equal(sourceId, 'PROJECT-CAMPAIGN');
      assert.deepEqual(entry.passageReview.departures, room.doors.map(d => d.id));
    }
  }
  const portalIds = bible.entries.filter(e => e.kind === 'architectural-connector')
    .flatMap(e => e.passageReview.departures);
  assert.deepEqual(portalIds.sort(), doors.map(({ door }) => door.id).sort());
});
