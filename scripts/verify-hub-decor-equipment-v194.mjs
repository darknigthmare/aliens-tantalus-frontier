import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { HUB_DECKS, HUB_WORLD } from '../src/hub-game.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { getHubRoomLifePlanV136 } from '../src/hub-room-life-v136.js';
import { drawHubRoomServiceDetailsV165 } from '../src/hub-room-service-details-v165.js';
import { HUB_BATCH_DETAIL_KINDS_V168, HUB_ROOM_BATCH_DETAILS_V168, getHubRoomBatchDetailPlanV168, drawHubRoomBatchDetailsV168 } from '../src/hub-room-batch-details-v168.js';
import { HUB_PROP_ATLAS_V136 } from '../src/hub-prop-atlas-v136.js';
import { HUB_FURNISHING_ATLAS_V137 } from '../src/hub-furnishing-atlas-v137.js';
import { HUB_DECOR_EQUIPMENT_ASSETS_V194, HUB_DECOR_EQUIPMENT_KINDS_V194, HUB_DECOR_EQUIPMENT_MATERIALS_V194,
  paintHubDecorEquipmentV194 } from '../src/hub-decor-equipment-v194.js';

const root = new URL('../', import.meta.url);
const rooms = [...HUB_DECKS.flatMap(deck => deck.rooms), ...HUB_ANNEXES_V137.map(getHubAnnexRuntimeGeometryV139)];
const compositions = rooms.map(room => {
  const deck = HUB_DECKS.findIndex(entry => entry.rooms.includes(room));
  const native = deck < 0 ? room : buildHubTraversalGeometryV87(deck);
  return getHubRoomLifePlanV136(room, { doors: deck < 0 ? [] : buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck),
    ladders: native.ladders, vents: native.vents || [], platforms: native.platforms });
});
const images = new Map([...HUB_DECOR_EQUIPMENT_ASSETS_V194.map(asset => [asset.path,
  { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]),
  ...[HUB_PROP_ATLAS_V136, HUB_FURNISHING_ATLAS_V137].map(atlas => [atlas.asset,
    { complete: true, naturalWidth: atlas.width, naturalHeight: atlas.height, src: atlas.asset }])]);
function fixture() {
  const calls = [], stack = [], state = { globalAlpha: 1 };
  const ctx = new Proxy({ ...state,
    save() { stack.push({ globalAlpha: this.globalAlpha, fillStyle: this.fillStyle }); calls.push(['save']); },
    restore() { assert.ok(stack.length); Object.assign(this, stack.pop()); calls.push(['restore']); },
    measureText(text) { return { width: text.length * 5 }; }
  }, { get(target, key) { return key in target ? target[key] : (...args) => calls.push([key, ...args]); } });
  return { ctx, calls, balanced: () => assert.equal(stack.length, 0) };
}
const painter = (ctx, request) => paintHubDecorEquipmentV194(ctx, images, request);
const inside = (a, b) => a.x >= b.x - 1e-8 && a.y >= b.y - 1e-8 && a.x + a.w <= b.x + b.w + 1e-8 && a.y + a.h <= b.y + b.h + 1e-8;

test('equipment materials sample unchanged documented originals, with bounded crops and exhaustive native kind accounting', async () => {
  for (const asset of HUB_DECOR_EQUIPMENT_ASSETS_V194) {
    const bytes = await fs.readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256); assert.equal(asset.exact, false);
  }
  for (const material of Object.values(HUB_DECOR_EQUIPMENT_MATERIALS_V194)) {
    const asset = HUB_DECOR_EQUIPMENT_ASSETS_V194.find(candidate => candidate.id === material.assetId), s = material.source;
    assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= asset.width && s.y + s.h <= asset.height);
  }
  assert.deepEqual([...HUB_DECOR_EQUIPMENT_KINDS_V194.batch, ...HUB_DECOR_EQUIPMENT_KINDS_V194.retainedAtlas].sort(), [...HUB_BATCH_DETAIL_KINDS_V168].sort());
});

