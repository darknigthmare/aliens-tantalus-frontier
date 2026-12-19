import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { HUB_DECKS, HUB_WORLD } from '../src/hub-game.js';
import { HUB_ANNEXES_V137 } from '../src/hub-annex-registry-v137.js';
import { getHubAnnexRuntimeGeometryV139 } from '../src/hub-annex-runtime-geometry-v139.js';
import { getHubRoomLifePlanV136 } from '../src/hub-room-life-v136.js';
import { getHubRoomParallaxPlanV134, getHubRearEquipmentLayoutV134 } from '../src/hub-room-parallax-v134.js';
import { buildHubTraversalGeometryV87 } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { DROPSHIP_HANGAR_ART_V55 } from '../src/hub-art-runtime-v55.js';
import { HUB_DECOR_MACHINERY_ASSETS_V195, HUB_DECOR_MACHINERY_V195,
  getHubDecorMachineryCellV195, getHubDecorMachineryPlanV195, drawHubDecorMachineryV195,
  getHubDecorRearEquipmentPlanV195, drawHubDecorRearEquipmentV195 } from '../src/hub-decor-machinery-v195.js';

const root = new URL('../', import.meta.url), rooms = [...HUB_DECKS.flatMap(deck => deck.rooms), ...HUB_ANNEXES_V137.map(getHubAnnexRuntimeGeometryV139)];
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
function nativeOptions(room) {
  const index = HUB_DECKS.findIndex(deck => deck.rooms.includes(room));
  if (index < 0) return { doors: [], ladders: room.ladders || [], platforms: room.platforms || [], vents: room.vents || [], occluders: room.occluders || [] };
  const geometry = buildHubTraversalGeometryV87(index);
  return { ...geometry, doors: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, index),
    platforms: geometry.platforms.filter(platform => platform.x < room.xEnd && platform.x + platform.w > room.xStart) };
}
function fixture() {
  const calls = [];
  const ctx = new Proxy({}, { get: (object, key) => key in object ? object[key] : (...args) => calls.push([key, ...args]) });
  const images = new Map(HUB_DECOR_MACHINERY_ASSETS_V195.map(asset => [asset.path,
    { complete: true, naturalWidth: asset.width, naturalHeight: asset.height, src: asset.path }]));
  return { ctx, images, calls };
}

test('complete machinery originals and measured source crops match their declared untouched PNGs', async () => {
  for (const asset of HUB_DECOR_MACHINERY_ASSETS_V195) {
    const bytes = await fs.readFile(new URL(asset.path.slice(1), root));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), asset.width); assert.equal(bytes.readUInt32BE(20), asset.height);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256); assert.equal(asset.exact, false);
  }
  for (const c of Object.values(HUB_DECOR_MACHINERY_V195.cells)) {
    const a = HUB_DECOR_MACHINERY_ASSETS_V195.find(asset => asset.id === c.assetId), s = c.source;
    assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= a.width && s.y + s.h <= a.height);
    assert.ok(c.footSourceY > 0 && c.footSourceY <= s.h); assert.equal(c.canonExact, false);
    for (const i of c.interiors || []) assert.ok(i.x >= 0 && i.y >= 0 && i.x + i.w <= s.w && i.y + i.h <= s.h);
  }
});

test('five real native props retain opaque foot, adult capacity, worktop and every original collider/contact', () => {
  const ids = ['crew-quarters', 'quarantine', 'armory', 'reactor', 'life-support'];
  for (const id of ids) {
    const native = rooms.find(room => room.id === id).propPlacementV139, before = structuredClone(native);
    const { ctx, images, calls } = fixture(), plan = getHubDecorMachineryPlanV195(native), receipt = drawHubDecorMachineryV195(ctx, images, native);
    assert.ok(plan && receipt, id); assert.equal(receipt.handled, true); assert.equal(plan.physicalGeometryChanged, false);
    close(plan.footY, native.opaqueFoot.y);
    close(plan.target.y + getHubDecorMachineryCellV195(plan.cell).footSourceY * plan.scale, native.opaqueFoot.y);
    close(plan.target.w / plan.source.w, plan.target.h / plan.source.h);
    assert.deepEqual(plan.supportCaps.map(cap => ({ x: cap.x, y: cap.y, w: cap.w })),
      native.colliders.map(cap => ({ x: cap.x, y: cap.y, w: cap.w })), id + ': native top is not explained by a real cap');
    if (id === 'crew-quarters') assert.ok(plan.interiors.every(i => i.w >= 110));
    if (id === 'quarantine') {
      assert.ok(plan.interiors[0].h >= 104);
      const clear = plan.interiors[0], required = native.interiorBounds;
      assert.ok(required.x >= clear.x && required.y >= clear.y
        && required.x + required.w <= clear.x + clear.w && required.y + required.h <= clear.y + clear.h,
        'the complete unchanged standing-adult admission must fit inside the actually clear new chamber');
    }
    if (id === 'armory') { close(plan.surface.y, native.usefulSurface.supportY); assert.ok(plan.surface.w >= native.usefulSurface.bounds.w); }
    assert.deepEqual(native, before); assert.ok(calls.some(call => call[0] === 'drawImage'));
    assert.equal(calls.filter(call => call[0] === 'save').length, calls.filter(call => call[0] === 'restore').length);
  }
});

