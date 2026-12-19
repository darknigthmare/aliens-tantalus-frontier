import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { HUB_DECKS, HUB_WORLD, getHubDoorBounds } from '../src/hub-game.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { HUB_PROP_ATLAS_V136 } from '../src/hub-prop-atlas-v136.js';
import { HUB_FURNISHING_ATLAS_V137 } from '../src/hub-furnishing-atlas-v137.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { getHubRoomLifePlanV136, drawHubRoomLifeV136 } from '../src/hub-room-life-v136.js';
import { getHubFurnishingPlacementBoundsV139 } from '../src/hub-furnishing-contact-v139.js';
import { hubSpatialPlacementClearV136 } from '../src/hub-spatial-design-v136.js';
import { getHubWorkstationDetailPlanV139 } from '../src/hub-workstation-details-v139.js';
import { getHubCirculationPlanV137 } from '../src/hub-circulation-v137.js';
import { cryoCapsulesV188, PROLOGUE_CRYO_V188 } from '../src/hub-prologue-rooms-v188.js';
import { getHubDecorHatchPlanV194 } from '../src/hub-decor-passages-v194.js';
import { HUB_DECOR_FURNISHING_ASSETS_V194, drawHubDecorCryoCapsuleV194,
  getHubDecorFurnishingPlacementV194, getHubDecorFurnishingV194 } from '../src/hub-decor-furnishings-v194.js';
import { buildHubVentMountsV142 } from '../src/hub-vent-scene-v142.js';
import { HUB_VENT_NETWORK_V62, advanceVentTransitionV62 } from '../src/vent-network-v62.js';
import { HubGame as NativeVentHub, normalizeHubVentStateV62 } from '../src/hub-v62-runtime.js';
import { withHubRoomLifeV136 } from '../src/hub-room-life-v136.js';
import { withTantalusInteriorV195 } from '../src/tantalus-interior-runtime-v195.js';
import { getTantalusInteriorLayoutV195, placeTantalusClosedCapsuleV195, getTantalusCryoStationV195,
  reviseTantalusInteriorTraversalV195, reviseTantalusInteriorCompositionV195,
  reviseTantalusSupportedDetailsV195 } from '../src/tantalus-interior-layout-v195.js';

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const room = HUB_DECKS[0].rooms.find(room => room.id === 'cryo-bay');
const native = buildHubTraversalGeometryV87(0), geometry = reviseTantalusInteriorTraversalV195(0, native);
const options = { ...geometry, doors: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, 0) };
const images = new Map(HUB_DECOR_FURNISHING_ASSETS_V194.map(asset => [asset.path,
  { complete: true, naturalWidth: asset.width, naturalHeight: asset.height }]));

test('three closed beds sit on real supports clear of the escape doorway, climbing opening, hatch hardware and lift', () => {
  const layout = getTantalusInteriorLayoutV195(room), original = cryoCapsulesV188(), before = structuredClone(original);
  const painter = { save() {}, restore() {}, drawImage() {} };
  const placements = original.filter(capsule => !capsule.open).map(capsule => {
    const placed = placeTantalusClosedCapsuleV195(capsule);
    return drawHubDecorCryoCapsuleV194(painter, images, placed);
  });
  assert.equal(placements.length, 3); assert.ok(placements.every(Boolean));
  const reservations = getHubRoomLifePlanV136(room, options).spatial.reservations;
  const doorway = reservations.find(item => item.role === 'annex-entrance');
  const lift = getHubDoorBounds(options.doors.find(door => door.lift && door.roomId === room.id));
  for (const placement of placements) {
    assert.equal(overlap(placement.bounds, doorway), false); assert.equal(overlap(placement.bounds, lift), false);
    assert.equal(placement.physicalGeometryChanged, undefined, 'The raster painter does not create physical geometry.');
  }
  const high = geometry.platforms.find(platform => platform.id === 'cryo-high');
  const fourth = placements.find(item => item.number === 4), hatch = geometry.vents.find(vent => vent.id === 'cryo-vent');
  const circulation = getHubCirculationPlanV137(high, { room, ladders: geometry.ladders });
  assert.equal(fourth.footY, high.y); assert.ok(fourth.bounds.x >= high.x && fourth.bounds.x + fourth.bounds.w <= high.x + high.w);
  assert.ok(fourth.bounds.x >= circulation.openings[0].right + 12);
  assert.ok(fourth.bounds.x + fourth.bounds.w <= hatch.x - 5);
  const housing = getHubDecorHatchPlanV194(hatch);
  assert.ok(fourth.bounds.x + fourth.bounds.w + 18 <= housing.target.x);
  assert.ok(housing.target.x + housing.target.w <= high.x + high.w + .01);
  assert.deepEqual(original, before);
  const echo = original.find(capsule => capsule.open); assert.equal(placeTantalusClosedCapsuleV195(echo), echo);
  assert.equal(getTantalusCryoStationV195(PROLOGUE_CRYO_V188.station).x, PROLOGUE_CRYO_V188.station.x);
  assert.deepEqual(layout.capsules.map(item => item.number), [1, 2, 4]);
});