test('31 services and all87 primitive bodies paint after the V196 upper-wall reorganization, with13 retained atlas installations', () => {
  const serviceIds = new Set(), batchIds = new Set(), atlasIds = new Set(), activeKinds = new Set(), omittedIds = [];
  for (const composition of compositions) {
    const before = structuredClone(composition), a = fixture(), b = fixture();
    const service = drawHubRoomServiceDetailsV165(a.ctx, composition.serviceDetailsV165, { time: 23, equipmentPainter: painter });
    const batch = drawHubRoomBatchDetailsV168(b.ctx, composition.batchDetailsV168, { images, equipmentPainter: painter });
    assert.equal(batch.pending.length, 0);
    assert.deepEqual(batch.omitted, [], composition.roomId);
    omittedIds.push(...batch.omitted.map(item => item.id));
    for (const receipt of service.rasterParts) {
      const item = service.items.find(item => item.id === receipt.itemId); serviceIds.add(item.id);
      for (const region of receipt.regions) assert.ok(inside(region, item.mountBounds), `${item.id}:${receipt.part}`);
      assert.equal(receipt.physicalGeometryChanged, false);
    }
    for (const item of composition.batchDetailsV168.items) {
      activeKinds.add(item.kind);
      if (HUB_DECOR_EQUIPMENT_KINDS_V194.retainedAtlas.includes(item.kind)) atlasIds.add(item.id);
    }
    for (const receipt of batch.rasterParts) {
      const item = composition.batchDetailsV168.items.find(item => item.id === receipt.itemId); batchIds.add(item.id);
      for (const region of receipt.regions) assert.ok(inside(region, item.clearanceBounds), `${item.id}:${receipt.part}`);
      for (const paint of receipt.paints) assert.ok(Math.abs(paint.target.w / paint.source.w - paint.target.h / paint.source.h) < 1e-8);
    }
    assert.deepEqual(composition, before); a.balanced(); b.balanced();
  }
  const authoredPrimitives = HUB_ROOM_BATCH_DETAILS_V168.filter(item => !HUB_DECOR_EQUIPMENT_KINDS_V194.retainedAtlas.includes(item.kind));
  assert.equal(authoredPrimitives.length, 87, 'The original 87 primitive installations remain authored.');
  assert.deepEqual(omittedIds, []);
  assert.deepEqual([...batchIds].sort(), authoredPrimitives.map(item => item.id).sort());
  assert.equal(rooms.length, 35); assert.equal(serviceIds.size, 31); assert.equal(batchIds.size, 87); assert.equal(atlasIds.size, 13);
  assert.equal(batchIds.size + atlasIds.size + omittedIds.length, HUB_ROOM_BATCH_DETAILS_V168.length);
  assert.equal(activeKinds.size, 36); assert.equal(activeKinds.has('laundry-bins'), false); assert.equal(activeKinds.has('pipe-manifold'), false);
  const hangar=compositions.find(item=>item.roomId==='dropship-hangar');
  assert.deepEqual(hangar.batchDetailsV168.items.filter(item=>['T168-E02','T168-E03'].includes(item.id)).map(item=>({id:item.id,bounds:item.bounds})),[
    {id:'T168-E02',bounds:{x:632,y:190,w:80,h:56}}, {id:'T168-E03',bounds:{x:724,y:190,w:80,h:56}}
  ]);
});

