import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditWeaponPngV120 } from './audit-weapon-png-v120.mjs';
import { DROPSHIP_HANGAR_ART_V55 } from '../src/hub-art-runtime-v55.js';
import { VEHICLE_BAY_ART_V58 } from '../src/hub-art-runtime-v58.js';
import { HUB_DEPTH_ROOMS_V188 } from '../src/hub-depth-rooms-v188.js';
import { getHubDropshipHangarPlacementV139 } from '../src/hub-dropship-hangar-art-v139.js';
import { HUB_DECKS, buildHubObstacleGeometryV87 } from '../src/hub-game.js';
import { getHubVehiclePlacementV136 } from '../src/hub-prop-placements-v136.js';
import { withHubRoomLifeV136 } from '../src/hub-room-life-v136.js';
import { withHubDepthRoomsV188 } from '../src/hub-depth-runtime-v188.js';
import { HUB_DECOR_VEHICLE_ASSETS_V195, HUB_DECOR_VEHICLES_V195,
  getHubDecorVehiclePlacementV195, drawHubDecorVehicleV195 } from '../src/hub-decor-vehicles-v195.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
const actors = [DROPSHIP_HANGAR_ART_V55.dropship, VEHICLE_BAY_ART_V58.vehicle];
const nativeRooms = [{ id: 'dropship-hangar', xStart: 0 }, { id: 'vehicle-bay', xStart: 3840 }];
const pngs = new Map(HUB_DECOR_VEHICLE_ASSETS_V195.map(asset => [asset.id,
  auditWeaponPngV120(fileURLToPath(new URL(`..${asset.path}`, import.meta.url)))]));
function fixture() {
  const calls = [], ctx = { drawImage: (...args) => calls.push(args) };
  const images = new Map(HUB_DECOR_VEHICLE_ASSETS_V195.map(asset => [asset.path,
    { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]));
  return { calls, ctx, images };
}

test('the two existing originals retain their provenance hashes and every one-way top lies in real opaque source pixels', () => {
  for (const asset of HUB_DECOR_VEHICLE_ASSETS_V195) {
    const png = pngs.get(asset.id); assert.equal(png.sha256, asset.sha256);
    assert.deepEqual([png.width, png.height], [asset.width, asset.height]); assert.equal(png.pixelEdits, false);
    assert.equal(asset.exact, false); assert.equal(asset.canonExact, false);
  }
  for (const def of Object.values(HUB_DECOR_VEHICLES_V195)) {
    const png = pngs.get(def.assetId), crop = def.source;
    assert.ok(crop.x >= 0 && crop.y >= 0 && crop.x + crop.w <= png.width && crop.y + crop.h <= png.height);
    for (const support of def.supports) {
      const s = support.source;
      assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= crop.w && s.y + s.h <= def.footSourceY);
      for (let x = s.x; x < s.x + s.w; x++)
        assert.ok(png.pixelAlpha(crop.x + x, crop.y + s.y) >= 192, `${support.id} has an invisible support at${x}`);
    }
  }
});

test('three actual skids and two actual tyre bottoms determine the624 foot without nonuniform leveling', () => {
  for (const [index, actor] of actors.entries()) {
    const def = HUB_DECOR_VEHICLES_V195[actor.id], png = pngs.get(def.assetId), plan = getHubDecorVehiclePlacementV195(nativeRooms[index], actor);
    close(plan.renderBounds.y + plan.opaqueFoot.sourceY * plan.scale, 624);
    close(plan.scaleX, plan.scaleY); close(plan.renderBounds.w / plan.source.w, plan.renderBounds.h / plan.source.h);
    for (const support of def.landingSupports) {
      let last = -1, count = 0;
      for (let y = def.source.y; y < png.height; y++)
        for (let x = def.source.x + support.x0; x < def.source.x + support.x1; x++)
          if (png.pixelAlpha(x, y) >= 192) last = y;
      for (let x = def.source.x + support.x0; x < def.source.x + support.x1; x++) if (png.pixelAlpha(x, last) >= 192) count++;
      assert.equal(last + 1 - def.source.y, support.footSourceY, support.id);
      assert.equal(count, support.lastRowOpaquePixels, support.id);
    }
    if (index === 0) {
      assert.equal(plan.landingSupports.length, 3); plan.landingSupports.forEach(s => close(s.y, 624));
      assert.equal(plan.collisionSegments.length, 5);
      for (const gear of plan.collisionSegments.filter(s => s.role === 'dropship-gear')) close(gear.y + gear.h, 624);
    } else {
      assert.equal(plan.landingSupports.length, 2); assert.equal(plan.collisionSegments.length, 3);
      close(plan.landingSupports[1].y, 624); close(624 - plan.landingSupports[0].y, 5 * plan.scale);
      assert.ok(624 - plan.landingSupports[0].y < 1, 'source tyre discrepancy stays subpixel without a vertical stretch');
    }
  }
});

