import assert from 'node:assert/strict';
import test from 'node:test';
import { withTantalusVolumeV193 } from '../src/tantalus-volume-runtime-v193.js';
import { HUB_ANNEX_BY_ID_V137 } from '../src/hub-annex-registry-v137.js';
import { HUB_SHIP_CONNECTIONS_V137 } from '../src/hub-ship-layout-v137.js';

// Native host delegates are instrumented; this is a presentation/admission
// boundary check, distinct from the browser's real physical traversal.
function fixture() {
  const calls = [];
  const ctx = new Proxy({}, { get: () => () => {} });
  class Base {
    currentRoom() { return { id: this.roomId }; }
    currentAnnexV71() { return this.annex; }
    isAnnexActiveV71() { return Boolean(this.annex); }
    isVentActiveV62() { return this.vent; }
    isPortMeridienV90() { return this.port; }
    isAsphodeleV188() { return this.station; }
    draw() { calls.push('draw'); return 'native-draw'; }
    drawHubPassageDoorV142(context, image, bounds, active, source) {
      calls.push({ kind: 'door', args: [context, image, bounds, active, source] });
      return this.doorResult;
    }
    parentAnnexesForRoomV137() { return [{ id: 'flight-control-cockpit' }]; }
    getParentAnnexDoorV71(id) {
      const connection = HUB_SHIP_CONNECTIONS_V137.find(entry => entry.spaceId === id);
      return { annexId: id, endpointId: connection.id, bounds: { ...connection.parentDoorBounds } };
    }
    annexExitDoorsV137() { return HUB_SHIP_CONNECTIONS_V137.filter(entry => entry.spaceId === this.annex?.id)
      .map(entry => ({ parentRoomId: entry.parentRoomId, endpointId: entry.id, bounds: { ...entry.annexDoorBounds } })); }
    hubDoorPairV142(annex, endpoint) {
      return { connection: HUB_SHIP_CONNECTIONS_V137.find(entry => entry.spaceId === annex.id && entry.id === endpoint) };
    }
    enterAnnexV71(...args) { calls.push({ kind: 'entry', args }); return false; }
    exitAnnexV71(...args) { calls.push({ kind: 'exit', args }); return false; }
    drawAnnexTransitionV71(...args) { calls.push({ kind: 'transition', args }); return 'native-transition'; }
    getSnapshot() { return { native: true }; }
  }
  const Volume = withTantalusVolumeV193(Base), hub = new Volume();
  Object.assign(hub, { player: { x: 680, y: 532 }, state: { deck: 0 }, roomId: 'bridge', annex: null });
  return { hub, Volume, calls, ctx };
}

test('native entry and exit refusals are returned unchanged without inventing a transition', () => {
  const { hub, calls } = fixture(), before = structuredClone(hub.state);
  assert.equal(hub.enterAnnexV71('flight-control-cockpit', { request: 1 }), false);
  assert.equal(hub.exitAnnexV71('flight-control-cockpit', { request: 2 }), false);
  assert.equal(hub.annexTransitionV71, undefined); assert.deepEqual(hub.state, before);
  assert.deepEqual(calls.map(call => call.kind), ['entry', 'exit']);
});

test('door cues follow native paired bounds and preserve the original paint result', () => {
  const { hub, ctx, calls } = fixture(), door = hub.getParentAnnexDoorV71('flight-control-cockpit');
  const result = Object.freeze({ target: Object.freeze({ ...door.bounds }) }); hub.doorResult = result;
  assert.equal(hub.drawHubPassageDoorV142(ctx, null, door.bounds, 1, [1, 2, 3, 4]), result);
  assert.deepEqual(calls[0].args, [ctx, null, door.bounds, 1, [1, 2, 3, 4]]);
  let cues = hub.getSnapshot().tantalusVolumeV193.doorCues;
  assert.equal(cues.length, 1); assert.equal(cues[0].direction, 'rear');
  assert.equal(cues[0].sourceSpaceId, 'bridge'); assert.equal(cues[0].targetSpaceId, 'flight-control-cockpit');
  hub.annex = HUB_ANNEX_BY_ID_V137['flight-control-cockpit']; hub.draw();
  const exit = hub.annexExitDoorsV137()[0]; hub.doorResult = { target: { ...exit.bounds } };
  hub.drawHubPassageDoorV142(ctx, null, exit.bounds, 0);
  cues = hub.getSnapshot().tantalusVolumeV193.doorCues;
  assert.equal(cues.length, 1); assert.equal(cues[0].direction, 'front');
  assert.equal(cues[0].sourceSpaceId, 'flight-control-cockpit'); assert.equal(cues[0].targetSpaceId, 'bridge');
});

test('unpainted, foreign and unmatched door faces cannot get an invented depth destination', () => {
  for (const reason of ['unpainted', 'unmatched', 'foreign']) {
    const { hub, ctx } = fixture(), door = hub.getParentAnnexDoorV71('flight-control-cockpit');
    const bounds = reason === 'unmatched' ? { ...door.bounds, x: door.bounds.x + 5 } : door.bounds;
    hub.doorResult = reason === 'unpainted' ? false : { target: bounds };
    if (reason === 'foreign') hub.station = true;
    hub.drawHubPassageDoorV142(ctx, null, bounds, 0);
    assert.equal(hub.tantalusDepthDoorCuesV193?.size || 0, 0, reason);
  }
});

test('maintenance transition uses the selected physical endpoint on both entering and returning faces', () => {
  const { hub, ctx } = fixture();
  for (const endpoint of HUB_SHIP_CONNECTIONS_V137.filter(entry => entry.spaceId === 'maintenance-spine')) {
    for (const direction of ['enter', 'exit']) {
      hub.annex = direction === 'exit' ? HUB_ANNEX_BY_ID_V137['maintenance-spine'] : null;
      hub.roomId = endpoint.parentRoomId;
      hub.annexTransitionV71 = { annexId: 'maintenance-spine', endpointId: endpoint.id, direction, progress: .4 };
      const passage = hub.currentTantalusDepthPassageV193();
      assert.equal(passage.endpointId, endpoint.id); assert.equal(passage.source.deckId, endpoint.parentDeck);
      assert.equal(passage.target.deckId, endpoint.parentDeck);
      assert.equal(passage.sourceSpaceId, direction === 'enter' ? endpoint.parentRoomId : 'maintenance-spine');
      assert.equal(passage.targetSpaceId, direction === 'enter' ? 'maintenance-spine' : endpoint.parentRoomId);
      assert.equal(passage.depthDirection, direction === 'enter' ? 'rear' : 'front');
      assert.equal(hub.drawAnnexTransitionV71(ctx), 'native-transition');
    }
  }
});

test('scene guards clear volume observations and the mixin stays idempotent', () => {
  const { Volume } = fixture(); assert.equal(withTantalusVolumeV193(Volume), Volume);
  for (const [key, value] of [['editorPlaytest', true], ['forgeSessionV141', {}], ['vent', true], ['port', true], ['station', true]]) {
    const { hub } = fixture(); assert.equal(hub.getSnapshot().tantalusVolumeV193.active, true);
    hub[key] = value; assert.deepEqual(hub.getSnapshot(), { native: true, tantalusVolumeV193: { active: false } }, key);
  }
});
