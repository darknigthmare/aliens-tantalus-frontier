import test from 'node:test';
import assert from 'node:assert/strict';
import { HUB_DECKS } from '../src/hub-game.js';
import { HUB_SHIP_CONNECTIONS_V137 } from '../src/hub-ship-layout-v137.js';
import { HUB_ANNEX_BY_ID_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubDoorFaceV142 } from '../src/hub-door-passage-v142.js';
import { getTantalusDoorMountV193 } from '../src/tantalus-door-mounts-v193.js';

const roomById = id => HUB_DECKS.flatMap(deck => deck.rooms).find(room => room.id === id);
const faceFor = connection => getHubDoorFaceV142(connection.parentDoorBounds, connection.annexDoorBounds,
  HUB_ANNEX_BY_ID_V137[connection.spaceId].art.alphaBounds.door);

test('all authored ship service doors keep their face, socket and standing deck while gaining a wall bay', () => {
  for (const connection of HUB_SHIP_CONNECTIONS_V137) {
    const face = faceFor(connection), before = structuredClone(face);
    const plan = getTantalusDoorMountV193(roomById(connection.parentRoomId), face);
    assert.ok(plan, connection.id);
    assert.deepEqual(face, before);
    assert.deepEqual(plan.target, face.target);
    assert.deepEqual(plan.socket, face.socket);
    assert.deepEqual(plan.opening, face.opening);
    assert.equal(plan.standingY, connection.standingY);
    assert.equal(plan.panel.y + plan.panel.h, plan.standingY);
    assert.equal(plan.threshold.y, plan.standingY);
    assert.equal(plan.collidable, false);
    assert.equal(plan.interactive, false);
  }
});

test('cockpit bay joins the ceiling and the actual walk rail with frontal edges and preserved signs', () => {
  const connection = HUB_SHIP_CONNECTIONS_V137.find(entry => entry.spaceId === 'flight-control-cockpit');
  const room = roomById('bridge'), face = faceFor(connection), plan = getTantalusDoorMountV193(room, face);
  assert.equal(plan.panel.y, 186);
  assert.equal(plan.standingY, 624);
  assert.equal(plan.projectionDxPerY, 0);
  assert.equal(plan.returnPolygon, null);
  assert.ok(plan.panel.x < face.target.x);
  assert.ok(plan.panel.x + plan.panel.w > face.target.x + face.target.w);
  assert.ok(plan.protectedRegions.some(bounds => bounds.x <= room.viewport.x && bounds.y <= room.viewport.y
    && bounds.x + bounds.w >= room.viewport.x + room.viewport.w));
  assert.ok(plan.protectedRegions.some(bounds => bounds.x <= 510 && bounds.y <= 190 && bounds.w >= 260));
});

test('upper sanitary landing stays at its real height and maintenance alone keeps its authored oblique return', () => {
  const sanitary = HUB_SHIP_CONNECTIONS_V137.find(entry => entry.spaceId === 'sanitary-bay');
  const landing = getTantalusDoorMountV193(roomById('crew-quarters'), faceFor(sanitary));
  assert.equal(landing.standingY, 376);
  assert.equal(landing.panel.y + landing.panel.h, 376);
  const connection = HUB_SHIP_CONNECTIONS_V137.find(entry => entry.spaceId === 'maintenance-spine');
  const annex = HUB_ANNEX_BY_ID_V137[connection.spaceId];
  const face = getHubDoorFaceV142(connection.annexDoorBounds, connection.parentDoorBounds, annex.art.alphaBounds.door);
  const maintenance = getTantalusDoorMountV193({ ...annex, xStart: 0 }, face);
  assert.equal(maintenance.projectionDxPerY, 19 / 12);
  assert.equal(maintenance.returnPolygon[1].x - maintenance.returnPolygon[0].x, -38);
  assert.equal(maintenance.returnPolygon[1].y - maintenance.returnPolygon[0].y, -24);
});

test('an incorrectly moved visible face is refused rather than disguised by scenery', () => {
  const connection = HUB_SHIP_CONNECTIONS_V137[0], face = faceFor(connection);
  face.target.y -= 4;
  assert.equal(getTantalusDoorMountV193(roomById(connection.parentRoomId), face), null);
  assert.equal(getTantalusDoorMountV193({ id: 'foreign-space' }, face), null);
});