test('real actor IDs/actions, parking and E sockets remain native while new hull strips are explicit geometry admissions', () => {
  for (const [index, actor] of actors.entries()) {
    const room = nativeRooms[index], before = structuredClone({ room, actor }), plan = getHubDecorVehiclePlacementV195(room, actor);
    assert.equal(plan.actorId, actor.id); assert.equal(plan.vehicleId, actor.vehicleId); assert.equal(plan.action, actor.action);
    close(plan.renderBounds.x, room.xStart + (index ? 450 : 150)); close(plan.renderBounds.w, index ? 360 : 720);
    assert.equal(plan.physicalPlane, 'rear'); assert.equal(plan.collisionMode, 'one-way-top');
    for (const segment of plan.collisionSegments) {
      assert.equal(segment.actorId, actor.id); assert.equal(segment.physicalPlane, 'rear'); assert.equal(segment.collisionMode, 'one-way-top');
      assert.ok(segment.y >= plan.renderBounds.y && segment.y + segment.h <= 624 + 1e-8);
    }
    if (!index) {
      assert.deepEqual(plan.interactionBounds, getHubDropshipHangarPlacementV139(room).interactionBounds);
      assert.deepEqual(plan.depthFootprint, HUB_DEPTH_ROOMS_V188['dropship-hangar'].dropship.footprint);
      assert.equal(plan.depthZ, -30);
    } else {
      const oldHeight = actor.renderBounds.h * 360 / actor.renderBounds.w, y = 624 - oldHeight - 24;
      assert.deepEqual(plan.interactionBounds, { x: room.xStart + 418, y, w: 424, h: 624 - y });
      assert.equal(plan.depthFootprint, null);
    }
    assert.deepEqual({ room, actor }, before);
    const offset = 777, translated = getHubDecorVehiclePlacementV195({ ...room, xStart: room.xStart + offset }, actor);
    close(translated.renderBounds.x - plan.renderBounds.x, offset); close(translated.renderBounds.y, plan.renderBounds.y);
    close(translated.interactionBounds.x - plan.interactionBounds.x, offset);
    plan.collisionSegments.forEach((s, i) => { close(translated.collisionSegments[i].x - s.x, offset); close(translated.collisionSegments[i].y, s.y); });
  }
});

test('normal and native depth repaint blit exactly the same measured source and uniform size', () => {
  const { ctx, images, calls } = fixture();
  for (const [index, actor] of actors.entries()) {
    const plan = getHubDecorVehiclePlacementV195(nativeRooms[index], actor), b = plan.renderBounds, s = plan.source;
    const normal = drawHubDecorVehicleV195(ctx, images, plan); assert.ok(normal?.handled);
    const shifted = drawHubDecorVehicleV195(ctx, images, plan, { target: { ...b, y: b.y + 30 } }); assert.ok(shifted?.handled);
    assert.deepEqual(calls.at(-2).slice(1), [s.x, s.y, s.w, s.h, b.x, b.y, b.w, b.h]);
    assert.deepEqual(calls.at(-1).slice(1), [s.x, s.y, s.w, s.h, b.x, b.y + 30, b.w, b.h]);
    assert.equal(calls.at(-1)[0].src, plan.asset);
  }
});

