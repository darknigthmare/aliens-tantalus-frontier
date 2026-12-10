import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { HUB_DECKS, HUB_WORLD } from '../src/hub-game.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { getHubRoomLifePlanV136 } from '../src/hub-room-life-v136.js';
import { HUB_ENRICHMENT_KINDS_V177, drawHubRoomEnrichmentV177 } from '../src/hub-room-enrichment-v177.js';
import { HUB_DECOR_FITTING_ASSETS_V194, HUB_DECOR_FITTING_KINDS_V194, HUB_DECOR_FITTINGS_V194,
  getHubDecorFittingHousingPlanV194, paintHubDecorFittingHousingV194 } from '../src/hub-decor-fittings-v194.js';

const root = new URL('../', import.meta.url);
const rooms = [...HUB_DECKS.flatMap(deck => deck.rooms), ...HUB_ANNEXES_V137.map(getHubAnnexRuntimeGeometryV139)];
function nativeOptions(room) {
  const index = HUB_DECKS.findIndex(deck => deck.rooms.includes(room));
  if (index < 0) return { doors: [], ladders: room.ladders || [], vents: room.vents || [],
    platforms: room.platforms || [], occluders: room.occluders || [] };
  const geometry = buildHubTraversalGeometryV87(index);
  return { ...geometry, doors: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, index),
    platforms: geometry.platforms.filter(platform => platform.x < room.xEnd && platform.x + platform.w > room.xStart) };
}
function fixture() {
  const calls = [], stack = [];
  const target = { fillStyle: '', strokeStyle: '', lineWidth: 1,
    save() { stack.push({ fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth }); calls.push(['save']); },
    restore() { assert.ok(stack.length); Object.assign(this, stack.pop()); calls.push(['restore']); },
    balanced() { assert.equal(stack.length, 0); } };
  const ctx = new Proxy(target, { get(object, key) {
    if (key in object) return object[key];
    return (...args) => calls.push([key, object.fillStyle, object.strokeStyle, object.lineWidth, ...args]);
  } });
  const images = new Map(HUB_DECOR_FITTING_ASSETS_V194.map(asset => [asset.path,
    { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]));
  return { ctx, images, calls };
}
const sample = { kind: 'pressure-station', bounds: { x: 120, y: 240, w: 80, h: 48 } };
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);

test('fitting donor PNG bytes and individually inspected crops agree with their source descriptors', async () => {
  for (const asset of HUB_DECOR_FITTING_ASSETS_V194) {
    const bytes = await fs.readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256); assert.equal(asset.exact, false);
  }
  for (const cell of Object.values(HUB_DECOR_FITTINGS_V194.cells)) {
    const asset = HUB_DECOR_FITTING_ASSETS_V194.find(candidate => candidate.id === cell.assetId), s = cell.source;
    assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= asset.width && s.y + s.h <= asset.height);
    assert.ok(cell.reference); assert.ok(cell.role);
  }
});

test('raster patches partition the actual body and use uniform source sampling without moving its socket', () => {
  for (const kind of Object.keys(HUB_DECOR_FITTING_KINDS_V194)) {
    const request = { ...sample, kind }, before = structuredClone(request), plan = getHubDecorFittingHousingPlanV194(request);
    assert.ok(plan, kind); assert.deepEqual(plan.bounds, request.bounds);
    assert.equal(plan.physicalGeometryChanged, false); assert.equal(plan.exact, false);
    close(plan.patches.reduce((area, part) => area + part.target.w * part.target.h, 0), request.bounds.w * request.bounds.h);
    for (const part of plan.patches) {
      const { source: s, target: t } = part;
      close(t.w / s.w, part.scale); close(t.h / s.h, part.scale);
      assert.ok(t.x >= plan.bounds.x && t.y >= plan.bounds.y);
      assert.ok(t.x + t.w <= plan.bounds.x + plan.bounds.w + 1e-7 && t.y + t.h <= plan.bounds.y + plan.bounds.h + 1e-7);
    }
    assert.deepEqual(request, before);
  }
  const large = { kind: 'medical-bed-housing', role: 'storage', bounds: { x: 600, y: 470, w: 170, h: 154 } };
  assert.deepEqual(getHubDecorFittingHousingPlanV194(large).bounds, large.bounds);
});

