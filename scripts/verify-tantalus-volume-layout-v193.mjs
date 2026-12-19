import assert from 'node:assert/strict';
import test from 'node:test';
import { HUB_DECKS } from '../src/hub-game.js';
import { HUB_ANNEXES_V137, buildHubRuntimeGraphV137 } from '../src/hub-annex-registry-v137.js';
import { HUB_SHIP_CONNECTIONS_V137 } from '../src/hub-ship-layout-v137.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { HubGame as HubGameV71 } from '../src/hub-v71-runtime.js';
import {
  TANTALUS_VOLUMES_V193, TANTALUS_PASSAGES_V193,
  getTantalusVolumeForSpaceV193, getTantalusPassageV193, getTantalusPassagesForSpaceV193
} from '../src/tantalus-volume-layout-v193.js';

const graph = buildHubRuntimeGraphV137();

test('volumetric sections cover the native rooms and only real graph passages', () => {
  assert.deepEqual(TANTALUS_VOLUMES_V193.map(volume => volume.id).sort(), graph.nodes.map(node => node.id).sort());
  assert.equal(new Set(TANTALUS_VOLUMES_V193.map(volume => volume.id)).size, 35);
  assert.equal(TANTALUS_PASSAGES_V193.length, graph.edges.length * 2);
  for (const edge of graph.edges) {
    assert.ok(getTantalusPassageV193(edge.from, edge.to, edge.endpointId || null), edge.id);
    assert.ok(getTantalusPassageV193(edge.to, edge.from, edge.endpointId || null), edge.id);
  }
  for (const deck of HUB_DECKS) {
    for (const room of deck.rooms) {
      const volume = getTantalusVolumeForSpaceV193(room.id);
      assert.equal(volume.z, 0);
      assert.equal(volume.deckId, deck.id);
      assert.deepEqual(volume.longitudinal, { xStart: room.xStart, xEnd: room.xEnd });
    }
  }
  for (const annex of HUB_ANNEXES_V137) {
    assert.equal(getTantalusVolumeForSpaceV193(annex.id).plane, 'rear');
    assert.equal(getTantalusVolumeForSpaceV193(annex.id).z, 1);
  }
  assert.equal(TANTALUS_VOLUMES_V193.some(volume => volume.plane === 'front'), false);
});

test('section indices follow the same front/back sign as native floor depth', () => {
  const entry = getTantalusPassageV193('bridge', 'flight-control-cockpit');
  const exit = getTantalusPassageV193('flight-control-cockpit', 'bridge');
  assert.equal(entry.sourceDepth, 0); assert.equal(entry.targetDepth, 1);
  assert.equal(entry.depthDirection, 'rear');
  assert.equal(exit.sourceDepth, 1); assert.equal(exit.targetDepth, 0);
  assert.equal(exit.depthDirection, 'front');
});

test('every passage has an exact inverse with opposite depth and the same door faces', () => {
  for (const passage of TANTALUS_PASSAGES_V193) {
    const reverse = getTantalusPassageV193(passage.targetSpaceId, passage.sourceSpaceId, passage.endpointId);
    assert.ok(reverse, passage.id);
    assert.equal(reverse.id, passage.id);
    assert.equal(reverse.sourceDepth, passage.targetDepth);
    assert.equal(reverse.targetDepth, passage.sourceDepth);
    assert.deepEqual(reverse.source, passage.target);
    assert.deepEqual(reverse.target, passage.source);
    assert.deepEqual(reverse.sourceDoorBounds, passage.targetDoorBounds);
    assert.deepEqual(reverse.targetDoorBounds, passage.sourceDoorBounds);
    assert.equal(reverse.depthDirection, { rear: 'front', front: 'rear', same: 'same' }[passage.depthDirection]);
  }
});