test('secondary bunk and auxiliary shapes use their actual authored feet and explicit projection variants', () => {
  let bunk = 0, auxiliaries = 0, oblique = 0;
  for (const room of rooms) for (const entry of getHubRoomLifePlanV136(room, nativeOptions(room))?.items || []) {
    const candidate = entry.kind === 'bitmap' && /bunk-module/.test(entry.asset || '') || ['cylinder', 'cable-spool', 'hose-reel'].includes(entry.kind);
    if (!candidate) continue;
    const before = structuredClone(entry), plan = getHubDecorMachineryPlanV195(entry, { roomId: room.id });
    assert.ok(plan, room.id + ':' + entry.kind); assert.deepEqual(entry, before);
    close(plan.footY, entry.contactYV139 ?? entry.pivot?.y ?? entry.y + entry.h);
    close(plan.target.w / plan.source.w, plan.target.h / plan.source.h);
    if (entry.kind === 'bitmap') { bunk++; assert.ok(plan.interiors.every(i => i.w >= 110)); }
    else {
      auxiliaries++;
      assert.equal(plan.cell.endsWith('-oblique'), entry.projectionDxPerY > 0);
      if (entry.projectionDxPerY > 0) { oblique++; assert.equal(plan.projection, 'parallel-oblique'); }
    }
  }
  // With the full current traversal reservations this optional secondary
  // berth is omitted. Never manufacture a new placement to reach a count.
  assert.equal(bunk, 0); assert.ok(auxiliaries >= 10); assert.ok(oblique > 0);
  const quarters = rooms.find(room => room.id === 'crew-quarters');
  const catalogueBunk = getHubRoomLifePlanV136(quarters).items.find(entry => /bunk-module/.test(entry.asset || ''));
  assert.ok(catalogueBunk, 'the real secondary catalogue contract must still be supported when admitted');
  const secondary = getHubDecorMachineryPlanV195(catalogueBunk, { roomId: quarters.id });
  assert.ok(secondary); close(secondary.footY, catalogueBunk.contactYV139);
  assert.ok(secondary.interiors.every(i => i.w >= 110));
  assert.equal(getHubDecorMachineryPlanV195({ kind: 'locker', x: 0, y: 0, w: 70, h: 100 }, { roomId: 'crew-quarters' }), null,
    'a generic furnishing must never turn into the room main bunk');
});

test('operations booth foot meets the actual hangar316 catwalk without adding a painted platform or interaction', () => {
  const entry = DROPSHIP_HANGAR_ART_V55.controlBooth, before = structuredClone(entry);
  const support = buildHubTraversalGeometryV87(3).platforms.find(p => p.roomId === 'dropship-hangar'
    && p.y === 316 && entry.anchor.x >= p.x && entry.anchor.x <= p.x + p.w);
  assert.ok(support, 'the real native control booth must have the real high hangar catwalk');
  const plan = getHubDecorMachineryPlanV195(entry, { supportY: support.y });
  const { ctx, images, calls } = fixture(), painted = drawHubDecorMachineryV195(ctx, images, entry, { supportY: support.y });
  assert.ok(painted?.handled, 'the actual native actor ID must resolve without a manufactured kind override');
  assert.ok(calls.some(call => call[0] === 'drawImage' && call[1].src.endsWith('/machinery-industrial.png')));
  close(plan.footY, support.y); close(plan.target.y + 474 * plan.scale, support.y);
  assert.ok(plan.target.y >= 186 - .01); assert.deepEqual(plan.supportCaps, []); assert.deepEqual(entry, before);
  assert.equal(plan.nativeInteractionPreserved, true);
});

test('all four rear families replace only the nine actually admitted passive wall assemblies', () => {
  let total = 0; const families = new Set();
  const oldImage = { complete: true, naturalWidth: 1774, naturalHeight: 887 };
  for (const room of rooms) {
    const options = nativeOptions(room), model = getHubRoomParallaxPlanV134(room, room.xStart || 0, options);
    for (const entry of getHubRearEquipmentLayoutV134(room, model, oldImage, options)) {
      const before = structuredClone(entry), plan = getHubDecorRearEquipmentPlanV195(entry), { ctx, images } = fixture();
      assert.ok(plan); assert.ok(drawHubDecorRearEquipmentV195(ctx, images, entry));
      assert.deepEqual(plan.bounds, entry.target); assert.deepEqual(plan.nativeSocket, entry.socketBounds);
      assert.deepEqual(plan.nativeDriftEnvelope, entry.driftEnvelope); assert.equal(plan.mirrored, entry.mirrored);
      for (const unit of plan.units) {
        const t = unit.target, b = entry.target;
        assert.ok(t.x >= b.x - 1e-7 && t.y >= b.y - 1e-7 && t.x + t.w <= b.x + b.w + 1e-7 && t.y + t.h <= b.y + b.h + 1e-7);
        close(t.w / unit.source.w, t.h / unit.source.h);
      }
      assert.deepEqual(entry, before); families.add(entry.id); total++;
    }
  }
  assert.equal(total, 9); assert.equal(families.size, 4);
});

test('pending/wrong original or missing support-cap donor keeps the complete previous painter in charge', () => {
  const entry = rooms.find(room => room.id === 'quarantine').propPlacementV139, { ctx, images, calls } = fixture();
  assert.equal(drawHubDecorMachineryV195(ctx, new Map(), entry), null);
  images.get(HUB_DECOR_MACHINERY_ASSETS_V195[0].path).naturalWidth = 1;
  assert.equal(drawHubDecorMachineryV195(ctx, images, entry), null); assert.deepEqual(calls, []);
  assert.equal(getHubDecorMachineryPlanV195({ kind: 'unreviewed', x: 0, y: 0, w: 100, h: 100 }), null);
});