test('all existing cryo furnishings are retained and the relocated stock meets native decks and the expanded terminal-room paint band', () => {
  const composition = getHubRoomLifePlanV136(room, options), before = structuredClone(composition);
  const updated = reviseTantalusInteriorCompositionV195(room, composition);
  assert.deepEqual(updated.items.map(item => item.role), composition.items.map(item => item.role));
  assert.equal(updated.items.length, composition.items.length);
  for (const item of updated.items.filter(item => item.interiorLayoutVersion === 195)) {
    if (item.supportIdV195 === 'native-rear-wall') {
      assert.equal(item.support, 'rear-wall'); assert.equal(item.wallAttachmentV195.brackets, 2);
      assert.equal(item.mountBoundsV139.y + item.mountBoundsV139.h, item.y + item.h + 6);
    } else {
      const platform = item.supportIdV195 === 'native-main-floor' ? { x: room.xStart, y: 624, w: 1280 }
        : geometry.platforms.find(platform => platform.id === item.supportIdV195);
      assert.ok(platform); assert.equal(item.contactYV139, platform.y);
      assert.ok(item.x >= platform.x && item.x + item.w <= platform.x + platform.w);
    }
    assert.ok(hubSpatialPlacementClearV136(getHubFurnishingPlacementBoundsV139(item), updated.spatial, { margin: 3 }), item.role);
    assert.equal(item.collidable, false); assert.equal(item.interactive, false);
  }
  const trolley = updated.items.find(item => item.role === 'stasis-supplies'), b = updated.interiorLayoutV195.paintBounds;
  assert.ok(trolley.x >= b.x && trolley.x + trolley.w <= b.x + b.w);
  const liftReservation = updated.spatial.reservations.find(item => item.role === 'lift-entrance');
  assert.ok(trolley.x >= liftReservation.x + liftReservation.w + 3);
  assert.equal(updated.spatial.reservations.some(item => item.role === 'east-transition'), false);
  assert.deepEqual(updated.spatial.reservations.find(item => item.role === 'terminal-aft-hull-margin'), {
    x: 5116, y: 186, w: 4, h: 438, role: 'terminal-aft-hull-margin', interiorLayoutVersion: 195,
    source: 'reviewed-terminal-room-no-exit;original-door-lift-climb-reservations-retained'
  });
  assert.deepEqual(reviseTantalusInteriorCompositionV195(room, updated), updated);
  assert.deepEqual(composition, before);
  const details = getHubWorkstationDetailPlanV139(room, updated);
  assert.ok(details.items.some(item => item.hostRole === 'stasis-clean-linen-cart'));
});

test('the relocated wall bin receives two native painted brackets at its new position with ready and pending images', () => {
  const composition = getHubRoomLifePlanV136(room, options), bin = composition.items.find(item => item.role === 'stasis-used-linen-return');
  assert.equal(bin.x, 5046); assert.equal(bin.y, 520); assert.equal(bin.contactYV139, 562);
  assert.equal(bin.wallAttachmentV195.maximumY, 568);
  const trolley = composition.items.find(item => item.role === 'stasis-supplies');
  assert.ok(bin.wallAttachmentV195.maximumY + 3 < trolley.y, 'The bin is wall-mounted above the occupied trolley, not placed on its stock.');
  const readyImages = new Map([HUB_PROP_ATLAS_V136, HUB_FURNISHING_ATLAS_V137].map(atlas => [atlas.asset,
    { complete: true, naturalWidth: atlas.width, naturalHeight: atlas.height }]));
  for (const imageMap of [new Map(), readyImages]) {
    const rectangles = [];
    const ctx = new Proxy({ globalAlpha: 1, fillRect: (...args) => rectangles.push(args), measureText: text => ({ width: text.length * 5 }) },
      { get: (target, key) => key in target ? target[key] : () => {} });
    const report = drawHubRoomLifeV136(ctx, room, { ...options, images: imageMap });
    assert.ok(report.furnishingV137.paintedRoles.includes(bin.role));
    for (const x of [bin.x + bin.w * .17, bin.x + bin.w * .83])
      assert.ok(rectangles.some(rect => rect[0] === x - 2 && rect[1] === bin.y + bin.h - 2 && rect[2] === 4 && rect[3] === 8));
  }
});

