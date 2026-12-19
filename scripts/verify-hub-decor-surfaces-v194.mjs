import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { HUB_DECKS } from '../src/hub-game.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { getHubCirculationPlanV137, drawHubCirculationV137 } from '../src/hub-circulation-v137.js';
import { getHubLadderMountV139 } from '../src/hub-support-planes-v139.js';
import { getHubSpatialFloorV136 } from '../src/hub-spatial-design-v136.js';
import { getTantalusDepthSectionV193 } from '../src/tantalus-depth-section-v193.js';
import { HUB_DECOR_SURFACE_ASSETS_V194, HUB_DECOR_SURFACES_V194,
  paintHubDecorFloorV194, paintHubDecorPlatformV194, paintHubDecorLadderV194 } from '../src/hub-decor-surfaces-v194.js';

const root = new URL('../', import.meta.url);
function fixture() {
  const calls = [];
  const ctx = { save: () => calls.push(['save']), restore: () => calls.push(['restore']), beginPath() {}, closePath() {},
    rect: (...args) => calls.push(['clipRect', ...args]), clip() {}, moveTo() {}, lineTo() {},
    transform: (...args) => calls.push(['transform', ...args]),
    drawImage: (...args) => calls.push(['drawImage', ...args]) };
  const images = new Map(HUB_DECOR_SURFACE_ASSETS_V194.map(asset => [asset.path,
    { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]));
  return { ctx, calls, images };
}

test('real landing markers remain above the raster front face in the native circulation pass', () => {
  const { ctx, calls, images } = fixture(), room = HUB_DECKS[0].rooms[0], native = buildHubTraversalGeometryV87(0);
  ctx.stroke = () => {}; ctx.fill = () => {};
  ctx.fillRect = (...args) => calls.push(['fillRect', ctx.fillStyle, ...args]);
  const plan = drawHubCirculationV137(ctx, native.platforms.find(p => p.id === 'bridge-low'), {
    room, ladders: native.ladders, vents: native.vents, platforms: native.platforms, phase: 'front',
    surfacePainter: (target, plan, options) => paintHubDecorPlatformV194(target, images, plan, options)
  });
  assert.ok(plan.openings.length > 0);
  const lastRaster = calls.findLastIndex(c => c[0] === 'drawImage');
  assert.ok(lastRaster >= 0);
  const markers = calls.map((c, i) => ({ c, i })).filter(({ c }) => c[0] === 'fillRect' && c[1] === '#a99f6c');
  assert.equal(markers.length, plan.openings.length * 2);
  assert.ok(markers.every(({ i }) => i > lastRaster), 'Landing indications must be painted after all opaque material.');
});

test('both generated originals remain exact PNGs and every measured crop lies inside them', async () => {
  for (const asset of HUB_DECOR_SURFACE_ASSETS_V194) {
    const bytes = await fs.readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(bytes[24], 8); assert.equal(bytes[25], 6, 'The actual original must carry RGBA.');
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    assert.equal(asset.exact, false);
  }
  for (const cell of Object.values(HUB_DECOR_SURFACES_V194.cells)) {
    const asset = HUB_DECOR_SURFACE_ASSETS_V194.find(candidate => candidate.id === cell.assetId), s = cell.source;
    assert.ok(asset); assert.ok(s.x >= 0 && s.y >= 0 && s.w > 0 && s.h > 0);
    assert.ok(s.x + s.w <= asset.width && s.y + s.h <= asset.height);
  }
});

test('floor raster uses the native clip and preserves both the frontal and oblique projection', () => {
  const { ctx, calls, images } = fixture(), room = HUB_DECKS[0].rooms[0], floor = getHubSpatialFloorV136(room);
  const before = structuredClone(floor), receipt = paintHubDecorFloorV194(ctx, images, room, floor);
  assert.ok(receipt.drawn > 0); assert.equal(receipt.projectionDxPerY, 0);
  assert.deepEqual(calls[1], ['clipRect', floor.bounds.x, floor.bounds.y, floor.bounds.w, floor.bounds.h]);
  assert.equal(calls.some(call => call[0] === 'transform'), false);
  assert.deepEqual(floor, before);
  calls.length = 0;
  const oblique = { ...floor, mode: 'parallel-oblique', dxPerY: 19 / 12 };
  paintHubDecorFloorV194(ctx, images, 'maintenance-spine', oblique);
  assert.deepEqual(calls.find(call => call[0] === 'transform'), ['transform', 1, 0, 19 / 12, 1, -624 * 19 / 12, 0]);
  const depth = getTantalusDepthSectionV193('dropship-hangar'); calls.length = 0;
  const hangar = paintHubDecorFloorV194(ctx, images, 'dropship-hangar', depth);
  assert.equal(hangar.bounds.y, 625); assert.equal(hangar.bounds.y + hangar.bounds.h, 704);
  assert.equal(hangar.projectionDxPerY, 0);
});

test('platform rasters keep the real climbing gaps and native support heights in both passes', () => {
  const { ctx, calls, images } = fixture(), room = HUB_DECKS[0].rooms[0], native = buildHubTraversalGeometryV87(0);
  const plan = getHubCirculationPlanV137(native.platforms.find(platform => platform.id === 'bridge-high'),
    { room, ladders: native.ladders, vents: native.vents, platforms: native.platforms });
  const before = structuredClone(plan);
  for (const phase of ['back', 'front']) {
    calls.length = 0;
    const receipt = paintHubDecorPlatformV194(ctx, images, plan, { phase });
    assert.equal(receipt.supportY, plan.footY); assert.deepEqual(plan, before);
    for (const paint of receipt.paints) {
      for (const opening of plan.openings) {
        assert.ok(paint.target.x + paint.target.w <= opening.left || paint.target.x >= opening.right,
          `${phase} ${paint.part} paints over a native climbing gap`);
      }
    }
    if (phase === 'front') for (const paint of receipt.paints) assert.equal(paint.target.y, plan.footY);
  }
});

test('ladder raster samples each original rung at the unchanged native grid and support extents', () => {
  const { ctx, calls, images } = fixture(), native = buildHubTraversalGeometryV87(0);
  const mount = getHubLadderMountV139(native.ladders[0]), before = structuredClone(mount);
  const receipt = paintHubDecorLadderV194(ctx, images, mount);
  assert.deepEqual(receipt.rungYs, mount.rungs.map(rung => rung.y));
  assert.equal(receipt.supportTop, mount.physicalTop); assert.equal(receipt.supportBottom, mount.physicalBottom);
  assert.deepEqual(mount, before);
  const paints = calls.filter(call => call[0] === 'drawImage');
  for (const rung of mount.rungs) assert.ok(paints.some(call => call[6] === mount.left + 6 && call[7] === rung.y));
  assert.deepEqual(calls.at(-1), ['restore']);
});

test('a missing or wrong-size raster returns no successful replacement and paints nothing', () => {
  const { ctx, calls, images } = fixture(), floor = getHubSpatialFloorV136(HUB_DECKS[0].rooms[0]);
  assert.equal(paintHubDecorFloorV194(ctx, new Map(), 'bridge', floor), null);
  images.get(HUB_DECOR_SURFACE_ASSETS_V194[0].path).naturalWidth = 1;
  assert.equal(paintHubDecorFloorV194(ctx, images, 'bridge', floor), null);
  assert.deepEqual(calls, []);
});
