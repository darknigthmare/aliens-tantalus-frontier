import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { getHubServiceConduitPlanV137 } from '../src/hub-circulation-v137.js';
import { HUB_DECOR_SERVICE_ASSETS_V194, HUB_DECOR_SERVICES_V194, getHubDecorServicePlanV194,
  getHubDecorServiceVisibleRegionsV194, paintHubDecorServicesV194 } from '../src/hub-decor-services-v194.js';

const root = new URL('../', import.meta.url);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const sample = (art, extra = {}) => ({ id: 'native-service-fixture', art, x: 100, y: 180, w: 240, h: 250, phase: 'front', ...extra });
function fixture() {
  const calls = [];
  const ctx = Object.fromEntries(['save', 'restore', 'beginPath', 'clip', 'rect', 'translate', 'rotate', 'drawImage']
    .map(method => [method, (...args) => calls.push([method, ...args])]));
  const images = new Map(HUB_DECOR_SERVICE_ASSETS_V194.map(asset => [asset.path,
    { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]));
  return { ctx, images, calls };
}

test('service raster sampling uses the unchanged admitted originals and measured source crops', async () => {
  for (const asset of HUB_DECOR_SERVICE_ASSETS_V194) {
    const bytes = await fs.readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(bytes[24], 8); assert.equal(bytes[25], 6);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    assert.equal(asset.exact, false);
  }
  for (const { assetId, source } of Object.values(HUB_DECOR_SERVICES_V194.cells)) {
    const asset = HUB_DECOR_SERVICE_ASSETS_V194.find(candidate => candidate.id === assetId);
    assert.ok(source.x >= 0 && source.y >= 0 && source.x + source.w <= asset.width && source.y + source.h <= asset.height);
  }
});

test('native ceiling band and closed underfloor cover replace padded legacy sprite bounds', () => {
  const ceiling = getHubDecorServicePlanV194(sample('ceilingCables', { y: -12, h: 126 }));
  const pipes = ceiling.parts.filter(part => part.kind === 'pipe');
  assert.deepEqual(pipes.map(part => part.from[1]), [144, 153, 162]);
  for (const part of ceiling.parts) assert.ok(part.bounds.y >= 132 && part.bounds.y + part.bounds.h <= 170);
  const front = getHubDecorServicePlanV194(sample('foregroundPipes', { y: 500, h: 198 }));
  assert.deepEqual(front.parts.map(part => part.bounds), [{ x: 100, y: 632, w: 240, h: 16 }]);
  assert.equal(front.parts[0].kind, 'closed-underfloor-cover');
});

test('maintenance route and mounts preserve the actual V137 doorway bypass', () => {
  const occlusion = sample('maintenancePipe'), portal = { x: 112, y: 220, w: 118, h: 192 };
  const hatch = { x: 225, y: 224, w: 40, h: 60 }, sign = { x: 112, y: 186, w: 118, h: 26 };
  const before = structuredClone({ occlusion, portal, hatch, sign });
  const native = getHubServiceConduitPlanV137(occlusion, [portal], { clearanceBounds: [hatch, sign] });
  const plan = getHubDecorServicePlanV194(occlusion, [hatch, sign], { portals: [portal] });
  assert.equal(plan.nativeSource, 'doorway-clearance-v137'); assert.deepEqual(plan.conduitPlan, native);
  const pipes = plan.parts.filter(part => part.kind === 'pipe');
  for (const conduit of native.conduits) for (let index = 1; index < conduit.points.length; index += 1)
    assert.ok(pipes.some(part => JSON.stringify(part.from) === JSON.stringify(conduit.points[index - 1])
      && JSON.stringify(part.to) === JSON.stringify(conduit.points[index])));
  for (const part of plan.parts) for (const region of part.visibleRegions)
    for (const hole of plan.holes) assert.equal(overlap(region, hole), false);
  assert.deepEqual({ occlusion, portal, hatch, sign }, before);
});

test('union cutouts keep overlapping door, hatch, sign and human reservations closed', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 }, holes = [
    { x: 20, y: 20, w: 50, h: 50 }, { bounds: { x: 40, y: 40, w: 50, h: 50 } },
    { x: -30, y: 90, w: 180, h: 20 }
  ];
  const before = structuredClone({ bounds, holes }), regions = getHubDecorServiceVisibleRegionsV194(bounds, holes);
  for (const region of regions) {
    assert.ok(region.w > 0 && region.h > 0);
    assert.ok(region.x >= 0 && region.y >= 0 && region.x + region.w <= 100 && region.y + region.h <= 100);
    for (const hole of holes) assert.equal(overlap(region, hole.bounds || hole), false);
  }
  for (let index = 0; index < regions.length; index += 1)
    for (const other of regions.slice(index + 1)) assert.equal(overlap(regions[index], other), false);
  assert.equal(regions.reduce((sum, region) => sum + region.w * region.h, 0), 4900);
  assert.deepEqual({ bounds, holes }, before);
});

test('every real main-room service family keeps its native primitives and actor cutouts', () => {
  let total = 0;
  for (let deck = 0; deck < 4; deck += 1) for (const occlusion of buildHubTraversalGeometryV87(deck).occluders) {
    const human = { x: occlusion.x + 30, y: 140, w: 60, h: 500 }, before = structuredClone(occlusion);
    const plan = getHubDecorServicePlanV194(occlusion, [human]);
    assert.ok(plan?.parts.length); assert.equal(plan.physicalGeometryChanged, false);
    for (const part of plan.parts) for (const region of part.visibleRegions) assert.equal(overlap(region, human), false);
    assert.deepEqual(occlusion, before); total += 1;
  }
  assert.equal(total, 17);
});

test('raster painter respects each free primitive region without changing the caller transform', () => {
  const { ctx, images, calls } = fixture(), hole = { x: 180, y: 140, w: 60, h: 500 };
  for (const art of ['ceilingCables', 'maintenancePipe', 'foregroundPipes']) {
    calls.length = 0;
    const receipt = paintHubDecorServicesV194(ctx, images, sample(art), [hole]);
    assert.ok(receipt.drawn > 0); assert.equal(receipt.handled, true); assert.equal(receipt.exact, false);
    assert.equal(calls.filter(call => call[0] === 'save').length, calls.filter(call => call[0] === 'restore').length);
    assert.ok(calls.some(call => call[0] === 'drawImage'));
    assert.equal(calls.at(-1)[0], 'restore');
    for (const part of receipt.parts) for (const region of part.visibleRegions) assert.equal(overlap(region, hole), false);
  }
});

test('unready raster and non-native service families leave native fallback untouched', () => {
  const { ctx, calls, images } = fixture();
  assert.equal(paintHubDecorServicesV194(ctx, new Map(), sample('maintenancePipe')), null);
  images.get(HUB_DECOR_SERVICE_ASSETS_V194[0].path).naturalWidth = 1;
  assert.equal(paintHubDecorServicesV194(ctx, images, sample('ceilingCables')), null);
  assert.equal(paintHubDecorServicesV194(ctx, images, sample('fictional-pass-through')), null);
  assert.deepEqual(calls, []);
});