test('all100 admitted V177 fittings across35 real spaces keep their native payload, mounts and service roles', () => {
  let total = 0; const kinds = new Set(), spaces = new Set();
  assert.ok(HUB_ENRICHMENT_KINDS_V177.every(kind => Object.hasOwn(HUB_DECOR_FITTING_KINDS_V194, kind)));
  for (const room of rooms) {
    const plan = getHubRoomLifePlanV136(room, nativeOptions(room)).enrichmentV177, before = structuredClone(plan);
    const plain = fixture(), raster = fixture();
    const old = drawHubRoomEnrichmentV177(plain.ctx, plan);
    const actual = drawHubRoomEnrichmentV177(raster.ctx, plan, {
      fittingHousingPainter: (ctx, request) => paintHubDecorFittingHousingV194(ctx, raster.images, request)
    });
    assert.deepEqual(actual.painted.map(item => item.id), old.painted.map(item => item.id), room.id);
    assert.deepEqual(plan, before); plain.ctx.balanced(); raster.ctx.balanced();
    for (const painted of actual.painted) {
      assert.equal(painted.source, 'reference-raster-housing-with-native-functional-payload');
      assert.equal(painted.nativePayloadPreserved, true); assert.equal(painted.housingRastersV194.length, 1);
      const native = plan.items.find(item => item.id === painted.id);
      assert.deepEqual(painted.bounds, native.bounds); assert.equal(painted.role, native.purpose);
      const housing = painted.housingRastersV194[0].bounds, b = native.bounds;
      assert.ok(housing.x >= b.x && housing.y >= b.y && housing.x + housing.w <= b.x + b.w + 1e-7
        && housing.y + housing.h <= b.y + b.h + 1e-7, painted.id);
      kinds.add(painted.kind); total += 1;
    }
    // Every native stroked tool, grille, handle, cable, speaker and gauge is
    // still painted; frame replacements use only clipped image/fill commands.
    const paths = calls => calls.filter(call => ['moveTo', 'lineTo', 'arc', 'stroke', 'fill'].includes(call[0]))
      .map(([method, fill, stroke, width, ...args]) => method === 'fill' ? [method, fill, ...args]
        : method === 'stroke' ? [method, stroke, width, ...args] : [method, ...args]);
    assert.deepEqual(paths(raster.calls), paths(plain.calls), room.id + ': native functional marks changed');
    // Native status-light colours and bar readouts must survive the raster.
    const liveColours = new Set(['#9eb49d', '#c2aa71', '#805d51', '#b4ac78', '#a9bca0']);
    const lights = calls => calls.filter(call => call[0] === 'fillRect' && liveColours.has(call[1]));
    assert.deepEqual(lights(raster.calls), lights(plain.calls), room.id + ': native readout lost');
    assert.ok(raster.calls.some(call => call[0] === 'drawImage')); spaces.add(room.id);
  }
  assert.equal(total, 100); assert.equal(kinds.size, 16); assert.equal(spaces.size, 35);
});

test('missing or wrong-size images perform no painting and preserve the full native fallback', () => {
  const missing = fixture();
  assert.equal(paintHubDecorFittingHousingV194(missing.ctx, new Map(), sample), null);
  missing.images.get(HUB_DECOR_FITTING_ASSETS_V194[0].path).naturalWidth = 1;
  assert.equal(paintHubDecorFittingHousingV194(missing.ctx, missing.images, sample), null);
  assert.deepEqual(missing.calls, []);
  const room = rooms[0], plan = getHubRoomLifePlanV136(room, nativeOptions(room)).enrichmentV177;
  const native = fixture(), fallback = fixture();
  assert.deepEqual(drawHubRoomEnrichmentV177(fallback.ctx, plan, {
    fittingHousingPainter: (ctx, request) => paintHubDecorFittingHousingV194(ctx, new Map(), request)
  }), drawHubRoomEnrichmentV177(native.ctx, plan));
  assert.deepEqual(fallback.calls, native.calls); fallback.ctx.balanced();
});

test('identity, transparent views, humans and unsupported primitives cannot be overridden by a housing role', () => {
  for (const kind of [...HUB_DECOR_FITTINGS_V194.retainedKinds, 'unreviewed-object']) {
    const { ctx, images, calls } = fixture();
    assert.equal(paintHubDecorFittingHousingV194(ctx, images, { ...sample, kind }), null);
    if (kind !== 'unreviewed-object')
      assert.equal(paintHubDecorFittingHousingV194(ctx, images, { ...sample, kind, role: 'storage' }), null);
    assert.deepEqual(calls, []);
  }
  assert.equal(getHubDecorFittingHousingPlanV194({ ...sample, bounds: { ...sample.bounds, h: 0 } }), null);
});