test('the shared traversal patch moves only the real cryo hatch and reaches V142 return mounts without changing saved graph identities', () => {
  const baseline = { ...native, vents: native.vents.map(vent => vent.id === 'cryo-vent' ? { ...vent, x: 4620 } : vent) };
  const before = structuredClone(baseline), graph = structuredClone(HUB_VENT_NETWORK_V62);
  const patched = reviseTantalusInteriorTraversalV195(0, baseline);
  assert.equal(patched.vents.find(vent => vent.id === 'cryo-vent').x, 4640);
  assert.deepEqual(patched.vents.map(vent => vent.id), baseline.vents.map(vent => vent.id));
  assert.deepEqual(patched.ladders, baseline.ladders); assert.deepEqual(patched.platforms, baseline.platforms);
  for (const vent of patched.vents.filter(vent => vent.id !== 'cryo-vent')) assert.equal(vent, baseline.vents.find(item => item.id === vent.id));
  const mounts = buildHubVentMountsV142(HUB_DECKS, [patched, ...[1, 2, 3].map(buildHubTraversalGeometryV87)]);
  assert.equal(mounts['cryo-bay'].bounds.x, 4640); assert.equal(mounts['cryo-bay'].hatchId, 'cryo-vent');
  assert.deepEqual(baseline, before); assert.deepEqual(HUB_VENT_NETWORK_V62, graph);
  assert.equal(reviseTantalusInteriorTraversalV195(1, baseline), baseline);
});

test('native E enters and exits the moved hatch, resumes at the existing high landing and preserves transit serialization', () => {
  const hatch = geometry.vents.find(vent => vent.id === 'cryo-vent'), events = [];
  const hub = Object.assign(Object.create(NativeVentHub.prototype), {
    running: true, editorPlaytest: false, state: { deck: 0, roomId: room.id, visited: [] },
    player: { x: hatch.x - 30, y: 324, w: 44, h: 52, alive: true, crouching: true, grounded: true },
    v51Vents: geometry.vents, v51Platforms: geometry.platforms, floorY: 624,
    npcs: [], npcRoutineResolutionsV62: new Map(), camera: { x: 0 }, canvas: { width: 1280 },
    onAction: event => events.push(event), audio: { ui() {} }, persist() {}, emitStatus() {},
    createNpcs: () => [], createObstacles: () => [],
    configureTraversal() { this.v51Vents = geometry.vents; this.v51Platforms = geometry.platforms; }
  });
  hub.interact(); assert.ok(hub.isVentActiveV62());
  assert.equal(events.at(-1).action, 'hub:vent-enter'); assert.equal(events.at(-1).entranceId, 'hub-cryo-bay-entrance');
  assert.ok(normalizeHubVentStateV62(hub.serializeVentStateV62()));
  hub.ventActorV62 = advanceVentTransitionV62(HUB_VENT_NETWORK_V62, hub.ventActorV62, 500);
  hub.interact(); assert.equal(hub.ventActorV62.ventTransit.phase, 'exiting');
  hub.completeVentExitV62('hub-cryo-bay-exit');
  assert.equal(hub.isVentActiveV62(), false); assert.equal(hub.player.x, 4578); assert.equal(hub.player.y + hub.player.h, 376);
  assert.equal(hub.player.crouching, false); assert.equal(hub.player.grounded, true);
  assert.ok(geometry.platforms.some(platform => platform.y === 376 && hub.player.x >= platform.x && hub.player.x + hub.player.w <= platform.x + platform.w));
  assert.equal(overlap(hub.player, hatch), false); assert.equal(hub.state.positionX, 4578);
});

test('linen and evacuation binders use the measured painted cushion and keep exact native plans when the replacement is unavailable', () => {
  for (const [id, role] of [['arrival-airlock', 'arrival-equipment-bench'], ['escape-pods', 'evacuation-ready-bench']]) {
    const annex = getHubAnnexRuntimeGeometryV139(HUB_ANNEXES_V137.find(room => room.id === id));
    const composition = getHubRoomLifePlanV136(annex, { doors: [], ladders: annex.ladders, platforms: annex.platforms, vents: [] });
    const plan = composition.workstationDetailsV139, before = structuredClone(plan), host = composition.items.find(item => item.role === role);
    const placement = getHubDecorFurnishingPlacementV194(host, getHubDecorFurnishingV194('torrens-banquette'));
    assert.ok(placement); const corrected = reviseTantalusSupportedDetailsV195(id, plan, [{ role, decorV194: placement }]);
    const item = corrected.items.find(item => item.hostRole === role), old = plan.items.find(item => item.hostRole === role);
    assert.ok(item && old); assert.equal(item.role, old.role); assert.deepEqual(item.source, old.source);
    assert.ok(Math.abs(item.contactY - (placement.footY - 142 * placement.scale)) < 1e-8);
    assert.ok(Math.abs(item.target.y + item.sourceFootY * item.scaleY - item.contactY) < 1e-8);
    assert.ok(item.target.x >= item.hostSurfaceV195.x && item.target.x + item.target.w <= item.hostSurfaceV195.x + item.hostSurfaceV195.w);
    assert.equal(reviseTantalusSupportedDetailsV195(id, plan, []), plan); assert.deepEqual(plan, before);
  }
  const outside = { id: 'bridge' }, untouched = { items: [] };
  assert.equal(reviseTantalusInteriorCompositionV195(outside, untouched), untouched);
});