test('all volume door anchors match the native parent and local runtime methods', () => {
  // Direct method calls use the native geometry and declared section fixture;
  // no Canvas, browser, localStorage or saved campaign is substituted.
  for (const annex of HUB_ANNEXES_V137) {
    const edges = graph.edges.filter(edge => edge.kind === 'annex-door' && edge.to === annex.id);
    for (const edge of edges) {
      const deck = HUB_DECKS.findIndex(entry => entry.rooms.some(room => room.id === edge.from));
      const room = HUB_DECKS[deck].rooms.find(entry => entry.id === edge.from);
      const context = {
        state: { deck }, v51Platforms: buildHubTraversalGeometryV87(deck).platforms,
        isAnnexActiveV71: () => false, currentRoom: () => room,
        currentAnnexV71: () => annex
      };
      context.annexExitDoorV71 = () => HubGameV71.prototype.annexExitDoorV71.call(context);
      context.annexExitDoorsV137 = () => HubGameV71.prototype.annexExitDoorsV137.call(context);
      const actualParent = HubGameV71.prototype.getParentAnnexDoorV71.call(context, annex.id, edge.endpointId || null);
      const actualLocal = context.annexExitDoorsV137().find(door => (door.endpointId || null) === (edge.endpointId || null));
      const passage = getTantalusPassageV193(edge.from, annex.id, edge.endpointId || null);
      assert.deepEqual(passage.sourceDoorBounds, actualParent.bounds, `${edge.id} parent`);
      assert.deepEqual(passage.targetDoorBounds, actualLocal.bounds, `${edge.id} local`);
      assert.equal(passage.source.deckIndex, deck);
      assert.equal(passage.target.deckIndex, deck);
    }
  }
});

test('maintenance remains a two-ended volume spanning the real industrial and engineering decks', () => {
  const volume = getTantalusVolumeForSpaceV193('maintenance-spine');
  assert.equal(volume.kind, 'interdeck-service-compartment');
  assert.deepEqual(volume.deckIndices, [2, 3]);
  assert.equal(getTantalusPassagesForSpaceV193(volume.id).length, 2);
  for (const endpoint of HUB_SHIP_CONNECTIONS_V137.filter(connection => connection.spaceId === volume.id)) {
    const exit = getTantalusPassageV193(volume.id, endpoint.parentRoomId, endpoint.id);
    assert.ok(exit);
    assert.equal(exit.target.deckId, endpoint.parentDeck);
    assert.deepEqual(exit.sourceDoorBounds, endpoint.annexDoorBounds);
    assert.deepEqual(exit.targetDoorBounds, endpoint.parentDoorBounds);
    assert.equal(exit.depthDirection, 'front');
  }
  assert.equal(getTantalusPassageV193(volume.id, 'workshop', 'maintenance-spine:primary'), null);
});

test('the volume graph reaches every room and permits a return to the main section', () => {
  const visit = start => {
    const seen = new Set([start]), pending = [start];
    while (pending.length) {
      for (const passage of getTantalusPassagesForSpaceV193(pending.shift())) {
        if (!seen.has(passage.targetSpaceId)) { seen.add(passage.targetSpaceId); pending.push(passage.targetSpaceId); }
      }
    }
    return seen;
  };
  assert.equal(visit('bridge').size, TANTALUS_VOLUMES_V193.length);
  for (const annex of HUB_ANNEXES_V137) assert.equal(visit(annex.id).has('bridge'), true, annex.id);
});

test('foreign, nonadjacent or contradictory requests cannot create a door', () => {
  assert.equal(getTantalusVolumeForSpaceV193('asphodele'), null);
  assert.equal(getTantalusVolumeForSpaceV193('constructor'), null);
  assert.equal(getTantalusPassageV193('bridge', 'engine-room'), null);
  assert.equal(getTantalusPassageV193('bridge', 'flight-control-cockpit', 'maintenance-spine:primary'), null);
  assert.equal(getTantalusPassageV193('maintenance-spine', null), null);
  assert.equal(getTantalusPassageV193('bridge', 'flight-control-cockpit', {}), null);
  const passage = getTantalusPassageV193('bridge', 'flight-control-cockpit');
  assert.equal(passage.depthDirection, 'rear');
  assert.throws(() => { passage.sourceDoorBounds.x = -100; }, TypeError);
  assert.throws(() => { getTantalusVolumeForSpaceV193('bridge').z = 1; }, TypeError);
});
