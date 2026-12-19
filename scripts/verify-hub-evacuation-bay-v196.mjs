import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditWeaponPngV120 } from './audit-weapon-png-v120.mjs';
import { HUB_DECKS } from '../src/hub-game.js';
import { HUB_ANNEXES_V137, HUB_ANNEX_BY_ID_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { getHubRoomLifePlanV136 } from '../src/hub-room-life-v136.js';
import { getHubEnrichmentReservationsV177 } from '../src/hub-room-enrichment-v177.js';
import { getHubRoomIdentityReservationsV137 } from '../src/hub-room-identity-v137.js';
import { getHubAnnexFixturePlanV138 } from '../src/hub-annex-fixtures-v138.js';
import { HUB_EVACUATION_ASSETS_V196, HUB_EVACUATION_BAY_V196,
  getHubEvacuationReservationsV196, getHubEvacuationBayV196, drawHubEvacuationBayV196 } from '../src/hub-evacuation-bay-v196.js';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
const room = getHubAnnexRuntimeGeometryV139(HUB_ANNEX_BY_ID_V137['escape-pods']);
const options = { platforms: room.platforms, ladders: room.ladders, vents: room.vents, occluders: room.occluders };
const composition = getHubRoomLifePlanV136(room, options);
const nativeReservations = [
  ...getHubEnrichmentReservationsV177(room, composition, options),
  ...(composition.enrichmentV177?.items || []).map(i => i.clearanceBounds),
  ...getHubRoomIdentityReservationsV137(room), ...getHubAnnexFixturePlanV138(room).reservations
];
const pngs = new Map(HUB_EVACUATION_ASSETS_V196.map(a => [a.id,
  auditWeaponPngV120(fileURLToPath(new URL('..' + a.path, import.meta.url)))]));
function fixture() {
  const calls = [], ctx = new Proxy({}, { get: (o, k) => o[k] || ((...args) => calls.push([k, ...args])) });
  const images = new Map(HUB_EVACUATION_ASSETS_V196.map(a => [a.path,
    { complete: true, naturalWidth: a.width, naturalHeight: a.height, src: a.path }]));
  return { ctx, images, calls };
}

test('unchanged originals have measured transparent bounds, two real cradle contacts and an opaque empty cabin', () => {
  for (const a of HUB_EVACUATION_ASSETS_V196) {
    const png = pngs.get(a.id); assert.equal(png.sha256, a.sha256);
    assert.deepEqual([png.width, png.height], [a.width, a.height]); assert.equal(png.pixelEdits, false);
    for (const [x, y] of [[0, 0], [png.width - 1, 0], [0, png.height - 1], [png.width - 1, png.height - 1]])
      assert.ok(png.pixelAlpha(x, y) <= 1, 'original may retain alpha1 corner noise; measured subject crop excludes it');
    assert.equal(a.exact, false);
  }
  for (const c of Object.values(HUB_EVACUATION_BAY_V196.cells)) {
    const png = pngs.get(c.assetId), s = c.source;
    assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= png.width && s.y + s.h <= png.height);
    for (const foot of c.contacts) {
      let last = -1, count = 0;
      for (let y = s.y; y < png.height; y++) for (let x = s.x + foot.x0; x < s.x + foot.x1; x++)
        if (png.pixelAlpha(x, y) >= 192) last = y;
      for (let x = s.x + foot.x0; x < s.x + foot.x1; x++) if (png.pixelAlpha(x, last) >= 192) count++;
      assert.equal(last + 1 - s.y, c.footSourceY); assert.ok(count >= 40);
    }
    if (c.interior) for (let y = 0; y < c.interior.h; y += 13) for (let x = 0; x < c.interior.w; x += 13)
      assert.ok(png.pixelAlpha(s.x + c.interior.x + x, s.y + c.interior.y + y) >= 250);
  }
});