test('explicit unchanged V195 poses still paint only85 primitive bodies and reject exactly the two historical aircraft conflicts', () => {
  const expected=[
    {id:'T168-E02',kind:'hydraulic-accumulator',bounds:{x:640,y:350,w:80,h:56},reason:'existing-reservation',conflicts:['parked-vehicle']},
    {id:'T168-E03',kind:'battery-charger',bounds:{x:800,y:350,w:80,h:56},reason:'existing-reservation',conflicts:['parked-vehicle']}
  ];
  const historicalPrimitiveIds=new Set(),omitted=[];let painted=0;
  for(const composition of compositions){
    const room=rooms.find(room=>room.id===composition.roomId),canvas=fixture();
    const plan=getHubRoomBatchDetailPlanV168(room,composition,{entries:HUB_ROOM_BATCH_DETAILS_V168});
    assert.deepEqual(plan.omitted,room.id==='dropship-hangar'?expected:[],room.id);
    const report=drawHubRoomBatchDetailsV168(canvas.ctx,plan,{images,equipmentPainter:painter});canvas.balanced();
    painted+=report.painted.length;omitted.push(...report.omitted.map(item=>item.id));
    for(const receipt of report.rasterParts)historicalPrimitiveIds.add(receipt.itemId);
  }
  assert.equal(painted,98);assert.equal(historicalPrimitiveIds.size,85);assert.deepEqual(omitted,['T168-E02','T168-E03']);
  assert.deepEqual(HUB_ROOM_BATCH_DETAILS_V168.filter(item=>omitted.includes(item.id)).map(item=>({id:item.id,bounds:item.bounds})),expected.map(item=>({id:item.id,bounds:item.bounds})));
});

test('native service motion and equipment codes/labels survive the material hook unchanged', () => {
  for (const composition of compositions) for (const reducedMotion of [false, true]) {
    const a = fixture(), b = fixture(), options = { time: 23, reducedMotion };
    const native = drawHubRoomServiceDetailsV165(a.ctx, composition.serviceDetailsV165, options);
    const raster = drawHubRoomServiceDetailsV165(b.ctx, composition.serviceDetailsV165, { ...options, equipmentPainter: painter });
    assert.deepEqual(raster.motion, native.motion);
    assert.deepEqual(b.calls.filter(call => call[0] === 'fillText'), a.calls.filter(call => call[0] === 'fillText'));
    const aa = fixture(), bb = fixture();
    const oldBatch = drawHubRoomBatchDetailsV168(aa.ctx, composition.batchDetailsV168, { images });
    const newBatch = drawHubRoomBatchDetailsV168(bb.ctx, composition.batchDetailsV168, { images, equipmentPainter: painter });
    assert.deepEqual(bb.calls.filter(call => call[0] === 'fillText'), aa.calls.filter(call => call[0] === 'fillText'));
    assert.deepEqual(newBatch.painted.map(item => item.id), oldBatch.painted.map(item => item.id));
    a.balanced(); b.balanced(); aa.balanced(); bb.balanced();
  }
});

test('unavailable material preserves the entire existing native painter and its readiness behavior', () => {
  const missing = (ctx, request) => paintHubDecorEquipmentV194(ctx, new Map(), request);
  for (const composition of compositions) {
    for (const [draw, plan, options] of [[drawHubRoomServiceDetailsV165, composition.serviceDetailsV165, { time: 7 }],
      [drawHubRoomBatchDetailsV168, composition.batchDetailsV168, { images }]]) {
      const a = fixture(), b = fixture();
      const native = draw(a.ctx, plan, options), fallback = draw(b.ctx, plan, { ...options, equipmentPainter: missing });
      assert.deepEqual(b.calls, a.calls); assert.deepEqual(fallback, native); a.balanced(); b.balanced();
    }
  }
});

test('material helper declines unsupported shapes without painting and adds no oblique transform to rear faces', () => {
  const a = fixture(), request = { family: 'service', kind: 'electrical', part: 'panel', bounds: { x: 1400, y: 320, w: 96, h: 42 }, projectionDxPerY: 19 / 12 };
  const result = painter(a.ctx, request); assert.ok(result);
  assert.equal(a.calls.some(call => call[0] === 'transform' || call[0] === 'setTransform'), false);
  assert.equal(result.projectionDxPerY, 19 / 12); a.balanced();
  const b = fixture();
  for (const altered of [{ ...request, kind: 'unknown' }, { ...request, part: 'invented-front-door' },
    { ...request, bounds: { ...request.bounds, w: 0 } },
    { ...request, part: 'linear-metal', points: [[0, 0], [10, 10]], thickness: 3 }])
    assert.equal(painter(b.ctx, altered), null);
  assert.deepEqual(b.calls, []);
});