test('the real obstacle factory emits all eight admitted strips and the actual normal/depth consumers blit the new sources', () => {
  class Base { getSnapshot() { return {}; } drawModularHangar() { throw Error('unexpected fallback'); } drawVehicleBayActorV58() { throw Error('unexpected fallback'); } }
  const Engine = withHubDepthRoomsV188(withHubRoomLifeV136(Base)), hub = new Engine(), f = fixture();
  Object.assign(hub, { hubLifeImagesV136: f.images, nearestInteraction: () => null, drawHubSpatialRearV136: () => true,
    reducedMotion: true, animationTime: 0, hubArtImages: new Map(DROPSHIP_HANGAR_ART_V55.renderStack.filter(a => a.asset)
      .map(a => [a.asset, { complete: true, naturalWidth: a.sourceSize?.width || 1024, naturalHeight: a.sourceSize?.height || 1024, src: a.asset }])) });
  let state = 0;
  const ctx = new Proxy({ save() { state++; }, restore() { state--; }, drawImage(...args) { f.calls.push(args); } },
    { get: (object, key) => key in object ? object[key] : () => {} });
  let total = 0;
  for (const [index, actor] of actors.entries()) {
    const deck = HUB_DECKS.findIndex(d => d.rooms.some(r => r.id === nativeRooms[index].id));
    const room = HUB_DECKS[deck].rooms.find(r => r.id === nativeRooms[index].id), expected = getHubDecorVehiclePlacementV195(room, actor);
    assert.deepEqual(getHubVehiclePlacementV136(room, actor), expected);
    const obstacles = buildHubObstacleGeometryV87(deck).filter(o => o.actorId === actor.id);
    assert.equal(obstacles.length, index ? 3 : 5);
    for (const support of expected.collisionSegments) {
      const actual = obstacles.find(o => o.id === support.id); assert.ok(actual, support.id);
      for (const key of ['x', 'y', 'w', 'h']) close(actual[key], support[key]);
      assert.equal(actual.collisionMode, 'one-way-top'); assert.equal(actual.physicalPlane, 'rear');
    }
    total += obstacles.length; f.calls.length = 0;
    if (index) hub.drawVehicleBayActorV58(ctx, room); else hub.drawModularHangar(ctx, room, 'back');
    const image = f.images.get(expected.asset), normal = f.calls.filter(c => c[0] === image); assert.equal(normal.length, 1);
    const s = expected.source, b = expected.renderBounds;
    assert.deepEqual(normal[0].slice(1), [s.x, s.y, s.w, s.h, b.x, b.y, b.w, b.h]);
    assert.equal(f.calls.some(c => c[0]?.src === actor.asset), false, 'previous mismatched vehicle art must not paint');
    assert.equal(state, 0);
    if (!index) {
      f.calls.length = 0; const box = { ...b, y: b.y + 30 };
      hub.drawDepthOccluderV188(ctx, { kind: 'dropship', placement: expected, box });
      assert.equal(f.calls.length, 1); assert.equal(f.calls[0][0], image);
      assert.deepEqual(f.calls[0].slice(1), [s.x, s.y, s.w, s.h, box.x, box.y, box.w, box.h]);
    }
  }
  assert.equal(total, 8);
});

test('pending/wrong original, an obsolete crop or a stretched target issues no paint and unknown scenes are refused', () => {
  const plan = getHubDecorVehiclePlacementV195(nativeRooms[0], actors[0]), { ctx, images, calls } = fixture();
  assert.equal(drawHubDecorVehicleV195(ctx, new Map(), plan), null);
  assert.equal(drawHubDecorVehicleV195(ctx, images, { ...plan, schema: 139 }), null);
  assert.equal(drawHubDecorVehicleV195(ctx, images, { ...plan, source: { ...plan.source, w: 2076 } }), null);
  assert.equal(drawHubDecorVehicleV195(ctx, images, plan, { target: { ...plan.renderBounds, w: 721 } }), null);
  images.get(plan.asset).naturalHeight = 1; assert.equal(drawHubDecorVehicleV195(ctx, images, plan), null);
  assert.deepEqual(calls, []);
  assert.equal(getHubDecorVehiclePlacementV195({ id: 'port-meridien-quay', xStart: 0 }, actors[0]), null);
  assert.equal(getHubDecorVehiclePlacementV195(nativeRooms[0], actors[1]), null);
});