test('two native rear berths retain110x30 adult clearance, uniform source scale and supported feet without new physics', () => {
  const before = structuredClone(room), plan = getHubEvacuationBayV196(room, { composition, reservations: nativeReservations });
  assert.equal(plan.modules.length, 2); assert.deepEqual(plan.omitted, []);
  assert.equal(plan.existingCommand, room.station.action); assert.equal(plan.existingCommand, 'service:escape-pods');
  assert.deepEqual(plan.collisionSegments, []); assert.deepEqual(plan.interactions, []); assert.deepEqual(plan.graphEdges, []);
  assert.equal(plan.savedState, null); assert.equal(plan.nativeGeometryPreserved, true);
  for (const [index, m] of plan.modules.entries()) {
    assert.ok(m.capacity.w >= 110 && m.capacity.h >= 30); close(m.target.w / m.source.w, m.target.h / m.source.h);
    close(m.target.y + HUB_EVACUATION_BAY_V196.cells[m.cell].footSourceY * m.scale, index ? 586 : 624);
    m.contacts.forEach(c => close(c.y, index ? 586 : 624));
    assert.equal(m.collidable, false); assert.equal(m.interactive, false); assert.equal(m.canonExact, false);
    if (index) {
      assert.equal(m.interior, null, 'closed hidden interior is never presented as visible evidence');
      const b = m.console.beam; close(b.target.w / b.source.w, b.target.h / b.source.h);
      close(b.target.y, 586); assert.ok(b.target.y + b.target.h < 591);
      assert.ok(m.contacts.every(c => c.x0 >= b.target.x && c.x1 <= b.target.x + b.target.w));
    } else assert.ok(m.interior.w >= 110 && m.interior.h >= 30);
  }
  assert.deepEqual(room, before);
});

test('all35 actual spaces admit only escape-pods; native and future obstructions omit rather than relocate a berth', () => {
  const rooms = [...HUB_DECKS.flatMap(d => d.rooms), ...HUB_ANNEXES_V137.map(getHubAnnexRuntimeGeometryV139)];
  assert.equal(rooms.length, 35);
  assert.deepEqual(rooms.filter(r => getHubEvacuationReservationsV196(r).length).map(r => r.id), ['escape-pods']);
  for (const r of rooms.filter(r => r.id !== 'escape-pods')) assert.equal(getHubEvacuationBayV196(r), null);
  const own = getHubEvacuationReservationsV196(room), native = getHubEvacuationBayV196(room, { composition, reservations: nativeReservations });
  assert.equal(getHubEvacuationBayV196(room, { composition, reservations: [...nativeReservations, ...own] }).modules.length, 2);
  const blocked = getHubEvacuationBayV196(room, { composition, reservations: [...nativeReservations,
    { x: 912, y: 540, w: 10, h: 10, role: 'future-real-equipment' }] });
  assert.equal(blocked.modules.length, 1); assert.equal(blocked.omitted[0].id, native.modules[0].id);
  assert.deepEqual(blocked.modules[0].target, native.modules[1].target);
  assert.equal(getHubEvacuationBayV196({ ...room, world: { ...room.world, floorY: 628 } }), null);
});

test('actual source crops and raster wall console paint before actors; missing or incorrect images leave native scene untouched', () => {
  const f = fixture(), receipt = drawHubEvacuationBayV196(f.ctx, f.images, room, { composition, reservations: nativeReservations });
  assert.equal(receipt.painted.length, 2); assert.equal(receipt.handled, true); assert.deepEqual(receipt.pending, []);
  assert.equal(f.calls.filter(c => c[0] === 'drawImage').length, 5);
  assert.equal(f.calls.filter(c => c[0] === 'save').length, f.calls.filter(c => c[0] === 'restore').length);
  for (const call of f.calls.filter(c => c[0] === 'drawImage')) close(call[8] / call[4], call[9] / call[5]);
  f.calls.length = 0;
  const missing = drawHubEvacuationBayV196(f.ctx, new Map(), room);
  assert.equal(missing.handled, false); assert.equal(missing.pending.length, 2); assert.equal(f.calls.length, 0);
  f.images.get(HUB_EVACUATION_ASSETS_V196[0].path).naturalWidth = 1;
  const partial = drawHubEvacuationBayV196(f.ctx, f.images, room);
  assert.equal(partial.painted.length, 1); assert.equal(partial.pending.length, 1);
  f.calls.length = 0;
  const noDrawable = drawHubEvacuationBayV196(f.ctx, f.images, room, { resolveDrawable: () => null });
  assert.equal(noDrawable.handled, false); assert.equal(f.calls.length, 0);
  assert.equal(drawHubEvacuationBayV196(f.ctx, f.images, { id: 'forge-session' }), null);
});
