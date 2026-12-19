import assert from 'node:assert/strict';
import test from 'node:test';
import { HUB_DEPTH_ROOMS_V188, depthToScreenOffsetV188, canLeaveDepthRoomV188,
  depthInteractionAllowedV188 } from '../src/hub-depth-rooms-v188.js';
import {
  getTantalusDepthSectionV193, projectTantalusDepthPointV193,
  orderTantalusDepthEntriesV193, drawTantalusDepthSectionV193
} from '../src/tantalus-depth-section-v193.js';

const room = HUB_DEPTH_ROOMS_V188['dropship-hangar'];

test('the floor ends at the native front movement limit and shares the wall door rail', () => {
  const section = getTantalusDepthSectionV193(room);
  assert.equal(section.railY, 624);
  assert.equal(section.frontY, 624 - room.zMin);
  assert.equal(section.rearWall.baseY, section.railY);
  assert.equal(section.rearWall.doorPlaneZ, room.zMax);
  assert.equal(section.wallInteractionBand, room.interactBand);
  assert.equal(section.bulkheadDepthBand, room.doorBand);
  assert.equal(canLeaveDepthRoomV188(room, -60), false);
  assert.equal(depthInteractionAllowedV188(room, -60, section.rearWall.doorPlaneZ), false);
  assert.equal(depthInteractionAllowedV188(room, -10, section.rearWall.doorPlaneZ), true);
  assert.equal(getTantalusDepthSectionV193('maintenance-spine'), null);
  assert.equal(getTantalusDepthSectionV193('flight-control-cockpit'), null);
  assert.equal(getTantalusDepthSectionV193('port-meridien-quay'), null);
});

test('one projection keeps native actors and floor props on the same supported plane', () => {
  const section = getTantalusDepthSectionV193(room);
  for (const z of [0, -10, -20, -40, -60, room.zMin, ...room.props.map(prop => prop.z), room.dropship.z]) {
    for (const x of [70, 300, 780, 1100]) {
      const projected = projectTantalusDepthPointV193(section, x, z);
      assert.deepEqual(projected, { x, y: section.railY + depthToScreenOffsetV188(z), scale: 1 });
      assert.ok(projected.y >= section.railY && projected.y <= section.frontY);
    }
  }
  // Jumping/ladders preserve height above the support instead of flattening
  // the sprite to the ground plane. The renderer never rescales a human.
  assert.deepEqual(projectTantalusDepthPointV193(section, 700, -40, 440), { x: 700, y: 480, scale: 1 });
  assert.equal(projectTantalusDepthPointV193(section, NaN, 0), null);
  assert.equal(projectTantalusDepthPointV193(null, 700, 0), null);
});

test('depth order paints near actors over far actors without mutating simulation lists', () => {
  const entries = [{ id: 'near', depthZ: -70 }, { id: 'wall', z: 0 },
    { id: 'aircraft', z: -30 }, { id: 'crew-a', depthZ: -52 }, { id: 'crew-b', depthZ: -52 }];
  const before = structuredClone(entries), result = orderTantalusDepthEntriesV193(entries);
  assert.deepEqual(result.map(entry => entry.id), ['wall', 'aircraft', 'crew-a', 'crew-b', 'near']);
  assert.deepEqual(entries, before);
  assert.notEqual(result, entries);
  assert.equal(result[0], entries[1]);
});

function drawingContext() {
  const calls = [];
  const ctx = { save: () => calls.push(['save']), restore: () => calls.push(['restore']),
    beginPath() {}, rect: (...args) => calls.push(['rect', ...args]), clip: () => calls.push(['clip']),
    fillRect: (...args) => calls.push(['fillRect', ...args]),
    moveTo: (...args) => calls.push(['moveTo', ...args]), lineTo: (...args) => calls.push(['lineTo', ...args]),
    stroke: () => calls.push(['stroke']),
    createLinearGradient: () => ({ addColorStop() {} }) };
  return { ctx, calls };
}

test('floor painting protects the native walk rail, respects room edges and culls offscreen rooms', () => {
  const section = getTantalusDepthSectionV193(room), { ctx, calls } = drawingContext();
  const receipt = drawTantalusDepthSectionV193(ctx, section, { cameraX: -180 });
  assert.deepEqual(receipt.bounds, { x: 0, y: 625, w: 1100, h: 79 });
  assert.deepEqual(calls[0], ['save']);
  assert.deepEqual(calls[1], ['rect', 0, 625, 1280, 79]);
  assert.deepEqual(calls[2], ['clip']);
  assert.deepEqual(calls.at(-1), ['restore']);
  // All floor paint occurs below the supported wall-side rail and never
  // extends into the next frontal compartment or beyond the near floor edge.
  for (const call of calls.filter(call => call[0] === 'fillRect')) {
    assert.ok(call[1] >= 0 && call[1] + call[3] <= 1100);
    assert.ok(call[2] >= 625 && call[2] + call[4] <= 704);
  }
  const count = calls.length;
  assert.equal(drawTantalusDepthSectionV193(ctx, section, { cameraX: 1280 }), null);
  assert.equal(drawTantalusDepthSectionV193(ctx, null), null);
  assert.equal(calls.length, count);
});

test('camera framing cannot rotate, shear or rescale the room section', () => {
  const section = getTantalusDepthSectionV193(room), { ctx } = drawingContext();
  const bow = drawTantalusDepthSectionV193(ctx, section, { cameraX: -180 });
  const interior = drawTantalusDepthSectionV193(ctx, section, { cameraX: 100 });
  assert.deepEqual(bow.projection, interior.projection);
  assert.deepEqual(bow.projection, { dxPerZ: 0, dyPerZ: -1, actorScale: 1, cameraDependent: false });
  assert.throws(() => { section.projection.dxPerZ = 1; }, TypeError);
});