test('all 23 formerly hidden fittings paint after their architectural bay once per frame through the real room-life hook', () => {
  const fixture = JSON.parse(readFileSync(new URL('../docs/development/tantalus-fidelity-v195/level-design.json', import.meta.url))).bayLayerRegressionFixture;
  assert.equal(fixture.total, 23); assert.equal(fixture.rooms, 13);
  assert.deepEqual(fixture.families, { composition: 5, batch: 7, service: 2, enrichment: 9 });
  const trace = [], roomIds = [...new Set(fixture.records.map(item => item.roomId))];
  let hub;
  const ctx = new Proxy({ globalAlpha: 1, measureText: text => ({ width: text.length * 5 }),
    drawImage(...args) {
      if (args.length !== 9) return;
      const [, , , , , x, y, w, h] = args;
      const nativeAtlasFixture = fixture.records.find(item => item.family === 'batch' && item.roomId === hub.room.id
        && x >= item.bounds.x && y >= item.bounds.y && x + w <= item.bounds.x + item.bounds.w + 1e-8 && y + h <= item.bounds.y + item.bounds.h + 1e-8);
      if (nativeAtlasFixture) trace.push({ type: 'equipment', family: 'batch', roomId: hub.room.id, id: nativeAtlasFixture.id, kind: nativeAtlasFixture.kind });
    }
  }, { get: (target, key) => key in target ? target[key] : () => {} });
  class NativeRoomFixture {
    decorActiveV194() { return true; }
    ensureHubDecorAssetsV194() { return new Map(); }
    recordHubDecorV194(_key, receipt) { return receipt; }
    drawTantalusWallDoorMountsV193(_ctx, room) { trace.push({ type: 'bay', roomId: room.id }); return true; }
    paintHubDecorFurnishingV194(_ctx, item) { trace.push({ type: 'equipment', family: 'composition', roomId: this.room.id, id: item.role, kind: item.kind }); return null; }
    paintHubDecorEquipmentV194(_ctx, request) { trace.push({ type: 'equipment', family: request.family, roomId: this.room.id, id: request.itemId, kind: request.kind }); return null; }
    paintHubDecorFittingV194(_ctx, request) {
      if (request.item?.id) trace.push({ type: 'equipment', family: 'enrichment', roomId: this.room.id, id: request.item.id, kind: request.item.kind });
      return null;
    }
    draw() {
      for (const id of roomIds) {
        const deck = HUB_DECKS.findIndex(deck => deck.rooms.some(room => room.id === id));
        this.room = HUB_DECKS[deck].rooms.find(room => room.id === id);
        const geometry = buildHubTraversalGeometryV87(deck);
        Object.assign(this, { state: { deck }, doorStates: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck),
          v51Ladders: geometry.ladders, v51Platforms: geometry.platforms, v51Vents: geometry.vents, v51Occluders: geometry.occluders });
        this.drawHubRoomDressingV136(ctx, this.room);
        // This is the original late room-module bay call. It must not paint
        // another opaque architectural face over the finished equipment.
        this.drawTantalusWallDoorMountsV193(ctx, this.room);
      }
    }
  }
  const Runtime = withTantalusInteriorV195(withHubRoomLifeV136(NativeRoomFixture));
  hub = new Runtime(); hub.ensureHubLifeAssetsV136 = () => new Map([HUB_PROP_ATLAS_V136, HUB_FURNISHING_ATLAS_V137].map(atlas => [atlas.asset,
    { complete: true, naturalWidth: atlas.width, naturalHeight: atlas.height }]));
  for (let frame = 0; frame < 2; frame += 1) {
    trace.length = 0; hub.draw();
    for (const item of fixture.records) {
      const bayIndices = trace.flatMap((entry, index) => entry.type === 'bay' && entry.roomId === item.roomId ? [index] : []);
      assert.equal(bayIndices.length, 1, `${item.roomId} bay count frame${frame}`);
      const paintIndex = trace.findIndex(entry => entry.type === 'equipment' && entry.roomId === item.roomId
        && entry.family === item.family && entry.id === item.id && entry.kind === item.kind);
      assert.ok(paintIndex > bayIndices[0], `${item.roomId}:${item.family}:${item.id} missing or covered by late bay`);
    }
  }
});
